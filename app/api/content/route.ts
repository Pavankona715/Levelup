import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// GET /api/content → { key: data, ... } for every seeded content row.
export async function GET() {
  if (!supabaseAdmin) return NextResponse.json({}, { status: 200 });
  const { data, error } = await supabaseAdmin.from("levelup_content").select("key, data");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const map = Object.fromEntries((data ?? []).map((r) => [r.key, r.data]));
  return NextResponse.json(map);
}
