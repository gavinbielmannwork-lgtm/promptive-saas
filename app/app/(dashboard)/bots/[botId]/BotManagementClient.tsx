'use client';

import { Bot, KnowledgeBase } from "@prisma/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BotEmbedSnippet from "./BotEmbedSnippet";
import BotSettingsForm from "./BotSettingsForm";

interface BotManagementClientProps {
  bot: Bot;
  knowledgeBases: KnowledgeBase[];
}

export default function BotManagementClient({ bot, knowledgeBases }: BotManagementClientProps) {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Manage: {bot.name}</h1>
      <p className="text-gray-500 mb-8">
        Update your bot's settings and get the embeddable script.
      </p>

      <Tabs defaultValue="settings" className="w-full">
        <TabsList>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="embed">Embed on Your Site</TabsTrigger>
        </TabsList>
        <TabsContent value="settings" className="mt-6">
            <BotSettingsForm bot={bot} knowledgeBases={knowledgeBases} />
        </TabsContent>
        <TabsContent value="embed" className="mt-6">
            <BotEmbedSnippet botId={bot.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}