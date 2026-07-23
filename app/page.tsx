"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Card } from "@/components/ui";
import { skillTiers } from "@/lib/data";
import { roadmap, leafNodesOf, isNodeComplete, CATEGORY_COLOR } from "@/lib/graph";
import { todayStr } from "@/lib/store";

export default function Dashboard() {
  const { streak, completedDaily, skillAnswers, nodeStatus, solvedOn, ready } = useStore();

  const solved = new Set(completedDaily);
  const leaves = leafNodesOf(roadmap);
  const totalTasks = leaves.length;
  const doneTasks = leaves.filter((n) => isNodeComplete(n, nodeStatus, solved)).length;
  const planPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const today = todayStr();
  const todaySolved = Object.values(solvedOn).filter((d) => d === today).length;

  const totalSkill = skillTiers.reduce((n, t) => n + t.questions.length, 0);
  const answeredSkill = Object.keys(skillAnswers).length;

  const stats = [
    { label: "Current streak", value: ready ? String(streak.current) : "—", href: "/daily" },
    { label: "Best streak", value: ready ? String(streak.best) : "—", href: "/daily" },
    { label: "Solved today", value: ready ? String(todaySolved) : "—", href: "/daily" },
    { label: "Plan progress", value: `${planPct}%`, href: "/work-plan" },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <div className="lp-eyebrow mb-2">Product Analyst sprint · 30 days</div>
        <h1 className="text-2xl font-bold text-[var(--lp-ink)]">Welcome back</h1>
        <p className="mt-2 text-sm text-[var(--lp-muted)]">
          Goal: a Product Analyst offer within 30 days. Learn what gets you interview-ready, and apply in parallel.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card hover>
              <div className="lp-mono text-2xl font-bold text-[var(--lp-ink)]">{s.value}</div>
              <div className="lp-eyebrow mt-1.5">{s.label}</div>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-[var(--lp-ink)]">Today&apos;s move</h2>
          <p className="mt-1.5 text-sm text-[var(--lp-muted)]">
            Solve one daily coding question to extend your streak. Try it in the editor
            before revealing the solution.
          </p>
          <Link href="/daily" className="lp-btn lp-btn-primary mt-4">
            Go to today&apos;s question
          </Link>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-[var(--lp-ink)]">Where to start</h2>
          <p className="mt-1.5 text-sm text-[var(--lp-muted)]">
            {answeredSkill === 0
              ? "Take the skill test first — it finds your baseline and where the plan should begin."
              : `You've self-assessed ${answeredSkill}/${totalSkill} skills. Review your results anytime.`}
          </p>
          <Link href="/skill-test" className="lp-btn lp-btn-secondary mt-4">
            {answeredSkill === 0 ? "Take the skill test" : "Review skill test"}
          </Link>
        </Card>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--lp-ink)]">Roadmap progress</h2>
          <Link href="/work-plan" className="lp-link text-xs">
            Open the map →
          </Link>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {(roadmap.children ?? []).map((cat) => {
            const catLeaves = leafNodesOf(cat);
            const done = catLeaves.filter((n) => isNodeComplete(n, nodeStatus, solved)).length;
            const pct = catLeaves.length ? Math.round((done / catLeaves.length) * 100) : 0;
            const color = `var(${CATEGORY_COLOR[cat.category]})`;
            return (
              <Link key={cat.id} href="/work-plan" className="flex items-center gap-3">
                <span className="w-32 shrink-0 truncate text-sm text-[var(--lp-ink)]">
                  {cat.label}
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--lp-bg-3)]">
                  <span
                    className="block h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, background: color }}
                  />
                </span>
                <span className="lp-mono w-8 shrink-0 text-right text-xs text-[var(--lp-faint)]">
                  {pct}%
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
