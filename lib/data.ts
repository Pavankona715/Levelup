// ---------------------------------------------------------------------------
// All learning content lives here so it is easy to edit in one place.
// The UI reads from these exported arrays.
// ---------------------------------------------------------------------------

export type SkillQuestion = {
  id: string;
  text: string;
  hint?: string;
};

export type SkillTier = {
  id: number;
  title: string;
  blurb: string;
  questions: SkillQuestion[];
};

export const skillTiers: SkillTier[] = [
  {
    id: 0,
    title: "SQL",
    blurb: "The #1 tested skill. Interviewers live here — you must be fluent.",
    questions: [
      { id: "t0q1", text: "Write a query to select the top 5 highest-paid employees from an Employees table, newest first." },
      { id: "t0q2", text: "Use GROUP BY with COUNT/SUM/AVG, then filter groups with HAVING — can you explain WHERE vs HAVING?" },
      { id: "t0q3", text: "Difference between INNER JOIN and LEFT JOIN — and when a LEFT JOIN produces NULLs?" },
      { id: "t0q4", text: "What is a window function? Explain ROW_NUMBER vs RANK vs DENSE_RANK." },
      { id: "t0q5", text: "Write a query for the top-selling product per category (top-N-per-group) using a window function." },
      { id: "t0q6", text: "What is a CTE (WITH clause) and why use it over a subquery?" },
      { id: "t0q7", text: "How would you find the 2nd highest salary, or find duplicate rows?" },
    ],
  },
  {
    id: 1,
    title: "Product metrics",
    blurb: "Defining and reasoning about the numbers a product lives or dies by.",
    questions: [
      { id: "t1q1", text: "What is a North Star Metric? Can you pick a sensible one for a food-delivery app?" },
      { id: "t1q2", text: "DAU / WAU / MAU — what does the DAU/MAU 'stickiness' ratio tell you?" },
      { id: "t1q3", text: "What is retention, and how would you compute Day-7 retention?" },
      { id: "t1q4", text: "What is a funnel, and how do you compute conversion between steps?" },
      { id: "t1q5", text: "What is cohort analysis and what question does it answer?" },
      { id: "t1q6", text: "Distinguish activation, retention, and churn." },
      { id: "t1q7", text: "What are ARPU and LTV, roughly how are they calculated?" },
    ],
  },
  {
    id: 2,
    title: "Statistics & experimentation",
    blurb: "A/B testing and significance — heavily tested for analyst roles.",
    questions: [
      { id: "t2q1", text: "Mean vs median vs mode — when is the median the better summary?" },
      { id: "t2q2", text: "What do variance and standard deviation actually measure?" },
      { id: "t2q3", text: "What is a p-value, and what does 'statistically significant' mean?" },
      { id: "t2q4", text: "What is a confidence interval?" },
      { id: "t2q5", text: "Design an A/B test: control vs variant, the metric, and how you decide a winner." },
      { id: "t2q6", text: "Type I vs Type II error — what's the difference?" },
      { id: "t2q7", text: "Why do sample size and test duration matter for a valid A/B test?" },
    ],
  },
  {
    id: 3,
    title: "Excel / spreadsheets",
    blurb: "Still tested and used daily. Quick wins here.",
    questions: [
      { id: "t3q1", text: "Build a pivot table to summarize sales by region and month — can you do it from memory?" },
      { id: "t3q2", text: "What does VLOOKUP / XLOOKUP do, and when would you use it?" },
      { id: "t3q3", text: "Why do people prefer INDEX/MATCH over VLOOKUP?" },
      { id: "t3q4", text: "Use SUMIF / COUNTIF / AVERAGEIF for conditional aggregation." },
      { id: "t3q5", text: "Create a chart and apply conditional formatting to flag outliers." },
    ],
  },
  {
    id: 4,
    title: "Python for analysis (Pandas)",
    blurb: "Load, clean, and analyze data — Week 2 tooling.",
    questions: [
      { id: "t4q1", text: "Load a CSV into a Pandas DataFrame and inspect it (head, info, describe)." },
      { id: "t4q2", text: "Filter rows by a condition and select specific columns." },
      { id: "t4q3", text: "Use groupby with an aggregation (e.g. mean revenue per category)." },
      { id: "t4q4", text: "Merge/join two DataFrames on a key." },
      { id: "t4q5", text: "Handle missing values and clean a messy column." },
    ],
  },
  {
    id: 5,
    title: "Data viz & dashboarding",
    blurb: "Tableau / Power BI and the craft of a clear dashboard.",
    questions: [
      { id: "t5q1", text: "Given a question (trend? comparison? composition? distribution?), can you pick the right chart type?" },
      { id: "t5q2", text: "What makes a dashboard good vs cluttered (key metrics, hierarchy, filters)?" },
      { id: "t5q3", text: "In Tableau or Power BI: connect a data source and build a basic dashboard." },
      { id: "t5q4", text: "What is a calculated field / measure, and can you create one?" },
    ],
  },
  {
    id: 6,
    title: "Product sense & case studies",
    blurb: "The interview differentiator — and your natural strength.",
    questions: [
      { id: "t6q1", text: "A team ships a new 'comments' feature. What success metrics would you define?" },
      { id: "t6q2", text: "DAU dropped 15% this week. Walk through how you'd investigate the cause." },
      { id: "t6q3", text: "How would you prioritize which of 5 features to build (e.g. an impact/effort or RICE view)?" },
      { id: "t6q4", text: "How do you decide whether a shipped change was actually 'good'?" },
      { id: "t6q5", text: "Estimate: how many rides does a ride-hailing app do per day in your city? (structured guess)" },
    ],
  },
  {
    id: 7,
    title: "Communication & analytics thinking",
    blurb: "Turning data into decisions — what separates analysts from report-runners.",
    questions: [
      { id: "t7q1", text: "Translate a vague ask ('are users happy?') into a concrete, measurable data question." },
      { id: "t7q2", text: "Structure an insight for stakeholders: what happened, why, and what to do." },
      { id: "t7q3", text: "Explain a statistical result to a non-technical executive in plain language." },
      { id: "t7q4", text: "You finish an analysis — how do you turn numbers into a clear recommendation, not just a report?" },
    ],
  },
  {
    id: 8,
    title: "AI product understanding (your edge)",
    blurb: "Your differentiator: 'I build AI products and use data to decide.'",
    questions: [
      { id: "t8q1", text: "Explain an LLM to an interviewer: tokens, context window, why it 'predicts'." },
      { id: "t8q2", text: "What is RAG, and when would a product use it instead of just prompting?" },
      { id: "t8q3", text: "What are AI agents and tool use (and MCP)? Give a product example." },
      { id: "t8q4", text: "How do you evaluate an AI feature (evals, offline vs online, human review)?" },
      { id: "t8q5", text: "What product metrics matter for an AI feature (deflection, containment, satisfaction, hallucination rate)?" },
      { id: "t8q6", text: "Prompt engineering: what actually improves an LLM's output quality?" },
    ],
  },
];

