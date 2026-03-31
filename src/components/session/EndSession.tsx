"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { SessionTakeaway } from "./SessionTakeaway";
import { PostSessionCheckIn } from "./PostSessionCheckIn";
import type { SessionAction } from "@/types/session";

interface EndSessionProps {
  mood: number;
  calmness: number;
  contextTags: string[];
  guideSummary: string | null;
  focusAreas: string[];
  guideMessages: Array<{ role: string; content: string }>;
  wisdomCompleted: boolean;
  meditationCompleted: boolean;
  followUpItems: string[];
  statesVisited: string[];
  wisdomContent: string | null;
  wisdomAudioUrl: string | null;
  meditationContent: string | null;
  meditationDuration: number | null;
  dispatch: React.Dispatch<SessionAction>;
}

export function EndSession({
  mood,
  calmness,
  contextTags,
  guideSummary,
  focusAreas,
  guideMessages,
  wisdomCompleted,
  meditationCompleted,
  followUpItems,
  statesVisited,
  wisdomContent,
  wisdomAudioUrl,
  meditationContent,
  meditationDuration,
  dispatch,
}: EndSessionProps) {
  const [takeaway, setTakeaway] = useState<string | null>(null);
  const [takeawayLoading, setTakeawayLoading] = useState(true);
  const [postMood, setPostMood] = useState<number | null>(null);
  const [postFeeling, setPostFeeling] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Fetch takeaway
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/session/takeaway", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mood,
            contextTags,
            summary: guideSummary ?? "",
            focusAreas,
            wisdomCompleted,
            meditationCompleted,
            followUpItems,
          }),
        });
        if (!res.ok) throw new Error("Takeaway failed");
        const data = (await res.json()) as { takeaway: string };
        if (cancelled) return;
        setTakeaway(data.takeaway);
        dispatch({ type: "SET_TAKEAWAY", takeaway: data.takeaway });
      } catch (e) {
        console.error("Failed to fetch takeaway:", e);
      } finally {
        if (!cancelled) setTakeawayLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mood, contextTags, guideSummary, focusAreas, wisdomCompleted, meditationCompleted, followUpItems, dispatch]);

  // Track local post-session state and sync to reducer
  const handlePostMood = useCallback(
    (action: { type: "SET_POST_MOOD"; mood: number }) => {
      setPostMood(action.mood);
      dispatch(action);
    },
    [dispatch]
  );

  const handlePostFeeling = useCallback(
    (action: { type: "SET_POST_FEELING"; feeling: string }) => {
      setPostFeeling(action.feeling);
      dispatch(action);
    },
    [dispatch]
  );

  const wrappedDispatch = useCallback(
    (action: SessionAction) => {
      if (action.type === "SET_POST_MOOD") {
        handlePostMood(action);
      } else if (action.type === "SET_POST_FEELING") {
        handlePostFeeling(action);
      } else {
        dispatch(action);
      }
    },
    [dispatch, handlePostMood, handlePostFeeling]
  );

  const handleDone = useCallback(async () => {
    setSaving(true);
    try {
      await fetch("/api/session/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preMood: mood,
          calmness,
          contextTags,
          guideMessages,
          guideSummary,
          focusAreas,
          wisdomContent,
          wisdomAudioUrl,
          wisdomFollowups: followUpItems,
          meditationContent,
          meditationDuration,
          postMood,
          postFeeling,
          takeaway,
          statesVisited,
        }),
      });
    } catch (e) {
      console.error("Failed to save session:", e);
    }
    // Navigate home
    window.location.href = "/";
  }, [
    mood,
    calmness,
    contextTags,
    guideMessages,
    guideSummary,
    focusAreas,
    wisdomContent,
    wisdomAudioUrl,
    followUpItems,
    meditationContent,
    meditationDuration,
    postMood,
    postFeeling,
    takeaway,
    statesVisited,
  ]);

  return (
    <div className="flex flex-1 flex-col items-center px-6 py-8">
      <div className="w-full max-w-sm space-y-8">
        {/* Pulsing badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex justify-center"
        >
          <div className="relative">
            <motion.div
              className="h-3 w-3 rounded-full bg-primary"
              animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </motion.div>

        {/* Takeaway */}
        <SessionTakeaway takeaway={takeaway} loading={takeawayLoading} />

        {/* Post-session check-in */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <PostSessionCheckIn
            postMood={postMood}
            postFeeling={postFeeling}
            dispatch={wrappedDispatch}
          />
        </motion.div>

        {/* Done button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <button
            type="button"
            onClick={handleDone}
            disabled={saving}
            className="w-full rounded-xl bg-primary/15 py-3.5 text-sm font-medium text-primary transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {saving ? "Saving…" : "Return home"}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
