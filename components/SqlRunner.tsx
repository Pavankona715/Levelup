"use client";

// The SQL editor pane: syntax-highlighted CodeMirror editor, a result table, a
// pass/fail verdict (compared to a reference query), and Run/Reset actions.
// SQL executes in the browser via sql.js — see lib/sqldb.ts.
// Highlight part of the query to run just that selection (exploration, ungraded).

import { useRef, useState } from "react";
import type { ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { runAndGrade, type SqlResult } from "@/lib/sqldb";
import { SEED_SQL } from "@/lib/sqlQuestions";
import { Icons } from "@/components/icons";
import { useStore } from "@/lib/store";
import { CodeEditor } from "@/components/CodeEditor";
import { ResultTable } from "@/components/SqlResultTable";

export function SqlRunner({
  questionId,
  starter,
  reference,
  done,
  engine,
  onEngineChange,
  onToggleDone,
  onAllPass,
}: {
  questionId: string;
  starter: string;
  reference: string;
  done?: boolean;
  engine: "sql" | "js";
  onEngineChange: (m: "sql" | "js") => void;
  onToggleDone?: () => void;
  onAllPass?: () => void;
}) {
  const { drafts, setDraft } = useStore();
  const [query, setQuery] = useState(() => drafts[questionId] ?? starter);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SqlResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pass, setPass] = useState<boolean | null>(null);
  const [ran, setRan] = useState(false);
  const [ranSelection, setRanSelection] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [showExpected, setShowExpected] = useState(false);
  const [expected, setExpected] = useState<SqlResult | null>(null);

  // Runs the reference query so the learner can see the target result table.
  async function toggleExpected() {
    if (showExpected) {
      setShowExpected(false);
      return;
    }
    setShowExpected(true);
    if (!expected) {
      const outcome = await runAndGrade(reference, SEED_SQL);
      setExpected(outcome.result);
    }
  }

  // Update immediately, debounce-save the draft (persists to Supabase).
  function updateQuery(v: string) {
    setQuery(v);
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => setDraft(questionId, v), 500);
  }

  // Run the current selection if any, otherwise the whole query.
  function getRunText(): { text: string; isSelection: boolean } {
    const view = editorRef.current?.view;
    if (view) {
      const sel = view.state.selection.main;
      if (!sel.empty) return { text: view.state.sliceDoc(sel.from, sel.to), isSelection: true };
    }
    return { text: query, isSelection: false };
  }

  async function run() {
    setRunning(true);
    setRan(true);
    setError(null);
    setResult(null);
    setPass(null);
    const { text, isSelection } = getRunText();
    setRanSelection(isSelection);
    try {
      // Grade whatever was run — the whole query, or just the highlighted part.
      const outcome = await runAndGrade(text, SEED_SQL, reference);
      setResult(outcome.result);
      setError(outcome.error);
      setPass(outcome.pass);
      if (outcome.pass) onAllPass?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }

  function reset() {
    setQuery(starter);
    setDraft(questionId, starter);
    setRan(false);
    setResult(null);
    setError(null);
    setPass(null);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Toolbar */}
      <div className="flex shrink-0 items-center justify-between border-b border-[var(--lp-line)] bg-[var(--lp-bg-3)] px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="lp-eyebrow">Engine</span>
          <select
            value={engine}
            onChange={(e) => onEngineChange(e.target.value as "sql" | "js")}
            className="cursor-pointer rounded bg-[var(--lp-bg)] px-2 py-0.5 lp-mono text-xs font-medium text-[var(--lp-ink)] outline-none ring-1 ring-[var(--lp-line-2)]"
          >
            <option value="sql">SQLite</option>
            <option value="js">JavaScript</option>
          </select>
        </div>
        <button onClick={reset} className="lp-btn-icon" title="Reset to starter query">
          <Icons.reset />
        </button>
      </div>

      {/* Editor */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <CodeEditor
          ref={editorRef}
          value={query}
          onChange={updateQuery}
          language="sql"
          onRun={run}
          onCursor={(line, col) => setCursor({ line, col })}
        />
      </div>

      {/* Status strip */}
      <div className="flex shrink-0 items-center justify-between border-t border-[var(--lp-line)] px-4 py-1">
        <span className="lp-mono text-[11px] text-[var(--lp-faint)]">
          Highlight text to run just that part
        </span>
        <span className="lp-mono text-[11px] text-[var(--lp-faint)]">
          Ln {cursor.line}, Col {cursor.col}
        </span>
      </div>

      {/* Results */}
      {ran && (
        <div className="max-h-60 shrink-0 space-y-2 overflow-auto border-t border-[var(--lp-line)] bg-[var(--lp-bg-3)] px-4 py-3">
          {error && (
            <pre
              className="lp-mono overflow-x-auto rounded-lg border p-3 text-xs"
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
              className={`lp-badge w-full justify-start rounded-lg px-3 py-1.5 text-sm ${
                pass ? "lp-badge-success" : "lp-badge-danger"
              }`}
            >
              {pass
                ? "✓ Correct — matches the expected result. Streak banked."
                : "✗ Runs, but the result doesn't match the expected answer yet."}
            </div>
          )}

          {ranSelection && !error && (
            <div className="lp-mono text-[11px] text-[var(--lp-faint)]">
              Graded the highlighted selection.
            </div>
          )}

          {result && result.values.length > 0 && <ResultTable result={result} />}

          {result && result.values.length === 0 && !error && (
            <p className="lp-mono text-xs text-[var(--lp-faint)]">Query ran — 0 rows returned.</p>
          )}
        </div>
      )}

      {/* Expected output */}
      {showExpected && (
        <div className="max-h-52 shrink-0 space-y-2 overflow-auto border-t border-[var(--lp-line)] bg-[var(--lp-bg-3)] px-4 py-3">
          <div className="lp-eyebrow">Expected output</div>
          {expected && expected.values.length > 0 ? (
            <ResultTable result={expected} />
          ) : (
            <p className="lp-mono text-xs text-[var(--lp-faint)]">
              {expected ? "Expected: 0 rows." : "Loading…"}
            </p>
          )}
        </div>
      )}

      {/* Action bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--lp-line)] px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleDone}
            className={`lp-btn ${done ? "lp-btn-primary" : "lp-btn-secondary"}`}
          >
            {done ? "✓ Solved" : "Mark solved"}
          </button>
          <button onClick={toggleExpected} className="lp-link text-sm">
            {showExpected ? "Hide expected output" : "Show expected output"}
          </button>
          {ran && (
            <>
              <span aria-hidden className="h-4 w-px bg-[var(--lp-line-2)]" />
              <button onClick={() => setRan(false)} className="lp-link text-sm">
                Hide output
              </button>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={reset} className="lp-btn lp-btn-secondary">
            Reset
          </button>
          <button onClick={run} disabled={running} className="lp-btn lp-btn-primary">
            {running ? "Running…" : "▶ Run Query"}
          </button>
        </div>
      </div>
    </div>
  );
}
