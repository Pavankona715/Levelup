"use client";

// ---------------------------------------------------------------------------
// A live, per-question stopwatch for the coding practice IDE.
//
// What it counts: wall-clock seconds while a question is open AND the tab is
// visible. Switch away to another tab and the clock pauses (so leaving the
// page open overnight doesn't inflate your time).
//
// When you solve it: pass `stopped` (the question's "done" state). The clock
// freezes at the time it took, turns green, and the final total is banked to
// the DB immediately.
//
// Reset: the ↺ button zeroes the recorded time for this question.
//
// How it's stored: it accumulates into the shared progress store via addTime(),
// which persists the whole progress blob to Supabase — so the total survives
// reloads and follows you across devices. We flush periodically (every 15s),
// when you hide the tab, when you solve it, and when you leave the question.
//
// Learning note (for the owner of this repo):
//  - We keep the counters in refs, not React state, because the interval
//    callback closes over its variables once; a ref lets it read/write the
//    latest value without re-creating the interval every render.
//  - addTime / resetTime / timeSpent / stopped are read through refs too, so
//    the ticking effect only re-runs when the *question* changes — not on every
//    store update (which would otherwise reset the clock the moment we flushed).
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { Icons } from "@/components/icons";

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}:${String(m % 60).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function QuestionTimer({
  questionId,
  stopped = false,
}: {
  questionId: string;
  stopped?: boolean;
}) {
  const { timeSpent, addTime, resetTime } = useStore();

  // Mirror the latest store values / props into refs so the ticking effect can
  // read them without listing them as dependencies (which would restart it).
  const timeSpentRef = useRef(timeSpent);
  timeSpentRef.current = timeSpent;
  const addTimeRef = useRef(addTime);
  addTimeRef.current = addTime;
  const resetTimeRef = useRef(resetTime);
  resetTimeRef.current = resetTime;
  const stoppedRef = useRef(stopped);
  stoppedRef.current = stopped;

  const [display, setDisplay] = useState(0);

  // Counters kept in refs so both effects and the reset handler share them.
  const baseRef = useRef(0); // seconds already banked before this sitting
  const sittingRef = useRef(0); // seconds counted this sitting
  const committedRef = useRef(0); // how much of `sitting` we've pushed to the store
  const lastRef = useRef(Date.now()); // timestamp of the previous tick

  // Push any not-yet-saved seconds into the store (→ Supabase).
  const flush = useCallback(() => {
    const delta = sittingRef.current - committedRef.current;
    if (delta > 0) {
      addTimeRef.current(questionId, delta);
      committedRef.current = sittingRef.current;
    }
  }, [questionId]);

  // Zero this question's time, in the store and on screen.
  const handleReset = useCallback(() => {
    resetTimeRef.current(questionId);
    baseRef.current = 0;
    sittingRef.current = 0;
    committedRef.current = 0;
    lastRef.current = Date.now();
    setDisplay(0);
  }, [questionId]);

  useEffect(() => {
    baseRef.current = timeSpentRef.current[questionId] ?? 0;
    sittingRef.current = 0;
    committedRef.current = 0;
    lastRef.current = Date.now();
    setDisplay(baseRef.current);

    const tick = setInterval(() => {
      const now = Date.now();
      // Solved or tab hidden → pause: don't credit the gap, just re-baseline.
      if (stoppedRef.current || (typeof document !== "undefined" && document.hidden)) {
        lastRef.current = now;
        return;
      }
      const delta = Math.round((now - lastRef.current) / 1000);
      lastRef.current = now;
      if (delta <= 0) return;
      sittingRef.current += delta;
      setDisplay(baseRef.current + sittingRef.current);
    }, 1000);

    const flushTimer = setInterval(flush, 15_000);
    const onVisibility = () => {
      if (document.hidden) flush();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(tick);
      clearInterval(flushTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      flush(); // commit remaining seconds when leaving the question / unmounting
    };
  }, [questionId, flush]);

  // The moment the question is solved, bank the time it took right away.
  useEffect(() => {
    if (stopped) flush();
  }, [stopped, flush]);

  return (
    <div
      className="flex items-center gap-2 rounded-lg border px-3 py-1.5"
      style={{
        borderColor: stopped
          ? "color-mix(in srgb, var(--lp-success) 35%, transparent)"
          : "var(--lp-line)",
        background: stopped
          ? "color-mix(in srgb, var(--lp-success) 8%, transparent)"
          : "var(--lp-bg-3)",
      }}
      title={
        stopped
          ? "Solved — time locked in"
          : "Time spent on this question (pauses when the tab is hidden)"
      }
    >
      <span
        className="lp-mono text-xs font-medium"
        style={{ color: stopped ? "var(--lp-success)" : "var(--lp-muted)" }}
      >
        {stopped ? "✓" : "⏱"} {formatDuration(display)}
      </span>
      <button
        onClick={handleReset}
        className="lp-btn-icon"
        title="Reset timer for this question"
        aria-label="Reset timer for this question"
      >
        <Icons.reset />
      </button>
    </div>
  );
}
