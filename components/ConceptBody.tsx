import type { GraphNode } from "@/lib/graph";

const DIFF_BADGE: Record<string, string> = {
  Beginner: "lp-badge-success",
  Easy: "lp-badge-success",
  Intermediate: "lp-badge-warning",
  Medium: "lp-badge-warning",
  Advanced: "lp-badge-danger",
  Tough: "lp-badge-danger",
};

// Renders a concept's content: summary, key points, example, and its questions
// with reference queries. Shared by the Notes page and the notes pop-sheet.
export function ConceptBody({ node }: { node: GraphNode }) {
  const color = `var(--lp-signal)`;
  return (
    <>
      {node.summary && (
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--lp-muted)]">
          {node.summary}
        </p>
      )}

      {node.points && node.points.length > 0 && (
        <ul className="mt-2 space-y-1">
          {node.points.map((p, i) => (
            <li key={i} className="flex gap-2 text-sm text-[var(--lp-ink)]">
              <span style={{ color }}>•</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      )}

      {node.example && (
        <pre className="lp-mono mt-2 overflow-x-auto rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg-3)] px-3 py-2 text-xs leading-relaxed text-[var(--lp-ink)]">
          <code>{node.example}</code>
        </pre>
      )}

      {node.questions && node.questions.length > 0 && (
        <div className="mt-3 space-y-3">
          <div className="lp-eyebrow">Questions & queries</div>
          {node.questions.map((q) => (
            <div key={q.id} className="rounded-lg border border-[var(--lp-line)] p-3">
              <div className="flex items-start gap-2">
                <span className={`lp-badge ${DIFF_BADGE[q.level]} mt-0.5 shrink-0`}>{q.level}</span>
                <p className="text-sm text-[var(--lp-ink)]">{q.prompt}</p>
              </div>
              <pre className="lp-mono mt-2 overflow-x-auto rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg-3)] p-3 text-xs leading-relaxed text-[var(--lp-ink)]">
                <code>{q.reference}</code>
              </pre>
              {q.explanation && (
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--lp-muted)]">
                  {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
