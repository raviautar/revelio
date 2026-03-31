"use client";

import {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { UIMessage } from "ai";
import { motion } from "framer-motion";
import { ChatBubble } from "@/components/ui/ChatBubble";
import { TypingIndicator } from "@/components/ui/TypingIndicator";
import { ResponseChips } from "@/components/ui/ResponseChips";
import { MagicButton } from "@/components/ui/MagicButton";
import { VoiceButton } from "./VoiceButton";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { buildFallbackOpening } from "@/lib/opening-prompt";
import type { ConcludeStatus } from "@/types/session";

export interface GuideHandle {
  injectFollowUp: (items: string[]) => void;
  getMessages: () => Array<{ role: string; content: string }>;
}

interface GuidedConversationProps {
  mood: number;
  calmness: number;
  contextTags: string[];
  concludeStatus: ConcludeStatus;
  onConclude: (messages: Array<{ role: string; content: string }>) => void;
  onUserMessageCountChange?: (count: number) => void;
}

function parseChips(text: string): { cleanText: string; chips: string[] } {
  const chipMatch = text.match(/\[CHIPS:\s*(.+?)\]/);
  if (!chipMatch) return { cleanText: text, chips: [] };

  const cleanText = text.replace(/\[CHIPS:\s*.+?\]/, "").trim();
  const chips = chipMatch[1]
    .split("|")
    .map((c) => c.trim().replace(/^["']|["']$/g, ""));
  return { cleanText, chips };
}

function messagesToPayload(
  messages: UIMessage[]
): Array<{ role: string; content: string }> {
  return messages.map((m) => {
    const textPart = m.parts?.find((p) => p.type === "text");
    return {
      role: m.role,
      content: textPart?.type === "text" ? textPart.text : "",
    };
  });
}

const GuidedChatSession = forwardRef<
  GuideHandle,
  {
    mood: number;
    calmness: number;
    contextTags: string[];
    openingText: string;
    concludeStatus: ConcludeStatus;
    onConclude: (messages: Array<{ role: string; content: string }>) => void;
    onUserMessageCountChange?: (count: number) => void;
  }
>(function GuidedChatSession(
  {
    mood,
    calmness,
    contextTags,
    openingText,
    concludeStatus,
    onConclude,
    onUserMessageCountChange,
  },
  ref
) {
  const openingIdRef = useRef(`guide-opening-${crypto.randomUUID()}`);
  const openingMessage = useMemo(
    () =>
      ({
        id: openingIdRef.current,
        role: "assistant" as const,
        parts: [{ type: "text" as const, text: openingText }],
      }) satisfies UIMessage,
    [openingText]
  );

  const [input, setInput] = useState("");
  const [currentChips, setCurrentChips] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat/checkin",
        body: { mood, calmness, contextTags },
      }),
    [mood, calmness, contextTags]
  );

  const { messages, sendMessage, status } = useChat<UIMessage>({
    transport,
    messages: [openingMessage],
  });

  const isStreaming = status === "streaming" || status === "submitted";

  // Track user message count
  const userMessageCount = useMemo(
    () => messages.filter((m) => m.role === "user").length,
    [messages]
  );

  useEffect(() => {
    onUserMessageCountChange?.(userMessageCount);
  }, [userMessageCount, onUserMessageCountChange]);

  // Expose imperative handle for follow-up injection
  useImperativeHandle(ref, () => ({
    injectFollowUp(items: string[]) {
      if (items.length === 0) return;
      const text = `I'd like to explore these further: ${items.join(", ")}`;
      sendMessage({ text });
    },
    getMessages() {
      return messagesToPayload(messages);
    },
  }));

  const voice = useVoiceInput();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  useEffect(() => {
    if (isStreaming) return;
    const lastAssistant = [...messages]
      .reverse()
      .find((m) => m.role === "assistant");
    if (!lastAssistant) return;

    const textPart = lastAssistant.parts?.find((p) => p.type === "text");
    if (!textPart || textPart.type !== "text") return;

    const { chips } = parseChips(textPart.text);
    setCurrentChips(chips);
  }, [messages, isStreaming]);

  useEffect(() => {
    if (voice.transcript) {
      setInput(voice.transcript);
    }
  }, [voice.transcript]);

  const handleSend = useCallback(
    (text?: string) => {
      const messageText = text ?? input;
      if (!messageText.trim() || isStreaming) return;

      sendMessage({ text: messageText.trim() });
      setInput("");
      setCurrentChips([]);

      if (voice.isListening) voice.stopListening();
    },
    [input, isStreaming, sendMessage, voice]
  );

  const handleChipSelect = useCallback(
    (chip: string) => {
      handleSend(chip);
    },
    [handleSend]
  );

  const handleConclude = useCallback(() => {
    onConclude(messagesToPayload(messages));
  }, [messages, onConclude]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-muted/10 bg-background/90 px-4 py-2.5 backdrop-blur-sm">
        <span className="text-xs font-medium text-muted">The Guide</span>
        <MagicButton
          status={concludeStatus}
          userMessageCount={userMessageCount}
          onClick={handleConclude}
        />
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="scrollable flex-1 space-y-3 px-4 py-4">
        {messages.map((message) => {
          const textPart = message.parts?.find((p) => p.type === "text");
          if (!textPart || textPart.type !== "text") return null;

          const displayText =
            message.role === "assistant"
              ? parseChips(textPart.text).cleanText
              : textPart.text;

          if (!displayText) return null;

          return (
            <ChatBubble
              key={message.id}
              role={message.role as "user" | "assistant"}
            >
              {displayText}
            </ChatBubble>
          );
        })}

        {isStreaming && messages[messages.length - 1]?.role === "user" && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md bg-surface">
              <TypingIndicator />
            </div>
          </div>
        )}
      </div>

      <ResponseChips
        chips={currentChips}
        onSelect={handleChipSelect}
        visible={!isStreaming && currentChips.length > 0}
      />

      {/* Input */}
      <div className="border-t border-muted/10 bg-background/80 px-4 pb-safe pt-3 backdrop-blur-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <VoiceButton
            isListening={voice.isListening}
            isSupported={voice.isSupported}
            onToggle={() =>
              voice.isListening ? voice.stopListening() : voice.startListening()
            }
          />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share your thoughts..."
            className="flex-1 rounded-full border border-muted/20 bg-surface/60 px-4 py-2.5 text-sm text-foreground placeholder:text-muted/50 focus:border-primary/40 focus:outline-none"
          />
          <motion.button
            type="submit"
            disabled={!input.trim() || isStreaming}
            whileTap={{ scale: 0.9 }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary transition-opacity disabled:opacity-30"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12 7-7 7 7" />
              <path d="M12 19V5" />
            </svg>
          </motion.button>
        </form>
      </div>
    </div>
  );
});

export const GuidedConversation = forwardRef<
  GuideHandle,
  GuidedConversationProps
>(function GuidedConversation(
  {
    mood,
    calmness,
    contextTags,
    concludeStatus,
    onConclude,
    onUserMessageCountChange,
  },
  ref
) {
  const [openingText, setOpeningText] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/chat/checkin/opening", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mood, calmness, contextTags }),
        });
        const data = (await res.json()) as { opening?: unknown };
        const raw =
          typeof data.opening === "string" ? data.opening.trim() : "";
        if (cancelled) return;
        if (raw.length > 0) {
          setOpeningText(raw);
        } else {
          setOpeningText(
            buildFallbackOpening({ mood, calmness, contextTags })
          );
        }
      } catch {
        if (!cancelled) {
          setOpeningText(
            buildFallbackOpening({ mood, calmness, contextTags })
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mood, calmness, contextTags]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {openingText === null ? (
        <>
          <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-muted/10 bg-background/90 px-4 py-2.5 backdrop-blur-sm">
            <span className="text-xs font-medium text-muted">The Guide</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12">
            <div className="rounded-2xl rounded-bl-md bg-surface px-4 py-3">
              <TypingIndicator />
            </div>
            <p className="text-center text-xs text-muted">
              Finding a place to begin…
            </p>
          </div>
        </>
      ) : (
        <GuidedChatSession
          ref={ref}
          mood={mood}
          calmness={calmness}
          contextTags={contextTags}
          openingText={openingText}
          concludeStatus={concludeStatus}
          onConclude={onConclude}
          onUserMessageCountChange={onUserMessageCountChange}
        />
      )}
    </div>
  );
});
