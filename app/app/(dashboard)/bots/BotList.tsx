'use client';

import { Bot } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { MessageSquare, Settings } from "lucide-react";

interface BotListProps {
  bots: Bot[];
}

export default function BotList({ bots }: BotListProps) {
  if (bots.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
        <h2 className="text-xl font-semibold">No bots yet!</h2>
        <p className="text-gray-500 mt-2">
          Click the "New Bot" button to create your first AI assistant.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {bots.map((bot) => (
        <Card key={bot.id}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{bot.name}</span>
              <Settings className="h-5 w-5 text-gray-400" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Click below to manage this bot's settings and embed it on your site.
            </p>
            <Link href={`/app/bots/${bot.id}`} className="w-full">
                <button className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-300">
                    Manage Bot
                </button>
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}