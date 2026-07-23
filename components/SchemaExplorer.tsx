"use client";

// The database schema panel. Each table is clickable — clicking it runs
// SELECT * FROM <table> and shows the rows inline, so you can peek at the data
// without writing a query. It never touches the editor.

import { useState } from "react";
import { SCHEMA, SEED_SQL } from "@/lib/sqlQuestions";
import { runAndGrade, type SqlResult } from "@/lib/sqldb";
import { ResultTable } from "@/components/SqlResultTable";

export function SchemaExplorer() {
  const [open, setOpen] = useState<string | null>(null);
  const [data, setData] = useState<Record<string, SqlResult | null>>({});
  const [loading, setLoading] = useState<string | null>(null);

  async function toggle(table: string) {
    if (open === table) {
      setOpen(null);
      return;
    }
    setOpen(table);
    if (!data[table]) {
      setLoading(table);
      const outcome = await runAndGrade(`SELECT * FROM ${table}`, SEED_SQL);
      setData((d) => ({ ...d, [table]: outcome.result }));
      setLoading(null);
    }
  }

  return (
    <div className="space-y-1">
      {SCHEMA.map((t) => {
        const isOpen = open === t.table;
        return (
          <div key={t.table}>
            <button
              onClick={() => toggle(t.table)}
              className="flex w-full items-start gap-2 overflow-x-auto rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg-3)] px-3 py-2 text-left transition-colors hover:border-[var(--lp-line-2)] hover:bg-[var(--lp-bg)]"
              title={`Preview ${t.table}`}
            >
              <span className="lp-mono min-w-0 flex-1 text-xs">
                <span className="font-semibold text-[var(--lp-ink)]">{t.table}</span>
                <span className="text-[var(--lp-muted)]"> ({t.columns})</span>
              </span>
              <span
                className="mt-0.5 shrink-0 text-[var(--lp-faint)] transition-transform"
                style={{ transform: isOpen ? "rotate(90deg)" : "none" }}
                aria-hidden
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </span>
            </button>

            {isOpen && (
              <div className="mt-1 max-h-64 overflow-auto">
                {loading === t.table ? (
                  <p className="lp-mono px-1 py-1 text-xs text-[var(--lp-faint)]">Loading…</p>
                ) : data[t.table] ? (
                  <ResultTable result={data[t.table]!} />
                ) : (
                  <p className="lp-mono px-1 py-1 text-xs text-[var(--lp-faint)]">No data.</p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
