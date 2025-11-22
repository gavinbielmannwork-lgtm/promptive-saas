import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { db } from "@/lib/db";
import SettingsClient from "./SettingsClient";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return <div>Workspace not found.</div>;
  }

  const userWorkspaces = await db.userWorkspace.findMany({
    where: { workspaceId: workspace.id },
    include: { user: true },
  });
  
  const bots = await db.bot.findMany({
    where: { workspaceId: workspace.id }
  });

  return (
    <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-gray-500 mb-8">
            Manage your workspace, team members, and chatbot appearance.
        </p>
        <SettingsClient 
            workspace={workspace} 
            userWorkspaces={userWorkspaces}
            bots={bots}
        />
    </div>
  );
}