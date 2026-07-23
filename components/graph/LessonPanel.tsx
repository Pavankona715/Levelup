"use client";

import { CATEGORY_LABEL, CATEGORY_COLOR, type GraphNode } from "@/lib/graph";
import { NodePractice } from "./NodePractice";

const DIFF_BADGE: Record<string, string> = {
  Beginner: "lp-badge-success",
  Intermediate: "lp-badge-warning",
  Advanced: "lp-badge-danger",
};

export function LessonPanel({
  node,
  status,
  onStatus,
  onClose,
  onSelect,
}: {
  node: GraphNode;
  status?: "completed" | "mastered";
  onStatus: (s: "completed" | "mastered" | null) => void;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const color = `var(${CATEGORY_COLOR[node.category]})`;

  return (
    <aside className="pointer-events-auto absolute right-4 top-4 bottom-4 z-20 flex w-[440px] max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl border border-[var(--lp-line)] bg-[var(--lp-bg)] shadow-lg shadow-black/10">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[var(--lp-line)] px-5 py-4">
        <div className="min-w-0">
          <div className="lp-eyebrow" style={{ color }}>
            {CATEGORY_LABEL[node.category]}
          </div>
          <h2 className="mt-1 text-lg font-bold text-[var(--lp-ink)]">{node.label}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {node.difficulty && (
              <span className={`lp-badge ${DIFF_BADGE[node.difficulty]}`}>{node.difficulty}</span>
            )}
            {node.duration && (
              <span className="lp-mono text-xs text-[var(--lp-faint)]">{node.duration}</span>
            )}
            {status && (
              <span className="lp-mono text-xs" style={{ color: status === "mastered" ? "var(--lp-warning)" : "var(--lp-success)" }}>
                {status === "mastered" ? "★ Mastered" : "✓ Completed"}
              </span>
            )}
          </div>
        </div>
        <button onClick={onClose} className="lp-btn-icon shrink-0" title="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {node.summary && (
          <div>
            <div className="lp-eyebrow mb-1.5">Concept</div>
            <p className="text-sm leading-relaxed text-[var(--lp-ink)]">{node.summary}</p>
          </div>
        )}

        {node.points && node.points.length > 0 && (
          <div>
            <div className="lp-eyebrow mb-1.5">Key points</div>
            <ul className="space-y-1.5">
              {node.points.map((p, i) => (
                <li key={i} className="flex gap-2 text-sm text-[var(--lp-ink)]">
                  <span style={{ color }}>•</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {node.example && (
          <div>
            <div className="lp-eyebrow mb-1.5">Example</div>
            <pre className="lp-mono overflow-x-auto rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg-3)] p-3 text-xs leading-relaxed text-[var(--lp-ink)]">
              <code>{node.example}</code>
            </pre>
          </div>
        )}

        {node.children && node.children.length > 0 && (
          <div>
            <div className="lp-eyebrow mb-1.5">Explore next</div>
            <div className="flex flex-wrap gap-1.5">
              {node.children.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelect(c.id)}
                  className="rounded-full border border-[var(--lp-line)] px-2.5 py-1 text-xs font-medium text-[var(--lp-muted)] transition-colors hover:border-[var(--lp-line-2)] hover:bg-[var(--lp-bg-3)] hover:text-[var(--lp-ink)]"
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {node.questions && node.questions.length > 0 ? (
          <NodePractice questions={node.questions} />
        ) : (
          node.category === "sql" &&
          (!node.children || node.children.length === 0) && (
            <a href="/daily" className="lp-link inline-block text-sm">
              → Practice this in the SQL runner
            </a>
          )
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 border-t border-[var(--lp-line)] px-5 py-3">
        <button
          onClick={() => onStatus(status === "completed" ? null : "completed")}
          className={`lp-btn flex-1 ${status === "completed" ? "lp-btn-primary" : "lp-btn-secondary"}`}
        >
          {status === "completed" ? "✓ Completed" : "Mark complete"}
        </button>
        <button
          onClick={() => onStatus(status === "mastered" ? null : "mastered")}
          className="lp-btn lp-btn-secondary"
          title="Mastered — you could teach it"
          style={status === "mastered" ? { borderColor: "var(--lp-warning)", color: "var(--lp-warning)" } : undefined}
        >
          ★ Master
        </button>
      </div>
    </aside>
  );
}
