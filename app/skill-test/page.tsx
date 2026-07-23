"use client";

import { useState } from "react";
import { skillTiers } from "@/lib/data";
import { useStore } from "@/lib/store";
import { PageHeader, Card } from "@/components/ui";

const OPTIONS: { value: "yes" | "partial" | "no"; label: string; sel: string }[] = [
  {
    value: "yes",
    label: "Interview-ready",
    sel: "bg-[color-mix(in_srgb,var(--lp-success)_12%,transparent)] text-[var(--lp-success)] border-[color-mix(in_srgb,var(--lp-success)_35%,transparent)]",
  },
  {
    value: "partial",
    label: "Shaky",
    sel: "bg-[color-mix(in_srgb,var(--lp-warning)_12%,transparent)] text-[var(--lp-warning)] border-[color-mix(in_srgb,var(--lp-warning)_35%,transparent)]",
  },
  {
    value: "no",
    label: "Can't do it",
    sel: "bg-[color-mix(in_srgb,var(--lp-danger)_12%,transparent)] text-[var(--lp-danger)] border-[color-mix(in_srgb,var(--lp-danger)_35%,transparent)]",
  },
];

// Which sprint week each competency area maps to.
const SPRINT_WEEK: Record<number, string> = {
  0: "Week 1", // SQL
  1: "Week 1", // Product metrics
  2: "Week 1", // Statistics
  3: "Week 1", // Excel
  4: "Week 2", // Python
  5: "Week 2", // Dashboarding
  6: "Week 3", // Product sense
  7: "Week 3", // Communication
  8: "nights", // AI edge
};

export default function SkillTest() {
  const { skillAnswers, setSkill } = useStore();
  const [copied, setCopied] = useState(false);

  // A "weakness score" per area: unanswered/can't = 2, shaky = 1, ready = 0.
  const areaWeak = (tierId: number) => {
    const tier = skillTiers.find((t) => t.id === tierId)!;
    return tier.questions.reduce((sum, q) => {
      const a = skillAnswers[q.id];
      if (a === "yes") return sum;
      if (a === "partial") return sum + 1;
      return sum + 2; // "no" or unanswered
    }, 0);
  };

  const readyAreas = skillTiers.filter((t) =>
    t.questions.every((q) => skillAnswers[q.id] === "yes"),
  );

  const priorities = skillTiers
    .map((t) => ({ tier: t, weak: areaWeak(t.id) }))
    .filter((x) => x.weak > 0)
    .sort((a, b) => b.weak - a.weak)
    .slice(0, 3);

  function buildSummary(): string {
    const glyph: Record<string, string> = {
      yes: "[+] interview-ready",
      partial: "[~] shaky",
      no: "[-] can't do it",
    };
    const lines = [
      "LevelUp — Product Analyst Skill Test",
      `Date: ${new Date().toLocaleDateString()}`,
      "",
    ];
    let answered = 0;
    let total = 0;
    for (const tier of skillTiers) {
      lines.push(`${tier.title}`);
      for (const q of tier.questions) {
        total++;
        const a = skillAnswers[q.id];
        if (a) answered++;
        lines.push(`  ${a ? glyph[a] : "[ ] not answered"} — ${q.text}`);
      }
      lines.push("");
    }
    lines.push(`Interview-ready areas: ${readyAreas.length}/${skillTiers.length}`);
    lines.push(
      `Prioritize: ${
        priorities.length
          ? priorities.map((p) => `${p.tier.title} (${SPRINT_WEEK[p.tier.id]})`).join(", ")
          : "none — focus on applying + mock interviews"
      }`,
    );
    lines.push(`Answered: ${answered}/${total}`);
    return lines.join("\n");
  }

  async function copyResults() {
    const text = buildSummary();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const anyAnswered = skillTiers.some((t) => t.questions.some((q) => skillAnswers[q.id]));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Product Analyst diagnostic"
        title="Skill Test"
        subtitle="Rate yourself against what Product Analyst interviews actually test. Be honest — 'interview-ready' means you could do it live in front of a hiring manager. This maps your gaps to the 30-day sprint."
      />

      <div className="mb-6 flex justify-end">
        <button onClick={copyResults} className="lp-btn lp-btn-secondary">
          {copied ? "✓ Copied — paste it to me" : "Export results"}
        </button>
      </div>

      {anyAnswered && (
        <div
          className="mb-8 rounded-xl border p-4"
          style={{
            background: "var(--lp-signal-08)",
            borderColor: "color-mix(in srgb, var(--lp-signal) 30%, transparent)",
          }}
        >
          <p className="text-sm text-[var(--lp-ink)]">
            Interview-ready in{" "}
            <b>
              {readyAreas.length}/{skillTiers.length}
            </b>{" "}
            areas.{" "}
            {priorities.length > 0 ? (
              <>
                Prioritize first:{" "}
                {priorities.map((p, i) => (
                  <span key={p.tier.id}>
                    <b>{p.tier.title}</b> ({SPRINT_WEEK[p.tier.id]})
                    {i < priorities.length - 1 ? ", " : "."}
                  </span>
                ))}
              </>
            ) : (
              <>Strong across the board — shift energy to applying + mock interviews (Weeks 3–4).</>
            )}
          </p>
        </div>
      )}

      <div className="space-y-6">
        {skillTiers.map((tier) => {
          const answered = tier.questions.filter((q) => skillAnswers[q.id]).length;
          const ready = tier.questions.every((q) => skillAnswers[q.id] === "yes");
          return (
            <Card key={tier.id} style={ready ? { borderColor: "var(--lp-signal)" } : undefined}>
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <div>
                  <div className="lp-eyebrow mb-1">{SPRINT_WEEK[tier.id]}</div>
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--lp-ink)]">
                    {ready && <span className="text-[var(--lp-signal)]">✓</span>}
                    {tier.title}
                  </h2>
                  <p className="text-sm text-[var(--lp-muted)]">{tier.blurb}</p>
                </div>
                <span className="lp-mono shrink-0 text-xs text-[var(--lp-faint)]">
                  {answered}/{tier.questions.length}
                </span>
              </div>

              <ul className="space-y-4">
                {tier.questions.map((q) => (
                  <li
                    key={q.id}
                    className="border-t border-[var(--lp-line)] pt-4 first:border-0 first:pt-0"
                  >
                    <p className="text-sm text-[var(--lp-ink)]">{q.text}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {OPTIONS.map((opt) => {
                        const selected = skillAnswers[q.id] === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => setSkill(q.id, opt.value)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              selected
                                ? opt.sel
                                : "border-[var(--lp-line)] text-[var(--lp-muted)] hover:bg-[var(--lp-bg-3)]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
