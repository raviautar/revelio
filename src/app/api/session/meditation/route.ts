import { NextResponse } from "next/server";
import { generateText } from "ai";
import { guideModel } from "@/lib/ai";
import { buildMeditationPrompt } from "@/lib/prompts/meditation-prompt";
import { getRecentMemories } from "@/lib/supabase/db";

export async function POST(req: Request) {
  const {
    mood,
    calmness,
    contextTags,
    messages,
    summary,
    focusAreas,
    wisdomContent,
  } = await req.json();

  let previousMemories: string | undefined;
  try {
    previousMemories = await getRecentMemories(5);
  } catch {
    // Continue without memories
  }

  const conversation = (
    messages as Array<{ role: string; content: string }>
  )
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  try {
    const { text } = await generateText({
      model: guideModel,
      prompt: buildMeditationPrompt({
        mood: mood ?? 3,
        calmness: calmness ?? 3,
        contextTags: contextTags ?? [],
        conversation,
        summary: summary ?? "",
        focusAreas: focusAreas ?? [],
        wisdomContent: wisdomContent ?? undefined,
        previousMemories: previousMemories || undefined,
      }),
    });

    // Estimate duration from silence markers
    const silenceMatches = text.matchAll(/\[silence\s*[—–-]\s*(\d+)\s*seconds?\]/gi);
    let silenceTotal = 0;
    for (const match of silenceMatches) {
      silenceTotal += parseInt(match[1], 10);
    }
    // Rough estimate: ~150 words per minute spoken + silence
    const wordCount = text.split(/\s+/).length;
    const spokenSeconds = (wordCount / 150) * 60;
    const estimatedDuration = Math.round(spokenSeconds + silenceTotal);

    return NextResponse.json({ content: text, estimatedDuration });
  } catch (e) {
    console.error("Failed to generate meditation:", e);
    return NextResponse.json(
      { error: "Failed to generate meditation" },
      { status: 500 }
    );
  }
}
