"use client";

// Renders a node's tiered practice questions (Easy/Medium/Tough). Each question
// has its own compact SQL editor that runs against the seeded database and
// auto-grades against the reference query.

import { useRef, useState } from "react";
import type { ReactCodeMirrorRef } from "@uiw/react-codemirror";
import type { NodeQuestion } from "@/lib/graph";
import { runAndGrade, type SqlResult } from "@/lib/sqldb";
import { SEED_SQL } from "@/lib/sqlQuestions";
import { useStore } from "@/lib/store";
import { CodeEditor } from "@/components/CodeEditor";

const LEVELS: NodeQuestion["level"][] = ["Easy", "Medium", "Tough"];
const LEVEL_BADGE: Record<string, string> = {
  Easy: "lp-badge-success",
  Medium: "lp-badge-warning",
  Tough: "lp-badge-danger",
};

export function NodePractice({ questions }: { questions: NodeQuestion[] }) {
  const ordered = LEVELS.flatMap((level) => questions.filter((q) => q.level === level));
  return (
    <div>
      <div className="lp-eyebrow mb-2">Practice · {questions.length} questions</div>
      <p className="mb-2 text-[11px] text-[var(--lp-faint)]">
        Click a question to open its editor, write SQL, and Run to auto-check.
      </p>
      <div className="space-y-2">
        {ordered.map((q, i) => (
          <QuestionCard key={q.id} q={q} initialOpen={i === 0} />
        ))}
      </div>
    </div>
  );
}

const DEFAULT_DRAFT = "-- write your query, then Run\n";

function QuestionCard({ q, initialOpen = false }: { q: NodeQuestion; initialOpen?: boolean }) {
  const { drafts, setDraft, completedDaily, toggleDaily } = useStore();
  const solved = completedDaily.includes(q.id);
  const [open, setOpen] = useState(initialOpen);
  const [code, setCode] = useState(() => drafts[q.id] ?? DEFAULT_DRAFT);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  // Update immediately, and debounce-save the draft (persists to Supabase).
  function updateCode(v: string) {
    setCode(v);
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => setDraft(q.id, v), 500);
  }
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SqlResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pass, setPass] = useState<boolean | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  async function run() {
    setRunning(true);
    setError(null);
    setResult(null);
    setPass(null);
    // Run a highlighted selection ungraded; otherwise grade the whole query.
    const view = editorRef.current?.view;
    const sel = view?.state.selection.main;
    const isSelection = !!view && !!sel && !sel.empty;
    const text = isSelection ? view!.state.sliceDoc(sel!.from, sel!.to) : code;
    try {
      // Grade whatever was run — the whole query, or the highlighted part.
      const o = await runAndGrade(text, SEED_SQL, q.reference);
      setResult(o.result);
      setError(o.error);
      setPass(o.pass);
      if (o.pass && !solved) toggleDaily(q.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="rounded-lg border border-[var(--lp-line)]">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start gap-2 px-3 py-2 text-left transition-colors hover:bg-[var(--lp-bg-3)]"
      >
        <span className={`lp-badge ${LEVEL_BADGE[q.level]} mt-0.5 shrink-0`}>{q.level}</span>
        <span className="line-clamp-2 min-w-0 flex-1 text-xs text-[var(--lp-ink)]">{q.prompt}</span>
        {solved && <span className="mt-0.5 shrink-0 text-xs text-[var(--lp-success)]">✓</span>}
        <span
          className="mt-0.5 shrink-0 text-[var(--lp-faint)] transition-transform"
          style={{ transform: open ? "rotate(90deg)" : "none" }}
          aria-hidden
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="space-y-2 border-t border-[var(--lp-line)] p-3">
          <p className="text-xs leading-relaxed text-[var(--lp-muted)]">{q.prompt}</p>
          {q.hint && (
            <p className="lp-mono text-[11px] text-[var(--lp-faint)]">Hint: {q.hint}</p>
          )}

          <div className="overflow-hidden rounded-lg border border-[var(--lp-line)]">
            <CodeEditor
              ref={editorRef}
              value={code}
              onChange={updateCode}
              language="sql"
              onRun={run}
              height="140px"
            />
          </div>

          <div className="flex items-center gap-2">
            <button onClick={run} disabled={running} className="lp-btn lp-btn-primary px-3 py-1.5 text-xs">
              {running ? "Running…" : "▶ Run"}
            </button>
            <button
              onClick={() => setShowSolution((s) => !s)}
              className="lp-link text-xs"
            >
              {showSolution ? "Hide solution" : "Show solution"}
            </button>
          </div>

          {error && (
            <pre
              className="lp-mono overflow-x-auto rounded-md border p-2 text-[11px]"
              style={{
                background: "color-mix(in srgb, var(--lp-danger) 8%, transparent)",
                borderColor: "color-mix(in srgb, var(--lp-danger) 25%, transparent)",
                color: "var(--lp-danger)",
              }}
            >
              {error}
            </pre>
          )}

          {pass !== null && !error && (
            <div
              className={`lp-badge w-full justify-start rounded-md px-2 py-1 text-xs ${
                pass ? "lp-badge-success" : "lp-badge-danger"
              }`}
            >
              {pass ? "✓ Correct — matches the expected result." : "✗ Runs, but the result doesn't match yet."}
            </div>
          )}

          {result && result.values.length > 0 && (
            <div className="max-h-40 overflow-auto rounded-md border border-[var(--lp-line)]">
              <table className="w-full border-collapse text-left lp-mono text-[11px]">
                <thead>
                  <tr className="border-b border-[var(--lp-line)] bg-[var(--lp-bg-3)]">
                    {result.columns.map((c) => (
                      <th key={c} className="px-2 py-1 font-medium uppercase text-[var(--lp-faint)]">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.values.slice(0, 50).map((row, ri) => (
                    <tr key={ri} className="border-b border-[var(--lp-line)] last:border-0">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-2 py-1 text-[var(--lp-ink)]">
                          {cell === null ? <span className="text-[var(--lp-faint)]">NULL</span> : String(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {showSolution && (
            <div className="space-y-1.5 border-t border-[var(--lp-line)] pt-2">
              <pre className="lp-mono overflow-x-auto rounded-md border border-[var(--lp-line)] bg-[var(--lp-bg-3)] p-2 text-[11px] leading-relaxed text-[var(--lp-ink)]">
                {q.reference}
              </pre>
              {q.explanation && (
                <p className="text-[11px] leading-relaxed text-[var(--lp-muted)]">{q.explanation}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
