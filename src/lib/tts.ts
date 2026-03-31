const TTS_MODEL = "gemini-2.5-flash-preview-tts";
const DEFAULT_VOICE = "Kore";

interface TTSOptions {
  voice?: string;
}

interface TTSResult {
  audioData: Uint8Array;
  mimeType: string;
}

export async function generateTTSAudio(
  text: string,
  options?: TTSOptions
): Promise<TTSResult> {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_GENERATIVE_AI_API_KEY is not set");
  }

  const voice = options?.voice ?? DEFAULT_VOICE;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text }],
          },
        ],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voice,
              },
            },
          },
        },
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`TTS API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();

  const audioPart = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!audioPart?.data) {
    throw new Error("No audio data in TTS response");
  }

  return {
    audioData: Uint8Array.from(atob(audioPart.data), (c) => c.charCodeAt(0)),
    mimeType: audioPart.mimeType ?? "audio/mp3",
  };
}
