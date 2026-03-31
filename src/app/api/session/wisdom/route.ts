import { NextResponse } from "next/server";
import { generateText } from "ai";
import { guideModel } from "@/lib/ai";
import { buildWisdomPrompt } from "@/lib/prompts/wisdom-prompt";
import { getRecentMemories } from "@/lib/supabase/db";

export async function POST(req: Request) {
  const { mood, calmness, contextTags, messages, summary, focusAreas } =
    await req.json();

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
      prompt: buildWisdomPrompt({
        mood: mood ?? 3,
        calmness: calmness ?? 3,
        contextTags: contextTags ?? [],
        conversation,
        summary: summary ?? "",
        focusAreas: focusAreas ?? [],
        previousMemories: previousMemories || undefined,
      }),
    });

    return NextResponse.json({ content: text });
  } catch (e) {
    console.error("Failed to generate wisdom:", e);
    return NextResponse.json(
      { error: "Failed to generate wisdom" },
      { status: 500 }
    );
  }
}
