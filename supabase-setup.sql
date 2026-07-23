-- ===========================================================================
-- LevelUp — Supabase schema. Run this once in the Supabase SQL Editor.
-- All tables are namespaced with the `levelup_` prefix so they never collide
-- with the other tables already in this project.
-- ===========================================================================

-- 1) Single-user progress. One row (id = 'default') holding the whole
--    progress blob (streak, completions, skill answers, roadmap node status,
--    per-question drafts, and per-question time spent).
create table if not exists public.levelup_profile (
  id         text primary key default 'default',
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.levelup_profile (id) values ('default')
on conflict (id) do nothing;

-- 2) Content, stored as JSONB keyed by type (skill_tiers, daily_questions,
--    sql_questions, sql_seed, materials, youtube, roadmap, node_questions,
--    sprint_priorities). Seeded from the app via POST /api/seed.
create table if not exists public.levelup_content (
  key        text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- RLS is intentionally NOT enabled. The app reaches these tables only through
-- a server route using the service-role key (which bypasses RLS regardless),
-- so no policies are needed.
