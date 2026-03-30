"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const MOODS = [
  { value: 1, emoji: "😞", label: "Awful" },
  { value: 2, emoji: "😔", label: "Low" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "😊", label: "Good" },
  { value: 5, emoji: "🤩", label: "Great" },
];

const MOOD_GRADIENTS: Record<number, string> = {
  1: "from-[#2a1a3e] to-background",
  2: "from-[#1a1a3e] to-background",
  3: "from-[#121830] to-background",
  4: "from-[#0a2a2a] to-background",
  5: "from-[#0a2e24] to-background",
};

interface MoodSelectorProps {
  onSelect: (mood: number) => void;
}

export function MoodSelector({ onSelect }: MoodSelectorProps) {
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (value: number) => {
    if (navigator.vibrate) navigator.vibrate(15);
    setSelected(value);
    setTimeout(() => onSelect(value), 500);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
      className={`flex flex-1 flex-col items-center justify-center px-6 bg-gradient-to-b ${
        selected ? MOOD_GRADIENTS[selected] : "from-surface/20 to-background"
      } transition-all duration-700`}
    >
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-12 text-center text-2xl font-light text-foreground"
      >
        How are you feeling?
      </motion.h2>

      <div className="flex items-center gap-4">
        {MOODS.map((mood, i) => (
          <motion.button
            key={mood.value}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.06 }}
            onClick={() => handleSelect(mood.value)}
            className="flex flex-col items-center gap-2"
          >
            <motion.div
              animate={{
                scale: selected === mood.value ? 1.3 : selected ? 0.85 : 1,
                opacity: selected && selected !== mood.value ? 0.3 : 1,
              }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className={`flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
                selected === mood.value
                  ? "bg-primary/20 ring-2 ring-primary shadow-[0_0_20px_var(--primary-glow)]"
                  : "bg-surface"
              }`}
            >
              {mood.emoji}
            </motion.div>
            <motion.span
              animate={{
                opacity: selected === mood.value ? 1 : selected ? 0 : 0.6,
              }}
              className="text-xs text-muted"
            >
              {mood.label}
            </motion.span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
