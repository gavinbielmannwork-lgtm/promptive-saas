'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

export default function NewKnowledgeBasePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!name.trim()) {
      setError('Knowledge Base name is required.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/knowledge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        throw new Error('Failed to create knowledge base');
      }

      router.push('/app/knowledge');
      router.refresh(); // Important to show the new KB in the list
    } catch (err) {
      setError('Something went wrong. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Create a New Knowledge Base</h1>
      <p className="text-gray-500 mb-8">
        A knowledge base is a container for the documents and files that will train your chatbot.
      </p>
      <form onSubmit={handleSubmit} className="max-w-lg">
        <div className="space-y-6 bg-white p-8 rounded-lg shadow-md border border-gray-200">
          <div className="space-y-2">
            <Label htmlFor="name">Knowledge Base Name</Label>
            <Input
              id="name"
              placeholder="e.g., Product Documentation"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          
          {error && <p className="text-sm text-red-500">{error}</p>}
          
          <div>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Knowledge Base
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}