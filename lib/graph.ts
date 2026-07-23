// ---------------------------------------------------------------------------
// The Product Analyst knowledge graph. A tree of concepts the roadmap renders
// as an explorable node graph. Any node can have children to any depth.
// ---------------------------------------------------------------------------

import treesJson from "./graphTrees.json";
import sqlQuestionsJson from "./sqlNodeQuestions.json";
import { sqlQuestions as featuredSqlQuestions } from "./sqlQuestions";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

// A tiered practice question attached to a node (SQL nodes for now).
export type NodeQuestion = {
  id: string;
  level: "Easy" | "Medium" | "Tough";
  prompt: string;
  reference: string; // graded against the seeded SQL database
  hint?: string;
  explanation?: string;
};

export type CategoryKey =
  | "root"
  | "sql"
  | "python"
  | "statistics"
  | "metrics"
  | "experimentation"
  | "dashboards"
  | "cases"
  | "behavioral"
  | "projects";

export type GraphNode = {
  id: string;
  label: string;
  category: CategoryKey;
  difficulty?: Difficulty;
  duration?: string;
  summary?: string;
  points?: string[];
  example?: string; // a short syntax/usage example (for quick reference)
  questions?: NodeQuestion[];
  children?: GraphNode[];
};

// Category → CSS color token (drives node accent color).
export const CATEGORY_COLOR: Record<CategoryKey, string> = {
  root: "--lp-signal",
  sql: "--lp-signal",
  python: "--lp-sky",
  statistics: "--lp-violet",
  metrics: "--lp-teal",
  experimentation: "--lp-success",
  dashboards: "--lp-orange",
  cases: "--lp-warning",
  behavioral: "--lp-danger",
  projects: "--lp-signal",
};

export const CATEGORY_LABEL: Record<CategoryKey, string> = {
  root: "Roadmap",
  sql: "SQL",
  python: "Python",
  statistics: "Statistics",
  metrics: "Product Metrics",
  experimentation: "Experimentation",
  dashboards: "Dashboards",
  cases: "Business Cases",
  behavioral: "Behavioral",
  projects: "Projects",
};

const leaf = (
  id: string,
  label: string,
  category: CategoryKey,
  difficulty: Difficulty,
  duration: string,
  summary?: string,
  points?: string[],
): GraphNode => ({ id, label, category, difficulty, duration, summary, points });

// Category subtrees for the 8 non-SQL categories are generated from nodes.md
// into graphTrees.json (keyed by CategoryKey). SQL is hand-authored below.
const T = treesJson as unknown as Record<string, GraphNode[]>;

// The curated "Featured" SQL problems (sq1…sq8) also live as a roadmap node so
// that solving them in Daily Practice moves the SQL/plan progress %. Derived
// from the same `sqlQuestions` array (single source of truth for the ids); the
// daily page renders those questions with their rich titles/starters and skips
// this node in its graph walk (see FEATURED_NODE_ID) to avoid a duplicate group.
export const FEATURED_NODE_ID = "sql-featured";
const DIFF_TO_LEVEL = { Easy: "Easy", Medium: "Medium", Hard: "Tough" } as const;
const featuredNodeQuestions: NodeQuestion[] = featuredSqlQuestions.map((q) => ({
  id: q.id,
  level: DIFF_TO_LEVEL[q.difficulty],
  prompt: q.prompt,
  reference: q.reference,
  hint: q.hint,
  explanation: q.explanation,
}));

