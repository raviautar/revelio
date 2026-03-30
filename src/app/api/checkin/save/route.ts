import { NextResponse } from "next/server";
import { saveCheckIn, saveMemory } from "@/lib/supabase/db";
import { generateText } from "ai";
import { guideModel } from "@/lib/ai";

export async function POST(req: Request) {
  const { mood, calmness, contextTags, sessionType: rawSessionType, messages } =
    await req.json();
  const sessionType =
    rawSessionType === "quick" || rawSessionType === "deep" ? rawSessionType : "deep";

  // Generate a digested memory from the conversation
  let memoryContent: string | undefined;
  try {
    const { text } = await generateText({
      model: guideModel,
      prompt: `You are The Guide's note-taker. From this check-in conversation, write a brief summary of the person's internal landscape — what was alive for them, emotionally and thematically.

Rules:
- Second person ("you"), warm and plain language. Markdown bullet lines starting with "- ".
- 3-6 bullets. Observations only — no advice, fixes, or clinical labels.
- If the conversation was very short or empty, still offer 1-2 gentle bullets about what little there was to notice (e.g. showing up, pausing).

Mood (self-reported): ${mood}/5
Inner room / capacity (self-reported): ${typeof calmness === "number" ? `${calmness}/5` : "not recorded"}
Topics: ${contextTags.join(", ") || "none noted"}

Conversation:
${messages.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join("\n") || "(no messages)"}

Write the summary:`,
    });
    memoryContent = text;
  } catch (e) {
    console.error("Failed to generate memory digest:", e);
  }

  // Save the check-in
  const checkIn = await saveCheckIn({
    mood,
    contextTags,
    sessionType,
    messages,
    summary: memoryContent,
  });

  // Save the digested memory separately for future prompt injection
  if (memoryContent && checkIn) {
    await saveMemory({
      content: memoryContent,
      sourceCheckinId: checkIn.id,
    });
  }

  if (!checkIn) {
    return NextResponse.json({ error: "Failed to save check-in" }, { status: 500 });
  }

  return NextResponse.json({
    id: checkIn.id,
    saved: true,
    guideSummary: memoryContent ?? null,
  });
}
