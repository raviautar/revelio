"use client";

import { motion } from "framer-motion";

interface SessionSummaryProps {
  mood: number;
  contextTags: string[];
  messageCount: number;
  onClose: () => void;
}

const MOOD_LABELS: Record<number, string> = {
  1: "You were going through a rough time",
  2: "You were carrying some weight",
  3: "You were in a reflective space",
  4: "You were feeling good",
  5: "You were feeling great",
};

export function SessionSummary({
  mood,
  contextTags,
  messageCount,
  onClose,
}: SessionSummaryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-1 flex-col items-center justify-center px-6"
    >
      {/* Gentle glow */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
        className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 shadow-[0_0_40px_var(--primary-glow)]"
      >
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="text-4xl"
        >
          ✨
        </motion.div>
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-2 text-center text-2xl font-light text-foreground"
      >
        Reflection saved
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-8 text-center text-sm text-muted"
      >
        {MOOD_LABELS[mood] ?? "You showed up for yourself"}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mb-10 w-full max-w-xs rounded-2xl border border-muted/10 bg-surface/60 p-5"
      >
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Topics explored</span>
          <span>{contextTags.length}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {contextTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-accent/10 px-2.5 py-1 text-xs text-accent"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-muted">
          <span>Exchanges</span>
          <span>{Math.floor(messageCount / 2)}</span>
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        whileTap={{ scale: 0.97 }}
        onClick={onClose}
        className="rounded-full bg-primary/20 px-8 py-3 text-sm font-medium text-primary transition-all active:scale-95"
      >
        Done
      </motion.button>
    </motion.div>
  );
}
