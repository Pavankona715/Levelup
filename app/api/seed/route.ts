import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { skillTiers, dailyQuestions, materials, youtubeLibrary } from "@/lib/data";
import { sqlQuestions, SEED_SQL, SCHEMA } from "@/lib/sqlQuestions";
import { sprintPriorities } from "@/lib/curriculum";
import { roadmap } from "@/lib/graph";
import sqlNodeQuestions from "@/lib/sqlNodeQuestions.json";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// POST /api/seed → push all bundled content into levelup_content (idempotent
// upsert). Run once after creating the tables; re-run any time content changes.
export async function POST() {
  if (!supabaseAdmin) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const now = new Date().toISOString();
  const rows = [
    { key: "skill_tiers", data: skillTiers },
    { key: "daily_questions", data: dailyQuestions },
    { key: "sql_questions", data: sqlQuestions },
    { key: "sql_seed", data: { seed: SEED_SQL, schema: SCHEMA } },
    { key: "materials", data: materials },
    { key: "youtube", data: youtubeLibrary },
    { key: "roadmap", data: roadmap },
    { key: "node_questions", data: sqlNodeQuestions },
    { key: "sprint_priorities", data: sprintPriorities },
  ].map((r) => ({ ...r, updated_at: now }));

  const { error } = await supabaseAdmin.from("levelup_content").upsert(rows);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, seeded: rows.map((r) => r.key) });
}
