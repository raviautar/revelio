"use client";

import { motion } from "framer-motion";

interface FocusChipsProps {
  areas: string[];
}

export function FocusChips({ areas }: FocusChipsProps) {
  if (areas.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">The Guide suggests focusing on:</p>
      <div className="flex flex-wrap gap-2">
        {areas.map((area, i) => (
          <motion.span
            key={area}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08, duration: 0.25 }}
            className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-medium text-accent"
          >
            {area}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
