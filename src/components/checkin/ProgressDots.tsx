"use client";

import { motion } from "framer-motion";

const STEPS = ["mood", "context", "fork", "conversation", "summary"] as const;

interface ProgressDotsProps {
  currentStep: (typeof STEPS)[number];
}

export function ProgressDots({ currentStep }: ProgressDotsProps) {
  const currentIndex = STEPS.indexOf(currentStep);

  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {STEPS.map((step, i) => (
        <motion.div
          key={step}
          className="h-1.5 rounded-full"
          animate={{
            width: i === currentIndex ? 24 : 6,
            backgroundColor:
              i <= currentIndex
                ? "var(--primary)"
                : "var(--muted)",
            opacity: i <= currentIndex ? 1 : 0.4,
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}