// ---------------------------------------------------------------------------

export type WorkWeek = {
  week: string;
  title: string;
  focus: string;
  tasks: string[];
};

export const workPlan: WorkWeek[] = [
  {
    week: "Weeks 1-2",
    title: "Foundations — how computers run code",
    focus: "Build the mental model before the syntax.",
    tasks: [
      "Watch CS50 lectures 0-3 (Scratch, C, memory, data structures)",
      "Read 'Computer Science Distilled' cover to cover",
      "Daily: comment every function in one of your own files in plain English",
      "Milestone: explain stack vs heap and sync vs async out loud",
    ],
  },
  {
    week: "Weeks 3-5",
    title: "JavaScript, deeply",
    focus: "Read JS fluently before writing it.",
    tasks: [
      "Read javascript.info Parts 1-2",
      "Master: closures, scope, the event loop, Promises, this, map/filter/reduce",
      "Daily: re-implement a util from scratch (debounce, groupBy, fetch-with-retry)",
      "Milestone: read any .js file in your projects and narrate it",
    ],
  },
  {
    week: "Week 6",
    title: "TypeScript",
    focus: "Understand every red squiggle instead of pasting it to AI.",
    tasks: [
      "Read the official TypeScript Handbook",
      "Convert one of your JS files to TS by hand",
      "Learn: types vs interfaces, generics (lightly), why types catch bugs early",
    ],
  },
  {
    week: "Week 7",
    title: "Data structures & Big-O",
    focus: "Just enough to reason about efficiency.",
    tasks: [
      "Read 'Grokking Algorithms'",
      "Learn arrays/maps/sets, stacks/queues, Big-O, binary search",
      "Milestone: spot an O(n^2) loop in your code and say if it matters",
    ],
  },
  {
    week: "Weeks 8-9",
    title: "Full-stack by hand — Fullstackopen 0-4",
    focus: "Build frontend + backend + DB yourself, no AI writing code.",
    tasks: [
      "Complete fullstackopen.com Parts 0-4 (React, state, Express, MongoDB, testing)",
      "Ask AI only to explain and quiz, never to write",
      "Milestone: a real app where frontend, backend and DB talk to each other",
    ],
  },
  {
    week: "Week 10",
    title: "Databases & REST",
    focus: "Read and reason about the data layer.",
    tasks: [
      "Do sqlbolt.com (interactive SQL)",
      "Learn keys, joins, indexes, and find an N+1 problem in your own code",
      "Milestone: explain what each DB query in your app hits",
    ],
  },
  {
    week: "Week 11",
    title: "Docker, cloud & deployment",
    focus: "Ship a real app to the internet.",
    tasks: [
      "Do Docker's 'Get Started' guide and Dockerize your week 8-9 app",
      "Deploy live on Render / Railway / Fly.io with secrets in env vars",
      "Read 'The Twelve-Factor App'",
      "Milestone: a Dockerized app you deployed yourself",
    ],
  },
  {
    week: "Week 12",
    title: "Audit your own vibe-coded projects",
    focus: "The payoff — turn the lens on your real code.",
    tasks: [
      "For each file: what it does, what breaks it, any inefficiency, leaked secrets, auth",
      "Rebuild one feature from scratch, no AI",
      "Learn the optimization mindset: measure first, caching's hard problems",
      "Skim 'The Pragmatic Programmer'",
    ],
  },
];

