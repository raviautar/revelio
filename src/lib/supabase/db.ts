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

export interface SessionRecord {
  id: string;
  user_id: string;
  pre_mood: number | null;
  calmness: number | null;
  context_tags: string[];
  guide_messages: Array<{ role: string; content: string }>;
  guide_summary: string | null;
  focus_areas: string[];
  wisdom_content: string | null;
  wisdom_audio_url: string | null;
  wisdom_followups: string[];
  meditation_content: string | null;
  meditation_audio_url: string | null;
  meditation_duration: number | null;
  post_mood: number | null;
  post_feeling: string | null;
  takeaway: string | null;
  states_visited: string[];
  created_at: string;
}

const SESSION_MEDIA_BUCKET = "session-media";

function extensionForMime(mime: string): string {
  const m = mime.toLowerCase().split(";")[0]?.trim() ?? "audio/mpeg";
  if (m.includes("wav")) return "wav";
  if (m.includes("webm")) return "webm";
  if (m.includes("mp4") || m.includes("m4a")) return "m4a";
  return "mp3";
}

export async function uploadWisdomAudio(
  audioData: Uint8Array,
  mimeType: string
): Promise<string | null> {
  const supabase = createServiceClient();
  const ext = extensionForMime(mimeType);
  const path = `wisdom/${crypto.randomUUID()}.${ext}`;
  const body =
    typeof Buffer !== "undefined"
      ? Buffer.from(audioData)
      : new Uint8Array(audioData);

  const { error } = await supabase.storage
    .from(SESSION_MEDIA_BUCKET)
    .upload(path, body, {
      contentType: mimeType.split(";")[0]?.trim() || "audio/mpeg",
      upsert: false,
    });

  if (error) {
    console.error("Failed to upload wisdom audio:", error);
    return null;
  }

  const { data: pub } = supabase.storage
    .from(SESSION_MEDIA_BUCKET)
    .getPublicUrl(path);

  return pub.publicUrl;
}

export async function saveSession(data: {
  preMood: number | null;
  calmness: number | null;
  contextTags: string[];
  guideMessages: Array<{ role: string; content: string }>;
  guideSummary: string | null;
  focusAreas: string[];
  wisdomContent: string | null;
  wisdomAudioUrl?: string | null;
  wisdomFollowups: string[];
  meditationContent: string | null;
  meditationDuration: number | null;
  postMood: number | null;
  postFeeling: string | null;
  takeaway: string | null;
  statesVisited: string[];
}): Promise<SessionRecord | null> {
  const supabase = createServiceClient();

  const { data: record, error } = await supabase
    .from("sessions")
    .insert({
      user_id: TEST_USER_ID,
      pre_mood: data.preMood,
      calmness: data.calmness,
      context_tags: data.contextTags,
      guide_messages: data.guideMessages,
      guide_summary: data.guideSummary,
      focus_areas: data.focusAreas,
      wisdom_content: data.wisdomContent,
      wisdom_audio_url: data.wisdomAudioUrl ?? null,
      wisdom_followups: data.wisdomFollowups,
      meditation_content: data.meditationContent,
      meditation_duration: data.meditationDuration,
      post_mood: data.postMood,
      post_feeling: data.postFeeling,
      takeaway: data.takeaway,
      states_visited: data.statesVisited,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to save session:", error);
    return null;
  }

  return record;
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
