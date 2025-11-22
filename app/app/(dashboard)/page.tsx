import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";
import { getWorkspace } from "@/lib/workspace";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, MessageSquare, Package } from "lucide-react";
import { startOfMonth, getDaysInMonth } from 'date-fns';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    // This should ideally not happen if workspace is created on signup
    return <div>No workspace found.</div>;
  }

  const today = new Date();
  const firstDayOfMonth = startOfMonth(today);

  const messageCount = await db.usageLog.count({
    where: {
      workspaceId: workspace.id,
      timestamp: {
        gte: firstDayOfMonth,
      },
    },
  });

  const botCount = await db.bot.count({
    where: {
      workspaceId: workspace.id,
    },
  });
  
  const plan = workspace.subscription?.plan;
  const planName = plan?.name || "No Plan";
  const messageLimit = plan?.messagesPerMonth || 0;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Welcome back, {session.user.name || 'User'}!</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{planName}</div>
            <p className="text-xs text-muted-foreground">
              Your current subscription plan.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Bots</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{botCount}</div>
            <p className="text-xs text-muted-foreground">
              Total chatbots in your workspace.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{messageCount.toLocaleString()} / {messageLimit.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Usage for the current billing cycle.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}