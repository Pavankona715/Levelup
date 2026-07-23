import type { SqlResult } from "@/lib/sqldb";

// Renders a SQL result set as a table. Shared by the query runner, the
// expected-output preview, and the schema explorer.
export function ResultTable({ result }: { result: SqlResult }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--lp-line)] bg-[var(--lp-bg)]">
      <table className="w-full border-collapse text-left lp-mono text-xs">
        <thead>
          <tr className="border-b border-[var(--lp-line)] bg-[var(--lp-bg-3)]">
            {result.columns.map((c) => (
              <th
                key={c}
                className="px-3 py-2 font-medium uppercase tracking-wide text-[var(--lp-faint)]"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.values.map((row, ri) => (
            <tr key={ri} className="border-b border-[var(--lp-line)] last:border-0">
              {row.map((cell, ci) => (
                <td key={ci} className="px-3 py-1.5 text-[var(--lp-ink)]">
                  {cell === null ? <span className="text-[var(--lp-faint)]">NULL</span> : String(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