export const roadmap: GraphNode = {
  id: "root",
  label: "Product Analyst",
  category: "root",
  summary:
    "Your interview roadmap. Explore each area as a graph — click a node to open its lesson, expand it to reveal connected concepts. Priority order: SQL → Statistics → Product sense, with Python & dashboards for projects and the AI edge at night.",
  children: [
    // ===================================================================== SQL
    {
      id: "sql",
      label: "SQL",
      category: "sql",
      difficulty: "Intermediate",
      duration: "Weeks 1–2",
      summary:
        "The #1 tested skill — every analyst interview has a live SQL screen. A full path from foundations to analytical patterns, warehousing, performance, and real interview problems.",
      children: [
        {
          id: "sql1", label: "1 · SQL Foundations", category: "sql", difficulty: "Beginner", duration: "1 day",
          summary: "How relational data is structured and how a query is actually executed.",
          children: [
            leaf("sql1-what", "What is SQL?", "sql", "Beginner", "10 min", "A language for asking relational databases questions."),
            leaf("sql1-rdb", "Relational Databases", "sql", "Beginner", "10 min", "Data stored in related tables linked by keys."),
            leaf("sql1-tables", "Tables", "sql", "Beginner", "5 min", "A table holds rows and columns for one entity."),
            leaf("sql1-rows", "Rows", "sql", "Beginner", "5 min", "A single record in a table."),
            leaf("sql1-cols", "Columns", "sql", "Beginner", "5 min", "A named field with a fixed data type."),
            leaf("sql1-pk", "Primary Keys", "sql", "Beginner", "10 min", "A column that uniquely identifies each row."),
            leaf("sql1-fk", "Foreign Keys", "sql", "Beginner", "10 min", "A column that references another table's primary key."),
            {
              id: "sql1-types", label: "Data Types", category: "sql", difficulty: "Beginner", duration: "15 min",
              summary: "The kinds of values a column can hold.",
              children: [
                leaf("sql1-int", "Integer", "sql", "Beginner", "3 min", "Whole numbers."),
                leaf("sql1-float", "Float", "sql", "Beginner", "3 min", "Approximate decimal numbers."),
                leaf("sql1-decimal", "Decimal", "sql", "Beginner", "3 min", "Exact decimals — use for money."),
                leaf("sql1-bool", "Boolean", "sql", "Beginner", "3 min", "True / false."),
                leaf("sql1-string", "String", "sql", "Beginner", "3 min", "Text (VARCHAR / TEXT)."),
                leaf("sql1-date", "Date", "sql", "Beginner", "3 min", "Calendar dates."),
                leaf("sql1-ts", "Timestamp", "sql", "Beginner", "3 min", "Date + time."),
              ],
            },
            leaf("sql1-null", "NULL Values", "sql", "Beginner", "10 min", "Missing / unknown — behaves specially in comparisons (use IS NULL)."),
            leaf("sql1-exec", "SQL Execution Order", "sql", "Intermediate", "15 min", "FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT."),
            leaf("sql1-schema", "Reading Database Schemas", "sql", "Beginner", "10 min", "Understand tables, keys, and relationships before querying."),
          ],
        },
        {
          id: "sql2", label: "2 · Querying & Filtering", category: "sql", difficulty: "Beginner", duration: "1 day",
          summary: "Select, shape, and filter rows — the everyday core of SQL.",
          children: [
            leaf("sql2-select", "SELECT", "sql", "Beginner", "10 min", "Choose which columns to return."),
            leaf("sql2-distinct", "DISTINCT", "sql", "Beginner", "5 min", "Remove duplicate rows from the result."),
            leaf("sql2-alias", "Aliases", "sql", "Beginner", "5 min", "Rename columns/tables with AS for readability."),
            leaf("sql2-limit", "LIMIT", "sql", "Beginner", "5 min", "Cap the number of rows returned."),
            leaf("sql2-orderby", "ORDER BY", "sql", "Beginner", "10 min", "Sort the result; add a second key to break ties."),
            {
              id: "sql2-where", label: "WHERE", category: "sql", difficulty: "Beginner", duration: "20 min",
              summary: "Filter individual rows before grouping.",
              children: [
                leaf("sql2-comp", "Comparison Operators", "sql", "Beginner", "5 min", "=, <>, <, >, <=, >=."),
                leaf("sql2-logic", "Logical Operators", "sql", "Beginner", "5 min", "AND, OR, NOT."),
                leaf("sql2-between", "BETWEEN", "sql", "Beginner", "5 min", "Range test, inclusive of both ends."),
                leaf("sql2-in", "IN", "sql", "Beginner", "5 min", "Match any value in a list."),
                leaf("sql2-like", "LIKE", "sql", "Beginner", "5 min", "Pattern match with % and _ wildcards."),
                leaf("sql2-isnull", "IS NULL", "sql", "Beginner", "5 min", "Test for missing values (can't use = NULL)."),
                leaf("sql2-exists", "EXISTS", "sql", "Intermediate", "10 min", "True if a subquery returns any row."),
              ],
            },
            leaf("sql2-case", "CASE WHEN", "sql", "Beginner", "15 min", "Inline if/else logic inside a query."),
            leaf("sql2-coalesce", "COALESCE", "sql", "Beginner", "5 min", "Return the first non-NULL value."),
            leaf("sql2-ifnull", "IFNULL", "sql", "Beginner", "5 min", "Replace NULL with a default (2-arg version)."),
            leaf("sql2-cast", "Type Casting", "sql", "Beginner", "10 min", "Convert a value to another type with CAST."),
          ],
        },
        {
          id: "sql3", label: "3 · Data Transformation", category: "sql", difficulty: "Intermediate", duration: "1 day",
          summary: "Clean and reshape column values with built-in functions.",
          children: [
            {
              id: "sql3-str", label: "String Functions", category: "sql", difficulty: "Beginner", duration: "15 min",
              summary: "Manipulate text.",
              children: [
                leaf("sql3-lower", "LOWER", "sql", "Beginner", "3 min", "Lowercase text."),
                leaf("sql3-upper", "UPPER", "sql", "Beginner", "3 min", "Uppercase text."),
                leaf("sql3-trim", "TRIM", "sql", "Beginner", "3 min", "Remove leading/trailing whitespace."),
                leaf("sql3-concat", "CONCAT", "sql", "Beginner", "3 min", "Join strings together."),
                leaf("sql3-substr", "SUBSTRING", "sql", "Beginner", "3 min", "Extract part of a string."),
                leaf("sql3-length", "LENGTH", "sql", "Beginner", "3 min", "Count characters."),
              ],
            },
            {
              id: "sql3-num", label: "Numeric Functions", category: "sql", difficulty: "Beginner", duration: "10 min",
              summary: "Round and adjust numbers.",
              children: [
                leaf("sql3-round", "ROUND", "sql", "Beginner", "3 min", "Round to N decimal places."),
                leaf("sql3-floor", "FLOOR", "sql", "Beginner", "3 min", "Round down."),
                leaf("sql3-ceil", "CEIL", "sql", "Beginner", "3 min", "Round up."),
                leaf("sql3-abs", "ABS", "sql", "Beginner", "3 min", "Absolute value."),
              ],
            },
            {
              id: "sql3-date", label: "Date Functions", category: "sql", difficulty: "Intermediate", duration: "15 min",
              summary: "Work with dates and times.",
              children: [
                leaf("sql3-datefn", "DATE", "sql", "Beginner", "3 min", "Cast/extract a date part."),
                leaf("sql3-extract", "EXTRACT", "sql", "Intermediate", "5 min", "Pull year/month/day from a date."),
                leaf("sql3-datediff", "DATE_DIFF", "sql", "Intermediate", "5 min", "Days/periods between two dates."),
                leaf("sql3-dateadd", "DATE_ADD", "sql", "Intermediate", "5 min", "Add an interval to a date."),
                leaf("sql3-curdate", "CURRENT_DATE", "sql", "Beginner", "3 min", "Today's date."),
              ],
            },
            leaf("sql3-conv", "Type Conversion", "sql", "Intermediate", "10 min", "Safely convert between types (CAST/CONVERT)."),
            leaf("sql3-cond", "Conditional Logic", "sql", "Intermediate", "10 min", "Derive columns with CASE for cleaning/bucketing."),
            leaf("sql3-clean", "Data Cleaning", "sql", "Intermediate", "20 min", "Trim, dedupe, fix types, handle NULLs before analysis."),
          ],
        },
        {
          id: "sql4", label: "4 · Aggregation & Business Metrics", category: "sql", difficulty: "Intermediate", duration: "2 days",
          summary: "Turn rows into the metrics a business actually reports.",
          children: [
            leaf("sql4-count", "COUNT", "sql", "Beginner", "5 min", "Count rows; COUNT(col) skips NULLs."),
            leaf("sql4-sum", "SUM", "sql", "Beginner", "5 min", "Total a numeric column."),
            leaf("sql4-avg", "AVG", "sql", "Beginner", "5 min", "Average of a column."),
            leaf("sql4-min", "MIN", "sql", "Beginner", "3 min", "Smallest value."),
            leaf("sql4-max", "MAX", "sql", "Beginner", "3 min", "Largest value."),
            leaf("sql4-groupby", "GROUP BY", "sql", "Beginner", "15 min", "Bucket rows, then aggregate per bucket."),
            leaf("sql4-having", "HAVING", "sql", "Intermediate", "15 min", "Filter groups by an aggregate — what WHERE can't do."),
            leaf("sql4-revenue", "Revenue", "sql", "Intermediate", "10 min", "SUM of order amounts, often filtered to completed."),
            leaf("sql4-orders", "Orders", "sql", "Beginner", "5 min", "COUNT of orders per period/user."),
            leaf("sql4-aov", "AOV", "sql", "Intermediate", "10 min", "Average Order Value = revenue / orders."),
            leaf("sql4-arpu", "ARPU", "sql", "Intermediate", "10 min", "Average Revenue Per User = revenue / active users."),
            leaf("sql4-sessions", "Sessions", "sql", "Beginner", "5 min", "COUNT of sessions; basis for engagement."),
            leaf("sql4-cvr", "Conversion Rate", "sql", "Intermediate", "10 min", "Converted / total, often via conditional aggregation."),
            leaf("sql4-active", "Active Users", "sql", "Intermediate", "10 min", "COUNT DISTINCT users active in a window (DAU/WAU/MAU)."),
            leaf("sql4-retention", "Retention", "sql", "Advanced", "20 min", "Share of a cohort still active N days later."),
            leaf("sql4-churn", "Churn", "sql", "Advanced", "15 min", "Share of users who stopped being active — retention's inverse."),
          ],
        },
        {
          id: "sql5", label: "5 · Joining & Modeling Data", category: "sql", difficulty: "Intermediate", duration: "2 days",
          summary: "Combine tables and understand how data is modeled.",
          children: [
            leaf("sql5-inner", "INNER JOIN", "sql", "Intermediate", "10 min", "Only rows matching in both tables."),
            leaf("sql5-left", "LEFT JOIN", "sql", "Intermediate", "10 min", "All left rows; NULLs where right has no match."),
            leaf("sql5-right", "RIGHT JOIN", "sql", "Intermediate", "10 min", "All right rows; the mirror of LEFT JOIN."),
            leaf("sql5-full", "FULL OUTER JOIN", "sql", "Intermediate", "10 min", "All rows from both sides, matched where possible."),
            leaf("sql5-cross", "CROSS JOIN", "sql", "Intermediate", "10 min", "Every combination — the Cartesian product."),
            leaf("sql5-self", "SELF JOIN", "sql", "Advanced", "15 min", "Join a table to itself (e.g. employee → manager)."),
            leaf("sql5-o2o", "One-to-One", "sql", "Beginner", "5 min", "Each row relates to exactly one other."),
            leaf("sql5-o2m", "One-to-Many", "sql", "Beginner", "5 min", "One row relates to many (customer → orders)."),
            leaf("sql5-m2m", "Many-to-Many", "sql", "Intermediate", "10 min", "Resolved with a junction/bridge table."),
            leaf("sql5-fact", "Fact Tables", "sql", "Intermediate", "10 min", "Measurable events (orders, clicks) with foreign keys."),
            leaf("sql5-dim", "Dimension Tables", "sql", "Intermediate", "10 min", "Descriptive attributes (users, products, dates)."),
            leaf("sql5-star", "Star Schema", "sql", "Intermediate", "10 min", "One fact table surrounded by dimensions."),
            leaf("sql5-snow", "Snowflake Schema", "sql", "Advanced", "10 min", "Star schema with normalized dimensions."),
            leaf("sql5-scd", "Slowly Changing Dimensions", "sql", "Advanced", "15 min", "How dimension history is tracked over time."),
          ],
        },
        {
          id: "sql6", label: "6 · Analytical SQL", category: "sql", difficulty: "Advanced", duration: "2 days",
          summary: "Window functions — the skill that separates strong SQL candidates.",
          children: [
            leaf("sql6-window", "Window Functions", "sql", "Advanced", "20 min", "Compute across rows while keeping every row."),
            leaf("sql6-over", "OVER()", "sql", "Advanced", "10 min", "Defines the window a function operates on."),
            leaf("sql6-partition", "PARTITION BY", "sql", "Advanced", "10 min", "Restart the window per group."),
            leaf("sql6-orderby", "ORDER BY (in window)", "sql", "Advanced", "10 min", "Order within the window (for ranking/running totals)."),
            leaf("sql6-rownum", "ROW_NUMBER", "sql", "Advanced", "10 min", "Unique 1,2,3… within a partition."),
            leaf("sql6-rank", "RANK", "sql", "Advanced", "10 min", "Ranks with gaps after ties (1,1,3)."),
            leaf("sql6-denserank", "DENSE_RANK", "sql", "Advanced", "10 min", "Ranks with no gaps (1,1,2)."),
            leaf("sql6-lag", "LAG", "sql", "Advanced", "10 min", "Value from a previous row (period-over-period)."),
            leaf("sql6-lead", "LEAD", "sql", "Advanced", "10 min", "Value from a following row."),
            leaf("sql6-first", "FIRST_VALUE", "sql", "Advanced", "5 min", "First value in the window."),
            leaf("sql6-last", "LAST_VALUE", "sql", "Advanced", "5 min", "Last value in the window."),
            leaf("sql6-ntile", "NTILE", "sql", "Advanced", "10 min", "Split rows into N buckets (quartiles, deciles)."),
            leaf("sql6-pct", "Percentiles", "sql", "Advanced", "10 min", "PERCENTILE_CONT/DISC for medians and spread."),
            leaf(
              "sql6-running",
              "Running Totals",
              "sql",
              "Advanced",
              "10 min",
              "A cumulative sum: SUM() OVER (ORDER BY …). Prefer an explicit frame for predictable results.",
              [
                "Write the frame explicitly: ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW — it states intent and behaves the same across databases.",
                "Without an explicit frame, ORDER BY defaults to RANGE, which can surprise you when the ORDER BY column has duplicate values (see 'Window Frames').",
              ],
            ),
            leaf("sql6-ma", "Moving Average", "sql", "Advanced", "15 min", "Average over a sliding frame of rows."),
            leaf(
              "sql6-rolling",
              "Window Frames (ROWS vs RANGE)",
              "sql",
              "Advanced",
              "15 min",
              "A frame limits which rows a window function sees. Adding ORDER BY without a frame defaults to RANGE — write ROWS explicitly for predictable running totals and moving averages.",
              [
                "ROWS: counts physical rows. Use it for most running totals and moving averages.",
                "RANGE (the default when ORDER BY is present and no frame is given): groups rows that share the same ORDER BY value together.",
                "If the ORDER BY column is unique, ROWS and RANGE give the same result; if it has duplicates, they can differ.",
                "Common frames: UNBOUNDED PRECEDING AND CURRENT ROW (running total); 2 PRECEDING AND CURRENT ROW (3-row moving average).",
              ],
            ),
            leaf(
              "sql6-ranking",
              "ROW_NUMBER vs RANK vs DENSE_RANK",
              "sql",
              "Advanced",
              "15 min",
              "All three rank rows by the same ORDER BY — they differ only in how they handle ties (equal values).",
              [
                "ROW_NUMBER(): every row gets a unique number; ties are broken arbitrarily → 1, 2, 3, 4 (no shared ranks).",
                "RANK(): ties share a rank, then numbers are skipped → 1, 2, 2, 4 (there's no 3rd). Like Olympic medals.",
                "DENSE_RANK(): ties share a rank with NO gaps → 1, 2, 2, 3.",
                "Use ROW_NUMBER for one-row-per-group (latest order per customer, dedupe, pagination); RANK for leaderboards; DENSE_RANK for the Nth distinct value.",
                "2nd-highest salary → DENSE_RANK() OVER (ORDER BY salary DESC), then keep rnk = 2 (no gaps means rnk 2 is always the 2nd distinct salary).",
              ],
            ),
          ],
        },
        {
          id: "sql7", label: "7 · Time-Based Analysis", category: "sql", difficulty: "Advanced", duration: "2 days",
          summary: "Cohorts, retention, and period-over-period trends — core analyst work.",
          children: [
            leaf("sql7-daily", "Daily Metrics", "sql", "Intermediate", "10 min", "Aggregate by day."),
            leaf("sql7-weekly", "Weekly Metrics", "sql", "Intermediate", "10 min", "Aggregate by week (watch week boundaries)."),
            leaf("sql7-monthly", "Monthly Metrics", "sql", "Intermediate", "10 min", "Aggregate by month."),
            leaf("sql7-cohort", "Cohort Analysis", "sql", "Advanced", "25 min", "Group users by join period, track over time."),
            leaf("sql7-retention", "Retention Analysis", "sql", "Advanced", "25 min", "Compute Day-N / Week-N retention curves."),
            leaf("sql7-lifecycle", "User Lifecycle", "sql", "Advanced", "15 min", "New → active → dormant → churned states."),
            leaf("sql7-rolling", "Rolling Metrics", "sql", "Advanced", "15 min", "Trailing 7/28-day active users, etc."),
            leaf("sql7-wow", "Week-over-Week", "sql", "Intermediate", "10 min", "Compare a week to the prior week (LAG)."),
            leaf("sql7-mom", "Month-over-Month", "sql", "Intermediate", "10 min", "Compare a month to the prior month."),
            leaf("sql7-yoy", "Year-over-Year", "sql", "Intermediate", "10 min", "Compare to the same period last year."),
            leaf("sql7-season", "Seasonality", "sql", "Advanced", "15 min", "Recurring patterns by day/week/season."),
            leaf("sql7-funnel", "Funnel Over Time", "sql", "Advanced", "15 min", "Track conversion between steps across periods."),
          ],
        },
        {
          id: "sql8", label: "8 · Advanced SQL Patterns", category: "sql", difficulty: "Advanced", duration: "2 days",
          summary: "CTEs, subqueries, set operations, and semi-structured data.",
          children: [
            leaf("sql8-cte", "Common Table Expressions (CTEs)", "sql", "Intermediate", "20 min", "WITH clause for readable, composable queries."),
            leaf("sql8-rcte", "Recursive CTEs", "sql", "Advanced", "20 min", "A CTE that references itself — for hierarchies."),
            leaf("sql8-nested", "Nested Queries", "sql", "Intermediate", "15 min", "A subquery used as a table or value."),
            leaf("sql8-correlated", "Correlated Subqueries", "sql", "Advanced", "15 min", "A subquery that references the outer row."),
            leaf("sql8-exists", "EXISTS", "sql", "Intermediate", "10 min", "Efficient existence check with a subquery."),
            leaf("sql8-any", "ANY", "sql", "Advanced", "5 min", "Compare to any value from a subquery."),
            leaf("sql8-all", "ALL", "sql", "Advanced", "5 min", "Compare to all values from a subquery."),
            leaf("sql8-union", "UNION", "sql", "Intermediate", "10 min", "Stack result sets, removing duplicates."),
            leaf("sql8-unionall", "UNION ALL", "sql", "Intermediate", "5 min", "Stack result sets, keeping duplicates (faster)."),
            leaf("sql8-intersect", "INTERSECT", "sql", "Advanced", "5 min", "Rows present in both result sets."),
            leaf("sql8-except", "EXCEPT", "sql", "Advanced", "5 min", "Rows in the first set but not the second."),
            leaf("sql8-pivot", "Pivot", "sql", "Advanced", "15 min", "Rows → columns (often via CASE aggregation)."),
            leaf("sql8-unpivot", "Unpivot", "sql", "Advanced", "10 min", "Columns → rows."),
            leaf("sql8-json", "JSON Data", "sql", "Advanced", "15 min", "Query fields inside JSON columns."),
            leaf("sql8-arrays", "Arrays", "sql", "Advanced", "10 min", "Work with array columns (UNNEST)."),
            leaf("sql8-structs", "Structs", "sql", "Advanced", "10 min", "Nested record fields in modern warehouses."),
            leaf("sql8-hierarchy", "Recursive Hierarchies", "sql", "Advanced", "15 min", "Org charts / trees via recursive CTEs."),
          ],
        },
        {
          id: "sql9", label: "9 · Data Warehousing", category: "sql", difficulty: "Advanced", duration: "1 day",
          summary: "Where analyst SQL actually runs, and how modern stacks are built.",
          children: [
            leaf("sql9-oltp", "OLTP vs OLAP", "sql", "Intermediate", "10 min", "Transactional apps vs analytical warehouses."),
            leaf("sql9-etl", "ETL", "sql", "Intermediate", "10 min", "Extract → Transform → Load."),
            leaf("sql9-elt", "ELT", "sql", "Intermediate", "10 min", "Load raw, then transform in the warehouse."),
            leaf("sql9-lake", "Data Lakes", "sql", "Intermediate", "10 min", "Cheap storage of raw, varied data."),
            leaf("sql9-warehouse", "Data Warehouses", "sql", "Intermediate", "10 min", "Structured, query-optimized analytics stores."),
            leaf("sql9-bq", "BigQuery", "sql", "Intermediate", "10 min", "Google's serverless warehouse."),
            leaf("sql9-snowflake", "Snowflake", "sql", "Intermediate", "10 min", "Popular cloud warehouse."),
            leaf("sql9-redshift", "Redshift", "sql", "Intermediate", "10 min", "AWS's warehouse."),
            leaf("sql9-databricks", "Databricks", "sql", "Advanced", "10 min", "Lakehouse platform (Spark + SQL)."),
            leaf("sql9-partition", "Partitioning", "sql", "Advanced", "10 min", "Split tables by a key (often date) for speed/cost."),
            leaf("sql9-cluster", "Clustering", "sql", "Advanced", "10 min", "Physically order data to prune scans."),
            leaf("sql9-matview", "Materialized Views", "sql", "Advanced", "10 min", "Precomputed, stored query results."),
            leaf("sql9-dbt", "dbt Fundamentals", "sql", "Advanced", "20 min", "Manage SQL transformations as version-controlled models."),
          ],
        },
        {
          id: "sql10", label: "10 · Query Performance", category: "sql", difficulty: "Advanced", duration: "1 day",
          summary: "Make queries fast and cheap — and reason about why they're slow.",
          children: [
            leaf("sql10-plan", "Execution Plans", "sql", "Advanced", "15 min", "Read EXPLAIN to see how a query runs."),
            leaf("sql10-index", "Indexes", "sql", "Intermediate", "15 min", "Sorted structures for fast lookups (~O(log n))."),
            leaf("sql10-composite", "Composite Indexes", "sql", "Advanced", "10 min", "Multi-column indexes; column order matters."),
            leaf("sql10-prune", "Partition Pruning", "sql", "Advanced", "10 min", "Skip partitions that can't match the filter."),
            leaf("sql10-pushdown", "Predicate Pushdown", "sql", "Advanced", "10 min", "Filter as early as possible to cut data read."),
            leaf("sql10-joinopt", "Join Optimization", "sql", "Advanced", "15 min", "Join order, keys, and avoiding blowups."),
            leaf("sql10-noselectstar", "Avoid SELECT *", "sql", "Beginner", "5 min", "Read only the columns you need."),
            leaf("sql10-scans", "Reduce Full Table Scans", "sql", "Advanced", "10 min", "Use indexes/partitions instead of scanning everything."),
            leaf("sql10-temp", "Temporary Tables", "sql", "Intermediate", "10 min", "Stage intermediate results for complex pipelines."),
            leaf("sql10-cost", "Cost Optimization", "sql", "Advanced", "10 min", "In cloud warehouses, bytes scanned = money."),
          ],
        },
        {
          id: "sql11", label: "11 · Product Analytics SQL", category: "sql", difficulty: "Advanced", duration: "2 days",
          summary: "The exact queries a Product Analyst writes on the job.",
          children: [
            leaf("sql11-acq", "Acquisition Metrics", "sql", "Intermediate", "15 min", "New users by channel/source over time."),
            leaf("sql11-activation", "Activation Metrics", "sql", "Intermediate", "15 min", "Share of new users reaching the 'aha' action."),
            leaf("sql11-engagement", "Engagement Metrics", "sql", "Intermediate", "15 min", "DAU/WAU/MAU, stickiness, actions per user."),
            leaf("sql11-retention", "Retention Metrics", "sql", "Advanced", "20 min", "Cohort retention curves in SQL."),
            leaf("sql11-revenue", "Revenue Metrics", "sql", "Intermediate", "15 min", "Revenue, ARPU, LTV, MRR queries."),
            leaf("sql11-marketplace", "Marketplace Analytics", "sql", "Advanced", "20 min", "Supply/demand, match rate, liquidity metrics."),
            leaf("sql11-funnel", "Funnel Analysis", "sql", "Advanced", "20 min", "Step-by-step conversion with conditional aggregation."),
            leaf("sql11-cohort", "Cohort Analysis", "sql", "Advanced", "20 min", "Behavior by signup cohort."),
            leaf("sql11-ab", "A/B Test Analysis", "sql", "Advanced", "20 min", "Compute variant metrics and lift from event tables."),
            leaf("sql11-segmentation", "Customer Segmentation", "sql", "Advanced", "20 min", "Group users by behavior/value (e.g. RFM)."),
          ],
        },
        {
          id: "sql12", label: "12 · Company Interview Problems", category: "sql", difficulty: "Advanced", duration: "ongoing",
          summary: "Real SQL screens from top companies — drill their patterns.",
          children: [
            leaf("sql12-google", "Google", "sql", "Advanced", "varies", "Analytical window-function and metric problems."),
            leaf("sql12-meta", "Meta", "sql", "Advanced", "varies", "Engagement, retention, and funnel SQL."),
            leaf("sql12-amazon", "Amazon", "sql", "Advanced", "varies", "Orders, revenue, and ranking problems."),
            leaf("sql12-uber", "Uber", "sql", "Advanced", "varies", "Marketplace supply/demand queries."),
            leaf("sql12-airbnb", "Airbnb", "sql", "Advanced", "varies", "Bookings, hosts, and cohort problems."),
            leaf("sql12-netflix", "Netflix", "sql", "Advanced", "varies", "Watch-time and retention analytics."),
            leaf("sql12-spotify", "Spotify", "sql", "Advanced", "varies", "Listening/engagement metric queries."),
            leaf("sql12-stripe", "Stripe", "sql", "Advanced", "varies", "Payments, revenue, and churn SQL."),
          ],
        },
        {
          id: "sql13", label: "13 · SQL Projects", category: "sql", difficulty: "Advanced", duration: "Week 2",
          summary: "End-to-end analyses that become portfolio proof.",
          children: [
            leaf("sql13-sales", "Sales Analytics Dashboard", "sql", "Advanced", "1 day", "Revenue, AOV, and trends from an orders dataset."),
            leaf("sql13-segmentation", "Customer Segmentation", "sql", "Advanced", "1 day", "RFM or behavioral segments in SQL."),
            leaf("sql13-churn", "Churn Analysis", "sql", "Advanced", "1 day", "Identify and quantify churned users."),
            leaf("sql13-cohort", "Cohort Analysis", "sql", "Advanced", "1 day", "Retention curves by signup cohort."),
            leaf("sql13-funnel", "Funnel Analysis", "sql", "Advanced", "1 day", "Conversion through a product funnel."),
            leaf("sql13-marketplace", "Marketplace Analytics", "sql", "Advanced", "1 day", "Two-sided supply/demand metrics."),
            leaf("sql13-subscription", "Subscription Analytics", "sql", "Advanced", "1 day", "MRR, churn, and expansion for SaaS."),
            leaf("sql13-youtube", "YouTube Watch Time Analytics", "sql", "Advanced", "1 day", "Engagement and watch-time analysis."),
            leaf("sql13-uber", "Uber Marketplace Analytics", "sql", "Advanced", "1 day", "Rides, drivers, and match-rate analysis."),
            leaf("sql13-airbnb", "Airbnb Booking Analytics", "sql", "Advanced", "1 day", "Bookings, occupancy, and host metrics."),
          ],
        },
        {
          id: FEATURED_NODE_ID,
          label: "Featured Practice",
          category: "sql",
          difficulty: "Intermediate",
          duration: "ongoing",
          summary:
            "The curated flagship SQL problems from Daily Practice — GROUP BY/HAVING, joins, and window functions. Solve all of them to complete this node.",
          questions: featuredNodeQuestions,
        },
      ],
    },

    // ================================================================== Python
    {
      id: "python", label: "Python", category: "python", difficulty: "Intermediate", duration: "Week 2",
      summary: "For repeatable analysis and your Week 2 projects — from fundamentals to Pandas, cleaning, and product analytics.",
      children: T.python,
    },

    // ============================================================== Statistics
    {
      id: "statistics", label: "Statistics", category: "statistics", difficulty: "Intermediate", duration: "Week 1",
      summary: "Concepts, not heavy math — but heavily tested: descriptives, probability, inference, tests, and experimentation.",
      children: T.statistics,
    },

    // ========================================================== Product Metrics
    {
      id: "metrics", label: "Product Metrics", category: "metrics", difficulty: "Beginner", duration: "Week 1",
      summary: "Your strongest area — the metrics, frameworks, and company systems a product lives by.",
      children: T.metrics,
    },

    // ========================================================= Experimentation
    {
      id: "experimentation", label: "Experimentation", category: "experimentation", difficulty: "Advanced", duration: "Week 1",
      summary: "Designing and analysing trustworthy experiments end to end.",
      children: T.experimentation,
    },

    // =============================================================== Dashboards
    {
      id: "dashboards", label: "Dashboards", category: "dashboards", difficulty: "Intermediate", duration: "Week 2",
      summary: "Communicating continuously with clear, interactive visuals and BI tools.",
      children: T.dashboards,
    },

    // ============================================================ Business Cases
    {
      id: "cases", label: "Business Cases", category: "cases", difficulty: "Advanced", duration: "Week 3",
      summary: "The interview differentiator — product sense, metric diagnosis, and case frameworks. Your natural strength.",
      children: T.cases,
    },

    // ============================================================== Behavioral
    {
      id: "behavioral", label: "Behavioral", category: "behavioral", difficulty: "Beginner", duration: "Week 3",
      summary: "Structured stories that show ownership, impact, and collaboration.",
      children: T.behavioral,
    },

    // ========================================================= Portfolio Projects
    {
      id: "projects", label: "Portfolio Projects", category: "projects", difficulty: "Advanced", duration: "Week 2",
      summary: "Proof you can do the job — end-to-end analyses, capstones, and a hire-ready portfolio.",
      children: T.projects,
    },
  ],
};

