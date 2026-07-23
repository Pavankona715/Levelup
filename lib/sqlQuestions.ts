// ---------------------------------------------------------------------------
// SQL practice: a small seeded SQLite database (run in the browser via sql.js)
// plus exercises that auto-grade by comparing your result to a reference query.
// ---------------------------------------------------------------------------

// The database every query runs against. Kept small but rich enough for
// joins, GROUP BY/HAVING, window functions, duplicates, and funnels.
export const SEED_SQL = `
CREATE TABLE employees (id INTEGER, name TEXT, department TEXT, salary INTEGER, hire_date TEXT, manager_id INTEGER);
INSERT INTO employees VALUES
 (1,'Ada','Engineering',120000,'2021-03-01',NULL),
 (2,'Bob','Engineering',95000,'2022-06-15',1),
 (3,'Cara','Engineering',95000,'2023-01-10',1),
 (4,'Dan','Sales',80000,'2020-09-01',NULL),
 (5,'Eve','Sales',85000,'2022-02-20',4),
 (6,'Finn','Sales',85000,'2023-07-05',4),
 (7,'Gia','Marketing',70000,'2021-11-11',NULL),
 (8,'Hank','Marketing',72000,'2023-03-30',7);

CREATE TABLE products (id INTEGER, name TEXT, category TEXT, price INTEGER);
INSERT INTO products VALUES
 (1,'Laptop','Electronics',1200),
 (2,'Phone','Electronics',800),
 (3,'Headphones','Electronics',150),
 (4,'Desk','Furniture',300),
 (5,'Chair','Furniture',120),
 (6,'Notebook','Stationery',5);

CREATE TABLE customers (id INTEGER, name TEXT, country TEXT, created_at TEXT);
INSERT INTO customers VALUES
 (1,'Alice','US','2025-01-05'),
 (2,'Bilal','IN','2025-02-11'),
 (3,'Chen','CN','2025-03-20'),
 (4,'Dee','US','2025-04-01');

CREATE TABLE orders (id INTEGER, customer_id INTEGER, product_id INTEGER, order_date TEXT, amount INTEGER, status TEXT);
INSERT INTO orders VALUES
 (1,1,1,'2026-01-03',1200,'completed'),
 (2,1,3,'2026-01-05',150,'completed'),
 (3,2,2,'2026-01-10',800,'completed'),
 (4,2,5,'2026-02-01',120,'refunded'),
 (5,3,1,'2026-02-15',1200,'completed'),
 (6,3,6,'2026-03-02',5,'completed');

CREATE TABLE sessions (id INTEGER, user_id INTEGER, signed_up INTEGER, purchased INTEGER);
INSERT INTO sessions VALUES
 (1,1,1,1),(2,2,1,0),(3,3,0,0),(4,4,1,1),(5,5,0,0),
 (6,6,1,0),(7,7,1,1),(8,8,0,0),(9,9,1,0),(10,10,0,0);

CREATE TABLE daily_metrics (day TEXT, signups INTEGER, revenue INTEGER);
INSERT INTO daily_metrics VALUES
 ('2026-01-01',10,1000),('2026-01-02',12,1100),('2026-01-03',9,1500),
 ('2026-01-04',15,1300),('2026-01-05',20,1800),('2026-01-06',18,1700),
 ('2026-01-07',25,2000),('2026-01-08',22,2100),('2026-01-09',19,1600),
 ('2026-01-10',30,2500),('2026-01-11',28,2400),('2026-01-12',24,2200),
 ('2026-01-13',26,2300),('2026-01-14',35,3000);
`;

export type SchemaTable = { table: string; columns: string };

export const SCHEMA: SchemaTable[] = [
  { table: "employees", columns: "id, name, department, salary, hire_date, manager_id" },
  { table: "products", columns: "id, name, category, price" },
  { table: "customers", columns: "id, name, country, created_at" },
  { table: "orders", columns: "id, customer_id, product_id, order_date, amount, status" },
  { table: "sessions", columns: "id, user_id, signed_up, purchased" },
  { table: "daily_metrics", columns: "day, signups, revenue" },
];

export type SqlQuestion = {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  starter: string;
  reference: string; // canonical solution; your result is compared to this
  hint: string;
  explanation: string;
  level?: "Easy" | "Medium" | "Tough"; // set for roadmap-derived questions
};

