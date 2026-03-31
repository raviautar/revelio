"use client";

import { motion } from "framer-motion";
import type { ConcludeStatus } from "@/types/session";

const MIN_MESSAGES = 5;

interface MagicButtonProps {
  status: ConcludeStatus;
  userMessageCount: number;
  onClick: () => void;
}

export function MagicButton({
  status,
  userMessageCount,
  onClick,
}: MagicButtonProps) {
  const remaining = Math.max(0, MIN_MESSAGES - userMessageCount);
  const hasEnoughReflections = userMessageCount >= MIN_MESSAGES;
  const isDisabled =
    status === "preparing" ||
    (status === "locked" && !hasEnoughReflections);
  const showActiveChrome =
    status === "ready" || (status === "locked" && hasEnoughReflections);

  return (
    <motion.button
      type="button"
      disabled={isDisabled}
      onClick={() => {
        if (navigator.vibrate) navigator.vibrate(12);
        onClick();
      }}
      className={`relative overflow-hidden rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
        showActiveChrome
          ? "border-primary/50 bg-primary/15 text-primary shadow-[0_0_20px_var(--primary-glow)]"
          : status === "preparing"
            ? "border-muted/25 bg-surface/60 text-muted"
            : "border-muted/25 bg-surface/60 text-foreground disabled:pointer-events-none disabled:opacity-40"
      }`}
      whileTap={showActiveChrome ? { scale: 0.95 } : undefined}
    >
      {showActiveChrome && (
        <motion.span
          className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
      )}

      <span className="relative z-10">
        {status === "locked" && !hasEnoughReflections &&
          `${remaining} more reflection${remaining !== 1 ? "s" : ""}…`}
        {status === "preparing" && (
          <span className="flex items-center gap-1.5">
            <motion.span
              className="inline-block h-1.5 w-1.5 rounded-full bg-muted"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            Preparing your path…
          </span>
        )}
        {status === "ready" && "Continue your journey"}
        {status === "locked" && hasEnoughReflections && "Continue your journey"}
        {status === "idle" && "Conclude session"}
      </span>
    </motion.button>
  );
}
