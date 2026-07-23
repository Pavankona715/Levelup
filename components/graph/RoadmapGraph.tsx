"use client";

import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  type Node,
  type Edge,
} from "@xyflow/react";
import dagre from "dagre";
import {
  roadmap,
  indexGraph,
  leafNodesOf,
  isNodeComplete,
  CATEGORY_COLOR,
  type GraphNode,
} from "@/lib/graph";
import { useStore } from "@/lib/store";
import { ConceptNode } from "./ConceptNode";
import { LessonPanel } from "./LessonPanel";

const nodeTypes = { concept: ConceptNode };
const { byId, parentOf } = indexGraph(roadmap);

// Real hex for the minimap canvas (CSS vars don't resolve there).
const HEX: Record<string, string> = {
  root: "#4f46e5",
  sql: "#4f46e5",
  python: "#0284c7",
  statistics: "#7c3aed",
  metrics: "#0d9488",
  experimentation: "#059669",
  dashboards: "#ea580c",
  cases: "#d97706",
  behavioral: "#dc2626",
  projects: "#4f46e5",
};

function ancestorsOf(id: string): string[] {
  const chain: string[] = [];
  let p = parentOf.get(id) ?? null;
  while (p) {
    chain.push(p);
    p = parentOf.get(p) ?? null;
  }
  return chain;
}

const NODE_W = 210;
const NODE_H = 72;

function GraphInner() {
  const { nodeStatus, setNodeStatus, completedDaily } = useStore();
  const rf = useReactFlow();

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(["root"]));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const pendingCenter = useRef<string | null>(null);

  const toggle = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const { rfNodes, rfEdges } = useMemo(() => {
    const solved = new Set(completedDaily);
    const visible: { node: GraphNode; parent: string | null }[] = [];
    const walk = (node: GraphNode, parent: string | null) => {
      visible.push({ node, parent });
      if (expanded.has(node.id)) node.children?.forEach((c) => walk(c, node.id));
    };
    walk(roadmap, null);

    const g = new dagre.graphlib.Graph();
    g.setGraph({ rankdir: "LR", nodesep: 20, ranksep: 78 });
    g.setDefaultEdgeLabel(() => ({}));
    visible.forEach((v) => g.setNode(v.node.id, { width: NODE_W, height: NODE_H }));
    const edgePairs: { parent: string; id: string }[] = [];
    visible.forEach((v) => {
      if (v.parent) {
        g.setEdge(v.parent, v.node.id);
        edgePairs.push({ parent: v.parent, id: v.node.id });
      }
    });
    dagre.layout(g);

    const nodes: Node[] = visible.map((v) => {
      const pos = g.node(v.node.id);
      const node = v.node;
      const hasChildren = !!node.children?.length;
      let progress: number | undefined;
      if (hasChildren) {
        const leaves = leafNodesOf(node);
        const done = leaves.filter((l) => isNodeComplete(l, nodeStatus, solved)).length;
        progress = leaves.length ? done / leaves.length : 0;
      }
      // Mastered stays mastered; otherwise complete = manual OR all questions solved.
      const status =
        nodeStatus[node.id] === "mastered"
          ? "mastered"
          : isNodeComplete(node, nodeStatus, solved)
            ? "completed"
            : undefined;
      return {
        id: node.id,
        type: "concept",
        position: { x: pos.x - NODE_W / 2, y: pos.y - NODE_H / 2 },
        data: {
          label: node.label,
          color: CATEGORY_COLOR[node.category],
          difficulty: node.difficulty,
          duration: node.duration,
          status,
          hasChildren,
          expanded: expanded.has(node.id),
          progress,
          isRoot: node.id === "root",
          selected: selectedId === node.id,
          onToggle: () => toggle(node.id),
        },
      };
    });

    const edges: Edge[] = edgePairs.map((e) => ({
      id: `${e.parent}-${e.id}`,
      source: e.parent,
      target: e.id,
      type: "smoothstep",
      style: { stroke: "var(--lp-line-2)", strokeWidth: 1.5 },
    }));

    return { rfNodes: nodes, rfEdges: edges };
  }, [expanded, nodeStatus, selectedId, toggle, completedDaily]);

  // Animate to a node after its ancestors expand (from search).
  useEffect(() => {
    const id = pendingCenter.current;
    if (id && rfNodes.some((n) => n.id === id)) {
      rf.fitView({ nodes: [{ id }], duration: 600, maxZoom: 1.15, padding: 0.6 });
      pendingCenter.current = null;
    }
  }, [rfNodes, rf]);

  const jumpTo = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      ancestorsOf(id).forEach((a) => next.add(a));
      return next;
    });
    setSelectedId(id);
    pendingCenter.current = id;
    setSearch("");
  }, []);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedId(node.id);
  }, []);

  const allParentIds = useMemo(() => {
    const ids: string[] = [];
    byId.forEach((n) => {
      if (n.children?.length) ids.push(n.id);
    });
    return ids;
  }, []);

  const results =
    search.trim().length > 0
      ? Array.from(byId.values())
          .filter(
            (n) => n.id !== "root" && n.label.toLowerCase().includes(search.toLowerCase()),
          )
          .slice(0, 6)
      : [];

  const selectedNode = selectedId ? byId.get(selectedId) ?? null : null;

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={() => setSelectedId(null)}
        nodesDraggable={false}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#e5e7eb" gap={22} size={1.5} />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={(n) => HEX[byId.get(n.id)?.category ?? "root"]}
          nodeStrokeWidth={0}
          maskColor="rgba(249,250,251,0.6)"
          style={{ background: "var(--lp-bg)", border: "1px solid var(--lp-line)", borderRadius: 12 }}
        />
      </ReactFlow>

      {/* Search + toolbar overlay */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col gap-2">
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) jumpTo(results[0].id);
                if (e.key === "Escape") setSearch("");
              }}
              placeholder="Search concepts…"
              className="lp-input w-56 py-1.5 text-xs shadow-sm"
            />
            {results.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 overflow-hidden rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg)] shadow-lg shadow-black/10">
                {results.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => jumpTo(r.id)}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-[var(--lp-ink)] transition-colors hover:bg-[var(--lp-bg-3)]"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: HEX[r.category] }}
                    />
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="pointer-events-auto flex gap-1.5">
          <button onClick={() => setExpanded(new Set(allParentIds))} className="lp-btn-sm shadow-sm">
            Expand all
          </button>
          <button onClick={() => setExpanded(new Set(["root"]))} className="lp-btn-sm shadow-sm">
            Collapse
          </button>
          <button onClick={() => rf.fitView({ duration: 500, padding: 0.25 })} className="lp-btn-sm shadow-sm">
            Fit
          </button>
        </div>
      </div>

      {selectedNode && (
        <LessonPanel
          node={selectedNode}
          status={nodeStatus[selectedNode.id]}
          onStatus={(s) => setNodeStatus(selectedNode.id, s)}
          onClose={() => setSelectedId(null)}
          onSelect={(id) => jumpTo(id)}
        />
      )}
    </div>
  );
}

export function RoadmapGraph() {
  return (
    <ReactFlowProvider>
      <GraphInner />
    </ReactFlowProvider>
  );
}
