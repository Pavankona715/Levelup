"use client";

// ---------------------------------------------------------------------------
// A tiny global store for user progress. Source of truth is Supabase (via the
// /api/progress route), with localStorage as an instant offline cache. On first
// run it migrates any existing local progress up to Supabase.
//
// Learning notes for you (the owner of this repo):
//  - "use client" means this runs in the BROWSER. It talks to Supabase through
//    a server API route so the service-role key never reaches the client.
//  - React Context lets any component read this state without prop drilling.
// ---------------------------------------------------------------------------

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Streak = {
  current: number;
  best: number;
  lastActiveDate: string | null; // YYYY-MM-DD
};

type Progress = {
  streak: Streak;
  completedDaily: string[]; // ids of finished daily questions
  planTasks: Record<string, boolean>; // "weekIndex:taskIndex" -> done
  skillAnswers: Record<string, "yes" | "partial" | "no">;
  nodeStatus: Record<string, "completed" | "mastered">; // roadmap graph nodes
  drafts: Record<string, string>; // per-question editor code you've typed
  solvedOn: Record<string, string>; // question id -> YYYY-MM-DD it was solved
  timeSpent: Record<string, number>; // question id -> total seconds spent on it
};

const EMPTY: Progress = {
  streak: { current: 0, best: 0, lastActiveDate: null },
  completedDaily: [],
  planTasks: {},
  skillAnswers: {},
  nodeStatus: {},
  drafts: {},
  solvedOn: {},
  timeSpent: {},
};

const STORAGE_KEY = "learn-platform-progress-v1";

// Returns today's date as YYYY-MM-DD in the user's own timezone.
export function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

// How many days apart are two YYYY-MM-DD strings?
function daysBetween(a: string, b: string): number {
  const ms = new Date(b + "T00:00:00").getTime() - new Date(a + "T00:00:00").getTime();
  return Math.round(ms / 86_400_000);
}

type StoreValue = Progress & {
  ready: boolean;
  toggleDaily: (id: string) => void;
  toggleTask: (key: string) => void;
  setSkill: (id: string, value: "yes" | "partial" | "no") => void;
  setNodeStatus: (id: string, value: "completed" | "mastered" | null) => void;
  setDraft: (id: string, code: string) => void;
  addTime: (id: string, seconds: number) => void;
  resetTime: (id: string) => void;
  checkIn: () => void;
  reset: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(EMPTY);
  const [ready, setReady] = useState(false);

  // Load once on mount.
  // Load: prefer Supabase (durable, multi-device); fall back to the localStorage
  // cache when offline. On first run, migrate any existing local progress up.
  useEffect(() => {
    let cancelled = false;

    let local: Progress | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) local = { ...EMPTY, ...JSON.parse(raw) };
    } catch {
      // Corrupt cache — ignore.
    }

    (async () => {
      try {
        const res = await fetch("/api/progress");
        if (res.ok) {
          const server = (await res.json()) as Partial<Progress>;
          if (server && Object.keys(server).length > 0) {
            if (!cancelled) setProgress({ ...EMPTY, ...server });
          } else if (local) {
            // Server empty but we have local progress → adopt it and push up.
            if (!cancelled) setProgress(local);
            fetch("/api/progress", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(local),
            }).catch(() => {});
          }
        } else if (local && !cancelled) {
          setProgress(local);
        }
      } catch {
        // Offline / no Supabase — use the local cache.
        if (local && !cancelled) setProgress(local);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Save whenever progress changes (after the initial load). Writes to the
  // localStorage cache immediately, and debounces a push to Supabase.
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage full / disabled — Supabase is still the source of truth.
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(progress),
      }).catch(() => {});
    }, 800);
  }, [progress, ready]);

  // Records activity for today and updates the streak accordingly.
  function checkIn() {
    setProgress((p) => {
      const today = todayStr();
      const last = p.streak.lastActiveDate;
      if (last === today) return p; // already counted today

      let current = 1;
      if (last && daysBetween(last, today) === 1) current = p.streak.current + 1;

      return {
        ...p,
        streak: {
          current,
          best: Math.max(current, p.streak.best),
          lastActiveDate: today,
        },
      };
    });
  }

  function toggleDaily(id: string) {
    setProgress((p) => {
      const done = p.completedDaily.includes(id);
      const completedDaily = done
        ? p.completedDaily.filter((x) => x !== id)
        : [...p.completedDaily, id];
      // Record the day it was solved (for the "today" count); clear on un-solve.
      const solvedOn = { ...p.solvedOn };
      if (done) delete solvedOn[id];
      else solvedOn[id] = todayStr();
      return { ...p, completedDaily, solvedOn };
    });
    // Completing a question counts as being active today.
    checkIn();
  }

  function toggleTask(key: string) {
    setProgress((p) => ({
      ...p,
      planTasks: { ...p.planTasks, [key]: !p.planTasks[key] },
    }));
  }

  function setSkill(id: string, value: "yes" | "partial" | "no") {
    setProgress((p) => ({
      ...p,
      skillAnswers: { ...p.skillAnswers, [id]: value },
    }));
  }

  function setNodeStatus(id: string, value: "completed" | "mastered" | null) {
    setProgress((p) => {
      const nodeStatus = { ...p.nodeStatus };
      if (value === null) delete nodeStatus[id];
      else nodeStatus[id] = value;
      return { ...p, nodeStatus };
    });
    checkIn(); // learning counts as activity for the streak
  }

  // Saves the editor code you've typed for a question so it survives switching
  // questions and reloads. Persisted with the rest of your progress.
  function setDraft(id: string, code: string) {
    setProgress((p) => ({ ...p, drafts: { ...p.drafts, [id]: code } }));
  }

  // Adds `seconds` to the running total of time spent on a question. Called by
  // the per-question timer; the total rides along with the rest of your
  // progress and is persisted to Supabase like everything else.
  function addTime(id: string, seconds: number) {
    if (seconds <= 0) return;
    setProgress((p) => ({
      ...p,
      timeSpent: { ...p.timeSpent, [id]: (p.timeSpent[id] ?? 0) + seconds },
    }));
  }

  // Clears the recorded time for a question, back to zero.
  function resetTime(id: string) {
    setProgress((p) => {
      const timeSpent = { ...p.timeSpent };
      delete timeSpent[id];
      return { ...p, timeSpent };
    });
  }

  function reset() {
    setProgress(EMPTY);
  }

  return (
    <StoreContext.Provider
      value={{ ...progress, ready, toggleDaily, toggleTask, setSkill, setNodeStatus, setDraft, addTime, resetTime, checkIn, reset }}
    >
      {children}
    </StoreContext.Provider>
  );
}

// Custom hook so components just call useStore() instead of useContext(...).
export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
