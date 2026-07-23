"use client";

import { RoadmapGraph } from "@/components/graph/RoadmapGraph";

export default function RoadmapPage() {
  return (
    <div className="mx-auto max-w-[1700px]">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="lp-eyebrow">Product Analyst · knowledge map</div>
          <h1 className="text-lg font-semibold text-[var(--lp-ink)]">Roadmap</h1>
        </div>
        <p className="lp-mono text-[10px] uppercase tracking-[0.15em] text-[var(--lp-faint)]">
          Click a node to open its lesson · ▸ to expand · drag & scroll to explore
        </p>
      </div>

      <div className="app-card h-[calc(100vh_-_9.5rem)] min-h-[560px] overflow-hidden p-0">
        <RoadmapGraph />
      </div>
    </div>
  );
}
