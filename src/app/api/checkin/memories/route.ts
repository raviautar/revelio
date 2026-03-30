import { NextResponse } from "next/server";
import { getRecentMemories } from "@/lib/supabase/db";

export async function GET() {
  const memories = await getRecentMemories(5);
  return NextResponse.json({ memories });
}