// ---------------------------------------------------------------------------

// A test case. `args` are passed to the function. To pass a FUNCTION as an
// argument (Web Workers can't clone functions), wrap it as { __fn: "src" }.
export type DailyTest = {
  name: string;
  args: unknown[];
  expected: unknown;
};

export type DailyQuestion = {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  hint: string;
  solution: string;
  explanation: string;
  functionName: string; // the function the runner will call
  starter: string; // code shown in the editor to begin with
  tests?: DailyTest[]; // if present, the editor auto-grades against these
};

export const dailyQuestions: DailyQuestion[] = [
  {
    id: "dq1",
    title: "Sum an array",
    difficulty: "Easy",
    prompt: "Write a function sum(nums) that returns the total of all numbers in an array. sum([1,2,3]) === 6.",
    hint: "reduce takes a running total (the accumulator) and each item.",
    solution: "const sum = (nums) => nums.reduce((total, n) => total + n, 0);",
    explanation:
      "reduce walks the array once (O(n)) carrying a running 'total'. The 0 is the starting value, which also makes sum([]) return 0 instead of crashing.",
    functionName: "sum",
    starter: "function sum(nums) {\n  // your code here\n\n}",
    tests: [
      { name: "sum([1,2,3])", args: [[1, 2, 3]], expected: 6 },
      { name: "sum([]) is 0", args: [[]], expected: 0 },
      { name: "sum([5,-2])", args: [[5, -2]], expected: 3 },
    ],
  },
  {
    id: "dq2",
    title: "Count word frequency",
    difficulty: "Easy",
    prompt: "Write countWords(text) that returns an object mapping each word to how many times it appears.",
    hint: "Split on spaces, then use an object (or Map) as a tally.",
    solution:
      "const countWords = (text) => {\n  const counts = {};\n  for (const word of text.split(/\\s+/)) {\n    counts[word] = (counts[word] ?? 0) + 1;\n  }\n  return counts;\n};",
    explanation:
      "An object gives O(1) lookups, so tallying n words is O(n). '?? 0' handles the first time we see a word (undefined) by treating it as 0.",
    functionName: "countWords",
    starter: "function countWords(text) {\n  // your code here\n\n}",
    tests: [
      { name: "'a a b'", args: ["a a b"], expected: { a: 2, b: 1 } },
      { name: "'hi'", args: ["hi"], expected: { hi: 1 } },
    ],
  },
  {
    id: "dq3",
    title: "Are two strings anagrams?",
    difficulty: "Easy",
    prompt: "Write isAnagram(a, b) that returns true if b is a rearrangement of a. isAnagram('listen','silent') === true.",
    hint: "If you sort the letters of both, anagrams become identical.",
    solution:
      "const normalize = (s) => s.toLowerCase().split('').sort().join('');\nconst isAnagram = (a, b) => normalize(a) === normalize(b);",
    explanation:
      "Sorting is O(n log n) — fine here. A faster O(n) approach counts each letter in a map and compares the two maps; try that version as a stretch.",
    functionName: "isAnagram",
    starter: "function isAnagram(a, b) {\n  // your code here\n\n}",
    tests: [
      { name: "listen / silent", args: ["listen", "silent"], expected: true },
      { name: "a / ab", args: ["a", "ab"], expected: false },
      { name: "abc / cba", args: ["abc", "cba"], expected: true },
    ],
  },
  {
    id: "dq4",
    title: "Remove duplicates",
    difficulty: "Easy",
    prompt: "Write unique(arr) that returns the array with duplicates removed, keeping first occurrence order.",
    hint: "A Set only stores each value once.",
    solution: "const unique = (arr) => [...new Set(arr)];",
    explanation:
      "A Set is the natural tool for 'each value once'. Spreading it back into an array preserves insertion order. This is O(n) — a nested-loop version would be O(n^2).",
    functionName: "unique",
    starter: "function unique(arr) {\n  // your code here\n\n}",
    tests: [
      { name: "[1,1,2,3,3]", args: [[1, 1, 2, 3, 3]], expected: [1, 2, 3] },
      { name: "keeps order", args: [[3, 1, 3, 2]], expected: [3, 1, 2] },
    ],
  },
  {
    id: "dq5",
    title: "FizzBuzz",
    difficulty: "Easy",
    prompt: "Print 1..n, but 'Fizz' for multiples of 3, 'Buzz' for 5, 'FizzBuzz' for both.",
    hint: "Build the string by checking %3 and %5 separately, then fall back to the number.",
    solution:
      "const fizzbuzz = (n) => {\n  for (let i = 1; i <= n; i++) {\n    let out = '';\n    if (i % 3 === 0) out += 'Fizz';\n    if (i % 5 === 0) out += 'Buzz';\n    console.log(out || i);\n  }\n};",
    explanation:
      "Building the string in parts avoids the trap of a messy if/else chain. 'out || i' prints the number only when out is still empty.",
    functionName: "fizzbuzz",
    starter:
      "function fizzbuzz(n) {\n  // your code here\n\n}\n\nfizzbuzz(15); // run to see the output below",
    // No auto-tests: this one prints, so just eyeball the console output.
  },
  {
    id: "dq6",
    title: "Debounce a function",
    difficulty: "Medium",
    prompt: "Write debounce(fn, delay) that returns a function which only calls fn after 'delay' ms of no calls. (Used for search boxes.)",
    hint: "Keep a timer in a closure; clear it on every new call.",
    solution:
      "const debounce = (fn, delay) => {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n};",
    explanation:
      "This is closures in action: 'timer' lives between calls without being global. Every keystroke clears the pending timer and starts a new one, so fn runs once the user pauses.",
    functionName: "debounce",
    starter:
      "function debounce(fn, delay) {\n  // your code here\n\n}",
    // No auto-tests: debounce is timing-based, best verified in a real project.
  },
  {
    id: "dq7",
    title: "Fetch with retry",
    difficulty: "Medium",
    prompt: "Write fetchWithRetry(url, tries) that retries a failed fetch up to 'tries' times before throwing.",
    hint: "async/await + a loop + try/catch. Re-throw on the last attempt.",
    solution:
      "async function fetchWithRetry(url, tries = 3) {\n  for (let attempt = 1; attempt <= tries; attempt++) {\n    try {\n      const res = await fetch(url);\n      if (!res.ok) throw new Error(res.status);\n      return await res.json();\n    } catch (err) {\n      if (attempt === tries) throw err;\n    }\n  }\n}",
    explanation:
      "await pauses the function (not the whole app) until the network responds. The loop + try/catch turns transient failures into retries, which is real-world backend hygiene.",
    functionName: "fetchWithRetry",
    starter:
      "async function fetchWithRetry(url, tries = 3) {\n  // your code here\n\n}",
    // No auto-tests: this needs the network, so verify it in a real project.
  },
  {
    id: "dq8",
    title: "Group by key",
    difficulty: "Medium",
    prompt: "Write groupBy(items, keyFn) that returns an object grouping items by the value keyFn returns.",
    hint: "For each item compute its key, then push into that key's array.",
    solution:
      "const groupBy = (items, keyFn) => {\n  const groups = {};\n  for (const item of items) {\n    const key = keyFn(item);\n    (groups[key] ??= []).push(item);\n  }\n  return groups;\n};",
    explanation:
      "'groups[key] ??= []' creates the array the first time a key appears. keyFn is a function passed as an argument — a first taste of higher-order functions, which power map/filter/reduce.",
    functionName: "groupBy",
    starter: "function groupBy(items, keyFn) {\n  // your code here\n\n}",
    tests: [
      {
        name: "group words by length",
        args: [["a", "bb", "cc", "d"], { __fn: "(w) => w.length" }],
        expected: { "1": ["a", "d"], "2": ["bb", "cc"] },
      },
    ],
  },
];

