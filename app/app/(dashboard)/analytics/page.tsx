import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import AnalyticsCharts from "./AnalyticsCharts";
import { getWorkspace } from "@/lib/workspace";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Users } from "lucide-react";
import { startOfMonth } from "date-fns";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return <div>Workspace not found.</div>;
  }

  const firstDayOfMonth = startOfMonth(new Date());

  const totalMessages = await db.usageLog.count({
    where: {
      workspaceId: workspace.id,
      timestamp: { gte: firstDayOfMonth },
    },
  });

  // This is a simplified way to count "conversations" by unique session IDs
  const totalConversations = await db.message.groupBy({
    by: ['sessionId'],
    where: {
        bot: {
            workspaceId: workspace.id,
        },
        timestamp: { gte: firstDayOfMonth },
    },
    _count: {
        sessionId: true,
    }
  });


  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Analytics</h1>
      <p className="text-gray-500 mb-8">
        View your chatbot's performance for the current month.
      </p>
      
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{totalMessages.toLocaleString()}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{totalConversations.length.toLocaleString()}</div>
            </CardContent>
        </Card>
      </div>

      <AnalyticsCharts />
    </div>
  );
}