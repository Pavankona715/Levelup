// ---------------------------------------------------------------------------
// The 30-day Product Analyst sprint. Goal: interview-ready, applying by Week 3.
// Positioning: "I build AI products and use data to make product decisions."
//
// Each topic has notes to READ, key points, an example, and questions to
// COMPLETE (coding = SQL/Python/Excel tasks; concept = explain-it questions).
// Depth is heaviest in Week 1 (SQL, metrics, stats) — the interview core.
// ---------------------------------------------------------------------------

export type CurriculumQuestion = {
  id: string;
  kind: "coding" | "concept";
  q: string;
  a: string; // model answer / solution, revealed on demand
};

export type Topic = {
  id: string;
  title: string;
  notes: string[];
  keyPoints?: string[];
  example?: string;
  questions: CurriculumQuestion[];
};

export type CurriculumWeek = {
  week: string;
  title: string;
  focus: string;
  topics: Topic[];
};

export type SprintPriority = { rank: string; title: string; detail: string };

// Interview-weighted priority order, tailored from the skill-test results.
// (Raw weakness ≠ priority — this weights by what gates the offer.)
export const sprintPriorities: SprintPriority[] = [
  {
    rank: "1 · now",
    title: "SQL fluency",
    detail:
      "Highest ROI, full stop. Shaky SQL still fails the live SQL screen that gates nearly every analyst interview — and shaky → fluent is fast. Drill your five shaky items (WHERE vs HAVING, joins, window functions, top-N-per-group, 2nd-highest/duplicates) plus CTEs.",
  },
  {
    rank: "2",
    title: "Statistics & A/B testing",
    detail:
      "Heavily tested and mostly blank for you, but it's concepts, not heavy math — a few focused sessions close it. Cover p-values, confidence intervals, A/B design, and Type I/II errors.",
  },
  {
    rank: "3",
    title: "Product sense + communication polish",
    detail:
      "You're already close (mostly 'shaky'). A little framework structure turns these into a standout strength and where you out-perform other candidates. Cheap, high-leverage.",
  },
  {
    rank: "4 · Week 2",
    title: "Python / Pandas + dashboarding",
    detail:
      "Needed for your Week 2 portfolio projects and some interviews — but for many Product Analyst roles, SQL + Excel + product sense matter more. Blank now; do them in Week 2 as planned.",
  },
  {
    rank: "5 · nights",
    title: "AI edge — articulate it",
    detail:
      "You already build with LLMs, agents, MCP, and RAG — so the gap is the crisp interview explanation, not the knowledge. It's your differentiator. Keep it to ~1h at night: learn to explain what you already do.",
  },
];

