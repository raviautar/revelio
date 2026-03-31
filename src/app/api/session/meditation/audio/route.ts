import { generateTTSAudio } from "@/lib/tts";

export async function POST(req: Request) {
  const { text } = await req.json();

  if (!text || typeof text !== "string") {
    return new Response("Missing text", { status: 400 });
  }

  try {
    const { audioData, mimeType } = await generateTTSAudio(text, {
      voice: "Kore",
    });

    return new Response(audioData as unknown as BodyInit, {
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(audioData.length),
      },
    });
  } catch (e) {
    console.error("Failed to generate meditation audio:", e);
    return new Response("TTS generation failed", { status: 500 });
  }
}
