"use client";

import { motion } from "framer-motion";
import { HiOutlineBookOpen, HiOutlineSparkles } from "react-icons/hi2";
import { FocusChips } from "./FocusChips";

interface ChooseExperienceProps {
  focusAreas: string[];
  wisdomCompleted: boolean;
  meditationCompleted: boolean;
  onChooseWisdom: () => void;
  onChooseMeditation: () => void;
  onEnd: () => void;
}

const cardEase = [0.22, 1, 0.36, 1] as const;

function ExperienceCard({
  title,
  subtitle,
  icon,
  completed,
  gradientFrom,
  gradientTo,
  delay,
  onClick,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  completed: boolean;
  gradientFrom: string;
  gradientTo: string;
  delay: number;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: cardEase }}
      whileTap={{ scale: 0.97 }}
      onClick={() => {
        if (navigator.vibrate) navigator.vibrate(10);
        onClick();
      }}
      className={`relative w-full overflow-hidden rounded-2xl border border-muted/15 bg-surface/80 p-5 text-left backdrop-blur-sm transition-all hover:border-muted/30 ${gradientFrom} ${gradientTo}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br opacity-[0.07]" />
      <div className="relative z-10 flex items-start gap-4">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/5">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            {completed && (
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
                Revisit
              </span>
            )}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">{subtitle}</p>
        </div>
      </div>
    </motion.button>
  );
}

export function ChooseExperience({
  focusAreas,
  wisdomCompleted,
  meditationCompleted,
  onChooseWisdom,
  onChooseMeditation,
  onEnd,
}: ChooseExperienceProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-sm space-y-6"
      >
        <FocusChips areas={focusAreas} />

        <div className="space-y-3">
          <ExperienceCard
            title="The Wisdom"
            subtitle="A narrative crafted for where you are right now"
            icon={<HiOutlineBookOpen className="h-5 w-5 text-accent" />}
            completed={wisdomCompleted}
            gradientFrom="from-accent/5"
            gradientTo="to-transparent"
            delay={0.1}
            onClick={onChooseWisdom}
          />

          <ExperienceCard
            title="The Meditation"
            subtitle="A guided meditation to sit with what surfaced"
            icon={<HiOutlineSparkles className="h-5 w-5 text-primary" />}
            completed={meditationCompleted}
            gradientFrom="from-primary/5"
            gradientTo="to-transparent"
            delay={0.18}
            onClick={onChooseMeditation}
          />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <button
            type="button"
            onClick={onEnd}
            className="text-xs text-muted transition-colors hover:text-foreground"
          >
            End session
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
