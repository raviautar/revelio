import { streamText, convertToModelMessages } from "ai";
import { guideModel } from "@/lib/ai";
import { buildGuidePrompt } from "@/lib/guide-prompt";
import { getRecentMemories } from "@/lib/supabase/db";

export async function POST(req: Request) {
  const { messages, mood, calmness, contextTags } = await req.json();

  // Inject past memories for continuity across sessions
  let previousMemories: string | undefined;
  try {
    previousMemories = await getRecentMemories(5);
  } catch {
    // Continue without memories if Supabase is unavailable
  }

  const result = streamText({
    model: guideModel,
    system: buildGuidePrompt({
      mood: mood ?? 3,
      calmness: typeof calmness === "number" ? calmness : 3,
      contextTags: contextTags ?? [],
      previousMemories: previousMemories || undefined,
    }),
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
