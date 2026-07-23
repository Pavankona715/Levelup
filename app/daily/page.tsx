"use client";

import { useState } from "react";
import { dailyQuestions, type DailyTest } from "@/lib/data";
import { sqlQuestions, type SqlQuestion } from "@/lib/sqlQuestions";
import { roadmap, FEATURED_NODE_ID, type GraphNode } from "@/lib/graph";
import { useStore, todayStr } from "@/lib/store";
import { CodeRunner } from "@/components/CodeRunner";
import { SqlRunner } from "@/components/SqlRunner";
import { SchemaExplorer } from "@/components/SchemaExplorer";
import { QuestionTimer } from "@/components/QuestionTimer";
import { NotesSheet } from "@/components/NotesSheet";
import { Icons } from "@/components/icons";

const DIFF_BADGE: Record<string, string> = {
  Easy: "lp-badge-success",
  Medium: "lp-badge-warning",
  Hard: "lp-badge-danger",
};

const LEVEL_TO_DIFF = { Easy: "Easy", Medium: "Medium", Tough: "Hard" } as const;

// A group for the SQL question dropdown (a concept + its Easy/Medium/Tough).
type SqlGroup = { label: string; items: SqlQuestion[] };

// Build the full SQL practice list: the curated base questions, then every
// graph SQL node's questions (so the whole roadmap is solvable in this IDE).
function buildSqlGroups(): SqlGroup[] {
  const groups: SqlGroup[] = [{ label: "Featured", items: sqlQuestions }];
  const walk = (node: GraphNode) => {
    // The featured questions are already the hardcoded "Featured" group above,
    // so skip the roadmap node that mirrors them (it exists only to feed the
    // progress %) — otherwise they'd appear twice in the dropdown.
    if (node.category === "sql" && node.questions?.length && node.id !== FEATURED_NODE_ID) {
      groups.push({
        label: node.label,
        items: node.questions.map((q) => ({
          id: q.id,
          title: node.label,
          difficulty: LEVEL_TO_DIFF[q.level],
          prompt: q.prompt,
          starter: "-- write your query here\n",
          reference: q.reference,
          hint: q.hint ?? "",
          explanation: q.explanation ?? "",
          level: q.level,
        })),
      });
    }
    node.children?.forEach(walk);
  };
  walk(roadmap);
  return groups;
}

const SQL_GROUPS = buildSqlGroups();
const ALL_SQL = SQL_GROUPS.flatMap((g) => g.items);

const TABS = ["Problem", "Hint", "Solution"] as const;
type Tab = (typeof TABS)[number];
type Mode = "sql" | "js";

function formatCall(fnName: string, t: DailyTest): string {
  const args = t.args
    .map((a) =>
      a && typeof a === "object" && "__fn" in (a as object)
        ? (a as { __fn: string }).__fn
        : JSON.stringify(a),
    )
    .join(", ");
  return `${fnName}(${args}) → ${JSON.stringify(t.expected)}`;
}

