import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getGenerativeModel } from '@/lib/gemini';
import { startOfMonth } from 'date-fns';
import { Ratelimit } from '@upstash/ratelimit';
import { redis } from '@/lib/redis';

// Rate limit to 10 requests per 10 seconds from a single IP
const ratelimit = new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(10, '10 s'),
});

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return new NextResponse('Too many requests', { status: 429 });
  }

  try {
    const { messages, botId, sessionId, endUserId: externalUserId } = await req.json();

    if (!botId || !messages || !sessionId) {
      return new NextResponse('Missing required fields', { status: 400 });
    }

    const bot = await db.bot.findUnique({
      where: { id: botId },
      include: { 
        workspace: { include: { subscription: { include: { plan: true } } } },
        knowledgeBase: { include: { files: true } }
      },
    });

    if (!bot) {
      return new NextResponse('Bot not found', { status: 404 });
    }

    // --- Enforce Subscription Limits ---
    const workspace = bot.workspace;
    const plan = workspace.subscription?.plan;

    if (!plan) {
      return new NextResponse('No active subscription found for this workspace.', { status: 403 });
    }
    
    const firstDayOfMonth = startOfMonth(new Date());
    const messageCount = await db.usageLog.count({
      where: {
        workspaceId: workspace.id,
        timestamp: { gte: firstDayOfMonth },
      },
    });

    if (messageCount >= plan.messagesPerMonth) {
      return new NextResponse('Monthly message limit reached.', { status: 403 });
    }

    // --- Handle User Memory ---
    let endUser;
    if (externalUserId) {
        endUser = await db.endUser.upsert({
            where: { externalId_workspaceId: { externalId: externalUserId, workspaceId: workspace.id } },
            update: {},
            create: { externalId: externalUserId, workspaceId: workspace.id }
        });
    }

    // --- Prepare prompt for AI ---
    const userMessage = messages[messages.length - 1].content;
    const conversationHistory = messages.slice(0, -1).map((msg: any) => `${msg.role}: ${msg.content}`).join('\n');
    const knowledge = bot.knowledgeBase?.files.map(f => f.content).join('\n\n') || "No knowledge base provided.";
    const memory = endUser?.memory ? JSON.parse(endUser.memory) : {};
    const memoryContext = Object.entries(memory).map(([key, value]) => `- ${key}: ${value}`).join('\n');
    
    const systemPrompt = `You are ${bot.name}, a helpful AI assistant.
    Your knowledge is based on the following information:
    --- KNOWLEDGE BASE ---
    ${knowledge}
    --- END KNOWLEDGE BASE ---

    You are speaking with a user you have spoken with before. Here is what you remember about them:
    --- USER MEMORY ---
    ${memoryContext || "You have not learned anything about this user yet."}
    --- END USER MEMORY ---
    
    Current conversation history:
    ${conversationHistory}
    
    Respond to the user's latest message based on all of the above information. Be helpful and friendly.
    User's message: "${userMessage}"`;

    // --- Call Gemini AI ---
    const model = getGenerativeModel();
    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    const aiMessage = response.text();

    // --- Save messages to database ---
    await db.message.create({
      data: {
        content: userMessage,
        role: 'USER',
        botId,
        sessionId,
        endUserId: endUser?.id
      },
    });
    
    await db.message.create({
      data: {
        content: aiMessage,
        role: 'ASSISTANT',
        botId,
        sessionId,
        endUserId: endUser?.id
      },
    });
    
    // --- Log usage ---
    await db.usageLog.create({
      data: {
        workspaceId: workspace.id,
        messageId: 'placeholder' // In a real app, you'd link the assistant message ID
      }
    });

    return NextResponse.json({ message: aiMessage, endUserId: endUser?.id });

  } catch (error) {
    console.error('[CHAT_POST]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}