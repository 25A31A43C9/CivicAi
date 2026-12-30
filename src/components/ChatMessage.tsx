import React, { useState } from "react";
import Markdown from "react-markdown";
import { ChatMessage as ChatMessageType } from "../types";
import { Bot, User, Copy, Check, Sparkles } from "lucide-react";

interface ChatMessageProps {
  message: ChatMessageType;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      setCopied(false);
    }
  };

  return (
    <div
      className={`group flex w-full gap-3 px-1 py-2 sm:px-3 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl shadow-xs ${
          isUser
            ? "bg-slate-700 text-white"
            : "bg-gradient-to-br from-emerald-600 to-teal-700 text-white"
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 sm:h-5 sm:w-5" />
        ) : (
          <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
        )}
      </div>

      {/* Bubble Content */}
      <div
        className={`relative max-w-[85%] sm:max-w-[80%] rounded-2xl p-4 text-sm shadow-xs transition-all ${
          isUser
            ? "bg-emerald-700 text-white rounded-tr-xs"
            : "bg-white text-slate-800 border border-slate-200/90 rounded-tl-xs"
        }`}
      >
        {/* Author Label */}
        <div className="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-black/5 dark:border-white/10">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-xs font-bold ${
                isUser ? "text-emerald-100" : "text-emerald-800"
              }`}
            >
              {isUser ? "You" : "CivicAI"}
            </span>
            {!isUser && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 border border-emerald-200">
                <Sparkles className="h-2.5 w-2.5" /> Civic Tech Guide
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] ${
                isUser ? "text-emerald-200" : "text-slate-400"
              }`}
            >
              {message.timestamp}
            </span>

            {!isUser && (
              <button
                onClick={handleCopy}
                id={`copy-msg-${message.id}`}
                title="Copy response"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                aria-label="Copy to clipboard"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        {isUser ? (
          <p className="whitespace-pre-wrap leading-relaxed text-sm font-normal">
            {message.content}
          </p>
        ) : (
          <div className="prose prose-sm max-w-none text-slate-800 space-y-2 leading-relaxed [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>p]:mb-2 [&>h3]:font-bold [&>h3]:text-slate-900 [&>h3]:mt-3 [&>h3]:mb-1 [&>strong]:font-semibold [&>strong]:text-slate-900">
            <Markdown>{message.content}</Markdown>
          </div>
        )}
      </div>
    </div>
  );
};
