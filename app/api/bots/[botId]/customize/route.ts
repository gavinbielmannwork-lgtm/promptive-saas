import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { getWorkspace } from '@/lib/workspace';

export async function POST(
  req: Request,
  { params }: { params: { botId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const workspace = await getWorkspace(session.user.id);
    if (!workspace) {
      return new NextResponse('Workspace not found', { status: 404 });
    }

    const { primaryColor, welcomeMessage } = await req.json();

    const updatedBot = await db.bot.update({
      where: {
        id: params.botId,
        workspaceId: workspace.id, // Security check
      },
      data: {
        primaryColor,
        welcomeMessage,
      },
    });

    return NextResponse.json(updatedBot);

  } catch (error) {
    console.error('[BOT_CUSTOMIZE_POST]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}