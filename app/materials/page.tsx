import { materials } from "@/lib/data";
import { PageHeader, Card } from "@/components/ui";

export default function MaterialsPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Reading list"
        title="Materials"
        subtitle="A curated shortlist — not a firehose. Everything here maps to a week in your plan."
      />

      <div className="space-y-6">
        {materials.map((group) => (
          <div key={group.category}>
            <h2 className="mb-3 text-lg font-semibold text-[var(--lp-ink)]">
              {group.category}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((item) => (
                <a key={item.title} href={item.url} target="_blank" rel="noopener noreferrer">
                  <Card hover className="h-full">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--lp-ink)]">
                        {item.title}
                      </h3>
                      <span
                        className={`lp-badge ${item.free ? "lp-badge-success" : "lp-badge-neutral"}`}
                      >
                        {item.free ? "Free" : "Paid"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--lp-muted)]">{item.note}</p>
                  </Card>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
