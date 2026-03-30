"use client";

import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { ProgressDots } from "./ProgressDots";
import { MoodSelector } from "./MoodSelector";
import { ContextChips } from "./ContextChips";
import { SessionFork } from "./SessionFork";
import { GuidedConversation } from "./GuidedConversation";
import { SessionSummary } from "./SessionSummary";

type Step = "mood" | "context" | "fork" | "conversation" | "summary";

interface CheckInData {
  mood: number | null;
  contextTags: string[];
  sessionType: "quick" | "deep" | null;
  messages: Array<{ role: string; content: string }>;
}

export function CheckInFlow() {
  const [step, setStep] = useState<Step>("mood");
  const [data, setData] = useState<CheckInData>({
    mood: null,
    contextTags: [],
    sessionType: null,
    messages: [],
  });

  const handleMoodSelect = useCallback((mood: number) => {
    setData((prev) => ({ ...prev, mood }));
    setStep("context");
  }, []);

  const handleContextContinue = useCallback((tags: string[]) => {
    setData((prev) => ({ ...prev, contextTags: tags }));
    setStep("fork");
  }, []);

  const handleSessionSelect = useCallback((type: "quick" | "deep") => {
    setData((prev) => ({ ...prev, sessionType: type }));
    setStep("conversation");
  }, []);

  const handleConversationComplete = useCallback(
    async (messages: Array<{ role: string; content: string }>) => {
      setData((prev) => ({ ...prev, messages }));
      setStep("summary");

      // Save to Supabase in the background
      try {
        await fetch("/api/checkin/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mood: data.mood,
            contextTags: data.contextTags,
            sessionType: data.sessionType,
            messages,
          }),
        });
      } catch (e) {
        console.error("Failed to save check-in:", e);
      }
    },
    [data.mood, data.contextTags, data.sessionType]
  );

  const handleClose = useCallback(() => {
    // Reset for a new check-in
    setData({ mood: null, contextTags: [], sessionType: null, messages: [] });
    setStep("mood");
  }, []);

  // Time-aware greeting
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Header */}
      <div className="flex-shrink-0 px-6 pt-safe">
        <div className="flex items-center justify-between pt-4 pb-1">
          <h1 className="font-mono text-xs uppercase tracking-widest text-muted">
            {greeting}
          </h1>
          {step !== "summary" && <ProgressDots currentStep={step} />}
        </div>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {step === "mood" && (
          <MoodSelector key="mood" onSelect={handleMoodSelect} />
        )}

        {step === "context" && (
          <ContextChips key="context" onContinue={handleContextContinue} />
        )}

        {step === "fork" && (
          <SessionFork key="fork" onSelect={handleSessionSelect} />
        )}

        {step === "conversation" && data.mood && data.sessionType && (
          <GuidedConversation
            key="conversation"
            mood={data.mood}
            contextTags={data.contextTags}
            sessionType={data.sessionType}
            onComplete={handleConversationComplete}
          />
        )}

        {step === "summary" && data.mood && (
          <SessionSummary
            key="summary"
            mood={data.mood}
            contextTags={data.contextTags}
            messageCount={data.messages.length}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