// Short, quick-reference examples for the SQL function/operator/window nodes
// (the ones that don't carry full practice questions). Shown in Notes & lessons.
const SQL_EXAMPLES: Record<string, string> = {
  // Section 1 & 2 — filtering, operators, small functions
  "sql1-null": "WHERE manager_id IS NULL      -- use IS NULL, not = NULL",
  "sql2-select": "SELECT name, salary FROM employees;",
  "sql2-distinct": "SELECT DISTINCT department FROM employees;",
  "sql2-alias": "SELECT salary AS pay FROM employees e;",
  "sql2-limit": "SELECT * FROM employees LIMIT 5;",
  "sql2-orderby": "SELECT * FROM employees ORDER BY salary DESC;",
  "sql2-comp": "WHERE salary >= 90000        -- =, <>, <, >, <=, >=",
  "sql2-logic": "WHERE department = 'Sales' AND salary > 80000",
  "sql2-between": "WHERE salary BETWEEN 80000 AND 95000    -- inclusive",
  "sql2-in": "WHERE department IN ('Sales', 'Marketing')",
  "sql2-like": "WHERE name LIKE 'A%'         -- starts with A  (_ = one char)",
  "sql2-isnull": "WHERE manager_id IS NULL",
  "sql2-exists": "WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)",
  "sql2-case": "CASE WHEN price >= 500 THEN 'premium' ELSE 'standard' END",
  "sql2-coalesce": "SELECT COALESCE(manager_id, -1)   -- NULL becomes -1",
  "sql2-ifnull": "SELECT IFNULL(manager_id, 0)      -- NULL becomes 0",
  "sql2-cast": "SELECT CAST('42' AS INTEGER)     -- '42' -> 42",
  // Section 3 — string / numeric / date functions
  "sql3-lower": "SELECT LOWER('Ada')      -- 'ada'",
  "sql3-upper": "SELECT UPPER('Ada')      -- 'ADA'",
  "sql3-trim": "SELECT TRIM('  hi  ')    -- 'hi'",
  "sql3-concat": "SELECT 'Sales' || ' team'   -- 'Sales team'  (|| joins strings)",
  "sql3-substr": "SELECT SUBSTR('Analytics', 1, 4)   -- 'Anal'  (start, length)",
  "sql3-length": "SELECT LENGTH('Ada')     -- 3",
  "sql3-round": "SELECT ROUND(3.14159, 2)   -- 3.14",
  "sql3-floor": "SELECT FLOOR(3.9)        -- 3   (round down)",
  "sql3-ceil": "SELECT CEIL(3.1)         -- 4   (round up)",
  "sql3-abs": "SELECT ABS(-7)          -- 7",
  "sql3-datefn": "SELECT DATE('now')       -- today's date",
  "sql3-extract": "strftime('%Y', order_date)   -- year   (ANSI: EXTRACT(YEAR FROM order_date))",
  "sql3-datediff": "julianday('2026-03-01') - julianday('2026-01-01')   -- days between",
  "sql3-dateadd": "SELECT DATE('2026-01-01', '+7 days')   -- '2026-01-08'",
  "sql3-curdate": "SELECT CURRENT_DATE      -- today",
  "sql3-conv": "SELECT CAST('3.5' AS REAL)   -- 3.5",
  "sql3-cond": "SELECT CASE WHEN salary >= 100000 THEN 'high' ELSE 'mid' END FROM employees;",
  "sql3-clean": "SELECT DISTINCT TRIM(LOWER(name)) FROM customers;   -- normalize + dedupe",
  // Section 4 — aggregates
  "sql4-count": "SELECT COUNT(*) FROM employees;      -- 8",
  "sql4-sum": "SELECT SUM(amount) FROM orders;",
  "sql4-avg": "SELECT AVG(salary) FROM employees;",
  "sql4-min": "SELECT MIN(salary) FROM employees;",
  "sql4-max": "SELECT MAX(salary) FROM employees;",
  "sql4-groupby": "SELECT department, COUNT(*) FROM employees GROUP BY department;",
  "sql4-having": "GROUP BY department HAVING COUNT(*) > 2   -- filter groups",
  // Section 6 — window functions
  "sql6-window": "func() OVER (PARTITION BY … ORDER BY …)   -- keeps every row",
  "sql6-over": "SUM(amount) OVER ()          -- total across all rows",
  "sql6-partition": "AVG(salary) OVER (PARTITION BY department)   -- per-department avg",
  "sql6-orderby": "SUM(revenue) OVER (ORDER BY day)   -- running total",
  "sql6-rownum": "ROW_NUMBER() OVER (ORDER BY salary DESC)   -- 1, 2, 3, 4",
  "sql6-rank": "RANK() OVER (ORDER BY salary DESC)   -- 1, 2, 2, 4 (gaps)",
  "sql6-denserank": "DENSE_RANK() OVER (ORDER BY salary DESC)   -- 1, 2, 2, 3 (no gaps)",
  "sql6-lag": "LAG(revenue) OVER (ORDER BY day)   -- previous row's value",
  "sql6-lead": "LEAD(revenue) OVER (ORDER BY day)   -- next row's value",
  "sql6-first": "FIRST_VALUE(name) OVER (PARTITION BY department ORDER BY salary DESC)",
  "sql6-last": "LAST_VALUE(name) OVER (PARTITION BY department ORDER BY salary)",
  "sql6-ntile": "NTILE(4) OVER (ORDER BY salary DESC)   -- 4 quartile buckets",
  "sql6-pct": "SELECT AVG(salary) FROM employees;   -- (SQLite has no PERCENTILE_CONT)",
  "sql6-running":
    "SUM(revenue) OVER (\n" +
    "  ORDER BY day\n" +
    "  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW   -- explicit = predictable\n" +
    ")",
  "sql6-ma": "AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)",
  "sql6-rolling":
    "-- ROWS = physical rows (predictable):\n" +
    "SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)\n\n" +
    "-- RANGE = the default; groups equal ORDER BY values together:\n" +
    "SUM(revenue) OVER (ORDER BY day)   -- same as RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n\n" +
    "-- 7-day rolling window:\n" +
    "AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)",
  "sql6-ranking":
    "-- salaries: 90k, 80k, 80k, 70k, 60k  (ORDER BY salary DESC)\n" +
    "--   ROW_NUMBER -> 1, 2, 3, 4, 5   (all unique)\n" +
    "--   RANK       -> 1, 2, 2, 4, 5   (ties, then a gap)\n" +
    "--   DENSE_RANK -> 1, 2, 2, 3, 4   (ties, no gap)\n\n" +
    "-- classic interview: 2nd-highest salary\n" +
    "SELECT salary FROM (\n" +
    "  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n" +
    "  FROM employees\n" +
    ") t\n" +
    "WHERE rnk = 2;",
};