// ---------------------------------------------------------------------------

export type Material = {
  category: string;
  items: { title: string; note: string; url: string; free: boolean }[];
};

export const materials: Material[] = [
  {
    category: "Foundations",
    items: [
      { title: "CS50 (Harvard)", note: "The best CS foundations course that exists. Watch lectures 0-3.", url: "https://cs50.harvard.edu/x/", free: true },
      { title: "Computer Science Distilled", note: "Concepts without the fluff, ~180 pages.", url: "https://code.energy/computer-science-distilled/", free: false },
    ],
  },
  {
    category: "JavaScript & TypeScript",
    items: [
      { title: "javascript.info", note: "The single best JS reference. Read Parts 1-2.", url: "https://javascript.info/", free: true },
      { title: "TypeScript Handbook", note: "Official TS docs. Read it, then convert a file by hand.", url: "https://www.typescriptlang.org/docs/handbook/intro.html", free: true },
    ],
  },
  {
    category: "Full-stack (your stack)",
    items: [
      { title: "Full Stack Open", note: "React + Node + Mongo, exactly your stack. Build by hand.", url: "https://fullstackopen.com/en/", free: true },
      { title: "The Odin Project", note: "Alternative full-stack path if you want more structure.", url: "https://www.theodinproject.com/", free: true },
      { title: "roadmap.sh", note: "Visual skill maps. Use frontend + backend as a checklist.", url: "https://roadmap.sh/", free: true },
    ],
  },
  {
    category: "Data structures & databases",
    items: [
      { title: "Grokking Algorithms", note: "Data structures with pictures, painless.", url: "https://www.manning.com/books/grokking-algorithms", free: false },
      { title: "SQLBolt", note: "Interactive SQL in the browser, ~3 hours.", url: "https://sqlbolt.com/", free: true },
    ],
  },
  {
    category: "Docker, cloud & craft",
    items: [
      { title: "Docker Get Started", note: "Official beginner guide. Dockerize your app.", url: "https://docs.docker.com/get-started/", free: true },
      { title: "The Twelve-Factor App", note: "How to think about cloud apps. 1 hour, high leverage.", url: "https://12factor.net/", free: true },
      { title: "The Pragmatic Programmer", note: "The professional mindset layer.", url: "https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/", free: false },
    ],
  },
];

