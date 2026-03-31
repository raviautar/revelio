import { MOOD_LABELS, CALM_LABELS } from "@/lib/guide-prompt";

export function buildWisdomPrompt(params: {
  mood: number;
  calmness: number;
  contextTags: string[];
  conversation: string;
  summary: string;
  focusAreas: string[];
  previousMemories?: string;
}): string {
  const {
    mood,
    calmness,
    contextTags,
    conversation,
    summary,
    focusAreas,
    previousMemories,
  } = params;

  const moodDesc = MOOD_LABELS[mood] ?? "unknown";
  const calmDesc = CALM_LABELS[calmness] ?? "unknown";
  const tags = contextTags.length > 0 ? contextTags.join(", ") : "none noted";
  const focuses = focusAreas.length > 0 ? focusAreas.join(", ") : "general reflection";

  const memoryBlock = previousMemories
    ? `\n\nPrevious reflections for thematic continuity:\n${previousMemories}`
    : "";

  return `You are a writer crafting a short literary essay — a "wisdom piece" — for someone who just finished a guided introspective conversation. Your job is to meet them where they are and offer something they haven't thought of yet.

## Session context
- Mood: ${moodDesc} (${mood}/5)
- Inner capacity: ${calmDesc} (${calmness}/5)
- Topics: ${tags}
- Focus areas identified: ${focuses}

## Internal summary (not visible to the person)
${summary}

## Conversation transcript
${conversation}
${memoryBlock}

## Writing instructions

Produce a narrative essay of 400–700 words. This is NOT advice. This is NOT therapy. This is a piece of writing that illuminates what the person is going through from a new angle.

### Structure
1. **Open soft** — a scene, a metaphor, or an observation that enters sideways. Do NOT start with "You" or address the reader directly in the first sentence.
2. **Build gradually** — weave in the themes from the conversation. Show, don't tell. Use concrete images where possible.
3. **Crescendo** — a moment of insight or reframing. You may include ONE well-chosen quote (attributed, real) if it genuinely fits. Zero quotes is also fine.
4. **Land softly** — end on a question, an image, or an open space. Not a resolution.

### Rules
- Never use the person's name.
- Never echo the person's vague language back at them — if they said "I feel stuck", you must find a more precise, evocative way to describe what "stuck" means in their context.
- Never use motivational clichés ("everything happens for a reason", "you've got this", "be kind to yourself").
- Never sound explicitly therapeutic, coaching, or self-helpy.
- Do not use bullet points, numbered lists, or headers.
- Do not address the reader as "you" more than twice in the entire piece. Prefer third-person framing, impersonal observations, or "one" / "a person".
- The tone is literary essay — think Oliver Burkeman, Pico Iyer, or Maria Popova. Not blog post, not sermon, not advice column.
- Use paragraph breaks generously. Short paragraphs are fine.

Write the wisdom piece now. Output only the essay text, nothing else.`;
}
