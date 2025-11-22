'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useRouter } from 'next/navigation';
import { Loader2, UploadCloud, FileText, X } from 'lucide-react';

interface FileUploadProps {
  knowledgeBaseId: string;
}

export default function FileUpload({ knowledgeBaseId }: FileUploadProps) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // We'll only allow text files for now
    const textFiles = acceptedFiles.filter(file => file.type === 'text/plain');
    setFiles(prev => [...prev, ...textFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
    },
  });
  
  const removeFile = (fileName: string) => {
    setFiles(files.filter(file => file.name !== fileName));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setIsLoading(true);
    setError(null);
    
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await fetch(`/api/knowledge/${knowledgeBaseId}/files`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      setFiles([]); // Clear the file list on success
      router.refresh(); // Refresh the page to show the new file in the list

    } catch (err) {
      setError('An error occurred during upload. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`p-8 border-2 border-dashed rounded-lg text-center cursor-pointer
        ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
      >
        <input {...getInputProps()} />
        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
        {isDragActive ? (
          <p>Drop the files here ...</p>
        ) : (
          <p>Drag 'n' drop some .txt files here, or click to select files</p>
        )}
      </div>
      
      {files.length > 0 && (
        <div className="space-y-2">
            <h3 className="font-semibold">Files to upload:</h3>
            <ul className="space-y-2">
                {files.map(file => (
                    <li key={file.name} className="flex items-center justify-between p-2 bg-gray-100 rounded-md">
                        <div className="flex items-center">
                            <FileText className="h-5 w-5 text-gray-600 mr-2" />
                            <span className="text-sm">{file.name}</span>
                        </div>
                        <button onClick={() => removeFile(file.name)} className="p-1 hover:bg-gray-200 rounded-full">
                            <X className="h-4 w-4" />
                        </button>
                    </li>
                ))}
            </ul>
          <button
            onClick={handleUpload}
            disabled={isLoading}
            className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-300 disabled:opacity-50"
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Upload {files.length} file(s)
          </button>
        </div>
      )}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}