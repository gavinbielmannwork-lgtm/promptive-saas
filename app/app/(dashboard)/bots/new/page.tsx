import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { db } from "@/lib/db";
import BotCreateForm from "./BotCreateForm";

export default async function NewBotPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return <div>Workspace not found.</div>;
  }

  const knowledgeBases = await db.knowledgeBase.findMany({
    where: {
      workspaceId: workspace.id,
    },
  });

  // Check if user has reached their bot limit
  const botCount = await db.bot.count({ where: { workspaceId: workspace.id } });
  const botLimit = workspace.subscription?.plan.botsPerWorkspace || 0;
  if (botCount >= botLimit) {
    redirect('/app/bots'); // Redirect if they shouldn't be here
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Create a New Bot</h1>
      <p className="text-gray-500 mb-8">
        Fill out the details below to set up your new AI assistant.
      </p>
      <BotCreateForm knowledgeBases={knowledgeBases} />
    </div>
  );
}