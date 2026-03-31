import { NextResponse } from "next/server";
import { generateTTSAudio } from "@/lib/tts";
import { uploadWisdomAudio } from "@/lib/supabase/db";

export async function POST(req: Request) {
  const { text } = await req.json();

  if (!text || typeof text !== "string") {
    return new Response("Missing text", { status: 400 });
  }

  try {
    const { audioData, mimeType } = await generateTTSAudio(text, {
      voice: "Kore",
    });

    const publicUrl = await uploadWisdomAudio(audioData, mimeType);
    if (!publicUrl) {
      return NextResponse.json(
        { error: "Upload failed" },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: publicUrl, mimeType });
  } catch (e) {
    console.error("Failed to generate wisdom audio:", e);
    return new Response("TTS generation failed", { status: 500 });
  }
}
