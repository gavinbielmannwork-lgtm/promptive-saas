import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { db } from "@/lib/db";
import BotManagementClient from "./BotManagementClient";

export default async function ManageBotPage({ params }: { params: { botId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return <div>Workspace not found.</div>;
  }

  const bot = await db.bot.findFirst({
    where: {
      id: params.botId,
      workspaceId: workspace.id, // Security check
    },
  });

  if (!bot) {
    return <div>Bot not found.</div>;
  }

  const knowledgeBases = await db.knowledgeBase.findMany({
    where: {
        workspaceId: workspace.id,
    }
  });

  return (
    <div>
      <BotManagementClient bot={bot} knowledgeBases={knowledgeBases} />
    </div>
  );
}