"use client";

import { motion } from "framer-motion";
import type { SessionAction } from "@/types/session";

const MOOD_OPTIONS = [
  { value: 1, label: "1", desc: "Awful" },
  { value: 2, label: "2", desc: "Low" },
  { value: 3, label: "3", desc: "Okay" },
  { value: 4, label: "4", desc: "Good" },
  { value: 5, label: "5", desc: "Great" },
];

const FEELING_OPTIONS = [
  "Blissful",
  "Peaceful",
  "Introspective",
  "Seeking",
  "Confused",
  "Grounded",
];

interface PostSessionCheckInProps {
  postMood: number | null;
  postFeeling: string | null;
  dispatch: React.Dispatch<SessionAction>;
}

export function PostSessionCheckIn({
  postMood,
  postFeeling,
  dispatch,
}: PostSessionCheckInProps) {
  return (
    <div className="space-y-6">
      {/* Mood scale */}
      <div className="space-y-3">
        <p className="text-xs text-muted">How are you feeling now?</p>
        <div className="flex justify-between gap-2">
          {MOOD_OPTIONS.map((opt) => (
            <motion.button
              key={opt.value}
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(8);
                dispatch({ type: "SET_POST_MOOD", mood: opt.value });
              }}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl border py-2.5 transition-all ${
                postMood === opt.value
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-muted/15 bg-surface/40 text-muted hover:border-muted/30"
              }`}
            >
              <span className="text-sm font-semibold">{opt.label}</span>
              <span className="text-[10px]">{opt.desc}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Feeling labels */}
      <div className="space-y-3">
        <p className="text-xs text-muted">What word fits best?</p>
        <div className="grid grid-cols-3 gap-2">
          {FEELING_OPTIONS.map((feeling) => (
            <motion.button
              key={feeling}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(8);
                dispatch({ type: "SET_POST_FEELING", feeling });
              }}
              className={`rounded-xl border py-2.5 text-xs font-medium transition-all ${
                postFeeling === feeling
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-muted/15 bg-surface/40 text-muted hover:border-muted/30"
              }`}
            >
              {feeling}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
