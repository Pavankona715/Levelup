"use client";

// A slide-over "notes" sheet you can pull up while solving. Shows every concept
// (explanation, example, and reference queries) with a search box to jump to a
// topic. Overlays the current screen; Esc or backdrop click closes it.

import { useEffect, useMemo, useState } from "react";
import { roadmap, type GraphNode } from "@/lib/graph";
import { ConceptBody } from "@/components/ConceptBody";

const DIFF_BADGE: Record<string, string> = {
  Beginner: "lp-badge-success",
  Intermediate: "lp-badge-warning",
  Advanced: "lp-badge-danger",
};

type Entry = { node: GraphNode; path: string[]; haystack: string };

function hasOwnContent(n: GraphNode): boolean {
  return !!(
    n.summary ||
    (n.points && n.points.length) ||
    n.example ||
    (n.questions && n.questions.length)
  );
}

// Flatten the graph into searchable concept entries once (roadmap is static).
const ENTRIES: Entry[] = (() => {
  const out: Entry[] = [];
  const walk = (n: GraphNode, path: string[]) => {
    if (hasOwnContent(n)) {
      const haystack = [
        n.label,
        n.summary ?? "",
        n.example ?? "",
        ...(n.points ?? []),
        ...(n.questions ?? []).map((q) => q.prompt),
        ...path,
      ]
        .join(" ")
        .toLowerCase();
      out.push({ node: n, path, haystack });
    }
    n.children?.forEach((c) => walk(c, [...path, n.label]));
  };
  (roadmap.children ?? []).forEach((cat) => walk(cat, []));
  return out;
})();

export function NotesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const q = search.trim().toLowerCase();
  const filtered = useMemo(
    () => (q ? ENTRIES.filter((e) => e.haystack.includes(q)) : ENTRIES),
    [q],
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" onClick={onClose} aria-hidden />
      <aside className="absolute bottom-0 right-0 top-0 flex w-[min(600px,94vw)] flex-col border-l border-[var(--lp-line)] bg-[var(--lp-bg)] shadow-lg shadow-black/10">
        <header className="shrink-0 border-b border-[var(--lp-line)] px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="lp-eyebrow">Revision</div>
              <h2 className="text-lg font-bold text-[var(--lp-ink)]">Notes</h2>
            </div>
            <button onClick={onClose} className="lp-btn-icon" title="Close (Esc)" aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search concepts, keywords, queries…"
            className="lp-input mt-2 w-full py-1.5 text-xs"
            autoFocus
          />
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
          {filtered.length === 0 ? (
            <p className="lp-mono text-xs text-[var(--lp-faint)]">No concepts match “{search}”.</p>
          ) : (
            filtered.map((e) => (
              <div key={e.node.id} className="rounded-lg border border-[var(--lp-line)] p-3">
                {e.path.length > 0 && <div className="lp-eyebrow mb-1">{e.path.join(" · ")}</div>}
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--lp-ink)]">{e.node.label}</h3>
                  {e.node.difficulty && (
                    <span className={`lp-badge ${DIFF_BADGE[e.node.difficulty]}`}>
                      {e.node.difficulty}
                    </span>
                  )}
                </div>
                <ConceptBody node={e.node} />
              </div>
            ))
          )}
          <div className="lp-mono pt-1 text-[11px] text-[var(--lp-faint)]">
            {filtered.length} concept{filtered.length === 1 ? "" : "s"}
          </div>
        </div>
      </aside>
    </div>
  );
}
