import { roadmap, CATEGORY_COLOR, type GraphNode } from "@/lib/graph";
import { PageHeader } from "@/components/ui";

const DIFF_BADGE: Record<string, string> = {
  Beginner: "lp-badge-success",
  Easy: "lp-badge-success",
  Intermediate: "lp-badge-warning",
  Medium: "lp-badge-warning",
  Advanced: "lp-badge-danger",
  Tough: "lp-badge-danger",
};

// A node has its own content worth showing in the notes.
function hasOwnContent(n: GraphNode): boolean {
  return !!(
    n.summary ||
    (n.points && n.points.length) ||
    n.example ||
    (n.questions && n.questions.length)
  );
}

// A node is worth rendering if it (or any descendant) has content.
function hasContent(n: GraphNode): boolean {
  return hasOwnContent(n) || (n.children?.some(hasContent) ?? false);
}

function NoteBlock({ node, depth }: { node: GraphNode; depth: number }) {
  if (!hasContent(node)) return null;
  const color = `var(${CATEGORY_COLOR[node.category]})`;

  const titleClass =
    depth === 0
      ? "text-2xl font-bold text-[var(--lp-ink)]"
      : depth === 1
        ? "text-lg font-semibold text-[var(--lp-ink)]"
        : "text-base font-semibold text-[var(--lp-ink)]";

  return (
    <section
      id={node.id}
      className={`scroll-mt-8 ${depth === 1 ? "border-t border-[var(--lp-line)] pt-6" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {depth === 0 && (
          <span className="h-4 w-1 rounded-full" style={{ background: color }} aria-hidden />
        )}
        <h2 className={titleClass}>{node.label}</h2>
        {node.difficulty && depth >= 2 && (
          <span className={`lp-badge ${DIFF_BADGE[node.difficulty]}`}>{node.difficulty}</span>
        )}
      </div>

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

      {node.children && node.children.some(hasContent) && (
        <div
          className={`mt-4 space-y-6 ${depth >= 1 ? "border-l border-[var(--lp-line)] pl-4" : ""}`}
        >
          {node.children.map((c) => (
            <NoteBlock key={c.id} node={c} depth={depth + 1} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function NotesPage() {
  const categories = (roadmap.children ?? []).filter(hasContent);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Revision"
        title="Notes"
        subtitle="Every concept with its explanation and example queries — scroll through to revise, or jump to a topic when you have a doubt."
      />

      <div className="flex gap-8">
        {/* Table of contents */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-8 max-h-[calc(100vh_-_4rem)] overflow-y-auto pb-8">
            <div className="lp-eyebrow mb-2">Contents</div>
            <nav className="space-y-3 text-sm">
              {categories.map((cat) => {
                const sections = (cat.children ?? []).filter(hasContent);
                return (
                  <div key={cat.id}>
                    <a
                      href={`#${cat.id}`}
                      className="block font-semibold text-[var(--lp-ink)] transition-colors hover:text-[var(--lp-signal)]"
                    >
                      {cat.label}
                    </a>
                    {sections.length > 0 && (
                      <div className="mt-1 space-y-0.5 border-l border-[var(--lp-line)] pl-3">
                        {sections.map((sec) => (
                          <a
                            key={sec.id}
                            href={`#${sec.id}`}
                            className="block text-xs text-[var(--lp-muted)] transition-colors hover:text-[var(--lp-ink)]"
                          >
                            {sec.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0 flex-1 space-y-12">
          {categories.map((cat) => (
            <NoteBlock key={cat.id} node={cat} depth={0} />
          ))}
        </div>
      </div>
    </div>
  );
}
