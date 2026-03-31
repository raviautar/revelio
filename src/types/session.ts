export type SessionStep =
  | "checkin"
  | "guide"
  | "choose-experience"
  | "wisdom"
  | "meditation"
  | "end";

export type ConcludeStatus = "locked" | "preparing" | "ready" | "idle";

export interface SessionState {
  step: SessionStep;

  // Check-in data
  preMood: number | null;
  calmness: number | null;
  contextTags: string[];

  // Guide data (persists across cycles)
  guideActive: boolean;
  userMessageCount: number;
  guideSummary: string | null;
  focusAreas: string[];
  concludeStatus: ConcludeStatus;

  // Wisdom data
  wisdomContent: string | null;
  wisdomAudioUrl: string | null;
  wisdomCompleted: boolean;
  followUpItems: string[];

  // Meditation data
  meditationContent: string | null;
  meditationAudioUrl: string | null;
  meditationDuration: number | null;
  meditationCompleted: boolean;

  // End data
  takeaway: string | null;
  postMood: number | null;
  postFeeling: string | null;

  // History
  statesVisited: SessionStep[];
}

export type SessionAction =
  | { type: "COMPLETE_CHECKIN"; mood: number; calmness: number; contextTags: string[] }
  | { type: "SET_USER_MESSAGE_COUNT"; count: number }
  | { type: "START_CONCLUDE" }
  | { type: "CONCLUDE_READY"; focusAreas: string[]; summary: string }
  | { type: "CHOOSE_WISDOM" }
  | { type: "CHOOSE_MEDITATION" }
  | { type: "SET_WISDOM_CONTENT"; content: string }
  | { type: "SET_WISDOM_AUDIO"; url: string }
  | { type: "COMPLETE_WISDOM" }
  | { type: "ADD_FOLLOWUP"; sentence: string }
  | { type: "REMOVE_FOLLOWUP"; index: number }
  | { type: "CLEAR_FOLLOWUPS" }
  | { type: "SET_MEDITATION_CONTENT"; content: string }
  | { type: "SET_MEDITATION_AUDIO"; url: string }
  | { type: "SET_MEDITATION_DURATION"; seconds: number }
  | { type: "COMPLETE_MEDITATION" }
  | { type: "RETURN_TO_GUIDE" }
  | { type: "CHOOSE_END" }
  | { type: "SET_TAKEAWAY"; takeaway: string }
  | { type: "SET_POST_MOOD"; mood: number }
  | { type: "SET_POST_FEELING"; feeling: string }
  | { type: "RESET" };
