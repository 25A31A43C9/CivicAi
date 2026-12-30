import React, { useState, useRef, useEffect } from "react";
import { ChatMessage as ChatMessageType, Language } from "./types";
import { CategoryButtons } from "./components/CategoryButtons";
import { ChatMessage } from "./components/ChatMessage";
import { ChatInput } from "./components/ChatInput";
import {
  Landmark,
  Globe2,
  AlertCircle,
  RefreshCw,
  Lightbulb,
} from "lucide-react";

const INITIAL_MESSAGES: ChatMessageType[] = [
  {
    id: "welcome-1",
    role: "assistant",
    content: `### CivicAI Educational Assistant

**Core Areas:**
1. 🏛️ **Government & Public Services**
2. 🏙️ **Smart Cities & Urban Management**
3. 🌱 **Environment & Sustainability**
4. 🚨 **Public Safety & Emergency Services**
5. 👥 **Citizen Participation & Community**`,
    timestamp: "Just now",
  },
];

export default function App() {
  const [messages, setMessages] = useState<ChatMessageType[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>("English");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend !== undefined ? textToSend : input).trim();
    if (!messageContent || isLoading) return;

    setErrorMessage(null);
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newUserMessage: ChatMessageType = {
      id: `user-${Date.now()}`,
      role: "user",
      content: messageContent,
      timestamp: timeString,
    };

    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);
    if (textToSend === undefined) {
      setInput("");
    }
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language,
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Server responded with status: ${response.status}`
        );
      }

      const data = await response.json();
      const replyTime = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      const newAssistantMessage: ChatMessageType = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.reply || "No response received.",
        timestamp: replyTime,
      };

      setMessages((prev) => [...prev, newAssistantMessage]);
    } catch (err: any) {
      console.error("Chat error:", err);
      setErrorMessage(
        err.message ||
          "Failed to connect to CivicAI. Please check your Gemini API key."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages(INITIAL_MESSAGES);
    setErrorMessage(null);
  };

  const handleCategorySelect = (starterQuestion: string) => {
    let question = starterQuestion;
    if (language === "Telugu") {
      question += " (దయచేసి సమాధానం తెలుగులో ఇవ్వండి)";
    } else if (language === "Hindi") {
      question += " (कृपया उत्तर हिंदी में दें)";
    }
    handleSendMessage(question);
  };

  const languagesList: { code: Language; label: string }[] = [
    { code: "English", label: "English" },
    { code: "Telugu", label: "తెలుగు" },
    { code: "Hindi", label: "हिंदी" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-emerald-200">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-700 via-teal-600 to-sky-600 text-white shadow-sm">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">
                CivicAI
              </h1>
            </div>
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <Globe2 className="h-4 w-4 text-slate-500 ml-1.5 mr-0.5" />
            {languagesList.map((lang) => (
              <button
                key={lang.code}
                id={`lang-btn-${lang.code.toLowerCase()}`}
                onClick={() => setLanguage(lang.code)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                  language === lang.code
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-5xl p-3 sm:p-6 flex flex-col gap-4">
        {/* Banner / Hero Title */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 p-4 sm:p-6 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              CivicAI
            </h2>
            <p className="mt-1 text-sm sm:text-base font-medium text-emerald-300">
              Explore Technology. Understand Society. Build a Better Future.
            </p>

            {/* Quick Sample Questions */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1 mr-1">
                <Lightbulb className="h-3.5 w-3.5" /> Quick Prompts:
              </span>
              {[
                "What is Civic Technology?",
                "How can AI improve government services?",
                "What is a smart city?",
                "How can technology reduce traffic?",
                "How can technology improve waste management?",
              ].map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  disabled={isLoading}
                  className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] text-slate-200 border border-white/10 transition-colors cursor-pointer text-left"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 5 Category Buttons */}
        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-xs">
          <CategoryButtons
            onSelectCategory={handleCategorySelect}
            disabled={isLoading}
          />
        </div>

        {/* Chat Area Box */}
        <div className="flex-1 min-h-[440px] flex flex-col bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          {/* Chat Header Status */}
          <div className="px-4 py-2.5 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-slate-700">CivicAI Assistant</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Active Language:</span>
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {language}
              </span>
            </div>
          </div>

          {/* Messages Scroll View */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 max-h-[500px]">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}

            {/* Typing / Loading Indicator */}
            {isLoading && (
              <div className="flex items-center gap-3 px-3 py-2 text-sm text-slate-500">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-xs">
                  <Landmark className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 border border-slate-200">
                  <span className="text-xs font-medium text-slate-600">
                    Generating response ({language})
                  </span>
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce" />
                  </span>
                </div>
              </div>
            )}

            {/* Error Alert Box */}
            {errorMessage && (
              <div className="mx-2 my-2 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Error: </span>
                    <span>{errorMessage}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleSendMessage()}
                  className="inline-flex items-center gap-1 rounded-md bg-rose-100 hover:bg-rose-200 px-2 py-1 text-rose-900 font-semibold transition-colors shrink-0"
                >
                  <RefreshCw className="h-3 w-3" /> Retry
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <ChatInput
            input={input}
            setInput={setInput}
            onSend={() => handleSendMessage()}
            onClear={handleClearChat}
            isLoading={isLoading}
            canClear={messages.length > 1}
            selectedLanguage={language}
          />
        </div>

        <footer className="text-center py-2 text-xs text-slate-400">
          <p>CivicAI • Educational Assistant</p>
        </footer>
      </main>
    </div>
  );
}
