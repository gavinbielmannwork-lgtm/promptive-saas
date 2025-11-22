import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle, Folder, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function KnowledgeBasesPage() {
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
    include: {
        _count: {
            select: { files: true }
        }
    }
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
            <h1 className="text-3xl font-bold">Knowledge Bases</h1>
            <p className="text-gray-500">Manage the data sources for your chatbots.</p>
        </div>
        <Button asChild>
            <Link href="/app/knowledge/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                New Knowledge Base
            </Link>
        </Button>
      </div>
      
      {knowledgeBases.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
            <h2 className="text-xl font-semibold">No knowledge bases yet!</h2>
            <p className="text-gray-500 mt-2">
            Click the "New Knowledge Base" button to create your first one.
            </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {knowledgeBases.map((kb) => (
                <Link href={`/app/knowledge/${kb.id}`} key={kb.id}>
                    <Card className="hover:shadow-lg hover:border-blue-500 transition-all">
                        <CardHeader>
                            <CardTitle className="flex items-start justify-between">
                                <span className="flex items-center"><Folder className="mr-3 h-6 w-6 text-blue-500"/>{kb.name}</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center text-sm text-gray-500">
                                <FileText className="mr-2 h-4 w-4"/>
                                <span>{kb._count.files} file(s)</span>
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
      )}
    </div>
  );
}