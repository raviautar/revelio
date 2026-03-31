"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineXMark, HiOutlineChevronUp } from "react-icons/hi2";
import type { SessionAction } from "@/types/session";

interface FollowUpBoxProps {
  items: string[];
  dispatch: React.Dispatch<SessionAction>;
}

export function FollowUpBox({ items, dispatch }: FollowUpBoxProps) {
  const [expanded, setExpanded] = useState(false);

  if (items.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed right-4 bottom-24 left-4 z-40 sm:left-auto sm:w-80"
    >
      {/* Collapsed pill */}
      {!expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="flex w-full items-center gap-2 rounded-full border border-accent/25 bg-surface/95 px-4 py-2.5 backdrop-blur-sm transition-all hover:border-accent/40"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent/20 text-[10px] font-bold text-accent">
            {items.length}
          </span>
          <span className="flex-1 truncate text-left text-xs text-foreground">
            Follow-up items
          </span>
          <HiOutlineChevronUp className="h-3.5 w-3.5 text-muted" />
        </button>
      )}

      {/* Expanded panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="rounded-2xl border border-accent/20 bg-surface/95 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between border-b border-muted/10 px-4 py-2.5">
              <span className="text-xs font-medium text-foreground">
                Follow-up items ({items.length})
              </span>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="text-muted transition-colors hover:text-foreground"
              >
                <HiOutlineChevronUp className="h-4 w-4 rotate-180" />
              </button>
            </div>
            <div className="max-h-48 space-y-1 overflow-y-auto p-2">
              {items.map((item, i) => (
                <motion.div
                  key={`${i}-${item.slice(0, 20)}`}
                  layout
                  className="group flex items-start gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/5"
                >
                  <p className="flex-1 text-xs leading-relaxed text-muted">
                    {item}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: "REMOVE_FOLLOWUP", index: i })
                    }
                    className="mt-0.5 flex-shrink-0 text-muted/50 transition-colors hover:text-danger"
                  >
                    <HiOutlineXMark className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
