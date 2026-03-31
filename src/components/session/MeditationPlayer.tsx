"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  HiOutlinePlay,
  HiOutlinePause,
  HiOutlineXMark,
} from "react-icons/hi2";
import { NebulaBackground } from "./NebulaBackground";
import { TypingIndicator } from "@/components/ui/TypingIndicator";
import type { SessionAction } from "@/types/session";

interface MeditationPlayerProps {
  mood: number;
  calmness: number;
  contextTags: string[];
  focusAreas: string[];
  guideSummary: string | null;
  guideMessages: Array<{ role: string; content: string }>;
  wisdomContent: string | null;
  meditationContent: string | null;
  wisdomCompleted: boolean;
  dispatch: React.Dispatch<SessionAction>;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function MeditationPlayer({
  mood,
  calmness,
  contextTags,
  focusAreas,
  guideSummary,
  guideMessages,
  wisdomContent,
  meditationContent,
  wisdomCompleted,
  dispatch,
}: MeditationPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [loading, setLoading] = useState(!meditationContent);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [settlingIn, setSettlingIn] = useState(true);
  const [showChoices, setShowChoices] = useState(false);
  const startTimeRef = useRef(Date.now());

  // Fetch meditation content
  useEffect(() => {
    if (meditationContent) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/session/meditation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mood,
            calmness,
            contextTags,
            messages: guideMessages,
            summary: guideSummary ?? "",
            focusAreas,
            wisdomContent: wisdomContent ?? undefined,
          }),
        });
        if (!res.ok) throw new Error("Meditation generation failed");
        const data = (await res.json()) as {
          content: string;
          estimatedDuration: number;
        };
        if (cancelled) return;
        dispatch({ type: "SET_MEDITATION_CONTENT", content: data.content });
      } catch (e) {
        console.error("Failed to fetch meditation:", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [meditationContent, mood, calmness, contextTags, guideMessages, guideSummary, focusAreas, wisdomContent, dispatch]);

  // Fetch audio once content is ready
  useEffect(() => {
    if (!meditationContent || audioUrl || audioLoading) return;
    setAudioLoading(true);

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/session/meditation/audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: meditationContent }),
        });
        if (!res.ok) throw new Error("Audio generation failed");
        const blob = await res.blob();
        if (cancelled) return;
        setAudioUrl(URL.createObjectURL(blob));
      } catch (e) {
        console.error("Failed to fetch meditation audio:", e);
      } finally {
        if (!cancelled) setAudioLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [meditationContent, audioUrl, audioLoading]);

  // Settling in timer
  useEffect(() => {
    const timer = setTimeout(() => setSettlingIn(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Audio event listeners
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onTimeUpdate = () => setCurrentTime(el.currentTime);
    const onLoaded = () => setDuration(el.duration);
    const onEnded = () => {
      setPlaying(false);
      handleFinish();
    };

    el.addEventListener("timeupdate", onTimeUpdate);
    el.addEventListener("loadedmetadata", onLoaded);
    el.addEventListener("ended", onEnded);
    return () => {
      el.removeEventListener("timeupdate", onTimeUpdate);
      el.removeEventListener("loadedmetadata", onLoaded);
      el.removeEventListener("ended", onEnded);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl]);

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.play();
    }
    setPlaying(!playing);
  }, [playing]);

  const handleFinish = useCallback(() => {
    const elapsed = Math.round((Date.now() - startTimeRef.current) / 1000);
    dispatch({ type: "SET_MEDITATION_DURATION", seconds: elapsed });
    dispatch({ type: "COMPLETE_MEDITATION" });
    setShowChoices(true);
  }, [dispatch]);

  const handleClose = useCallback(() => {
    audioRef.current?.pause();
    handleFinish();
  }, [handleFinish]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
    >
      <NebulaBackground />

      {audioUrl && <audio ref={audioRef} src={audioUrl} preload="auto" />}

      {/* Close button */}
      <button
        type="button"
        onClick={handleClose}
        className="absolute right-4 top-4 z-10 rounded-full p-2 text-muted/50 transition-colors hover:text-foreground pt-safe"
      >
        <HiOutlineXMark className="h-6 w-6" />
      </button>

      {/* Loading */}
      {(loading || audioLoading) && !showChoices && (
        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="rounded-2xl bg-surface/50 px-4 py-3 backdrop-blur-sm">
            <TypingIndicator />
          </div>
          <p className="text-xs text-muted/60">
            {loading ? "Preparing your meditation…" : "Loading audio…"}
          </p>
        </div>
      )}

      {/* Settling in text */}
      {!loading && !audioLoading && settlingIn && !showChoices && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="relative z-10 text-sm text-muted/60"
        >
          Settling in…
        </motion.p>
      )}

      {/* Play controls */}
      {!loading && audioUrl && !settlingIn && !showChoices && (
        <div className="relative z-10 flex flex-col items-center gap-6">
          <motion.button
            type="button"
            onClick={togglePlay}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex h-20 w-20 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary backdrop-blur-sm transition-all hover:bg-primary/20"
          >
            {playing ? (
              <HiOutlinePause className="h-8 w-8" />
            ) : (
              <HiOutlinePlay className="ml-1 h-8 w-8" />
            )}
          </motion.button>

          <p className="font-mono text-sm text-muted/50">
            {formatTime(currentTime)} / {formatTime(duration || 0)}
          </p>
        </div>
      )}

      {/* After meditation choices */}
      {showChoices && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-xs space-y-3 px-6"
        >
          <p className="mb-6 text-center text-sm text-foreground/80">
            Take a moment before moving on.
          </p>
          <button
            type="button"
            onClick={() => dispatch({ type: "RETURN_TO_GUIDE" })}
            className="w-full rounded-xl border border-accent/20 bg-accent/10 py-3 text-sm font-medium text-accent transition-all active:scale-[0.98]"
          >
            Return to The Guide
          </button>
          {!wisdomCompleted && (
            <button
              type="button"
              onClick={() => dispatch({ type: "CHOOSE_WISDOM" })}
              className="w-full rounded-xl border border-primary/20 bg-primary/10 py-3 text-sm font-medium text-primary transition-all active:scale-[0.98]"
            >
              Explore The Wisdom
            </button>
          )}
          <button
            type="button"
            onClick={() => dispatch({ type: "CHOOSE_END" })}
            className="w-full py-2.5 text-xs text-muted transition-colors hover:text-foreground"
          >
            End session
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
