"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const CONTEXT_OPTIONS = [
  "Work",
  "Relationships",
  "Health",
  "Family",
  "Finances",
  "Identity",
  "Purpose",
  "Anxiety",
  "Gratitude",
  "Creativity",
  "Loss",
  "Growth",
];

interface ContextChipsProps {
  onContinue: (tags: string[]) => void;
}

export function ContextChips({ onContinue }: ContextChipsProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [customText, setCustomText] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  const toggle = (tag: string) => {
    if (navigator.vibrate) navigator.vibrate(10);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const handleContinue = () => {
    const tags = [...selected];
    if (customText.trim()) tags.push(customText.trim());
    onContinue(tags);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
      className="flex flex-1 flex-col items-center justify-center px-6"
    >
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center text-2xl font-light text-foreground"
      >
        What&apos;s on your mind?
      </motion.h2>

      <div className="flex max-w-sm flex-wrap justify-center gap-2.5">
        {CONTEXT_OPTIONS.map((tag, i) => (
          <motion.button
            key={tag}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04, duration: 0.2 }}
            onClick={() => toggle(tag)}
            className={`rounded-full border px-4 py-2.5 text-sm transition-all active:scale-95 ${
              selected.has(tag)
                ? "border-primary bg-primary/15 text-primary shadow-[0_0_12px_var(--primary-glow)]"
                : "border-muted/30 bg-surface/60 text-foreground/80"
            }`}
          >
            {tag}
          </motion.button>
        ))}

        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: CONTEXT_OPTIONS.length * 0.04 }}
          onClick={() => setShowCustom(!showCustom)}
          className="rounded-full border border-dashed border-muted/40 bg-surface/30 px-4 py-2.5 text-sm text-muted transition-all active:scale-95"
        >
          Something else...
        </motion.button>
      </div>

      {showCustom && (
        <motion.input
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="What else is on your mind?"
          className="mt-4 w-full max-w-sm rounded-xl border border-muted/30 bg-surface/60 px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-primary/50 focus:outline-none"
          autoFocus
        />
      )}

      <motion.button
        initial={{ opacity: 0 }}
        animate={{
          opacity: selected.size > 0 || customText.trim() ? 1 : 0.3,
        }}
        onClick={handleContinue}
        disabled={selected.size === 0 && !customText.trim()}
        className="mt-8 rounded-full bg-primary/20 px-8 py-3 text-sm font-medium text-primary transition-all active:scale-95 disabled:cursor-not-allowed"
      >
        Continue
      </motion.button>
    </motion.div>
  );
}
