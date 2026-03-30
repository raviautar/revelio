"use client";

import { motion } from "framer-motion";

interface SessionForkProps {
  onSelect: (type: "quick" | "deep") => void;
}

export function SessionFork({ onSelect }: SessionForkProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
      className="flex flex-1 flex-col items-center justify-center gap-6 px-6"
    >
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4 text-center text-2xl font-light text-foreground"
      >
        How much time do you have?
      </motion.h2>

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          if (navigator.vibrate) navigator.vibrate(10);
          onSelect("quick");
        }}
        className="w-full max-w-xs rounded-2xl border border-muted/20 bg-surface p-6 text-left transition-all active:border-primary/40"
      >
        <div className="text-lg font-medium text-foreground">
          Quick reflection
        </div>
        <div className="mt-1 text-sm text-muted">
          A few questions, about a minute
        </div>
      </motion.button>

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          if (navigator.vibrate) navigator.vibrate(10);
          onSelect("deep");
        }}
        className="w-full max-w-xs rounded-2xl border border-accent/20 bg-gradient-to-br from-surface to-accent/5 p-6 text-left transition-all active:border-accent/40"
      >
        <div className="text-lg font-medium text-foreground">Go deeper</div>
        <div className="mt-1 text-sm text-muted">
          A guided conversation, 5-10 minutes
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <div className="h-1 w-1 rounded-full bg-accent" />
          <div className="h-1 w-1 rounded-full bg-accent/60" />
          <div className="h-1 w-1 rounded-full bg-accent/30" />
        </div>
      </motion.button>
    </motion.div>
  );
}