export const sqlQuestions: SqlQuestion[] = [
  {
    id: "sq1",
    title: "Top 5 highest-paid employees",
    difficulty: "Easy",
    prompt:
      "Return the name and salary of the 5 highest-paid employees, highest salary first (break ties by name A→Z).",
    starter: "SELECT\nFROM employees",
    reference: "SELECT name, salary FROM employees ORDER BY salary DESC, name LIMIT 5;",
    hint: "ORDER BY salary DESC, then name — and LIMIT the rows.",
    explanation:
      "ORDER BY sorts; adding a second key (name) makes ties deterministic. LIMIT caps the rows. This is the bread-and-butter SELECT pattern.",
  },
  {
    id: "sq2",
    title: "Departments by size (GROUP BY + HAVING)",
    difficulty: "Easy",
    prompt:
      "For each department, return the department, its headcount, and average salary — but only for departments with more than 2 employees.",
    starter: "SELECT\nFROM employees\nGROUP BY department",
    reference:
      "SELECT department, COUNT(*) AS headcount, AVG(salary) AS avg_salary FROM employees GROUP BY department HAVING COUNT(*) > 2;",
    hint: "Aggregate per department, then filter groups with HAVING (not WHERE).",
    explanation:
      "GROUP BY buckets rows by department; COUNT/AVG run per bucket. HAVING filters on the aggregate (COUNT(*) > 2) — WHERE can't, because it runs before grouping.",
  },
  {
    id: "sq3",
    title: "All customers incl. zero orders (LEFT JOIN)",
    difficulty: "Medium",
    prompt:
      "List every customer's name and their number of orders — including customers who have never ordered (they should show 0). Order by orders desc, then name.",
    starter: "SELECT\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id",
    reference:
      "SELECT c.name, COUNT(o.id) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name ORDER BY orders DESC, c.name;",
    hint: "LEFT JOIN keeps customers with no match; COUNT(o.id) counts only real orders (NULLs don't count).",
    explanation:
      "An INNER JOIN would drop customers with no orders (like Dee). LEFT JOIN keeps them; COUNT(o.id) — counting a specific column — ignores the NULLs, giving 0 for order-less customers.",
  },
  {
    id: "sq4",
    title: "Revenue per category (JOIN + filter)",
    difficulty: "Medium",
    prompt:
      "Return total revenue per product category, counting only orders with status 'completed'. Highest revenue first.",
    starter: "SELECT\nFROM orders o\nJOIN products p ON p.id = o.product_id",
    reference:
      "SELECT p.category, SUM(o.amount) AS revenue FROM orders o JOIN products p ON p.id = o.product_id WHERE o.status = 'completed' GROUP BY p.category ORDER BY revenue DESC;",
    hint: "Join orders to products, filter rows with WHERE status='completed', then SUM per category.",
    explanation:
      "WHERE filters individual rows (drop refunded) before grouping. Then SUM(amount) aggregates per category. Row filter (WHERE) + aggregate is the core reporting query.",
  },
  {
    id: "sq5",
    title: "Top product per category (window function)",
    difficulty: "Hard",
    prompt:
      "For each category, return the single product with the highest completed revenue, along with that revenue. Use a window function.",
    starter:
      "WITH sales AS (\n  -- revenue per product\n),\nranked AS (\n  -- rank within each category\n)\nSELECT",
    reference:
      "WITH sales AS (SELECT p.category, p.name, SUM(o.amount) AS rev FROM orders o JOIN products p ON p.id = o.product_id WHERE o.status='completed' GROUP BY p.category, p.name), ranked AS (SELECT category, name, rev, ROW_NUMBER() OVER (PARTITION BY category ORDER BY rev DESC) AS rn FROM sales) SELECT category, name, rev FROM ranked WHERE rn = 1;",
    hint: "First CTE: revenue per product. Second CTE: ROW_NUMBER() OVER (PARTITION BY category ORDER BY rev DESC). Then keep rn = 1.",
    explanation:
      "You can't filter a window function in WHERE, so you compute ROW_NUMBER in a CTE, then filter rn = 1 in the outer query. PARTITION BY restarts the numbering per category — the classic top-N-per-group pattern.",
  },
  {
    id: "sq6",
    title: "2nd highest salary per department (DENSE_RANK)",
    difficulty: "Hard",
    prompt:
      "Return the department, name, and salary of the employee(s) with the 2nd-highest salary in each department. Handle ties with DENSE_RANK.",
    starter: "WITH ranked AS (\n  -- rank salaries within each department\n)\nSELECT",
    reference:
      "WITH ranked AS (SELECT name, department, salary, DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk FROM employees) SELECT department, name, salary FROM ranked WHERE rnk = 2;",
    hint: "DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC), then keep rnk = 2.",
    explanation:
      "DENSE_RANK gives tied salaries the same rank with no gaps, so '2nd highest' is well-defined even with ties. Engineering's two 95k earners both rank 2 and both appear.",
  },
  {
    id: "sq7",
    title: "Find duplicate salaries",
    difficulty: "Medium",
    prompt:
      "Find every salary value shared by more than one employee, and how many employees earn it. Most-shared first.",
    starter: "SELECT\nFROM employees\nGROUP BY salary",
    reference:
      "SELECT salary, COUNT(*) AS cnt FROM employees GROUP BY salary HAVING COUNT(*) > 1 ORDER BY cnt DESC, salary DESC;",
    hint: "Group by the value, then HAVING COUNT(*) > 1.",
    explanation:
      "The general 'find duplicates' recipe: GROUP BY the column(s) you suspect repeat, then HAVING COUNT(*) > 1. It generalizes to duplicate emails, orders, anything.",
  },
  {
    id: "sq8",
    title: "Funnel with conditional aggregation",
    difficulty: "Medium",
    prompt:
      "From the sessions table, return three numbers in one row: total visits, total signups, and total purchases.",
    starter: "SELECT\nFROM sessions",
    reference:
      "SELECT COUNT(*) AS visits, SUM(signed_up) AS signups, SUM(purchased) AS purchases FROM sessions;",
    hint: "COUNT(*) for visits; SUM a 0/1 column to count how many are 1.",
    explanation:
      "Summing a 0/1 flag counts the 1s — conditional aggregation. This one-row funnel (visits → signups → purchases) is exactly how analysts compute conversion in SQL.",
  },

  // --- Hard scenario problems (DataLemur-style) -----------------------------
  {
    id: "sq9",
    title: "Category revenue Pareto — share of total + cumulative",
    difficulty: "Hard",
    prompt:
      "You're the analyst for a marketplace and the head of merchandising wants a Pareto view of where completed revenue comes from. For every product category — including categories that made zero completed revenue — return four columns: the category, its total completed revenue (refunded orders don't count; a category with no completed sales shows 0), that revenue as a percentage of all completed revenue rounded to 1 decimal, and the running cumulative percentage when categories are read from highest revenue to lowest. Order by revenue descending, then category.",
    starter:
      "WITH cat_rev AS (\n  -- completed revenue per category (0 when it has no completed sales)\n)\nSELECT\nFROM cat_rev",
    reference: `WITH cat_rev AS (
  SELECT p.category,
         COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.amount END), 0) AS revenue
  FROM products p
  LEFT JOIN orders o ON o.product_id = p.id
  GROUP BY p.category
)
SELECT category,
       revenue,
       ROUND(revenue * 100.0 / SUM(revenue) OVER (), 1) AS pct_of_total,
       ROUND(SUM(revenue) OVER (ORDER BY revenue DESC, category
             ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) * 100.0
             / SUM(revenue) OVER (), 1) AS cumulative_pct
FROM cat_rev
ORDER BY revenue DESC, category;`,
    hint:
      "LEFT JOIN products → orders so empty categories survive, and SUM only the completed amounts with a CASE (COALESCE the NULL to 0). Then SUM(...) OVER () is the grand total for the share, and SUM(...) OVER (ORDER BY revenue DESC ... ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) is the running cumulative. Multiply by 100.0, not 100.",
    explanation:
      "Two flavours of window SUM in one query: SUM() OVER () with an empty window is the total across every row (the denominator), while SUM() OVER (ORDER BY ... ROWS ...) is a running total. Dividing the running total by the grand total gives the cumulative % that makes a Pareto/80-20 chart. LEFT JOIN keeps zero-revenue categories so the picture is complete, and *100.0 forces float math so SQLite doesn't integer-divide the ratio to 0.",
  },
  {
    id: "sq10",
    title: "Day-over-day revenue growth % (LAG)",
    difficulty: "Hard",
    prompt:
      "The growth team tracks daily revenue in daily_metrics and wants a day-over-day trend. For every day that has a prior day, return the day, that day's revenue, the previous day's revenue, and the day-over-day growth as a percentage — (today − yesterday) / yesterday × 100 — rounded to 1 decimal. The very first day has no prior day and must be excluded. Order by day.",
    starter:
      "WITH d AS (\n  -- each day's revenue plus the previous day's revenue\n)\nSELECT\nFROM d",
    reference: `WITH d AS (
  SELECT day, revenue,
         LAG(revenue) OVER (ORDER BY day) AS prev_revenue
  FROM daily_metrics
)
SELECT day, revenue, prev_revenue,
       ROUND((revenue - prev_revenue) * 100.0 / prev_revenue, 1) AS growth_pct
FROM d
WHERE prev_revenue IS NOT NULL
ORDER BY day;`,
    hint:
      "LAG(revenue) OVER (ORDER BY day) gives the previous day's value, but you can't filter a window function in WHERE — compute it in a CTE first, then drop the rows where the previous value IS NULL. Use *100.0 so integer division doesn't wipe out the percentage.",
    explanation:
      "This is the canonical period-over-period pattern. LAG pulls the prior row without a self-join; wrapping it in a CTE lets you filter on it, because WHERE is evaluated before window functions exist in the outer scope. The first day's LAG is NULL (no prior row), which is exactly the row you exclude. Forcing float math with *100.0 stops SQLite from truncating the ratio to 0.",
  },
  {
    id: "sq11",
    title: "Reporting depth with a recursive CTE",
    difficulty: "Hard",
    prompt:
      "HR is auditing the org chart in employees (each row's manager_id points at that person's manager; a NULL manager_id means they sit at the top). Without hard-coding how many layers the org has, return every employee's name and their level in the hierarchy: top-level managers are level 1, everyone who reports to them is level 2, their reports level 3, and so on. Order by level, then name.",
    starter:
      "WITH RECURSIVE chain AS (\n  -- anchor: top-level managers (level 1)\n\n  -- UNION ALL\n\n  -- recursive: people reporting to the previous level\n)\nSELECT\nFROM chain",
    reference: `WITH RECURSIVE chain AS (
  SELECT id, name, 1 AS lvl
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, c.lvl + 1
  FROM employees e
  JOIN chain c ON e.manager_id = c.id
)
SELECT name, lvl
FROM chain
ORDER BY lvl, name;`,
    hint:
      "Use WITH RECURSIVE. The anchor query selects the NULL-manager employees as level 1. The recursive part joins employees back to the CTE on e.manager_id = chain.id and adds 1 to the level. Recursion stops on its own when no more rows match.",
    explanation:
      "Recursive CTEs walk hierarchies of unknown depth — something a fixed number of self-joins can't do. The anchor seeds the roots; each recursive iteration expands exactly one level deeper, carrying an incremented counter. This is the same pattern you'd use to flatten an org chart, a category tree, or a bill of materials.",
  },
  {
    id: "sq12",
    title: "Employees paid above their department average",
    difficulty: "Hard",
    prompt:
      "Compensation review time. Using employees, find every person whose salary is strictly greater than the average salary of their own department. For each one return their name, department, salary, their department's average salary rounded to 2 decimals, and their salary rank within the department (highest = 1, ties share a rank with no gaps). Order by department, then salary descending, then name.",
    starter:
      "WITH ranked AS (\n  -- each employee with their department average and in-department rank\n)\nSELECT\nFROM ranked\nWHERE",
    reference: `WITH ranked AS (
  SELECT name, department, salary,
         ROUND(AVG(salary) OVER (PARTITION BY department), 2) AS dept_avg,
         DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_rank
  FROM employees
)
SELECT name, department, salary, dept_avg, dept_rank
FROM ranked
WHERE salary > dept_avg
ORDER BY department, salary DESC, name;`,
    hint:
      "AVG(salary) OVER (PARTITION BY department) and DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) give the department average and the rank on every row — but you can't compare against a window function in WHERE, so compute both in a CTE and filter salary > dept_avg in the outer query.",
    explanation:
      "Window functions let each row see an aggregate of its partition while keeping the row itself — its department average and its rank — which a plain GROUP BY would collapse away. Because WHERE runs before window functions are applied, the comparison has to move up one level into a wrapping query. DENSE_RANK (no gaps on ties) is the standard 'rank within a group' tool.",
  },
  {
    id: "sq13",
    title: "Customer value scorecard (LEFT JOIN + tiers)",
    difficulty: "Hard",
    prompt:
      "Marketing wants a scorecard covering every customer — even ones who've never purchased. For each customer in customers, return their name, country, the number of completed orders they've placed, their total completed revenue (refunded orders count for neither), and a value tier: 'VIP' when completed revenue is 1000 or more, 'Regular' when it's above 0 but under 1000, and 'Inactive' when it's 0. Order by revenue descending, then name.",
    starter:
      "SELECT\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id",
    reference: `SELECT c.name, c.country,
       COUNT(CASE WHEN o.status = 'completed' THEN 1 END) AS completed_orders,
       COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.amount END), 0) AS revenue,
       CASE
         WHEN COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.amount END), 0) >= 1000 THEN 'VIP'
         WHEN COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.amount END), 0) > 0 THEN 'Regular'
         ELSE 'Inactive'
       END AS tier
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name, c.country
ORDER BY revenue DESC, c.name;`,
    hint:
      "LEFT JOIN customers → orders so customers with no orders survive as NULLs. Count and sum only the completed rows with CASE WHEN status='completed', COALESCE the summed revenue to 0, then bucket that same total with a CASE for the tier.",
    explanation:
      "A LEFT JOIN is what keeps zero-order customers (like Dee) in the result — an INNER JOIN would silently drop them. Conditional aggregation (COUNT/SUM wrapped around a CASE) measures only completed activity in a single pass, and a CASE over the resulting total turns a raw metric into a human-readable segment.",
  },
];
