import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// GET  /api/progress  → the single-user progress blob (or {} if none yet)
export async function GET() {
  if (!supabaseAdmin) return NextResponse.json({}, { status: 200 });
  const { data, error } = await supabaseAdmin
    .from("levelup_profile")
    .select("data")
    .eq("id", "default")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data?.data ?? {});
}

// POST /api/progress  → upsert the whole progress blob
export async function POST(req: Request) {
  if (!supabaseAdmin) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { error } = await supabaseAdmin
    .from("levelup_profile")
    .upsert({ id: "default", data: body, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