// ---------------------------------------------------------------------------

export type YoutubeChannel = {
  name: string;
  focus: string;
  url: string;
};

export const youtubeLibrary: YoutubeChannel[] = [
  { name: "freeCodeCamp", focus: "Long, complete courses on almost every topic.", url: "https://www.youtube.com/@freecodecamp" },
  { name: "Fireship", focus: "Fast, high-signal explainers of concepts and tools.", url: "https://www.youtube.com/@Fireship" },
  { name: "Web Dev Simplified", focus: "Clear JS, React, and web concept tutorials.", url: "https://www.youtube.com/@WebDevSimplified" },
  { name: "Theo - t3.gg", focus: "Modern TypeScript / Next.js opinions and deep dives.", url: "https://www.youtube.com/@t3dotgg" },
  { name: "Traversy Media", focus: "Practical full-stack project builds.", url: "https://www.youtube.com/@TraversyMedia" },
  { name: "The Net Ninja", focus: "Structured playlists: React, Node, Docker, more.", url: "https://www.youtube.com/@NetNinja" },
  { name: "ThePrimeagen", focus: "Reading code, tooling, and engineering mindset.", url: "https://www.youtube.com/@ThePrimeagen" },
  { name: "Hussein Nasser", focus: "Backend engineering, databases, networking depth.", url: "https://www.youtube.com/@hnasr" },
];
