"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  HiOutlinePlay,
  HiOutlinePause,
  HiOutlineSpeakerWave,
} from "react-icons/hi2";
import { TypingIndicator } from "@/components/ui/TypingIndicator";
import { FollowUpBox } from "./FollowUpBox";
import type { SessionAction } from "@/types/session";

interface WisdomViewProps {
  mood: number;
  calmness: number;
  contextTags: string[];
  focusAreas: string[];
  guideSummary: string | null;
  guideMessages: Array<{ role: string; content: string }>;
  wisdomContent: string | null;
  wisdomAudioUrl: string | null;
  followUpItems: string[];
  meditationCompleted: boolean;
  dispatch: React.Dispatch<SessionAction>;
}

function splitIntoSentences(text: string): string[] {
  return text.match(/[^.!?]+[.!?]+\s*/g) ?? [text];
}

function AudioPlayer({ audioUrl }: { audioUrl: string | null }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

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

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onTimeUpdate = () => {
      if (el.duration) setProgress(el.currentTime / el.duration);
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
    };

    el.addEventListener("timeupdate", onTimeUpdate);
    el.addEventListener("ended", onEnded);
    return () => {
      el.removeEventListener("timeupdate", onTimeUpdate);
      el.removeEventListener("ended", onEnded);
    };
  }, []);

  if (!audioUrl) return null;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-muted/15 bg-surface/60 px-3 py-2">
      <audio ref={audioRef} src={audioUrl} preload="auto" />
      <button
        type="button"
        onClick={togglePlay}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary transition-all hover:bg-primary/25"
      >
        {playing ? (
          <HiOutlinePause className="h-4 w-4" />
        ) : (
          <HiOutlinePlay className="ml-0.5 h-4 w-4" />
        )}
      </button>
      <div className="flex-1">
        <div className="h-1 overflow-hidden rounded-full bg-muted/20">
          <div
            className="h-full rounded-full bg-primary/60 transition-[width] duration-200"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
      <HiOutlineSpeakerWave className="h-3.5 w-3.5 text-muted/50" />
    </div>
  );
}

export function WisdomView({
  mood,
  calmness,
  contextTags,
  focusAreas,
  guideSummary,
  guideMessages,
  wisdomContent,
  wisdomAudioUrl,
  followUpItems,
  meditationCompleted,
  dispatch,
}: WisdomViewProps) {
  const [loading, setLoading] = useState(!wisdomContent);
  const [audioLoading, setAudioLoading] = useState(false);
  const [tappedIdx, setTappedIdx] = useState<number | null>(null);

  // Fetch wisdom content
  useEffect(() => {
    if (wisdomContent) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/session/wisdom", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mood,
            calmness,
            contextTags,
            messages: guideMessages,
            summary: guideSummary ?? "",
            focusAreas,
          }),
        });
        if (!res.ok) throw new Error("Wisdom generation failed");
        const data = (await res.json()) as { content: string };
        if (cancelled) return;
        dispatch({ type: "SET_WISDOM_CONTENT", content: data.content });
      } catch (e) {
        console.error("Failed to fetch wisdom:", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [wisdomContent, mood, calmness, contextTags, guideMessages, guideSummary, focusAreas, dispatch]);

  // Fetch audio once wisdom text exists and we do not already have a URL.
  // Do not put audioLoading in deps: setting it true re-ran the effect and the
  // prior effect's cleanup cancelled the in-flight request before it could finish.
  useEffect(() => {
    if (!wisdomContent || wisdomAudioUrl) return;

    let cancelled = false;
    setAudioLoading(true);

    (async () => {
      try {
        const res = await fetch("/api/session/wisdom/audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: wisdomContent }),
        });
        if (!res.ok) throw new Error("Audio generation failed");
        const data = (await res.json()) as { url?: string };
        if (cancelled || !data.url) return;
        dispatch({ type: "SET_WISDOM_AUDIO", url: data.url });
      } catch (e) {
        console.error("Failed to fetch wisdom audio:", e);
      } finally {
        if (!cancelled) setAudioLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [wisdomContent, wisdomAudioUrl, dispatch]);

  const handleSentenceTap = useCallback(
    (sentence: string, idx: number) => {
      if (navigator.vibrate) navigator.vibrate(8);
      dispatch({ type: "ADD_FOLLOWUP", sentence: sentence.trim() });
      setTappedIdx(idx);
      setTimeout(() => setTappedIdx(null), 600);
    },
    [dispatch]
  );

  const paragraphs = wisdomContent ? wisdomContent.split(/\n\n+/) : [];

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* Loading state */}
      {loading && !wisdomContent && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 py-12">
          <div className="rounded-2xl bg-surface px-4 py-3">
            <TypingIndicator />
          </div>
          <p className="text-center text-xs text-muted">
            Crafting something for you…
          </p>
        </div>
      )}

      {/* Content */}
      {wisdomContent && (
        <div className="scrollable min-h-0 flex-1 space-y-4 px-6 py-6">
          {/* Audio player */}
          <AudioPlayer audioUrl={wisdomAudioUrl} />
          {audioLoading && !wisdomAudioUrl && (
            <p className="text-center text-[10px] text-muted/50">
              Preparing audio…
            </p>
          )}

          {/* Paragraphs with sentence tapping */}
          {paragraphs.map((para, pi) => {
            const sentences = splitIntoSentences(para);
            const globalOffset = paragraphs
              .slice(0, pi)
              .reduce(
                (acc, p) => acc + splitIntoSentences(p).length,
                0
              );

            return (
              <motion.p
                key={pi}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: pi * 0.12,
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="text-sm leading-relaxed text-foreground/90"
              >
                {sentences.map((sentence, si) => {
                  const idx = globalOffset + si;
                  return (
                    <span
                      key={si}
                      onClick={() => handleSentenceTap(sentence, idx)}
                      className={`cursor-pointer rounded-sm transition-colors hover:bg-accent/10 ${
                        tappedIdx === idx ? "bg-accent/20" : ""
                      }`}
                    >
                      {sentence}
                    </span>
                  );
                })}
              </motion.p>
            );
          })}

          {/* After-wisdom choices */}
          <div className="space-y-2 pt-6 pb-8">
            {!meditationCompleted && (
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: "COMPLETE_WISDOM" });
                  dispatch({ type: "CHOOSE_MEDITATION" });
                }}
                className="w-full rounded-xl border border-primary/20 bg-primary/10 py-3 text-sm font-medium text-primary transition-all active:scale-[0.98]"
              >
                Continue to The Meditation
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                dispatch({ type: "COMPLETE_WISDOM" });
                dispatch({ type: "RETURN_TO_GUIDE" });
              }}
              className="w-full rounded-xl border border-accent/20 bg-accent/10 py-3 text-sm font-medium text-accent transition-all active:scale-[0.98]"
            >
              Explore with The Guide
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch({ type: "COMPLETE_WISDOM" });
                dispatch({ type: "CHOOSE_END" });
              }}
              className="w-full py-2.5 text-xs text-muted transition-colors hover:text-foreground"
            >
              End session
            </button>
          </div>
        </div>
      )}

      {/* Follow-up box */}
      <FollowUpBox items={followUpItems} dispatch={dispatch} />
    </div>
  );
}
