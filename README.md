# LevelUp — your personal learn-to-code platform

A HackerRank-style personal app to take you from vibe coding to actually
understanding code. Skill test, 12-week work plan, daily coding questions,
curated materials, a YouTube library, and streak-based gamification.

- **Stack:** Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS
- **Theme:** white + green, light mode
- **Data:** progress is stored in your browser's `localStorage` — no database.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things live (read this to learn the codebase)

| Path | What it is |
| --- | --- |
| `lib/data.ts` | All the content: skill test, plan, daily questions, materials, YouTube. Edit here to add your own. |
| `lib/store.tsx` | The global state + streak logic + localStorage saving (React Context). |
| `components/Nav.tsx` | Top navigation and the streak badge. |
| `components/ui.tsx` | Small shared UI pieces (PageHeader, Card). |
| `app/page.tsx` | Dashboard. |
| `app/skill-test/` | Self-assessment that recommends where to start. |
| `app/work-plan/` | The 12-week plan with checkable tasks. |
| `app/daily/` | Daily coding questions — solving one extends your streak. |
| `app/materials/` · `app/library/` | Curated reading and channels. |

## How the streak works

Marking a daily question done calls `checkIn()` in `lib/store.tsx`. If your last
active day was yesterday, the streak grows by one; if it was today, nothing
changes; otherwise it resets to 1. A good first exercise: read that function and
explain it to yourself line by line.
