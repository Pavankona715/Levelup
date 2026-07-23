"use client";

// ---------------------------------------------------------------------------
// The right-hand IDE pane: language/toolbar strip, a line-numbered code editor,
// a cursor position readout, a results panel, and a Run/Reset action bar.
//
// How it stays safe:
//  - Your code runs inside a Web Worker, on a separate thread. It has no access
//    to the page, the DOM, or this app's data.
//  - A 2-second timeout terminates the worker, so an infinite loop can't freeze
//    the tab.
//
// How grading works:
//  - We build your code into a function with `new Function`, then call the
//    function you were asked to write with each test's args and deep-compare
//    the result to the expected value.
// ---------------------------------------------------------------------------

import { useRef, useState } from "react";
import type { ReactCodeMirrorRef } from "@uiw/react-codemirror";
import type { DailyTest } from "@/lib/data";
import { useStore } from "@/lib/store";
import { CodeEditor } from "@/components/CodeEditor";
import { Icons } from "@/components/icons";

// This string is the ENTIRE program the Web Worker runs. It is plain ES5-ish
// JS (no imports) because it executes in an isolated worker context.
const WORKER_SRC = `
function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  var ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (var i = 0; i < ka.length; i++) {
    if (!Object.prototype.hasOwnProperty.call(b, ka[i])) return false;
    if (!deepEqual(a[ka[i]], b[ka[i]])) return false;
  }
  return true;
}
function show(v) { try { return JSON.stringify(v); } catch (e) { return String(v); } }
self.onmessage = function (e) {
  var code = e.data.code, functionName = e.data.functionName, tests = e.data.tests || [];
  var logs = [];
  var sandboxConsole = { log: function () {
    logs.push(Array.prototype.slice.call(arguments)
      .map(function (x) { return typeof x === 'object' ? show(x) : String(x); }).join(' '));
  } };
  function revive(a) { return (a && typeof a === 'object' && a.__fn) ? eval('(' + a.__fn + ')') : a; }
  var error = null, results = [];
  try {
    var factory = new Function('console',
      code + '\\n;return typeof ' + functionName + ' !== "undefined" ? ' + functionName + ' : undefined;');
    var fn = factory(sandboxConsole);
    if (tests.length) {
      if (typeof fn !== 'function') {
        error = 'Could not find a function named "' + functionName + '". Make sure you define it.';
      } else {
        results = tests.map(function (t) {
          try {
            var args = (t.args || []).map(revive);
            var out = fn.apply(null, args);
            return { name: t.name, pass: deepEqual(out, t.expected), got: show(out), expected: show(t.expected) };
          } catch (err) {
            return { name: t.name, pass: false, got: String(err), expected: show(t.expected) };
          }
        });
      }
    }
  } catch (err) {
    error = String(err);
  }
  self.postMessage({ logs: logs, results: results, error: error });
};
`;

type TestResult = { name: string; pass: boolean; got: string; expected: string };