export const curriculum: CurriculumWeek[] = [
  // =========================================================================
  {
    week: "Week 1",
    title: "Analytics foundations — the interview core",
    focus: "SQL, product metrics, and statistics. This is what interviews test hardest.",
    topics: [
      {
        id: "w1t1",
        title: "SQL essentials: SELECT, WHERE, aggregation",
        notes: [
          "SQL is how you ask a database questions, and it's the single most-tested skill for Product Analysts. A query names the columns you want (SELECT), the table (FROM), a filter (WHERE), and optionally sorting (ORDER BY) and a row cap (LIMIT).",
          "Aggregation is where analysis begins. COUNT, SUM, AVG, MIN, MAX collapse many rows into one number. GROUP BY splits rows into buckets first, then aggregates within each bucket — e.g. revenue per region. To filter on an aggregate you use HAVING, not WHERE.",
          "The crucial distinction: WHERE filters individual rows before grouping; HAVING filters groups after aggregation. 'WHERE amount > 0' keeps positive rows; 'HAVING COUNT(*) > 5' keeps groups with more than 5 rows.",
        ],
        keyPoints: [
          "Query order to write: SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT.",
          "GROUP BY buckets rows; aggregates (COUNT/SUM/AVG) run per bucket.",
          "WHERE filters rows before grouping; HAVING filters groups after.",
        ],
        example:
          "SELECT department,\n       COUNT(*)      AS headcount,\n       AVG(salary)   AS avg_salary\nFROM employees\nWHERE active = true          -- row filter (before grouping)\nGROUP BY department\nHAVING COUNT(*) > 5          -- group filter (after aggregation)\nORDER BY avg_salary DESC\nLIMIT 10;",
        questions: [
          {
            id: "w1t1q1",
            kind: "coding",
            q: "Write a query returning each product category and its total revenue, for categories with total revenue over 10,000, highest first.",
            a: "SELECT category, SUM(revenue) AS total_revenue\nFROM sales\nGROUP BY category\nHAVING SUM(revenue) > 10000\nORDER BY total_revenue DESC;",
          },
          {
            id: "w1t1q2",
            kind: "concept",
            q: "Why can't you use WHERE to keep only groups with COUNT(*) > 5?",
            a: "WHERE filters individual rows before grouping happens, so aggregates like COUNT(*) don't exist yet at that stage. Filtering on an aggregate must happen after GROUP BY, which is what HAVING is for.",
          },
          {
            id: "w1t1q3",
            kind: "coding",
            q: "Write a query for the number of orders and average order value per day for January 2026.",
            a: "SELECT order_date,\n       COUNT(*)        AS orders,\n       AVG(order_value) AS avg_value\nFROM orders\nWHERE order_date >= '2026-01-01' AND order_date < '2026-02-01'\nGROUP BY order_date\nORDER BY order_date;",
          },
        ],
      },
      {
        id: "w1t2",
        title: "SQL JOINs",
        notes: [
          "Real data lives in multiple tables (orders, customers, products) linked by keys. A JOIN combines them. INNER JOIN keeps only rows that match in both tables. LEFT JOIN keeps every row from the left table and fills NULLs where the right table has no match.",
          "The most common interview trap: when to use LEFT JOIN. If you want 'all customers, including those with zero orders,' you LEFT JOIN customers to orders — the no-order customers survive with NULL order fields. An INNER JOIN would silently drop them.",
          "You join ON a condition, usually matching a foreign key to a primary key (orders.customer_id = customers.id). Give tables short aliases (o, c) to keep queries readable.",
        ],
        keyPoints: [
          "INNER JOIN: only matching rows in both tables.",
          "LEFT JOIN: all left rows; NULLs where the right has no match.",
          "Use LEFT JOIN when you must keep rows that may have no match (e.g. customers with no orders).",
        ],
        example:
          "-- Every customer with their order count (0 for those who never ordered)\nSELECT c.name, COUNT(o.id) AS order_count\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.name\nORDER BY order_count DESC;",
        questions: [
          {
            id: "w1t2q1",
            kind: "concept",
            q: "You LEFT JOIN customers to orders and see NULLs in the order columns for some customers. What does that mean?",
            a: "Those customers have no matching rows in orders — i.e. they've never placed an order. LEFT JOIN keeps them and fills the missing right-side (order) columns with NULL. An INNER JOIN would have excluded them.",
          },
          {
            id: "w1t2q2",
            kind: "coding",
            q: "Write a query listing product name and the customer name for every order (orders has product_id and customer_id).",
            a: "SELECT o.id, p.name AS product, c.name AS customer\nFROM orders o\nJOIN products p ON p.id = o.product_id\nJOIN customers c ON c.id = o.customer_id;",
          },
        ],
      },
      {
        id: "w1t3",
        title: "SQL window functions & CTEs",
        notes: [
          "Window functions are the skill that separates a junior from a strong SQL candidate. Unlike GROUP BY (which collapses rows), a window function computes across a set of rows but keeps every row. You write OVER (PARTITION BY … ORDER BY …).",
          "ROW_NUMBER() gives each row a unique rank within its partition (1,2,3…). RANK() leaves gaps after ties (1,1,3). DENSE_RANK() doesn't (1,1,2). They're the go-to for 'top N per group,' 'most recent per user,' and running totals (SUM(...) OVER (ORDER BY ...)).",
          "A CTE (Common Table Expression, the WITH clause) names a temporary result you can reference below — it makes complex queries readable and is how you filter on a window function (you can't put a window function in WHERE, so you compute it in a CTE, then filter the CTE).",
        ],
        keyPoints: [
          "Window functions keep every row; GROUP BY collapses rows.",
          "ROW_NUMBER (unique), RANK (gaps after ties), DENSE_RANK (no gaps).",
          "Can't filter a window function in WHERE — compute it in a CTE, then filter.",
        ],
        example:
          "WITH ranked AS (\n  SELECT product, category, sales,\n         ROW_NUMBER() OVER (PARTITION BY category\n                            ORDER BY sales DESC) AS rn\n  FROM products\n)\nSELECT product, category, sales\nFROM ranked\nWHERE rn = 1;   -- top-selling product per category",
        questions: [
          {
            id: "w1t3q1",
            kind: "coding",
            q: "Write a query for the 2nd highest salary per department using a window function.",
            a: "WITH ranked AS (\n  SELECT name, department, salary,\n         DENSE_RANK() OVER (PARTITION BY department\n                            ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT name, department, salary\nFROM ranked\nWHERE rnk = 2;",
          },
          {
            id: "w1t3q2",
            kind: "concept",
            q: "What's the difference between RANK() and DENSE_RANK() when two rows tie for 1st?",
            a: "Both give the tied rows rank 1. RANK() then skips to 3 for the next row (a gap: 1,1,3). DENSE_RANK() continues at 2 (no gap: 1,1,2).",
          },
          {
            id: "w1t3q3",
            kind: "concept",
            q: "Why do you often need a CTE to use a window function in a filter?",
            a: "Window functions are evaluated after WHERE, so you can't reference them in WHERE directly. You compute the window value in a CTE (or subquery), then filter on that named result in an outer query.",
          },
        ],
      },
      {
        id: "w1t4",
        title: "Product metrics that matter",
        notes: [
          "Analysts are hired to define and move metrics, so you must speak this language fluently. A North Star Metric (NSM) is the single number that best captures the value your product delivers (e.g. 'nights booked' for Airbnb, 'daily active riders' for a scooter app). Good NSMs reflect real user value, not vanity.",
          "Engagement is measured with DAU/WAU/MAU (daily/weekly/monthly active users). The DAU/MAU ratio is 'stickiness' — what fraction of monthly users show up on a given day; 0.5 means a very sticky product. Retention measures whether users come back: Day-7 retention = of users who joined on day 0, what % were active on day 7. Its opposite is churn.",
          "A funnel tracks users through steps (visit → sign up → activate → purchase); conversion rate is the fraction moving from one step to the next, and it exposes where you lose people. Cohort analysis groups users by when they joined and tracks each group over time, so you can tell if newer cohorts behave better than older ones. Money metrics: ARPU (average revenue per user) and LTV (lifetime value = revenue a user generates over their whole relationship).",
        ],
        keyPoints: [
          "North Star Metric = the one number reflecting real delivered value.",
          "DAU/WAU/MAU for engagement; DAU/MAU = stickiness.",
          "Retention = do users come back (Day-N); churn is its inverse.",
          "Funnel + conversion find where you lose users; cohorts compare groups over time.",
        ],
        questions: [
          {
            id: "w1t4q1",
            kind: "concept",
            q: "Propose a North Star Metric for a food-delivery app and justify it in one line.",
            a: "Something like 'completed orders per week' (or 'weekly active orderers') — it captures real delivered value (people actually getting food) rather than a vanity number like sign-ups or app opens.",
          },
          {
            id: "w1t4q2",
            kind: "concept",
            q: "A product has DAU 100k and MAU 500k. What's the stickiness, and what does it suggest?",
            a: "DAU/MAU = 100k/500k = 0.2 (20%). On average a monthly user shows up ~1 in 5 days. Decent but not 'daily-habit' sticky (a messaging app might be 0.5+). It suggests the product isn't yet a daily habit for most users.",
          },
          {
            id: "w1t4q3",
            kind: "concept",
            q: "Explain Day-7 retention and why cohort analysis is the right way to view it.",
            a: "Day-7 retention = of users who joined on day 0, the % still active on day 7. Cohort analysis groups users by join date and tracks each cohort's retention curve over time, so you can see whether product changes made newer cohorts retain better than older ones.",
          },
        ],
      },
      {
        id: "w1t5",
        title: "Statistics basics",
        notes: [
          "You don't need heavy math, but you must reason about data honestly. Mean (average) is pulled around by outliers; median (middle value) is robust to them — for skewed data like income or session length, the median is usually the more honest summary. Mode is the most frequent value.",
          "Spread matters as much as center. Variance and standard deviation measure how spread out values are around the mean — a low std dev means values cluster tightly, a high one means they're all over the place. Two datasets can share a mean but tell very different stories.",
          "Many metrics are roughly normally distributed (the bell curve), where ~68% of values fall within one standard deviation of the mean. Recognising the shape of a distribution (normal, skewed, bimodal) tells you which summary statistic to trust and whether averages are even meaningful.",
        ],
        keyPoints: [
          "Mean is outlier-sensitive; median is robust — prefer median for skewed data.",
          "Std dev / variance measure spread around the mean.",
          "Know the distribution's shape before trusting an average.",
        ],
        questions: [
          {
            id: "w1t5q1",
            kind: "concept",
            q: "Session lengths are: 2, 3, 3, 4, 300 minutes. Would you report the mean or the median, and why?",
            a: "Median (3). The mean (62.4) is dragged up by the 300-minute outlier and misrepresents a typical session. The median is robust to outliers and better reflects the typical user here.",
          },
          {
            id: "w1t5q2",
            kind: "concept",
            q: "Two features have the same average time-on-task but very different standard deviations. What does that tell you?",
            a: "The averages hide different experiences. The low-std-dev feature is consistent for everyone; the high-std-dev one has some users breezing through and others struggling badly. You'd investigate the spread, not just the mean.",
          },
        ],
      },
      {
        id: "w1t6",
        title: "A/B testing & statistical significance",
        notes: [
          "A/B testing is how product decisions get made with data, and interviewers love it. You split users randomly into control (current experience) and variant (the change), pick one primary metric to judge (e.g. conversion rate), and run until you have enough data to tell whether the difference is real or just noise.",
          "A p-value is the probability of seeing a difference at least this large if there were actually no real difference. A small p-value (conventionally < 0.05) means the result is unlikely to be pure chance — 'statistically significant.' A confidence interval gives a range the true value likely falls in (e.g. 'lift is +3% ± 1%'), which is more informative than a yes/no.",
          "Two errors to name: a Type I error is a false positive (declaring a winner that isn't real); a Type II error is a false negative (missing a real effect). Sample size and duration matter: too few users and you can't detect real effects; stopping early when you 'see' a win inflates false positives. Run the test for a pre-decided period covering full weekly cycles.",
        ],
        keyPoints: [
          "Randomly split control vs variant; judge one primary metric.",
          "p < 0.05 = statistically significant (unlikely to be chance).",
          "Confidence interval = plausible range for the true effect.",
          "Type I = false positive, Type II = false negative; don't stop early.",
        ],
        questions: [
          {
            id: "w1t6q1",
            kind: "concept",
            q: "In plain words, what does 'the result was significant at p < 0.05' mean?",
            a: "If there were truly no difference between variant and control, there'd be less than a 5% chance of seeing a difference this big by random luck. So we're reasonably confident the observed effect is real, not noise.",
          },
          {
            id: "w1t6q2",
            kind: "concept",
            q: "Your teammate wants to stop the A/B test the moment it hits significance on day 2. Why is that risky?",
            a: "Peeking and stopping early inflates the false-positive (Type I) rate — random fluctuations can cross the threshold temporarily. Also day-2 data may not represent weekly patterns. Decide sample size/duration in advance and run the full period.",
          },
          {
            id: "w1t6q3",
            kind: "concept",
            q: "Distinguish a Type I from a Type II error with a one-line example each.",
            a: "Type I (false positive): shipping a 'winning' button color that actually does nothing. Type II (false negative): killing a genuinely better checkout flow because the test lacked the sample size to detect its real effect.",
          },
        ],
      },
      {
        id: "w1t7",
        title: "Excel / spreadsheets",
        notes: [
          "Excel is still tested and used daily, and it's quick to get interview-ready. Pivot tables summarize large tables by dragging fields into rows/columns/values — e.g. sales by region (rows) and month (columns) with SUM of revenue in values. Know how to build one without thinking.",
          "Lookups join data across sheets. XLOOKUP (modern) and VLOOKUP find a value in one column and return a corresponding value; INDEX/MATCH is the older, more flexible combo people prefer because it can look left and won't break when columns move.",
          "Conditional aggregation with SUMIF/COUNTIF/AVERAGEIF answers 'total revenue where region = Sales' quickly. Add charts and conditional formatting to flag outliers, and you cover the Excel portion of most analyst screens.",
        ],
        keyPoints: [
          "Pivot tables: drag fields to rows/columns/values to summarize fast.",
          "XLOOKUP/VLOOKUP and INDEX/MATCH pull matching values across tables.",
          "SUMIF/COUNTIF/AVERAGEIF for conditional aggregation.",
        ],
        example:
          "=XLOOKUP(A2, Products[SKU], Products[Price])   'find A2's price\n=INDEX(Prices, MATCH(A2, SKUs, 0))              'same, older style\n=SUMIF(Region, \"West\", Revenue)                 'total revenue in West\n=COUNTIF(Status, \"Active\")                       'count active rows",
        questions: [
          {
            id: "w1t7q1",
            kind: "coding",
            q: "Write an Excel formula for the total revenue where the Region column equals \"North\".",
            a: '=SUMIF(Region, "North", Revenue)  — SUMIF(range_to_test, criteria, range_to_sum).',
          },
          {
            id: "w1t7q2",
            kind: "concept",
            q: "Why do many analysts prefer INDEX/MATCH over VLOOKUP?",
            a: "INDEX/MATCH can look up values to the left of the key column (VLOOKUP only looks right), and it doesn't break when columns are inserted/moved, because you reference columns directly rather than by a fixed offset number. XLOOKUP is the modern option that fixes both too.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  {
    week: "Week 2",
    title: "Tooling & portfolio projects",
    focus: "Python/Pandas and dashboards — then build 2 projects that prove you can do the job.",
    topics: [
      {
        id: "w2t1",
        title: "Python for analysis (Pandas)",
        notes: [
          "Pandas is Python's data-analysis library and the natural next step past SQL/Excel for bigger or repeatable analysis. The core object is the DataFrame — a table with labeled columns. You read data with pd.read_csv() and inspect with .head(), .info(), and .describe().",
          "The everyday moves mirror SQL: filter rows with a boolean condition (df[df['revenue'] > 100]), select columns (df[['product','revenue']]), and group-and-aggregate (df.groupby('category')['revenue'].mean()). To combine tables you use pd.merge(left, right, on='key', how='left') — same idea as a SQL JOIN.",
          "Real data is messy, so cleaning is half the job: handle missing values (df.dropna() or df.fillna(0)), fix types, and remove duplicates (df.drop_duplicates()). Being comfortable here lets you go from a raw CSV to an insight in minutes.",
        ],
        keyPoints: [
          "DataFrame = a labeled table; read_csv to load, head/info/describe to inspect.",
          "Filter, select, groupby-aggregate — the SQL moves, in Python.",
          "pd.merge = JOIN; dropna/fillna/drop_duplicates = cleaning.",
        ],
        example:
          "import pandas as pd\ndf = pd.read_csv('sales.csv')\ndf.head()\n\n# filter + select\ndf[df['revenue'] > 100][['product', 'revenue']]\n\n# group and aggregate\ndf.groupby('category')['revenue'].mean()\n\n# join two tables\npd.merge(orders, customers, on='customer_id', how='left')",
        questions: [
          {
            id: "w2t1q1",
            kind: "coding",
            q: "In Pandas, write code to load orders.csv and get the average order_value per country.",
            a: "import pandas as pd\ndf = pd.read_csv('orders.csv')\ndf.groupby('country')['order_value'].mean()",
          },
          {
            id: "w2t1q2",
            kind: "coding",
            q: "How do you keep only rows where status == 'paid' and drop rows with any missing values?",
            a: "paid = df[df['status'] == 'paid'].dropna()  — boolean filter then dropna(). (Use df.dropna(subset=[...]) to only require specific columns.)",
          },
        ],
      },
      {
        id: "w2t2",
        title: "Dashboarding (Tableau / Power BI)",
        notes: [
          "Dashboards are how analysts communicate continuously. Tableau and Power BI both connect to a data source, let you drag fields onto a canvas, and build interactive charts with filters. Learn one well; the concepts transfer.",
          "Choosing the right chart is a skill in itself. Trend over time → line chart. Comparison across categories → bar chart. Part-to-whole → stacked bar or (sparingly) pie. Relationship between two numbers → scatter plot. Distribution → histogram. Matching the chart to the question is what makes a dashboard readable.",
          "A good dashboard leads with the key metrics (big numbers up top), groups related charts, uses filters so viewers can drill in, and resists clutter — every element should answer a question someone actually asks. A 'calculated field' (Tableau) or 'measure' (Power BI) lets you derive new values like conversion rate or growth % from raw columns.",
        ],
        keyPoints: [
          "Connect data → drag fields → build interactive charts with filters.",
          "Chart choice: line=trend, bar=comparison, scatter=relationship, histogram=distribution.",
          "Good dashboards: key metrics first, grouped, filterable, uncluttered.",
        ],
        questions: [
          {
            id: "w2t2q1",
            kind: "concept",
            q: "You want to show how weekly revenue has changed over the last year. Which chart, and why?",
            a: "A line chart — it's designed for a trend over continuous time, making the rise/fall and seasonality easy to read. A bar chart works but a line is cleaner for many time points.",
          },
          {
            id: "w2t2q2",
            kind: "concept",
            q: "Name two things that make a dashboard 'good' rather than cluttered.",
            a: "Any two of: lead with the key metrics (big numbers up top), match each chart to a real question, group related charts, provide filters to drill down, and remove anything that doesn't inform a decision.",
          },
        ],
      },
      {
        id: "w2t3",
        title: "Build 2 portfolio projects",
        notes: [
          "Projects are what turn a resume from claims into proof, and they give you stories for interviews. Build two small, end-to-end analyses on real public data (Kaggle, a public API, or your own product's data). End-to-end means: a question, the SQL/Pandas to answer it, a chart or dashboard, and a written recommendation.",
          "Project idea 1 — a funnel/retention analysis: take an events dataset, compute a conversion funnel and a retention curve, and write up where users drop off and what you'd change. This directly mirrors on-the-job analyst work.",
          "Project idea 2 — lean into your edge: an AI-product analysis. E.g. analyze usage of an AI feature (or simulate it), define the right metrics (adoption, containment, satisfaction), and recommend improvements. This makes your 'I build AI products and use data to decide' positioning concrete. Write each up in a short README or a one-page dashboard.",
        ],
        keyPoints: [
          "End-to-end: question → SQL/Pandas → chart/dashboard → written recommendation.",
          "Project 1: funnel + retention analysis on an events dataset.",
          "Project 2: an AI-product metrics analysis — showcases your differentiation.",
        ],
        questions: [
          {
            id: "w2t3q1",
            kind: "concept",
            q: "What are the four parts that make a portfolio project 'end-to-end'?",
            a: "A clear question, the analysis to answer it (SQL/Pandas), a visualization or dashboard, and a written recommendation/insight. Reporting numbers without a recommendation is the common miss.",
          },
          {
            id: "w2t3q2",
            kind: "concept",
            q: "Why should one of your two projects be about an AI product specifically?",
            a: "It makes your differentiation ('I build AI products and use data to make product decisions') concrete and credible, rather than a buzzword. It's the story most other Product Analyst candidates can't tell.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  {
    week: "Week 3",
    title: "Interview prep, positioning & applying",
    focus: "Get sharp on cases and product sense, fix your story, and start applying at volume.",
    topics: [
      {
        id: "w3t1",
        title: "Product sense & case frameworks",
        notes: [
          "Case questions test whether you think like a product person — your natural strength. Practice a repeatable structure so you don't freeze. For 'define success metrics for feature X': clarify the goal, identify the target user behavior, pick one primary metric plus a couple of secondary/guardrail metrics (so you don't win the primary by harming something else).",
          "For a 'metric dropped, why?' question, be systematic: first check if it's real (bug, tracking change, seasonality), then segment (which platform, region, user type, new vs returning), then form hypotheses and say what data would confirm each. Interviewers want structured thinking, not a lucky guess.",
          "For prioritization, use a simple lens like impact vs effort (or RICE: Reach, Impact, Confidence, Effort). For estimation ('how many rides per day in this city?'), break it into population × adoption × frequency and reason out loud. In all cases: think aloud, state assumptions, and end with a recommendation.",
        ],
        keyPoints: [
          "Metrics for a feature: goal → target behavior → 1 primary + guardrail metrics.",
          "Metric drop: is it real? → segment → hypotheses → what data confirms each.",
          "Prioritize with impact/effort or RICE; estimate by breaking into factors.",
          "Always: think aloud, state assumptions, end with a recommendation.",
        ],
        questions: [
          {
            id: "w3t1q1",
            kind: "concept",
            q: "A social app just launched Stories. What primary and guardrail metrics would you define?",
            a: "Primary: Stories created per active user (adoption of the feature). Guardrails: overall session time and core-feed engagement shouldn't drop (make sure Stories doesn't cannibalize the main product), plus report/abuse rate. Clarify the goal first, then pick behavior-based metrics.",
          },
          {
            id: "w3t1q2",
            kind: "concept",
            q: "Signups dropped 20% week-over-week. Give the first three steps of your investigation.",
            a: "1) Is it real? Check for a tracking/logging bug, a release, or seasonality/holiday. 2) Segment: platform (iOS/Android/web), region, channel, device — is it broad or isolated? 3) Form hypotheses (e.g. a broken signup button on Android) and state what data would confirm each before concluding.",
          },
        ],
      },
      {
        id: "w3t2",
        title: "SQL interview patterns (drill these)",
        notes: [
          "SQL interviews recycle a handful of patterns. Drilling them until they're automatic is the highest-ROI prep you can do. The classics: Nth-highest value (window functions or a subquery), top-N per group (ROW_NUMBER partitioned), and running totals (SUM OVER ORDER BY).",
          "Also common: finding duplicates (GROUP BY the key HAVING COUNT(*) > 1), self-joins (e.g. employees and their managers from one table), date logic (day-over-day change, active users in a window), and combining a funnel with conditional aggregation (COUNT with CASE WHEN).",
          "Practice on LeetCode's Database section, StrataScratch, or DataLemur — do them timed, and re-solve any you needed help on until you can write them cold. Say your approach aloud as you would in an interview.",
        ],
        keyPoints: [
          "Master: Nth-highest, top-N per group, running total, duplicates, self-join.",
          "Conditional aggregation: SUM(CASE WHEN … THEN 1 ELSE 0 END) for funnels.",
          "Drill timed on LeetCode DB / StrataScratch / DataLemur until automatic.",
        ],
        example:
          "-- Conversion funnel with conditional aggregation\nSELECT\n  COUNT(*)                                            AS visits,\n  SUM(CASE WHEN signed_up THEN 1 ELSE 0 END)          AS signups,\n  SUM(CASE WHEN purchased THEN 1 ELSE 0 END)          AS purchases\nFROM sessions;",
        questions: [
          {
            id: "w3t2q1",
            kind: "coding",
            q: "Write a query to find all employees who share the same manager, counting how many report to each manager (managers stored as manager_id in the same employees table).",
            a: "SELECT manager_id, COUNT(*) AS reports\nFROM employees\nWHERE manager_id IS NOT NULL\nGROUP BY manager_id\nHAVING COUNT(*) > 1\nORDER BY reports DESC;",
          },
          {
            id: "w3t2q2",
            kind: "coding",
            q: "Using conditional aggregation, count how many sessions signed up vs purchased from a sessions table with boolean columns signed_up and purchased.",
            a: "SELECT\n  SUM(CASE WHEN signed_up THEN 1 ELSE 0 END) AS signups,\n  SUM(CASE WHEN purchased THEN 1 ELSE 0 END) AS purchases\nFROM sessions;",
          },
        ],
      },
      {
        id: "w3t3",
        title: "Resume & positioning",
        notes: [
          "Your resume must tell a coherent story: Business → Product → AI Product → Product Analytics. Recruiters reject profiles that look random; they hire narratives that make sense. Frame your product-building experience (Tradio, Vedam, the marketing platform) as product + data work, not hobby coding.",
          "Lead with your differentiator, not with 'I know SQL.' Position as: 'I build AI products and use data to make product decisions.' Then back it with bullets: built products from scratch, wrote PRDs, worked with engineers, used LLMs/agents/RAG, translated business problems into requirements, analyzed user behavior.",
          "Make bullets outcome-oriented and specific: 'Defined activation metric and funnel for X, identified a 20% drop-off at step 3, proposed a fix' beats 'responsible for analytics.' Mirror the language of the job descriptions you're targeting (SQL, metrics, A/B testing, dashboards) so you pass keyword screens.",
        ],
        keyPoints: [
          "Narrative: Business → Product → AI Product → Product Analytics.",
          "Lead with the differentiator, then prove it with concrete bullets.",
          "Outcome-oriented bullets; mirror the JD's keywords to pass screens.",
        ],
        questions: [
          {
            id: "w3t3q1",
            kind: "concept",
            q: "Rewrite this weak bullet to be strong: 'Worked on analytics for my product.'",
            a: "Something like: 'Defined the activation metric and built a signup→activation funnel; found a 30% drop at onboarding step 2 and proposed a fix projected to lift activation ~10%.' Specific action + metric + outcome beats a vague responsibility.",
          },
          {
            id: "w3t3q2",
            kind: "concept",
            q: "Why lead your positioning with the AI-product angle instead of 'I know SQL'?",
            a: "SQL is table-stakes every candidate claims. 'I build AI products and use data to make product decisions' is a differentiated, credible story backed by real experience — it's what makes you memorable and matches where the market is heading.",
          },
        ],
      },
      {
        id: "w3t4",
        title: "Application strategy & LinkedIn",
        notes: [
          "Given a 30-day deadline, volume plus targeting wins. Start applying now — do not wait until you 'feel ready.' Interviews are the best diagnostic; they expose exactly what to study next. Aim for a high daily application count (the coaching suggested 30–50/day) on roles titled Product Analyst, Data Analyst, Product Data Analyst, and Analytics roles at product companies.",
          "Optimize LinkedIn: a headline with your positioning ('Product Analyst · I build AI products & decide with data'), an About section telling the Business→Product→AI narrative, and your two portfolio projects featured. Turn on 'Open to work.' Connect with recruiters and people at target companies with a short, specific note.",
          "Track applications in a simple sheet (company, role, date, status, referral?). Prioritize roles where you have any connection or referral — referrals dramatically raise response rates. Tailor the resume's top lines to each JD's keywords; keep the rest templated to sustain volume.",
        ],
        keyPoints: [
          "Apply now, at volume, to Product/Data Analyst roles — don't wait to feel ready.",
          "LinkedIn: positioning headline, narrative About, featured projects, Open to work.",
          "Track in a sheet; chase referrals; tailor the top of the resume per JD.",
        ],
        questions: [
          {
            id: "w3t4q1",
            kind: "concept",
            q: "Why start applying before you feel fully prepared?",
            a: "Interviews are the fastest, most accurate diagnostic of your real gaps — they show exactly what to study next. Waiting until you 'feel ready' wastes the deadline and often means over-preparing the wrong things. Learn and apply in parallel.",
          },
        ],
      },
      {
        id: "w3t5",
        title: "Data storytelling & communication",
        notes: [
          "The trait that separates a hired analyst from a report-runner is turning numbers into decisions. Structure every insight as: what happened, why it happened (or your best hypothesis), and what we should do about it. Stakeholders remember the recommendation, not the row count.",
          "Lead with the answer, then support it (the opposite of a slow build-up). Translate stats into plain business language — say 'we're confident the new flow lifts conversion about 3%' rather than reciting p-values to an executive. Use one clear chart per point.",
          "Always convert an analysis into a recommendation with a rationale and, ideally, an expected impact. 'Checkout drop-off is worst on mobile at the payment step; simplifying it could recover ~5% of lost orders — I recommend we prioritize it' is what gets you hired.",
        ],
        keyPoints: [
          "Structure: what happened → why → what to do.",
          "Lead with the answer; translate stats into plain business language.",
          "End with a recommendation + rationale + expected impact.",
        ],
        questions: [
          {
            id: "w3t5q1",
            kind: "concept",
            q: "Turn this into a stakeholder-ready insight: 'Mobile checkout conversion is 40% vs 60% on desktop.'",
            a: "'Mobile checkout converts 20 points lower than desktop (40% vs 60%), concentrated at the payment step. Simplifying mobile payment could recover a meaningful share of lost orders — I recommend we prioritize a mobile payment redesign and A/B test it.' (What → why → recommendation + impact.)",
          },
        ],
      },
    ],
  },

  // =========================================================================
  {
    week: "Week 4",
    title: "Apply, interview & iterate",
    focus: "Keep applying at volume, practice interviews, and keep your AI edge alive at night.",
    topics: [
      {
        id: "w4t1",
        title: "Mock interviews & behavioral (STAR)",
        notes: [
          "Now you rehearse under pressure. Do mock interviews across the four formats analyst loops use: a live SQL screen, a product-sense/metrics case, a stats/A-B discussion, and behavioral questions. Practicing out loud is very different from knowing the material silently.",
          "For behavioral questions ('tell me about a time…'), use STAR: Situation, Task, Action, Result. Prepare 4–5 stories from your product-building experience (a hard prioritization call, a data-driven decision, a conflict with engineering, a project you shipped) and quantify the result where you can.",
          "Record yourself or practice with a peer/AI. After each mock, note the specific gap it exposed and study exactly that. This tight loop — mock, expose gap, fix, repeat — improves you far faster than passive review.",
        ],
        keyPoints: [
          "Practice all four: SQL screen, product case, stats/A-B, behavioral.",
          "STAR for behavioral: Situation, Task, Action, Result — with numbers.",
          "After each mock, study the exact gap it revealed.",
        ],
        questions: [
          {
            id: "w4t1q1",
            kind: "concept",
            q: "What do the letters in STAR stand for, and why does it help in behavioral interviews?",
            a: "Situation, Task, Action, Result. It structures a rambling story into a crisp, complete answer that shows context, your specific contribution, and a (ideally quantified) outcome — which is exactly what interviewers score.",
          },
          {
            id: "w4t1q2",
            kind: "concept",
            q: "Which four interview formats should your mocks cover for a Product Analyst loop?",
            a: "A live SQL screen, a product-sense/metrics case, a statistics/A-B testing discussion, and behavioral (STAR) questions. Communication is assessed across all of them.",
          },
        ],
      },
      {
        id: "w4t2",
        title: "Iterate from real interviews",
        notes: [
          "Every real interview is free, high-quality feedback. Keep applying at volume so you get many at-bats, and treat each as a diagnostic. Right after one, write down the exact questions that tripped you up while they're fresh.",
          "Convert those misses into targeted study: if a window-function question stumped you, drill window functions that night; if you fumbled 'how would you measure success,' rehearse the metrics framework. This closes your specific gaps far faster than generic review.",
          "Don't be discouraged by rejections — they're data, not verdicts. A no with feedback is worth more than silence. Keep the pipeline full so no single outcome carries too much weight, and expect your performance to climb noticeably over a few weeks of this loop.",
        ],
        keyPoints: [
          "Keep the pipeline full; each interview is a free diagnostic.",
          "Write down what tripped you up immediately, then study exactly that.",
          "Rejections are data — keep volume high so no one result matters much.",
        ],
        questions: [
          {
            id: "w4t2q1",
            kind: "concept",
            q: "You bombed a window-function question in an interview. What's the ideal response that same day?",
            a: "Write down the exact question while it's fresh, then drill window functions (top-N-per-group, running totals, ranking) until you can write them cold — and keep applying. Turn the specific miss into targeted practice.",
          },
        ],
      },
      {
        id: "w4t3",
        title: "Keep the AI edge alive (nights, ~1h)",
        notes: [
          "Important reframe: you marked all of this 'can't do it,' but you already BUILD with LLMs, agents, MCP, and RAG. The gap isn't the knowledge — it's the crisp interview explanation of what you already do. So this hour is about articulation, not learning from zero.",
          "Keep it warm about an hour a night, without letting it eat your job-prep priority. The goal is substance interviewers can hear when they ask 'have you worked with AI products?' — turning your hands-on experience into clear, structured answers.",
          "Rotate through: how LLMs work (tokens, context, why they hallucinate), RAG (retrieval-augmented generation and when to use it), agents and tool use (and MCP), and how you'd evaluate an AI feature. Tie each back to product: what metric would you track, what could go wrong, how would you test it.",
          "Keep one AI-product case in your pocket — e.g. 'here's how I'd measure and improve an AI support assistant' (deflection rate, containment, CSAT, hallucination/escalation rate). That single well-reasoned example, backed by your building experience, is what makes your positioning land.",
        ],
        keyPoints: [
          "~1h/night, without displacing job-prep priority.",
          "Rotate LLMs, RAG, agents/MCP, evaluation — always tie back to product metrics.",
          "Keep one strong AI-product case ready (how you'd measure & improve a feature).",
        ],
        questions: [
          {
            id: "w4t3q1",
            kind: "concept",
            q: "An interviewer asks: 'How would you measure whether an AI support assistant is working?' Give a crisp answer.",
            a: "Track deflection/containment (share of tickets fully resolved without a human), CSAT on AI-handled chats, escalation rate, and a hallucination/incorrect-answer rate via sampled human review — then A/B test the assistant vs human-only on resolution time and satisfaction. Balance automation with a guardrail on answer quality.",
          },
          {
            id: "w4t3q2",
            kind: "concept",
            q: "In one or two lines, what is RAG and when would a product use it?",
            a: "RAG (Retrieval-Augmented Generation) retrieves relevant documents and feeds them to the LLM as context so answers are grounded in your specific/up-to-date data. Use it when the model needs knowledge it wasn't trained on (internal docs, current data) instead of relying on its memory.",
          },
        ],
      },
    ],
  },
];
