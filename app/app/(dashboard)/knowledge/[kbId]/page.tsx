import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { db } from "@/lib/db";
import FileUpload from "./FileUpload";
import FileList from "./FileList";

export default async function ManageKnowledgeBasePage({ params }: { params: { kbId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return <div>Workspace not found.</div>;
  }

  const knowledgeBase = await db.knowledgeBase.findFirst({
    where: {
      id: params.kbId,
      workspaceId: workspace.id, // Security check
    },
    include: {
      files: {
        orderBy: {
          createdAt: 'desc'
        }
      }
    }
  });

  if (!knowledgeBase) {
    return <div>Knowledge Base not found.</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Manage: {knowledgeBase.name}</h1>
      <p className="text-gray-500 mb-8">
        Upload text files to train your chatbot. The AI will use the content of these files to answer questions.
      </p>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
            <h2 className="text-xl font-semibold mb-4">Upload Files</h2>
            <FileUpload knowledgeBaseId={knowledgeBase.id} />
        </div>
        <div>
            <h2 className="text-xl font-semibold mb-4">Uploaded Files</h2>
            <FileList initialFiles={knowledgeBase.files} knowledgeBaseId={knowledgeBase.id} />
        </div>
      </div>
    </div>
  );
}