import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: Request,
  { params }: { params: { botId: string } }
) {
  try {
    const bot = await db.bot.findUnique({
      where: {
        id: params.botId,
      },
      select: { // Only select non-sensitive, public information
        name: true,
        primaryColor: true,
        welcomeMessage: true,
      }
    });

    if (!bot) {
      return new NextResponse('Bot not found', { status: 404 });
    }

    return NextResponse.json(bot);

  } catch (error) {
    console.error('[BOT_PUBLIC_GET]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}