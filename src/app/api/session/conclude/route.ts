import { NextResponse } from "next/server";
import { generateText, Output } from "ai";
import { z } from "zod";
import { guideModel } from "@/lib/ai";
import { buildConcludePrompt } from "@/lib/prompts/conclude-prompt";
import { getRecentMemories } from "@/lib/supabase/db";

const concludeSchema = z.object({
  focusAreas: z.array(z.string()).min(1).max(4),
  summary: z.string(),
});

export async function POST(req: Request) {
  const { messages, mood, calmness, contextTags } = await req.json();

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
    const { output } = await generateText({
      model: guideModel,
      output: Output.object({ schema: concludeSchema }),
      prompt: buildConcludePrompt({
        mood: mood ?? 3,
        calmness: calmness ?? 3,
        contextTags: contextTags ?? [],
        conversation,
        previousMemories: previousMemories || undefined,
      }),
    });

    return NextResponse.json({
      focusAreas: output?.focusAreas ?? [],
      summary: output?.summary ?? "",
    });
  } catch (e) {
    console.error("Failed to generate conclude data:", e);
    return NextResponse.json(
      { focusAreas: [], summary: "" },
      { status: 500 }
    );
  }
}
