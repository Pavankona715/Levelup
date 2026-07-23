// ---------------------------------------------------------------------------
// Runs SQL in the browser using sql.js (SQLite compiled to WebAssembly).
// The engine is loaded once from /public as a plain script (no bundler
// involvement). Each run uses a FRESH database seeded from scratch, so your
// queries can never corrupt the practice data.
// ---------------------------------------------------------------------------

export type SqlResult = { columns: string[]; values: unknown[][] };

export type RunOutcome = {
  result: SqlResult | null; // the last result set your query produced
  error: string | null;
  pass: boolean | null; // null when there's no reference to grade against
};

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initSqlJs?: (config?: { locateFile?: (f: string) => string }) => Promise<any>;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector("script[data-sqljs]")) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.dataset.sqljs = "1";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load the SQL engine."));
    document.head.appendChild(s);
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sqlPromise: Promise<any> | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getSQL(): Promise<any> {
  if (!sqlPromise) {
    sqlPromise = (async () => {
      await loadScript("/sql-wasm.js");
      if (!window.initSqlJs) throw new Error("SQL engine unavailable.");
      return window.initSqlJs({ locateFile: (f: string) => "/" + f });
    })();
  }
  return sqlPromise;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lastResult(res: any[]): SqlResult | null {
  if (!res || res.length === 0) return null;
  const r = res[res.length - 1];
  return { columns: r.columns as string[], values: r.values as unknown[][] };
}

// Order-insensitive comparison: same rows = pass, regardless of row order.
function normalize(r: SqlResult | null): string {
  if (!r) return "∅";
  return r.values
    .map((row) => JSON.stringify(row))
    .sort()
    .join("|");
}

export async function runAndGrade(
  userQuery: string,
  seed: string,
  referenceQuery?: string,
): Promise<RunOutcome> {
  const SQL = await getSQL();

  // Run the user's query on a fresh, seeded database.
  const dbU = new SQL.Database();
  let userRes: SqlResult | null;
  try {
    dbU.run(seed);
    userRes = lastResult(dbU.exec(userQuery));
  } catch (e) {
    return { result: null, error: e instanceof Error ? e.message : String(e), pass: false };
  } finally {
    dbU.close();
  }

  // Grade against the reference on its own fresh database.
  let pass: boolean | null = null;
  if (referenceQuery) {
    const dbR = new SQL.Database();
    try {
      dbR.run(seed);
      const refRes = lastResult(dbR.exec(referenceQuery));
      pass = normalize(userRes) === normalize(refRes);
    } finally {
      dbR.close();
    }
  }

  return { result: userRes, error: null, pass };
}
