"use client";

import { motion } from "framer-motion";

interface SessionTakeawayProps {
  takeaway: string | null;
  loading: boolean;
}

export function SessionTakeaway({ takeaway, loading }: SessionTakeawayProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-6">
        <motion.div
          className="h-2 w-2 rounded-full bg-muted/40"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      </div>
    );
  }

  if (!takeaway) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-muted/15 bg-surface/60 p-5"
    >
      <p className="text-sm leading-relaxed text-foreground/90">{takeaway}</p>
    </motion.div>
  );
}
