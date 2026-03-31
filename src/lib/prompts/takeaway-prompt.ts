import { MOOD_LABELS } from "@/lib/guide-prompt";

export function buildTakeawayPrompt(params: {
  mood: number;
  contextTags: string[];
  summary: string;
  focusAreas: string[];
  wisdomCompleted: boolean;
  meditationCompleted: boolean;
  followUpItems: string[];
}): string {
  const {
    mood,
    contextTags,
    summary,
    focusAreas,
    wisdomCompleted,
    meditationCompleted,
    followUpItems,
  } = params;

  const moodDesc = MOOD_LABELS[mood] ?? "unknown";
  const tags = contextTags.length > 0 ? contextTags.join(", ") : "none noted";
  const focuses = focusAreas.length > 0 ? focusAreas.join(", ") : "none";
  const experiences = [
    "The Guide",
    wisdomCompleted && "The Wisdom",
    meditationCompleted && "The Meditation",
  ]
    .filter(Boolean)
    .join(", ");
  const followUps =
    followUpItems.length > 0 ? followUpItems.join("; ") : "none";

  return `You are closing a guided introspective session. Write a brief parting message — 2 to 4 sentences.

## Session context
- Mood at check-in: ${moodDesc} (${mood}/5)
- Topics: ${tags}
- Focus areas: ${focuses}
- Experiences completed: ${experiences}
- Follow-up items the person saved: ${followUps}

## Internal summary
${summary}

## Rules
- Warm, personal, reflective. NOT motivational.
- Reference the day's theme gently — not by repeating the focus areas verbatim, but by evoking the emotional territory.
- Do not use the person's name.
- Do not give advice or next steps.
- End with something that leaves a small door open — a question to carry, an image to hold, a quiet acknowledgment.
- Plain language. No jargon. 2-4 sentences only.

Write the take-away message now. Output only the message text.`;
}
