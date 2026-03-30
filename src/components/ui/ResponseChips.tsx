"use client";

import { motion, AnimatePresence } from "framer-motion";

interface ResponseChipsProps {
  chips: string[];
  onSelect: (chip: string) => void;
  visible: boolean;
}

export function ResponseChips({ chips, onSelect, visible }: ResponseChipsProps) {
  return (
    <AnimatePresence>
      {visible && chips.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="flex flex-wrap gap-2 px-4 pb-2"
        >
          {chips.map((chip, i) => (
            <motion.button
              key={chip}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06, duration: 0.15 }}
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(10);
                onSelect(chip);
              }}
              className="rounded-full border border-muted/40 bg-surface/80 px-4 py-2 text-sm text-foreground transition-all active:scale-95 active:border-primary active:bg-primary/10"
            >
              {chip}
            </motion.button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