export function CodeRunner({
  questionId,
  starter,
  functionName,
  tests,
  done,
  engine,
  onEngineChange,
  onToggleDone,
  onAllPass,
}: {
  questionId: string;
  starter: string;
  functionName: string;
  tests?: DailyTest[];
  done?: boolean;
  engine: "sql" | "js";
  onEngineChange: (m: "sql" | "js") => void;
  onToggleDone?: () => void;
  onAllPass?: () => void;
}) {
  const { drafts, setDraft } = useStore();
  const [code, setCode] = useState(() => drafts[questionId] ?? starter);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Update immediately, and debounce-save the draft (persists to Supabase).
  function updateCode(v: string) {
    setCode(v);
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => setDraft(questionId, v), 500);
  }

  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [results, setResults] = useState<TestResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ran, setRan] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [ranSelection, setRanSelection] = useState(false);
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  // Run the current selection if any, otherwise the whole file.
  function getRunText(): { text: string; isSelection: boolean } {
    const view = editorRef.current?.view;
    if (view) {
      const sel = view.state.selection.main;
      if (!sel.empty) return { text: view.state.sliceDoc(sel.from, sel.to), isSelection: true };
    }
    return { text: code, isSelection: false };
  }

  function run() {
    setRunning(true);
    setRan(true);
    setLogs([]);
    setResults([]);
    setError(null);
    const { text, isSelection } = getRunText();
    setRanSelection(isSelection);

    const blob = new Blob([WORKER_SRC], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = setTimeout(() => {
      cleanup();
      setError("Timed out after 2s — check for an infinite loop.");
      setRunning(false);
    }, 2000);

    worker.onmessage = (e: MessageEvent) => {
      clearTimeout(timer);
      cleanup();
      const data = e.data as { logs: string[]; results: TestResult[]; error: string | null };
      setLogs(data.logs);
      setResults(data.results);
      setError(data.error);
      setRunning(false);
      if (!isSelection && data.results.length > 0 && data.results.every((r) => r.pass))
        onAllPass?.();
    };
    worker.onerror = (e) => {
      clearTimeout(timer);
      cleanup();
      setError(e.message || "Something went wrong running your code.");
      setRunning(false);
    };
    // Only run the test suite for a full run; a selection just executes.
    worker.postMessage({ code: text, functionName, tests: isSelection ? [] : tests ?? [] });
  }

  function reset() {
    setCode(starter);
    setDraft(questionId, starter);
    setRan(false);
    setLogs([]);
    setResults([]);
    setError(null);
    setCursor({ line: 1, col: 1 });
  }

  const allPass = results.length > 0 && results.every((r) => r.pass);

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
        <button onClick={reset} className="lp-btn-icon" title="Reset to starter code">
          <Icons.reset />
        </button>
      </div>

      {/* Editor */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <CodeEditor
          ref={editorRef}
          value={code}
          onChange={updateCode}
          language="javascript"
          onRun={run}
          onCursor={(line, col) => setCursor({ line, col })}
        />
      </div>

      {/* Status strip */}
      <div className="flex shrink-0 items-center justify-between border-t border-[var(--lp-line)] px-4 py-1">
        <span className="lp-mono text-[11px] text-[var(--lp-faint)]">
          Highlight code to run just that part
        </span>
        <span className="lp-mono text-[11px] text-[var(--lp-faint)]">
          Ln {cursor.line}, Col {cursor.col}
        </span>
      </div>

      {/* Results panel (only after a run) */}
      {ran && (
        <div className="max-h-52 shrink-0 space-y-2 overflow-y-auto border-t border-[var(--lp-line)] bg-[var(--lp-bg-3)] px-4 py-3">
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

          {ranSelection && !error && (
            <div className="lp-mono text-[11px] text-[var(--lp-faint)]">
              Ran the highlighted selection (tests skipped).
            </div>
          )}

          {results.length > 0 && (
            <>
              {allPass && (
                <div className="lp-badge lp-badge-success w-full justify-start rounded-lg px-3 py-1.5 text-sm">
                  All tests passed — marked done, streak banked.
                </div>
              )}
              <ul className="space-y-1">
                {results.map((r, i) => (
                  <li
                    key={i}
                    className={`rounded-lg px-3 py-1.5 text-sm ${r.pass ? "lp-badge-success" : "lp-badge-danger"}`}
                    style={{ borderWidth: 1, borderStyle: "solid" }}
                  >
                    <span className="font-semibold">
                      {r.pass ? "✓" : "✗"} {r.name}
                    </span>
                    {!r.pass && (
                      <span className="lp-mono ml-2 text-xs">
                        got {r.got} · expected {r.expected}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}

          {logs.length > 0 && (
            <div>
              <div className="lp-eyebrow">Console</div>
              <pre className="lp-mono mt-1 overflow-x-auto rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg)] p-3 text-xs leading-relaxed text-[var(--lp-ink)]">
                {logs.join("\n")}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Action bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--lp-line)] px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleDone}
            className={`lp-btn ${done ? "lp-btn-primary" : "lp-btn-secondary"}`}
          >
            {done ? "✓ Solved" : "Mark solved"}
          </button>
          {!tests?.length && (
            <span className="lp-mono text-xs text-[var(--lp-faint)]">
              No auto-tests — run to see console output
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={reset} className="lp-btn lp-btn-secondary">
            Reset
          </button>
          <button onClick={run} disabled={running} className="lp-btn lp-btn-primary">
            {running ? "Running…" : "▶ Run Code"}
          </button>
        </div>
      </div>
    </div>
  );
}
