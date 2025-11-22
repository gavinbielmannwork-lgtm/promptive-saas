import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import BotList from "./BotList";
import { PlusCircle } from "lucide-react";

export default async function BotsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return <div>Workspace not found.</div>;
  }

  const bots = await db.bot.findMany({
    where: {
      workspaceId: workspace.id,
    },
    orderBy: {
      name: 'asc'
    }
  });

  const botCount = bots.length;
  const botLimit = workspace.subscription?.plan.botsPerWorkspace || 0;
  const canCreateBot = botCount < botLimit;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
            <h1 className="text-3xl font-bold">Your Chatbots</h1>
            <p className="text-gray-500">Create and manage your AI assistants.</p>
        </div>
        <Button asChild disabled={!canCreateBot}>
            <Link href="/app/bots/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                New Bot ({botCount}/{botLimit})
            </Link>
        </Button>
      </div>

      {!canCreateBot && (
        <div className="mb-6 p-4 text-sm text-yellow-800 bg-yellow-100 border border-yellow-200 rounded-lg">
          You have reached the maximum number of bots for your current plan. Please upgrade to create more.
        </div>
      )}

      <BotList bots={bots} />
    </div>
  );
}