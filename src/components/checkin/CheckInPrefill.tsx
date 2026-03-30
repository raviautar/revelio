"use client";

import { useState, type ReactNode } from "react";
import type { IconType } from "react-icons";
import { motion } from "framer-motion";
import {
  HiOutlineArrowRight,
  HiOutlineBanknotes,
  HiOutlineBriefcase,
  HiOutlineChatBubbleLeftRight,
  HiOutlineFaceSmile,
  HiOutlineHeart,
  HiOutlineHome,
  HiOutlineSparkles,
  HiOutlineUserGroup,
} from "react-icons/hi2";

const FEELING_STEPS = [
  { value: 1, label: "Awful" },
  { value: 2, label: "Low" },
  { value: 3, label: "Okay" },
  { value: 4, label: "Good" },
  { value: 5, label: "Great" },
] as const;

const DEFAULT_CALMNESS = 3;

const MIND_CATEGORIES = [
  { id: "Work" as const, icon: HiOutlineBriefcase },
  { id: "Relationships" as const, icon: HiOutlineUserGroup },
  { id: "Health" as const, icon: HiOutlineHeart },
  { id: "Family" as const, icon: HiOutlineHome },
  { id: "Inner life" as const, icon: HiOutlineSparkles },
  { id: "Money" as const, icon: HiOutlineBanknotes },
];

const MOOD_GRADIENTS: Record<number, string> = {
  1: "from-[#2a1a3e] via-background to-background",
  2: "from-[#1a1a3e] via-background to-background",
  3: "from-[#121830] via-background to-background",
  4: "from-[#0a2a2a] via-background to-background",
  5: "from-[#0a2e24] via-background to-background",
};

interface CheckInPrefillProps {
  onContinue: (payload: {
    mood: number;
    calmness: number;
    contextTags: string[];
  }) => void;
  onSkip: () => void;
}

function SectionCard({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-white/[0.07] bg-surface/45 p-5 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/[0.04] backdrop-blur-md"
    >
      {children}
    </motion.section>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  hint,
}: {
  icon: IconType;
  title: string;
  hint?: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/18 to-accent/12 text-primary shadow-[0_0_24px_var(--primary-glow)]">
        <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
      </div>
      <div className="min-w-0 pt-0.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        {hint ? (
          <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}

function ScaleRow({
  title,
  hint,
  icon,
  steps,
  selected,
  onSelect,
  delay,
}: {
  title: string;
  hint?: string;
  icon: IconType;
  steps: readonly { value: number; label: string }[];
  selected: number | null;
  onSelect: (v: number) => void;
  delay: number;
}) {
  return (
    <SectionCard delay={delay}>
      <SectionHeader icon={icon} title={title} hint={hint} />
      <div
        role="radiogroup"
        aria-label={title}
        className="flex w-full gap-1 rounded-2xl bg-black/25 p-1 ring-1 ring-inset ring-white/[0.06]"
      >
        {steps.map((s) => {
          const isOn = selected === s.value;
          return (
            <button
              key={s.value}
              type="button"
              role="radio"
              aria-checked={isOn}
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(12);
                onSelect(s.value);
              }}
              className={`min-w-0 flex-1 rounded-xl px-1 py-2.5 text-center text-[10px] font-semibold uppercase tracking-wide transition-all duration-200 sm:text-[11px] ${
                isOn
                  ? "bg-primary text-[#060714] shadow-[0_0_20px_var(--primary-glow)]"
                  : "text-muted hover:bg-white/[0.04] hover:text-foreground/90"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
}

export function CheckInPrefill({ onContinue, onSkip }: CheckInPrefillProps) {
  const [mood, setMood] = useState<number | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [openText, setOpenText] = useState("");

  const canContinue =
    mood !== null && (category !== null || openText.trim().length > 0);

  const handleContinue = () => {
    if (!canContinue || mood === null) return;
    const tags: string[] = [];
    if (category) tags.push(category);
    const t = openText.trim();
    if (t) tags.push(t);
    onContinue({
      mood,
      calmness: DEFAULT_CALMNESS,
      contextTags: tags,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
      className={`relative flex min-h-0 flex-1 flex-col bg-gradient-to-b px-4 pb-6 pt-1 sm:px-5 ${
        mood ? MOOD_GRADIENTS[mood] : "from-surface/25 via-background to-background"
      } transition-all duration-700`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,var(--accent-glow),transparent)] opacity-40"
        aria-hidden
      />

      <div className="relative mx-auto flex w-full max-w-md flex-shrink-0 flex-row items-start justify-between gap-3 pb-3 pt-2">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="min-w-0 flex-1"
        >
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-primary/90">
            Check-in
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-[1.65rem] sm:leading-tight">
            Before we begin
          </h2>
          <p className="mt-1.5 max-w-[260px] text-sm leading-snug text-muted">
            A few taps help the guide meet you where you are.
          </p>
        </motion.div>
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.08, duration: 0.3 }}
          onClick={() => {
            if (navigator.vibrate) navigator.vibrate(8);
            onSkip();
          }}
          className="group flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.08] bg-surface/50 px-3.5 py-2 text-xs font-medium text-muted ring-1 ring-inset ring-white/[0.04] backdrop-blur-sm transition-colors hover:border-primary/25 hover:text-foreground active:scale-[0.98]"
        >
          Skip
          <HiOutlineArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2}
            aria-hidden
          />
        </motion.button>
      </div>

      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col gap-5 overflow-y-auto overscroll-contain pb-2">
        <ScaleRow
          title="How are you feeling?"
          icon={HiOutlineFaceSmile}
          steps={FEELING_STEPS}
          selected={mood}
          onSelect={setMood}
          delay={0.06}
        />

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-white/[0.07] bg-surface/45 p-5 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/[0.04] backdrop-blur-md"
        >
          <SectionHeader
            icon={HiOutlineChatBubbleLeftRight}
            title={"What's on your mind?"}
          />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MIND_CATEGORIES.map(({ id, icon: CatIcon }) => {
              const isOn = category === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(10);
                    setCategory(isOn ? null : id);
                  }}
                  className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-3.5 text-center transition-all duration-200 active:scale-[0.98] ${
                    isOn
                      ? "border-primary/50 bg-primary/12 text-primary shadow-[0_0_20px_var(--primary-glow)]"
                      : "border-white/[0.06] bg-black/20 text-foreground/85 hover:border-white/10 hover:bg-white/[0.03]"
                  }`}
                >
                  <CatIcon
                    className={`h-5 w-5 ${isOn ? "text-primary" : "text-muted"}`}
                    strokeWidth={1.5}
                    aria-hidden
                  />
                  <span className="text-xs font-medium leading-tight">{id}</span>
                </button>
              );
            })}
          </div>
          <label className="mt-4 block">
            <span className="sr-only">Describe in your own words</span>
            <textarea
              value={openText}
              onChange={(e) => setOpenText(e.target.value)}
              placeholder="Or write freely…"
              rows={3}
              className="w-full resize-none rounded-xl border border-white/[0.08] bg-black/25 px-4 py-3 text-sm text-foreground placeholder:text-muted/55 focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </label>
        </motion.section>
      </div>

      <div className="relative mx-auto mt-3 w-full max-w-md flex-shrink-0">
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.35 }}
          onClick={handleContinue}
          disabled={!canContinue}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-semibold text-[#060714] shadow-[0_0_32px_var(--primary-glow)] transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-primary/25 disabled:text-[#060714]/40 disabled:shadow-none"
        >
          Continue
          <HiOutlineArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden />
        </motion.button>
      </div>
    </motion.div>
  );
}
