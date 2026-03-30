import { NextResponse } from "next/server";
import { generateText } from "ai";
import { guideModel } from "@/lib/ai";
import { getRecentMemories } from "@/lib/supabase/db";
import {
  buildOpeningPrompt,
  buildFallbackOpening,
} from "@/lib/opening-prompt";

export async function POST(req: Request) {
  let body: { mood?: unknown; calmness?: unknown; contextTags?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const mood = typeof body.mood === "number" ? body.mood : 3;
  const calmness = typeof body.calmness === "number" ? body.calmness : 3;
  const contextTags = Array.isArray(body.contextTags)
    ? body.contextTags.filter((t): t is string => typeof t === "string")
    : [];

  let previousMemories: string | undefined;
  try {
    const raw = await getRecentMemories(5);
    if (raw?.trim()) previousMemories = raw.trim();
  } catch {
    previousMemories = undefined;
  }

  const fallback = () =>
    NextResponse.json({
      opening: buildFallbackOpening({ mood, calmness, contextTags }),
    });

  try {
    const { text } = await generateText({
      model: guideModel,
      prompt: buildOpeningPrompt({
        mood,
        calmness,
        contextTags,
        previousMemories,
      }),
    });
    const opening = text?.trim() ?? "";
    if (opening.length > 24) {
      return NextResponse.json({ opening });
    }
  } catch (e) {
    console.error("Opening generation failed:", e);
  }

  return fallback();
}
