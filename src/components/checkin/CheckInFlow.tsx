"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { ProgressDots } from "./ProgressDots";
import { CheckInPrefill } from "./CheckInPrefill";
import { GuidedConversation } from "./GuidedConversation";
import { SessionSummary } from "./SessionSummary";

type Step = "prefill" | "conversation" | "summary";

const CHECKIN_GREETING_NAME = "Ravi";

const DEFAULT_SESSION_TYPE = "deep" as const;

interface CheckInData {
  mood: number | null;
  calmness: number | null;
  contextTags: string[];
  messages: Array<{ role: string; content: string }>;
  guideSummary: string | null;
}

export function CheckInFlow() {
  const [step, setStep] = useState<Step>("prefill");
  const [data, setData] = useState<CheckInData>({
    mood: null,
    calmness: null,
    contextTags: [],
    messages: [],
    guideSummary: null,
  });
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const handlePrefillContinue = useCallback(
    (payload: { mood: number; calmness: number; contextTags: string[] }) => {
      setData((prev) => ({
        ...prev,
        mood: payload.mood,
        calmness: payload.calmness,
        contextTags: payload.contextTags,
      }));
      setStep("conversation");
    },
    []
  );

  const handleConversationComplete = useCallback(
    async (messages: Array<{ role: string; content: string }>) => {
      const snap = { ...dataRef.current, messages };
      let guideSummary: string | null = null;
      try {
        const res = await fetch("/api/checkin/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mood: snap.mood,
            calmness: snap.calmness,
            contextTags: snap.contextTags,
            sessionType: DEFAULT_SESSION_TYPE,
            messages,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as { guideSummary?: string | null };
          if (typeof json.guideSummary === "string" && json.guideSummary.trim())
            guideSummary = json.guideSummary.trim();
        }
      } catch (e) {
        console.error("Failed to save check-in:", e);
      }
      setData({ ...snap, guideSummary });
      setStep("summary");
    },
    []
  );

  const handleClose = useCallback(() => {
    setData({
      mood: null,
      calmness: null,
      contextTags: [],
      messages: [],
      guideSummary: null,
    });
    setStep("prefill");
  }, []);

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex-shrink-0 px-6 pt-safe">
        <div className="flex items-center justify-between pt-4 pb-1">
          <h1 className="min-w-0 text-lg leading-[1.2] tracking-[-0.02em] sm:text-xl">
            <span className="font-normal text-muted">Hello,</span>{" "}
            <span className="font-semibold text-foreground">
              {CHECKIN_GREETING_NAME}
            </span>
          </h1>
          {step !== "summary" && <ProgressDots currentStep={step} />}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === "prefill" && (
          <CheckInPrefill
            key="prefill"
            onContinue={handlePrefillContinue}
            onSkip={() =>
              handlePrefillContinue({
                mood: 3,
                calmness: 3,
                contextTags: [],
              })
            }
          />
        )}

        {step === "conversation" && data.mood != null && data.calmness != null && (
          <GuidedConversation
            key="conversation"
            mood={data.mood}
            calmness={data.calmness}
            contextTags={data.contextTags}
            onComplete={handleConversationComplete}
          />
        )}

        {step === "summary" && data.mood != null && (
          <SessionSummary
            key="summary"
            mood={data.mood}
            contextTags={data.contextTags}
            messageCount={data.messages.length}
            guideSummary={data.guideSummary}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
