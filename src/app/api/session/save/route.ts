import { NextResponse } from "next/server";
import { generateText } from "ai";
import { guideModel } from "@/lib/ai";
import { saveSession, saveMemory } from "@/lib/supabase/db";

export async function POST(req: Request) {
  const body = await req.json();

  // Generate memory digest from the session
  let memoryContent: string | undefined;
  const messages = body.guideMessages ?? [];
  if (messages.length > 0) {
    try {
      const { text } = await generateText({
        model: guideModel,
        prompt: `You are The Guide's note-taker. From this session, write a brief summary of the person's internal landscape — what was alive for them, emotionally and thematically.

Rules:
- Second person ("you"), warm and plain language. Markdown bullet lines starting with "- ".
- 3-6 bullets. Observations only — no advice, fixes, or clinical labels.

Mood: ${body.preMood}/5
Topics: ${(body.contextTags ?? []).join(", ") || "none noted"}
Focus areas: ${(body.focusAreas ?? []).join(", ") || "none"}

Conversation:
${messages.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join("\n") || "(no messages)"}

Write the summary:`,
      });
      memoryContent = text;
    } catch (e) {
      console.error("Failed to generate memory digest:", e);
    }
  }

  const session = await saveSession({
    preMood: body.preMood ?? null,
    calmness: body.calmness ?? null,
    contextTags: body.contextTags ?? [],
    guideMessages: messages,
    guideSummary: body.guideSummary ?? null,
    focusAreas: body.focusAreas ?? [],
    wisdomContent: body.wisdomContent ?? null,
    wisdomAudioUrl: body.wisdomAudioUrl ?? null,
    wisdomFollowups: body.wisdomFollowups ?? [],
    meditationContent: body.meditationContent ?? null,
    meditationDuration: body.meditationDuration ?? null,
    postMood: body.postMood ?? null,
    postFeeling: body.postFeeling ?? null,
    takeaway: body.takeaway ?? null,
    statesVisited: body.statesVisited ?? [],
  });

  // Save memory for future session continuity
  if (memoryContent && session) {
    await saveMemory({ content: memoryContent, sourceCheckinId: undefined });
  }

  if (!session) {
    return NextResponse.json(
      { error: "Failed to save session" },
      { status: 500 }
    );
  }

  return NextResponse.json({ id: session.id, saved: true });
}
