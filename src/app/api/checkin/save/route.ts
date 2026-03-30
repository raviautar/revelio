import { NextResponse } from "next/server";
import { saveCheckIn, saveMemory } from "@/lib/supabase/db";
import { generateText } from "ai";
import { guideModel } from "@/lib/ai";

export async function POST(req: Request) {
  const { mood, contextTags, sessionType, messages } = await req.json();

  // Generate a digested memory from the conversation
  let memoryContent: string | undefined;
  try {
    const { text } = await generateText({
      model: guideModel,
      prompt: `You are a concise note-taker. Given this check-in conversation, extract the key themes, emotional patterns, and insights the person revealed about themselves. Write in third person, past tense, as brief bullet points in markdown. Do NOT include advice or judgment — only observations.

Mood: ${mood}/5
Topics: ${contextTags.join(", ")}

Conversation:
${messages.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join("\n")}

Write 3-6 bullet points capturing what matters most:`,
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

  return NextResponse.json({ id: checkIn.id, saved: true });
}
