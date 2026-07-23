"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";

export type ConceptData = {
  label: string;
  color: string; // CSS var name, e.g. "--lp-signal"
  difficulty?: string;
  duration?: string;
  status?: "completed" | "mastered";
  hasChildren: boolean;
  expanded: boolean;
  progress?: number; // 0..1 for parent nodes
  isRoot?: boolean;
  selected?: boolean;
  onToggle: () => void;
};

export function ConceptNode({ data }: NodeProps) {
  const d = data as unknown as ConceptData;
  const color = `var(${d.color})`;

  const ring =
    d.status === "mastered"
      ? "var(--lp-warning)"
      : d.status === "completed"
        ? "var(--lp-success)"
        : d.selected
          ? color
          : "var(--lp-line)";

  return (
    <div
      className="lp-graph-node group"
      style={{
        borderColor: ring,
        borderWidth: d.status || d.selected ? 1.5 : 1,
        boxShadow: d.selected ? `0 0 0 3px color-mix(in srgb, ${color} 18%, transparent)` : undefined,
        width: d.isRoot ? 220 : 200,
      }}
    >
      <Handle type="target" position={Position.Left} className="!opacity-0" />
      <Handle type="source" position={Position.Right} className="!opacity-0" />

      <div className="flex items-center gap-2.5 px-3 py-2.5">
        {/* category dot / status glyph */}
        <span
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold"
          style={{
            background: `color-mix(in srgb, ${color} 14%, transparent)`,
            color,
          }}
        >
          {d.status === "mastered" ? "★" : d.status === "completed" ? "✓" : "●"}
        </span>

        <div className="min-w-0 flex-1">
          <div
            className={`truncate ${d.isRoot ? "text-sm font-bold" : "text-[13px] font-semibold"} text-[var(--lp-ink)]`}
          >
            {d.label}
          </div>
          {(d.difficulty || d.duration) && (
            <div className="lp-mono mt-0.5 flex items-center gap-1.5 text-[9px] uppercase tracking-wide text-[var(--lp-faint)]">
              {d.difficulty && <span>{d.difficulty}</span>}
              {d.difficulty && d.duration && <span>·</span>}
              {d.duration && <span>{d.duration}</span>}
            </div>
          )}
        </div>

        {/* expand toggle */}
        {d.hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              d.onToggle();
            }}
            className="grid h-5 w-5 shrink-0 place-items-center rounded-md text-[var(--lp-faint)] transition-colors hover:bg-[var(--lp-bg-3)] hover:text-[var(--lp-ink)]"
            style={{ transform: d.expanded ? "rotate(90deg)" : "none" }}
            title={d.expanded ? "Collapse" : "Expand"}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>

      {/* parent progress bar */}
      {d.hasChildren && typeof d.progress === "number" && (
        <div className="mx-3 mb-2 h-1 overflow-hidden rounded-full bg-[var(--lp-bg-3)]">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.round(d.progress * 100)}%`, background: color }}
          />
        </div>
      )}
    </div>
  );
}
