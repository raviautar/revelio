import { MOOD_LABELS, CALM_LABELS } from "@/lib/guide-prompt";

export function buildConcludePrompt(params: {
  mood: number;
  calmness: number;
  contextTags: string[];
  conversation: string;
  previousMemories?: string;
}): string {
  const { mood, calmness, contextTags, conversation, previousMemories } =
    params;

  const moodDesc = MOOD_LABELS[mood] ?? "unknown";
  const calmDesc = CALM_LABELS[calmness] ?? "unknown";
  const tags = contextTags.length > 0 ? contextTags.join(", ") : "none noted";

  const memoryBlock = previousMemories
    ? `\n\nPrevious reflections for context:\n${previousMemories}`
    : "";

  return `You are The Guide's analyst. You have just witnessed a guided inquiry session. Your job is to distill what emerged into focus areas and a brief summary.

## Session context
- Mood at check-in: ${moodDesc} (${mood}/5)
- Inner capacity: ${calmDesc} (${calmness}/5)
- Topics the person brought: ${tags}
${memoryBlock}

## Conversation transcript
${conversation}

## Your task
Produce a JSON object with two fields:

1. "focusAreas" — an array of 1 to 4 short phrases (2-5 words each) capturing what this person should sit with. These are not advice — they are themes, tensions, or discoveries that surfaced. Examples: "letting go of control", "the gap between expectation and reality", "what recharges you", "trust".

2. "summary" — a concise paragraph (3-6 sentences) summarizing what the person explored, in second person ("you"). Observations only — no advice, fixes, or clinical labels. This summary is for internal use (the person will not see it), so be precise about the emotional landscape.

Rules:
- Focus areas must be grounded in what actually came up — do not invent themes.
- Use plain, warm language. No jargon, no motivational phrases.
- Maximum 4 focus areas. Fewer is better if the conversation was narrow.`;
}
