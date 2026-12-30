import React, { useRef, useEffect, useState } from "react";
import { SendHorizontal, Trash2, Mic, MicOff, AlertCircle } from "lucide-react";
import { Language } from "../types";

interface ChatInputProps {
  input: string;
  setInput: (val: string) => void;
  onSend: () => void;
  onClear: () => void;
  isLoading: boolean;
  canClear: boolean;
  selectedLanguage: Language;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  input,
  setInput,
  onSend,
  onClear,
  isLoading,
  canClear,
  selectedLanguage,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const initialInputRef = useRef<string>("");

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
  }, []);

  // Stop listening when language changes
  useEffect(() => {
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
      setIsListening(false);
    }
  }, [selectedLanguage]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        140
      )}px`;
    }
  }, [input]);

  const startRecognitionProcess = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicError("Voice input is not supported in this browser. Please use Google Chrome, Microsoft Edge, or Safari.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      // Select speech language
      if (selectedLanguage === "Telugu") {
        recognition.lang = "te-IN";
      } else if (selectedLanguage === "Hindi") {
        recognition.lang = "hi-IN";
      } else {
        recognition.lang = "en-IN";
      }

      recognition.onstart = () => {
        setIsListening(true);
        setMicError(null);
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          interimTranscript += transcript;
        }

        const base = initialInputRef.current ? initialInputRef.current + " " : "";
        setInput(base + interimTranscript);
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setMicError("Microphone permission was denied. Please allow microphone access in browser settings or open app in a new tab.");
        } else if (event.error === "no-speech") {
          // Ignore no-speech quiet timeout
        } else if (event.error === "network") {
          setMicError("Speech recognition network error. Please check internet connection.");
        } else {
          setMicError(`Voice recognition error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error("Mic start error:", err);
      setIsListening(false);
      setMicError("Could not start microphone. Please check permissions.");
    }
  };

  const toggleMic = async () => {
    setMicError(null);

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // ignore
        }
      }
      setIsListening(false);
      return;
    }

    initialInputRef.current = input.trim();

    // First request audio stream permission explicitly to ensure browser prompts
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Release tracks right away as SpeechRecognition handles recording
        stream.getTracks().forEach((track) => track.stop());
        startRecognitionProcess();
      } catch (err: any) {
        console.warn("getUserMedia audio error:", err);
        setMicError("Microphone permission denied. Please allow microphone access in your browser or click 'Open in new tab'.");
      }
    } else {
      startRecognitionProcess();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim().length > 0) {
        if (isListening && recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch (e) {
            // ignore
          }
          setIsListening(false);
        }
        onSend();
      }
    }
  };

  const isBlank = input.trim().length === 0;

  const getPlaceholder = () => {
    if (isListening) return `Listening in ${selectedLanguage}... Speak into your microphone...`;
    if (selectedLanguage === "Telugu") return "సివిక్ టెక్నాలజీ గురించి అడగండి (ఉదా: 'స్మార్ట్ సిటీలు అంటే ఏమిటి?')...";
    if (selectedLanguage === "Hindi") return "नागरिक प्रौद्योगिकी के बारे में पूछें (उदा: 'स्मार्ट सिटी क्या है?')...";
    return "Ask about Civic Technology (e.g., 'How can AI improve government services?')...";
  };

  return (
    <div className="border-t border-slate-200 bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-b-2xl flex flex-col gap-2">
      {micError && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>{micError}</span>
          </div>
          <button
            onClick={() => setMicError(null)}
            className="text-amber-700 hover:text-amber-900 font-bold px-1"
          >
            ×
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!isLoading && !isBlank) {
            if (isListening && recognitionRef.current) {
              try {
                recognitionRef.current.stop();
              } catch (e) {
                // ignore
              }
              setIsListening(false);
            }
            onSend();
          }
        }}
        className="flex flex-col gap-2"
      >
        <div
          className={`relative flex items-center bg-slate-50 border rounded-xl transition-all ${
            isListening
              ? "border-rose-500 ring-2 ring-rose-200 bg-rose-50/20"
              : "border-slate-200 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100"
          }`}
        >
          <textarea
            ref={textareaRef}
            id="chat-textarea"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder={getPlaceholder()}
            className="w-full resize-none bg-transparent px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none max-h-36 disabled:opacity-60"
          />

          <div className="flex items-center gap-1.5 pr-2.5">
            {/* Microphone Button */}
            <button
              type="button"
              id="voice-mic-button"
              onClick={toggleMic}
              disabled={isLoading}
              title={
                isListening
                  ? "Stop listening"
                  : speechSupported
                  ? `Voice input in ${selectedLanguage}`
                  : "Voice input not supported in this browser"
              }
              className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-all ${
                isListening
                  ? "bg-rose-600 text-white animate-pulse shadow-md"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 hover:text-emerald-800"
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            {/* Clear Button */}
            {canClear && (
              <button
                type="button"
                id="clear-chat-button"
                onClick={onClear}
                disabled={isLoading}
                title="Clear chat"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-200/70 hover:text-rose-600 transition-colors disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Clear chat</span>
              </button>
            )}

            {/* Send Button */}
            <button
              type="submit"
              id="send-chat-button"
              disabled={isLoading || isBlank}
              title={isBlank ? "Type a message" : "Send message"}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-all ${
                isLoading || isBlank
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 active:scale-95"
              }`}
            >
              <SendHorizontal className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span>Press Enter to send</span>
            {isListening && (
              <span className="text-rose-600 font-semibold animate-pulse flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-rose-600" /> Listening ({selectedLanguage})... Speak now
              </span>
            )}
          </div>
          <span>Language: <strong className="text-slate-600">{selectedLanguage}</strong></span>
        </div>
      </form>
    </div>
  );
};
