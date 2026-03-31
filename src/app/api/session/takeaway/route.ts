import { NextResponse } from "next/server";
import { generateText } from "ai";
import { guideModel } from "@/lib/ai";
import { buildTakeawayPrompt } from "@/lib/prompts/takeaway-prompt";

export async function POST(req: Request) {
  const {
    mood,
    contextTags,
    summary,
    focusAreas,
    wisdomCompleted,
    meditationCompleted,
    followUpItems,
  } = await req.json();

  try {
    const { text } = await generateText({
      model: guideModel,
      prompt: buildTakeawayPrompt({
        mood: mood ?? 3,
        contextTags: contextTags ?? [],
        summary: summary ?? "",
        focusAreas: focusAreas ?? [],
        wisdomCompleted: wisdomCompleted ?? false,
        meditationCompleted: meditationCompleted ?? false,
        followUpItems: followUpItems ?? [],
      }),
    });

    return NextResponse.json({ takeaway: text });
  } catch (e) {
    console.error("Failed to generate takeaway:", e);
    return NextResponse.json(
      { error: "Failed to generate takeaway" },
      { status: 500 }
    );
  }
}
