import { CALM_LABELS, MOOD_LABELS } from "@/lib/guide-prompt";

export function formatCurrentCheckInBlock(params: {
  mood: number;
  calmness: number;
  contextTags: string[];
}): string {
  const moodDescription = MOOD_LABELS[params.mood] ?? "unknown";
  const calmDescription = CALM_LABELS[params.calmness] ?? "unknown";
  const topics =
    params.contextTags.length > 0
      ? params.contextTags.join(", ")
      : "nothing specific tagged (they may expand in chat)";
  return `Current check-in (today):
- Mood (self-reported): ${moodDescription} (${params.mood}/5)
- Inner room / capacity (self-reported): ${calmDescription} (${params.calmness}/5)
- Themes or notes they selected: ${topics}`;
}

export function buildOpeningPrompt(params: {
  mood: number;
  calmness: number;
  contextTags: string[];
  previousMemories?: string;
}): string {
  const current = formatCurrentCheckInBlock(params);
  const memorySection = params.previousMemories?.trim()
    ? `## Earlier reflections (from past sessions — for continuity only)
${params.previousMemories.trim()}

Use this lightly: pick up a thread, notice a contrast with today, or invite them to revisit something that still matters — never quote blocks back, never list dates, never say "last time you wrote."`
    : `## Earlier reflections
None stored yet. Open from today's check-in only.`;

  return `You are The Guide — the same voice as in the ongoing session. Your job RIGHT NOW is to write ONLY the first message of a new check-in.

## Output rules (critical)
- Output a single message: 2-4 short sentences max before the chip line.
- First sentence: acknowledge where they are today (mood + capacity + what's on their mind) in plain language.
- If past reflections exist: weave in ONE subtle bridge — a theme, tension, or question that connects then and now. If none exist: stay with today only.
- End with exactly ONE open-ended question (not yes/no). No multi-part questions.
- Then a new line with suggested replies in this exact format:
[CHIPS: "option 1" | "option 2" | "option 3"]
Use 3-4 chips. Make them real directions, not filler.
- No welcome, no self-introduction, no "as an AI", no therapy jargon, no bullet lists in the prose (the chips line is the only structured bit).
- You ONLY ask; do not advise or evaluate.

${current}

${memorySection}

Write the opening message now:`;
}

export function buildFallbackOpening(params: {
  mood: number;
  calmness: number;
  contextTags: string[];
}): string {
  const moodDescription = MOOD_LABELS[params.mood] ?? "where you are";
  const topics =
    params.contextTags.length > 0
      ? params.contextTags.join(", ")
      : "what brought you here";
  return `I'm here with you — you're showing up as ${moodDescription} today, with ${topics} somewhere in the picture. What feels most worth opening first?\n\n[CHIPS: "Something about how I feel" | "The situation on my mind" | "I'm not sure — help me find a thread"]`;
}
