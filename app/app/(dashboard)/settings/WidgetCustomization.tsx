'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bot } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '@/components/ui/select';

interface WidgetCustomizationProps {
  bots: Bot[];
}

export default function WidgetCustomization({ bots }: WidgetCustomizationProps) {
  const router = useRouter();
  const [selectedBotId, setSelectedBotId] = useState<string | undefined>(bots[0]?.id);
  
  const selectedBot = bots.find(b => b.id === selectedBotId);

  const [primaryColor, setPrimaryColor] = useState(selectedBot?.primaryColor || '#2563EB');
  const [welcomeMessage, setWelcomeMessage] = useState(selectedBot?.welcomeMessage || 'Hello! How can I help you today?');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Update form when a different bot is selected
  const handleBotChange = (botId: string) => {
    setSelectedBotId(botId);
    const newSelectedBot = bots.find(b => b.id === botId);
    setPrimaryColor(newSelectedBot?.primaryColor || '#2563EB');
    setWelcomeMessage(newSelectedBot?.welcomeMessage || 'Hello! How can I help you today?');
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBotId) {
        setError("Please select a bot to customize.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/bots/${selectedBotId}/customize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ primaryColor, welcomeMessage }),
      });

      if (!response.ok) throw new Error('Failed to update widget settings');
      
      setSuccess('Widget settings updated successfully!');
      router.refresh();
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Widget Appearance</CardTitle>
        <CardDescription>
          Customize the look and feel of your chatbot widget.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
            <Label htmlFor="bot-select">Select Bot to Customize</Label>
            <Select onValueChange={handleBotChange} defaultValue={selectedBotId}>
                <SelectTrigger id="bot-select">
                    <SelectValue placeholder="Select a bot" />
                </SelectTrigger>
                <SelectContent>
                    {bots.map((bot) => (
                        <SelectItem key={bot.id} value={bot.id}>
                            {bot.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>

          <div className="space-y-2">
            <Label htmlFor="primary-color">Primary Color</Label>
            <div className="flex items-center gap-2">
                <Input
                    id="primary-color"
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="p-1 h-10 w-14 block"
                />
                <Input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    placeholder="#2563EB"
                />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="welcome-message">Welcome Message</Label>
            <Input
              id="welcome-message"
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              placeholder="Hello! How can I help you today?"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          {success && <p className="text-sm text-green-500">{success}</p>}

          <div>
            <Button type="submit" disabled={isLoading || !selectedBotId}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}