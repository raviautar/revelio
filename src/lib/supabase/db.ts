import { createServiceClient } from "./server";

const TEST_USER_ID = "test-user";

export interface CheckInRecord {
  id: string;
  user_id: string;
  mood: number;
  context_tags: string[];
  session_type: "quick" | "deep";
  messages: Array<{ role: string; content: string }>;
  summary: string | null;
  created_at: string;
}

export interface MemoryRecord {
  id: string;
  user_id: string;
  content: string;
  source_checkin_id: string | null;
  created_at: string;
}

export async function saveCheckIn(data: {
  mood: number;
  contextTags: string[];
  sessionType: "quick" | "deep";
  messages: Array<{ role: string; content: string }>;
  summary?: string;
}): Promise<CheckInRecord | null> {
  const supabase = createServiceClient();

  const { data: record, error } = await supabase
    .from("checkins")
    .insert({
      user_id: TEST_USER_ID,
      mood: data.mood,
      context_tags: data.contextTags,
      session_type: data.sessionType,
      messages: data.messages,
      summary: data.summary ?? null,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to save check-in:", error);
    return null;
  }

  return record;
}

export async function saveMemory(data: {
  content: string;
  sourceCheckinId?: string;
}): Promise<MemoryRecord | null> {
  const supabase = createServiceClient();

  const { data: record, error } = await supabase
    .from("user_memories")
    .insert({
      user_id: TEST_USER_ID,
      content: data.content,
      source_checkin_id: data.sourceCheckinId ?? null,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to save memory:", error);
    return null;
  }

  return record;
}

export async function getRecentMemories(limit = 5): Promise<string> {
  const supabase = createServiceClient();

  const { data: memories, error } = await supabase
    .from("user_memories")
    .select("content, created_at")
    .eq("user_id", TEST_USER_ID)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !memories?.length) return "";

  return memories
    .map(
      (m) =>
        `### ${new Date(m.created_at).toLocaleDateString()}\n${m.content}`
    )
    .join("\n\n");
}

export async function getRecentCheckIns(limit = 10): Promise<CheckInRecord[]> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("checkins")
    .select("*")
    .eq("user_id", TEST_USER_ID)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch check-ins:", error);
    return [];
  }

  return data ?? [];
}
