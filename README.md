# CarFinder — From confused to confident in 5 questions

## What did you build and why?

A guided quiz that takes a confused car buyer through 5 questions (budget, use case, seating, fuel preference, priority) and returns a ranked shortlist of up to 5 cars with plain-English explanations of *why* each car fits them — including match reasons, warnings, pros, cons, and key specs.

The core insight: the problem isn't lack of information, it's too much of it. A filter UI makes the buyer do the work. A quiz makes the product do the work. I built the quiz.

### What I deliberately cut
- **User accounts / auth** — no value for a research tool MVP
- **Compare table** — useful but not the core job-to-be-done
- **Search / filter UI** — adds complexity, the quiz is more opinionated and helpful
- **Dealer contact / lead gen** — out of scope for "help buyer build a shortlist"
- **Real car images** — color swatches are enough to differentiate cards; images would need a CDN and licensing
- **Database** — 30 cars in a static TypeScript file is faster to build, easier to reason about, and sufficient for the demo

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | Single repo for frontend + API routes, no separate server |
| Language | TypeScript | Catches bugs at build time, especially in the scoring logic |
| Styling | Tailwind CSS | Fast to write, no context switching |
| Data | Static TypeScript array | No DB setup time, fully typed, easy to extend |
| Hosting | Vercel (or `npm run dev` locally) | Zero-config deploy for Next.js |

---

## Running locally

```bash
cd cardekho-finder
npm install
npm run dev
# Open http://localhost:3000
```

Single command: `npm run dev`. Build verified with `npm run build` — zero errors.

---

## Architecture

```
lib/cars.ts        — Dataset of 30 cars with full specs, pros/cons, use cases
lib/scorer.ts      — Scoring engine: hard filters + weighted scoring by priority
app/api/recommend/ — POST endpoint: accepts preferences, returns ranked ScoredCar[]
app/page.tsx       — Quiz UI + Results UI (single file, client component)
```

The scoring engine works in two passes:
1. **Hard filters** — eliminate cars outside budget, wrong fuel type, insufficient seats
2. **Weighted scoring** — use case match (30pts) + priority score (30pts) + budget headroom bonus (20pts) + seating bonus (10pts)

---

## What I delegated to AI vs. did manually

**Delegated to AI (Amazon Q):**
- Scaffolding the 30-car dataset — tedious to type, easy to verify
- Boilerplate Next.js file structure
- Tailwind class combinations for the card UI
- TypeScript interface definitions

**Did manually / reviewed carefully:**
- The scoring algorithm logic — AI tends to over-engineer this; I kept it simple and linear
- Product decisions: quiz vs. filter, what questions to ask, what to cut
- The data itself — verified each car's price, mileage, safety rating against known values
- The "match reasons" and "warnings" logic — this is the core UX value, needed human judgment

**Where AI helped most:** The 30-car dataset. Writing that by hand would have taken 45 minutes. With AI it took 5 minutes to generate and 10 to verify.

**Where AI got in the way:** It initially suggested a much more complex architecture (separate Express backend, PostgreSQL, Redis cache). I ignored all of that and kept it to Next.js API routes + static data.

---

## If I had another 4 hours, I would add:

1. **"Why not this car?" explainer** — show the top 2 cars that *just missed* the shortlist and why
2. **Budget slider** instead of fixed buckets — more precise filtering
3. **Share shortlist** — generate a URL with encoded preferences so buyers can share with family
4. **Comparison mode** — side-by-side for the top 3 cars on the shortlist
5. **"Stretch budget" suggestion** — "For ₹2L more, you could get the Nexon EV instead"
