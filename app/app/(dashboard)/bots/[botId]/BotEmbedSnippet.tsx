'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";

interface BotEmbedSnippetProps {
  botId: string;
}

export default function BotEmbedSnippet({ botId }: BotEmbedSnippetProps) {
  const [copied, setCopied] = useState(false);

  const embedScript = `<script src="http://localhost:3000/embed.js" data-bot-id="${botId}" data-user-id="USER_ID_VARIABLE"></script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(embedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <h3 className="text-lg font-semibold mb-4">Embed Your Chatbot</h3>
      <p className="text-sm text-gray-600 mb-4">
        Copy and paste this script tag into the `<body>` of your website to activate the chatbot.
      </p>
      
      <div className="bg-gray-100 p-4 rounded-md relative">
        <pre className="text-sm text-gray-800 overflow-x-auto">
          <code>{embedScript}</code>
        </pre>
        <Button
          onClick={handleCopy}
          size="sm"
          variant="ghost"
          className="absolute top-2 right-2"
        >
          {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-md text-sm">
        <strong>Important:</strong> Replace `"USER_ID_VARIABLE"` with a unique identifier for your logged-in users to enable the long-term memory feature. If you don't have user accounts, you can remove the `data-user-id` attribute.
      </div>
    </div>
  );
}