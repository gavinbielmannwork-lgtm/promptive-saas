'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { File } from '@prisma/client';
import { format } from 'date-fns';
import { FileText, Trash2, Loader2 } from 'lucide-react';

interface FileListProps {
  initialFiles: File[];
  knowledgeBaseId: string;
}

export default function FileList({ initialFiles, knowledgeBaseId }: FileListProps) {
  const router = useRouter();
  const [files, setFiles] = useState(initialFiles);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (fileId: string) => {
    if (!confirm('Are you sure you want to delete this file? This action cannot be undone.')) {
        return;
    }
    setDeletingId(fileId);
    try {
      await fetch(`/api/knowledge/${knowledgeBaseId}/files/${fileId}`, {
        method: 'DELETE',
      });
      setFiles(files.filter((file) => file.id !== fileId));
      router.refresh();
    } catch (error) {
      console.error('Failed to delete file', error);
      // You could add an error message to the user here
    } finally {
      setDeletingId(null);
    }
  };

  if (files.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
        <h2 className="text-xl font-semibold">No files uploaded</h2>
        <p className="text-gray-500 mt-2">
          Use the uploader to add your first file to this knowledge base.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {files.map((file) => (
        <div key={file.id} className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center overflow-hidden">
            <FileText className="h-6 w-6 text-gray-500 mr-3 flex-shrink-0" />
            <div className="flex-grow overflow-hidden">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-gray-500">
                    Uploaded on {format(new Date(file.createdAt), 'MMM dd, yyyy')}
                </p>
            </div>
          </div>
          <button
            onClick={() => handleDelete(file.id)}
            disabled={deletingId === file.id}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full disabled:opacity-50"
          >
            {deletingId === file.id ? (
                <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
                <Trash2 className="h-5 w-5" />
            )}
          </button>
        </div>
      ))}
    </div>
  );
}