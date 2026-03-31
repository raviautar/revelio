import type { SessionState, SessionAction, SessionStep } from "@/types/session";

export const initialSessionState: SessionState = {
  step: "checkin",
  preMood: null,
  calmness: null,
  contextTags: [],
  guideActive: false,
  userMessageCount: 0,
  guideSummary: null,
  focusAreas: [],
  concludeStatus: "idle",
  wisdomContent: null,
  wisdomAudioUrl: null,
  wisdomCompleted: false,
  followUpItems: [],
  meditationContent: null,
  meditationAudioUrl: null,
  meditationDuration: null,
  meditationCompleted: false,
  takeaway: null,
  postMood: null,
  postFeeling: null,
  statesVisited: [],
};

function withStep(state: SessionState, step: SessionStep): SessionState {
  return {
    ...state,
    step,
    statesVisited: [...state.statesVisited, step],
  };
}

export function sessionReducer(
  state: SessionState,
  action: SessionAction
): SessionState {
  switch (action.type) {
    case "COMPLETE_CHECKIN":
      return withStep(
        {
          ...state,
          preMood: action.mood,
          calmness: action.calmness,
          contextTags: action.contextTags,
          guideActive: true,
          concludeStatus: "locked",
        },
        "guide"
      );

    case "SET_USER_MESSAGE_COUNT":
      return { ...state, userMessageCount: action.count };

    case "START_CONCLUDE":
      return { ...state, concludeStatus: "preparing" };

    case "CONCLUDE_READY":
      return withStep(
        {
          ...state,
          focusAreas: action.focusAreas,
          guideSummary: action.summary,
          concludeStatus: "ready",
        },
        "choose-experience"
      );

    case "CHOOSE_WISDOM":
      return withStep(state, "wisdom");

    case "CHOOSE_MEDITATION":
      return withStep(state, "meditation");

    case "SET_WISDOM_CONTENT":
      return { ...state, wisdomContent: action.content };

    case "SET_WISDOM_AUDIO":
      return { ...state, wisdomAudioUrl: action.url };

    case "COMPLETE_WISDOM":
      return { ...state, wisdomCompleted: true };

    case "ADD_FOLLOWUP":
      return {
        ...state,
        followUpItems: [...state.followUpItems, action.sentence],
      };

    case "REMOVE_FOLLOWUP":
      return {
        ...state,
        followUpItems: state.followUpItems.filter((_, i) => i !== action.index),
      };

    case "CLEAR_FOLLOWUPS":
      return { ...state, followUpItems: [] };

    case "SET_MEDITATION_CONTENT":
      return { ...state, meditationContent: action.content };

    case "SET_MEDITATION_AUDIO":
      return { ...state, meditationAudioUrl: action.url };

    case "SET_MEDITATION_DURATION":
      return { ...state, meditationDuration: action.seconds };

    case "COMPLETE_MEDITATION":
      return { ...state, meditationCompleted: true };

    case "RETURN_TO_GUIDE":
      return withStep(
        { ...state, concludeStatus: "locked", userMessageCount: 0 },
        "guide"
      );

    case "CHOOSE_END":
      return withStep(state, "end");

    case "SET_TAKEAWAY":
      return { ...state, takeaway: action.takeaway };

    case "SET_POST_MOOD":
      return { ...state, postMood: action.mood };

    case "SET_POST_FEELING":
      return { ...state, postFeeling: action.feeling };

    case "RESET":
      return initialSessionState;

    default:
      return state;
  }
}
