'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, KnowledgeBase } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface BotSettingsFormProps {
  bot: Bot;
  knowledgeBases: KnowledgeBase[];
}

export default function BotSettingsForm({ bot, knowledgeBases }: BotSettingsFormProps) {
  const router = useRouter();
  const [name, setName] = useState(bot.name);
  const [knowledgeBaseId, setKnowledgeBaseId] = useState<string | undefined>(bot.knowledgeBaseId || 'none');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/bots/${bot.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, knowledgeBaseId: knowledgeBaseId === 'none' ? null : knowledgeBaseId }),
      });

      if (!response.ok) throw new Error('Failed to update bot');
      
      setSuccess('Bot updated successfully!');
      router.refresh();
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg">
      <div className="space-y-6 bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <div className="space-y-2">
          <Label htmlFor="name">Bot Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="knowledgeBase">Knowledge Base</Label>
          <Select onValueChange={setKnowledgeBaseId} value={knowledgeBaseId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a knowledge base" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {knowledgeBases.map((kb) => (
                <SelectItem key={kb.id} value={kb.id}>
                  {kb.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}
        {success && <p className="text-sm text-green-500">{success}</p>}

        <div>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </div>
      </div>
    </form>
  );
}