// Attach SQL practice questions and quick examples to their nodes by id.
const sqlQuestions = sqlQuestionsJson as unknown as Record<string, NodeQuestion[]>;
(function attachContent(node: GraphNode) {
  if (sqlQuestions[node.id]) node.questions = sqlQuestions[node.id];
  if (SQL_EXAMPLES[node.id]) node.example = SQL_EXAMPLES[node.id];
  node.children?.forEach(attachContent);
})(roadmap);

// ---- helpers ------------------------------------------------------------

// Flatten to a map for quick lookup, and a parent map for expanding ancestors.
export function indexGraph(root: GraphNode) {
  const byId = new Map<string, GraphNode>();
  const parentOf = new Map<string, string | null>();
  const walk = (node: GraphNode, parent: string | null) => {
    byId.set(node.id, node);
    parentOf.set(node.id, parent);
    node.children?.forEach((c) => walk(c, node.id));
  };
  walk(root, null);
  return { byId, parentOf };
}

// All leaf node ids (used for progress totals).
export function leafIds(root: GraphNode): string[] {
  const out: string[] = [];
  const walk = (n: GraphNode) => {
    if (!n.children || n.children.length === 0) {
      if (n.id !== "root") out.push(n.id);
    } else n.children.forEach(walk);
  };
  walk(root);
  return out;
}

// Descendant leaf ids under a node (for parent progress rings).
export function descendantLeaves(node: GraphNode): string[] {
  if (!node.children || node.children.length === 0) return [node.id];
  return node.children.flatMap(descendantLeaves);
}

// The leaf NODES under a node (so we can inspect their questions).
export function leafNodesOf(node: GraphNode): GraphNode[] {
  if (!node.children || node.children.length === 0) {
    return node.id === "root" ? [] : [node];
  }
  return node.children.flatMap(leafNodesOf);
}

// A node counts as complete if it was manually marked (nodeStatus), OR it has
// practice questions and you've solved all of them. This is what makes solving
// questions move the roadmap progress.
export function isNodeComplete(
  node: GraphNode,
  nodeStatus: Record<string, "completed" | "mastered">,
  solved: Set<string>,
): boolean {
  if (nodeStatus[node.id]) return true;
  if (node.questions && node.questions.length > 0) {
    return node.questions.every((q) => solved.has(q.id));
  }
  return false;
}
