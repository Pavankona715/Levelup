import { youtubeLibrary } from "@/lib/data";
import { PageHeader, Card } from "@/components/ui";
import { Icons } from "@/components/icons";

export default function LibraryPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Watch"
        title="YouTube Library"
        subtitle="Channels worth subscribing to. Use them to reinforce a concept, not to replace building."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {youtubeLibrary.map((ch) => (
          <a key={ch.name} href={ch.url} target="_blank" rel="noopener noreferrer">
            <Card hover className="h-full">
              <div className="flex items-center gap-2 text-[var(--lp-signal)]">
                <Icons.video />
                <h3 className="text-sm font-semibold text-[var(--lp-ink)]">{ch.name}</h3>
              </div>
              <p className="mt-1.5 text-sm text-[var(--lp-muted)]">{ch.focus}</p>
            </Card>
          </a>
        ))}
      </div>
    </div>
  );
}
