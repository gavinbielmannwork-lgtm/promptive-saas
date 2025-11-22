import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { getWorkspace } from '@/lib/workspace';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const workspace = await getWorkspace(session.user.id);
    if (!workspace) {
      return new NextResponse('Workspace not found', { status: 404 });
    }

    // Enforce subscription limits before creating
    const botCount = await db.bot.count({ where: { workspaceId: workspace.id } });
    const botLimit = workspace.subscription?.plan.botsPerWorkspace || 0;

    if (botCount >= botLimit) {
      return new NextResponse('Bot limit reached for your current plan.', { status: 403 });
    }

    const { name, knowledgeBaseId } = await req.json();

    if (!name) {
      return new NextResponse('Bot name is required', { status: 400 });
    }

    const newBot = await db.bot.create({
      data: {
        name,
        workspaceId: workspace.id,
        knowledgeBaseId: knowledgeBaseId === 'none' ? null : knowledgeBaseId,
      },
    });

    return NextResponse.json(newBot, { status: 201 });

  } catch (error) {
    console.error('[BOTS_POST]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}