export default function DailyPage() {
  const { completedDaily, toggleDaily, streak, solvedOn, ready } = useStore();
  const todaySolved = Object.values(solvedOn).filter((d) => d === todayStr()).length;

  const [mode, setMode] = useState<Mode>("sql");
  const [sqlId, setSqlId] = useState(ALL_SQL[0].id);
  const [jsId, setJsId] = useState(dailyQuestions[0].id);
  const [tab, setTab] = useState<Tab>("Problem");
  const [notesOpen, setNotesOpen] = useState(false);

  const sqlQ = ALL_SQL.find((q) => q.id === sqlId) ?? ALL_SQL[0];
  const jsQ = dailyQuestions.find((q) => q.id === jsId) ?? dailyQuestions[0];

  const activeId = mode === "sql" ? sqlQ.id : jsQ.id;
  const difficulty = mode === "sql" ? sqlQ.difficulty : jsQ.difficulty;
  const title = mode === "sql" ? sqlQ.title : jsQ.title;
  const prompt = mode === "sql" ? sqlQ.prompt : jsQ.prompt;
  const hint = mode === "sql" ? sqlQ.hint : jsQ.hint;
  const explanation = mode === "sql" ? sqlQ.explanation : jsQ.explanation;
  const solution = mode === "sql" ? sqlQ.reference : jsQ.solution;
  const done = completedDaily.includes(activeId);

  // The flat list for the current engine, and where we are in it (for prev/next).
  const activeList = mode === "sql" ? ALL_SQL : dailyQuestions;
  const curIdx = activeList.findIndex((q) => q.id === activeId);

  function goStep(delta: number) {
    const next = activeList[curIdx + delta];
    if (!next) return;
    if (mode === "sql") setSqlId(next.id);
    else setJsId(next.id);
    setTab("Problem");
  }

  function switchMode(m: Mode) {
    setMode(m);
    setTab("Problem");
  }

  return (
    <div className="mx-auto max-w-[1700px]">
      {/* Top strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="lp-eyebrow">Practice</div>
            <h1 className="text-lg font-semibold text-[var(--lp-ink)]">Daily Practice</h1>
          </div>

          <select
            value={activeId}
            onChange={(e) => {
              if (mode === "sql") setSqlId(e.target.value);
              else setJsId(e.target.value);
              setTab("Problem");
            }}
            className="lp-input w-auto max-w-[420px] py-1.5 lp-mono text-xs"
          >
            {mode === "sql"
              ? SQL_GROUPS.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.items.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.level ? `${q.level} · ` : ""}
                        {q.level ? q.prompt.slice(0, 60) : q.title}
                        {completedDaily.includes(q.id) ? "  ✓" : ""}
                      </option>
                    ))}
                  </optgroup>
                ))
              : dailyQuestions.map((q, i) => (
                  <option key={q.id} value={q.id}>
                    {String(i + 1).padStart(2, "0")} · {q.title}
                    {completedDaily.includes(q.id) ? "  ✓" : ""}
                  </option>
                ))}
          </select>

          {/* Prev / next question */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => goStep(-1)}
              disabled={curIdx <= 0}
              className="lp-btn-icon disabled:opacity-30"
              title="Previous question"
              aria-label="Previous question"
            >
              <Icons.chevronLeft />
            </button>
            <button
              onClick={() => goStep(1)}
              disabled={curIdx >= activeList.length - 1}
              className="lp-btn-icon disabled:opacity-30"
              title="Next question"
              aria-label="Next question"
            >
              <Icons.chevronRight />
            </button>
          </div>

          <button
            onClick={() => setNotesOpen(true)}
            className="lp-btn lp-btn-secondary gap-1.5 py-1.5"
            title="Open notes"
          >
            <Icons.notes size={14} /> Notes
          </button>
        </div>

        <div className="flex items-center gap-3">
          {ready && <QuestionTimer key={activeId} questionId={activeId} stopped={done} />}

          <div
            className="flex items-center gap-4 rounded-lg border px-3 py-1.5"
            style={{
              background: "var(--lp-signal-08)",
              borderColor: "color-mix(in srgb, var(--lp-signal) 30%, transparent)",
            }}
          >
            <span className="lp-mono text-xs text-[var(--lp-muted)]">
              🔥 {ready ? streak.current : "—"} streak
            </span>
            <span className="lp-mono text-xs font-semibold text-[var(--lp-signal)]">
              {ready ? todaySolved : "—"} today
            </span>
            <span className="lp-mono text-xs text-[var(--lp-faint)]">
              best {ready ? streak.best : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* IDE split */}
      <div className="app-card flex h-[calc(100vh_-_11rem)] min-h-[540px] overflow-hidden p-0">
        {/* Vertical tab rail */}
        <div className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-[var(--lp-line)] bg-[var(--lp-bg-3)] py-3">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              data-active={t === tab}
              className="lp-nav-item justify-center px-1 py-3"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              title={t}
            >
              {t === tab && <span className="lp-nav-bar" />}
              {t}
            </button>
          ))}
        </div>

        {/* Left: problem statement */}
        <div className="w-[42%] shrink-0 overflow-y-auto border-r border-[var(--lp-line)] p-6">
          {tab === "Problem" && (
            <div>
              <div className="flex items-center gap-2">
                <span className={`lp-badge ${DIFF_BADGE[difficulty]}`}>{difficulty}</span>
                {done && (
                  <span className="lp-mono text-xs text-[var(--lp-success)]">✓ solved</span>
                )}
              </div>
              <h2 className="mt-3 text-xl font-bold text-[var(--lp-ink)]">{title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--lp-ink)]">{prompt}</p>

              {mode === "sql" ? (
                <div className="mt-6">
                  <div className="lp-eyebrow mb-1">Database schema</div>
                  <p className="mb-2 text-[11px] text-[var(--lp-faint)]">
                    Click a table to preview its rows.
                  </p>
                  <SchemaExplorer />
                </div>
              ) : jsQ.tests?.length ? (
                <div className="mt-6">
                  <div className="lp-eyebrow mb-2">Sample cases</div>
                  <div className="space-y-1">
                    {jsQ.tests.map((t, i) => (
                      <pre
                        key={i}
                        className="lp-mono overflow-x-auto rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg-3)] px-3 py-2 text-xs text-[var(--lp-ink)]"
                      >
                        {formatCall(jsQ.functionName, t)}
                      </pre>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-6 lp-mono text-xs text-[var(--lp-faint)]">
                  No auto-tests for this one — run it and check the console output.
                </p>
              )}
            </div>
          )}

          {tab === "Hint" && (
            <div>
              <div className="lp-eyebrow mb-2">Hint</div>
              <p className="text-sm leading-relaxed text-[var(--lp-ink)]">{hint}</p>
              <p className="mt-6 text-xs text-[var(--lp-muted)]">
                Try to write it yourself before opening the Solution tab — struggling with the
                query is what makes SQL stick.
              </p>
            </div>
          )}

          {tab === "Solution" && (
            <div>
              <div className="lp-eyebrow mb-2">{mode === "sql" ? "Reference query" : "Solution"}</div>
              <pre className="lp-mono overflow-x-auto rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg-3)] p-3 text-xs leading-relaxed text-[var(--lp-ink)]">
                <code>{solution}</code>
              </pre>
              <div className="lp-eyebrow mb-2 mt-4">Why it works</div>
              <p className="text-sm leading-relaxed text-[var(--lp-muted)]">{explanation}</p>
            </div>
          )}
        </div>

        {/* Right: editor */}
        <div className="min-w-0 flex-1">
          {mode === "sql" ? (
            <SqlRunner
              key={`${sqlQ.id}:${ready}`}
              questionId={sqlQ.id}
              starter={sqlQ.starter}
              reference={sqlQ.reference}
              done={done}
              engine={mode}
              onEngineChange={switchMode}
              onToggleDone={() => toggleDaily(sqlQ.id)}
              onAllPass={() => {
                if (!done) toggleDaily(sqlQ.id);
              }}
            />
          ) : (
            <CodeRunner
              key={`${jsQ.id}:${ready}`}
              questionId={jsQ.id}
              starter={jsQ.starter}
              functionName={jsQ.functionName}
              tests={jsQ.tests}
              done={done}
              engine={mode}
              onEngineChange={switchMode}
              onToggleDone={() => toggleDaily(jsQ.id)}
              onAllPass={() => {
                if (!done) toggleDaily(jsQ.id);
              }}
            />
          )}
        </div>
      </div>

      <NotesSheet open={notesOpen} onClose={() => setNotesOpen(false)} />
    </div>
  );
}
