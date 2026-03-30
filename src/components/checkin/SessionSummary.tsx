"use client";

import { motion } from "framer-motion";

interface SessionSummaryProps {
  mood: number;
  contextTags: string[];
  messageCount: number;
  guideSummary: string | null;
  onClose: () => void;
}

const MOOD_LABELS: Record<number, string> = {
  1: "You were going through a rough time",
  2: "You were carrying some weight",
  3: "You were in a reflective space",
  4: "You were feeling good",
  5: "You were feeling great",
};

function SummaryMarkdown({ text }: { text: string }) {
  const lines = text.trim().split("\n").filter(Boolean);
  return (
    <ul className="mt-3 list-none space-y-2.5 text-left text-sm leading-relaxed text-foreground/90">
      {lines.map((line, i) => {
        const bullet = line.replace(/^[-*]\s+/, "").trim();
        return (
          <li
            key={`${i}-${line.slice(0, 24)}`}
            className="relative pl-3.5 before:absolute before:left-0 before:top-[0.55em] before:h-1 before:w-1 before:rounded-full before:bg-primary/70"
          >
            {bullet}
          </li>
        );
      })}
    </ul>
  );
}

export function SessionSummary({
  mood,
  contextTags,
  messageCount,
  guideSummary,
  onClose,
}: SessionSummaryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="scrollable flex max-h-full flex-1 flex-col items-center px-6 py-4"
    >
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
        className="mb-6 flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 shadow-[0_0_40px_var(--primary-glow)]"
      >
        <motion.div
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="h-2.5 w-2.5 rounded-full bg-primary/80 shadow-[0_0_16px_var(--primary-glow)]"
        />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-1 text-center text-2xl font-semibold tracking-tight text-foreground"
      >
        Session complete
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mb-6 text-center text-sm text-muted"
      >
        {MOOD_LABELS[mood] ?? "You showed up for yourself"}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-6 w-full max-w-md rounded-2xl border border-muted/15 bg-surface/60 p-5"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-primary/90">
          From the Guide
        </p>
        {guideSummary ? (
          <SummaryMarkdown text={guideSummary} />
        ) : (
          <p className="mt-3 text-sm text-muted">
            A written snapshot could not be generated this time, but your session
            was still saved.
          </p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mb-8 w-full max-w-md rounded-2xl border border-muted/10 bg-surface/40 p-5"
      >
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Starting themes</span>
          <span>{contextTags.length}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {contextTags.length > 0 ? (
            contextTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-accent/10 px-2.5 py-1 text-xs text-accent"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-xs text-muted">None noted</span>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-muted">
          <span>Exchanges</span>
          <span>{Math.floor(messageCount / 2)}</span>
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        whileTap={{ scale: 0.97 }}
        type="button"
        onClick={onClose}
        className="mt-auto shrink-0 rounded-full bg-primary/20 px-8 py-3 text-sm font-medium text-primary transition-all active:scale-95"
      >
        Done
      </motion.button>
    </motion.div>
  );
}
