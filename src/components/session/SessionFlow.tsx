"use client";

import { useReducer, useCallback, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sessionReducer, initialSessionState } from "@/lib/session-reducer";
import { CheckInPrefill } from "@/components/checkin/CheckInPrefill";
import {
  GuidedConversation,
  type GuideHandle,
} from "@/components/checkin/GuidedConversation";
import { ChooseExperience } from "./ChooseExperience";
import { WisdomView } from "./WisdomView";
import { MeditationPlayer } from "./MeditationPlayer";
import { EndSession } from "./EndSession";

const GREETING_NAME = "Ravi";

const fadeProps = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.3 },
};

export function SessionFlow() {
  const [state, dispatch] = useReducer(sessionReducer, initialSessionState);
  const guideRef = useRef<GuideHandle>(null);

  const handlePrefillContinue = useCallback(
    (payload: { mood: number; calmness: number; contextTags: string[] }) => {
      dispatch({
        type: "COMPLETE_CHECKIN",
        mood: payload.mood,
        calmness: payload.calmness,
        contextTags: payload.contextTags,
      });
    },
    []
  );

  const handleConclude = useCallback(
    async (messages: Array<{ role: string; content: string }>) => {
      dispatch({ type: "START_CONCLUDE" });

      try {
        const res = await fetch("/api/session/conclude", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages,
            mood: state.preMood,
            calmness: state.calmness,
            contextTags: state.contextTags,
          }),
        });

        if (!res.ok) throw new Error("Conclude failed");
        const data = (await res.json()) as {
          focusAreas: string[];
          summary: string;
        };

        dispatch({
          type: "CONCLUDE_READY",
          focusAreas: data.focusAreas,
          summary: data.summary,
        });
      } catch (e) {
        console.error("Failed to conclude:", e);
        // Fall back to choose-experience with empty chips
        dispatch({
          type: "CONCLUDE_READY",
          focusAreas: [],
          summary: "",
        });
      }
    },
    [state.preMood, state.calmness, state.contextTags]
  );

  const handleUserMessageCountChange = useCallback((count: number) => {
    dispatch({ type: "SET_USER_MESSAGE_COUNT", count });
  }, []);

  // Inject follow-ups when returning to guide
  useEffect(() => {
    if (
      state.step === "guide" &&
      state.followUpItems.length > 0 &&
      state.statesVisited.length > 1
    ) {
      guideRef.current?.injectFollowUp(state.followUpItems);
      dispatch({ type: "CLEAR_FOLLOWUPS" });
    }
  }, [state.step, state.followUpItems, state.statesVisited.length]);

  const stepLabel = (() => {
    switch (state.step) {
      case "checkin":
        return null;
      case "guide":
        return null; // Guide has its own toolbar
      case "choose-experience":
        return "Your Path";
      case "wisdom":
        return "The Wisdom";
      case "meditation":
        return null; // Full-screen overlay
      case "end":
        return "Session Complete";
      default:
        return null;
    }
  })();

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Header */}
      {state.step !== "meditation" && (
        <div className="flex-shrink-0 px-6 pt-safe">
          <div className="flex items-center justify-between pt-4 pb-1">
            <h1 className="min-w-0 text-lg leading-[1.2] tracking-[-0.02em] sm:text-xl">
              {stepLabel ? (
                <span className="font-semibold text-foreground">
                  {stepLabel}
                </span>
              ) : (
                <>
                  <span className="font-normal text-muted">Hello,</span>{" "}
                  <span className="font-semibold text-foreground">
                    {GREETING_NAME}
                  </span>
                </>
              )}
            </h1>
          </div>
        </div>
      )}

      {/* Check-in (unmounts after completion) */}
      <AnimatePresence mode="wait">
        {state.step === "checkin" && (
          <CheckInPrefill
            key="prefill"
            onContinue={handlePrefillContinue}
            onSkip={() =>
              handlePrefillContinue({
                mood: 3,
                calmness: 3,
                contextTags: [],
              })
            }
          />
        )}
      </AnimatePresence>

      {/* Guide (hidden, never unmounted after first entry) */}
      {state.guideActive && state.preMood != null && state.calmness != null && (
        <div className={state.step === "guide" ? "flex flex-1 flex-col overflow-hidden" : "hidden"}>
          <GuidedConversation
            ref={guideRef}
            mood={state.preMood}
            calmness={state.calmness}
            contextTags={state.contextTags}
            concludeStatus={state.concludeStatus}
            onConclude={handleConclude}
            onUserMessageCountChange={handleUserMessageCountChange}
          />
        </div>
      )}

      {/* Other states (conditionally rendered) */}
      <AnimatePresence mode="wait">
        {state.step === "choose-experience" && (
          <motion.div key="choose" className="flex flex-1 flex-col overflow-y-auto" {...fadeProps}>
            <ChooseExperience
              focusAreas={state.focusAreas}
              wisdomCompleted={state.wisdomCompleted}
              meditationCompleted={state.meditationCompleted}
              onChooseWisdom={() => dispatch({ type: "CHOOSE_WISDOM" })}
              onChooseMeditation={() => dispatch({ type: "CHOOSE_MEDITATION" })}
              onEnd={() => dispatch({ type: "CHOOSE_END" })}
            />
          </motion.div>
        )}

        {state.step === "wisdom" && (
          <motion.div
            key="wisdom"
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
            {...fadeProps}
          >
            <WisdomView
              mood={state.preMood!}
              calmness={state.calmness!}
              contextTags={state.contextTags}
              focusAreas={state.focusAreas}
              guideSummary={state.guideSummary}
              guideMessages={guideRef.current?.getMessages() ?? []}
              wisdomContent={state.wisdomContent}
              wisdomAudioUrl={state.wisdomAudioUrl}
              followUpItems={state.followUpItems}
              meditationCompleted={state.meditationCompleted}
              dispatch={dispatch}
            />
          </motion.div>
        )}

        {state.step === "end" && (
          <motion.div key="end" className="flex flex-1 flex-col overflow-y-auto" {...fadeProps}>
            <EndSession
              mood={state.preMood!}
              contextTags={state.contextTags}
              guideSummary={state.guideSummary}
              focusAreas={state.focusAreas}
              guideMessages={guideRef.current?.getMessages() ?? []}
              wisdomCompleted={state.wisdomCompleted}
              meditationCompleted={state.meditationCompleted}
              followUpItems={state.followUpItems}
              statesVisited={state.statesVisited}
              calmness={state.calmness!}
              wisdomContent={state.wisdomContent}
              wisdomAudioUrl={state.wisdomAudioUrl}
              meditationContent={state.meditationContent}
              meditationDuration={state.meditationDuration}
              dispatch={dispatch}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Meditation (full-screen overlay) */}
      <AnimatePresence>
        {state.step === "meditation" && (
          <MeditationPlayer
            mood={state.preMood!}
            calmness={state.calmness!}
            contextTags={state.contextTags}
            focusAreas={state.focusAreas}
            guideSummary={state.guideSummary}
            guideMessages={guideRef.current?.getMessages() ?? []}
            wisdomContent={state.wisdomContent}
            meditationContent={state.meditationContent}
            wisdomCompleted={state.wisdomCompleted}
            dispatch={dispatch}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
