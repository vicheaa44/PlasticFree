# Laboratory logbook (Jurnalul de Evidență) — PlasticFree

**Student:** Victor Mamaliga (Grade 12) · **Supervisor:** Azamat Jauysh · **Project:** PlasticFree, collection route planner and cost model

> **How this file was made.** Entries 1–5 were reconstructed on 2026-11-13 from the project's Git history (every hash below is a real commit; dates are the commit dates). Entries 6–11 record work done on 2026-11-13 with the AI coding assistant Claude Code (model Claude Sonnet 5.5), at the direction of a classmate helping the student. The columns *Student check* are **left empty on purpose**: the student fills them in after personally re-running and reading the item. The student should also check this layout against the official MoldSEF Template B, which was not available when this file was written. **This is not a weekly logbook of work spread over weeks:** all of entries 6–11 happened in one day, and the supervisor asked for experiments to be logged as they happen; the next entries (section C) should be written by the student on the day they are done.

## Team and roles

The README lists a **solo entry** (one student). The supervisor's evaluation says the Advanced Track expects two roles (Role A: Tech / AI, Role B: Research / Economics). **Status: the supervisor said a solo entry is fine** (the student's word, relayed by the classmate helping them, 2026-11-13). The student therefore carries both:

| Role | Deliverables | Where |
|---|---|---|
| **A: Tech / algorithms** | Application, solvers, tests, deployment | `src/`, entries 1–5 and 8 |
| **B: Research / economics** | Hypotheses, benchmark, cost model, abstract, annex, poster, pitch, this logbook | `research/`, `docs/`, entries 6, 7, 9–11 |

## A. Reconstructed history (from Git)

| # | Date | Commits | Objective | What was done | Result | AI assistance | Student check |
|---|---|---|---|---|---|---|---|
| 1 | 2026-10-21 | `5e9ba0d`, `1009a71` | Project and tested logic | Vite + React + TypeScript scaffold, Tailwind tokens; footprint calculator, swap catalogue and money model, 30-day challenge, ocean level, map query and parsing, validated local storage | 51 unit tests | Claude Code wrote code and tests from the student's brief | ☐ |
| 2 | 2026-10-21 | `bce7b9d`, `438671f` | Interface and content | English, Romanian and Russian texts; left navigation; animated hero; isometric illustrations; home, Problem and Solution pages | Responsive site | Claude Code; the student chose the reference design | ☐ |
| 3 | 2026-10-21 | `2a0af63` | The five tools | Calculator, Swap it, Ocean simulation, 30-day challenge, Leaflet map; checked on desktop and phone; map tiles and Overpass strategy changed after testing | Working tools | Claude Code | ☐ |
| 4 | 2026-10-21 | `6e1a9d6`, `0d4f8b1`, `5667e86` | Documentation and credits | README, screenshots, About page, AI usage log; student and supervisor credited | Rules checklist met | Claude Code | ☐ |
| 5 | 2026-10-21 | `0019a1e`, `04dcca6` | Publication | Public repository, live deployment on Vercel, design plan, PDF copy of the documentation | Live site | Claude Code | ☐ |

## B. Entries for the competition upgrade (2026-11-13)

Trigger: the supervisor's evaluation of Submission #1 (score 58%, 6/10) asked for a testable hypothesis, a benchmark of at least three algorithms over N ≥ 100 runs on **one** chosen direction (A: camera scanner, or B: route optimisation), a systemic economic analysis, the MoldSEF abstract and annex, the laboratory logbook, and a team-role clarification. It also asked that the student writes the research code step by step, with real commits over time, and that the hypothesis is reviewed at the weekly standup *before* the benchmark code is written.

### Entry 6 — Direction and pre-registration (2026-11-13)

| Item | Detail |
|---|---|
| Objective | Choose one direction and fix the test before any result exists |
| Direction | **B, route optimisation.** A (camera scanner) needs a trained model and 100+ labelled photos of real plastic packaging, which were not available; running it on invented data would give meaningless F1 scores |
| Method | `research/PREREGISTRATION.md`: the CVRP, three hypotheses (local search ≥ 10%, genetic algorithm ≥ 15% against greedy, genetic algorithm ≥ 2% against local search), the decision rule, data, design, planned analyses, limits, process commitments. Committed as `3f63522`, then **Amendment 1** (size of the sensitivity runs) committed before the run in `ec59004` |
| Thresholds | Chosen from the general literature on routing heuristics (greedy routes are typically 20–25% above the best known), not tuned. **The supervisor has not reviewed them yet**; the file is still marked *draft for the weekly standup* |
| Process deviation | The supervisor asked to review the hypothesis *before the benchmark code is written*. Here the hypothesis was committed first, then code, then one run, but the review has not happened. If the supervisor changes a target, that is a dated amendment and a new run; this run stays in the history |
| Student check | ☐ read the pre-registration ☐ can explain each hypothesis and the decision rule |

### Entry 7 — Real data (2026-11-13)

| Item | Detail |
|---|---|
| Objective | Real container sites of Chișinău and real road distances between them |
| Sources tried | The Overpass API servers were busy or refusing automated requests for a while (HTTP 502, 504, 403); a retry loop with a generic client name got an answer from a mirror. **That mirror served stale data** (OpenStreetMap snapshot of 2026-07-24: 108 recycling points); the main server later answered with current data (2026-11-13: 121 recycling points in 12 km, 144 in 20 km, plus 359 waste-disposal sites). The current data were used |
| Decision | 121 recycling points are too few for instances of 150 distinct points, so waste-disposal container sites were added; sites within 30 m were merged (recycling kept first) → **396 sites, 118 of them recycling points**. Decided after counting points and before any route was computed (written in the pre-registration) |
| Road distances | OSRM public demo server, 64 requests of 50 × 50 points; 19.5% of the pairs differ by more than 10% between the two directions (one-way streets), so results are reported on the asymmetric matrix |
| Evidence | `research/data/overpass-raw.json`, `sites.json`, `matrix.json`, `edge-depot.json`; 12 tests on the real data |
| Student check | ☐ opened the data files ☐ re-ran `node research/buildData.ts` |

### Entry 8 — Four solvers (2026-11-13)

| Item | Detail |
|---|---|
| Objective | Greedy nearest-neighbour, Clarke–Wright savings, local search (2-opt, relocate, swap) and a genetic algorithm, written from scratch |
| Method | `src/utils/routing/`; the genetic algorithm uses giant-tour chromosomes, an optimal split (dynamic programming), order crossover, swap/inversion mutation, the NN order in the starting population and elitism, so it can never be worse than greedy |
| Evidence | 39 unit tests: every solution is valid; `split` equals a brute-force search on small cases; 2-opt removes a crossing; local search never lengthens a plan; the genetic algorithm is deterministic for a seed |
| Student check | ☐ read each solver and can explain it with `docs/DEFENCE_NOTES.md` ☐ re-ran `npm test` |

### Entry 9 — Benchmark runs (2026-11-13)

| Item | Detail |
|---|---|
| Objective | N ≥ 100 runs: 40 instances of each of 50, 100 and 150 containers, four methods on the same instances |
| Debugging | One run with 3 instances per size and different seeds (`dev|`) was made to check that the code runs; **its numbers were looked at only for bugs, discarded, and no registered setting was changed** |
| Registered run | `node research/benchmark.ts`, once, 355 s |
| Result | **All three hypotheses supported**: local search −12.7% (95% interval 11.8–13.6%), genetic algorithm −18.5% (17.6–19.4%), genetic algorithm −6.6% against local search (5.7–7.5%), in all three sizes. **Unexpected:** Clarke–Wright is −21.5% against greedy and 3.7% shorter than the genetic algorithm, in 1.7 ms instead of about a second. With the depot at the edge of the city the savings shrink to 7–12% |
| Student check | ☐ re-ran the benchmark and got the same numbers ☐ opened `research/results/benchmark.json` ☐ can explain why Clarke–Wright beats the genetic algorithm |

### Entry 10 — Cost model, planner page and Research page (2026-11-13)

| Item | Detail |
|---|---|
| Objective | Turn kilometres into fuel, CO₂ and money; compare with sensors; a school case; make the solvers usable |
| Method | `src/utils/routeEconomics.ts` (11 tests); the **Routes** tool (`/routes`, the same solvers in the browser, Leaflet map) and the **Research** page (`/research`, EN/RO/RU, sliders) |
| Result | 100 containers, 3 rounds a week, Clarke–Wright instead of greedy: 9,786 km, 6,850 L, 18.2 t CO₂ and about 198,000 MDL a year. A sensor-based platform was **not** priced: no price list could be found, so the page has a field for a quote |
| Unverified or assumed | Diesel price (reports of ANRE caps gave about 20 and 29 lei in 2026; no November figure), crew cost, fuel use (published values 55–80 L/100 km), CO₂ factor (read through a data aggregator), sensor price, school adoption |
| Failure cases | A file was first written to a wrong folder (a stray folder on the Desktop, removed); the poster first overflowed and was resized; the abstract needed trimming to two pages |
| Student check | ☐ opened `/routes` and `/research` in all three languages ☐ changed a slider and can explain the result |

### Entry 11 — MoldSEF documents, poster and pitch (2026-11-13)

| Item | Detail |
|---|---|
| Objective | Abstract (2 pages, Times New Roman 12 pt), visual annex (1 page), A0 poster draft with QR codes, 3-minute pitch with Q&A, defence notes |
| Method | `research/docs.ts` builds `docs/moldsef/abstract.html` and `visual-annex.html` from `benchmark.json` and the cost model; `research/makePoster.ts` builds the poster; PDFs printed with headless Chrome; `docs/PITCH.md` and `docs/DEFENCE_NOTES.md` written by hand and checked against the data by `research/docs.test.ts` |
| Evidence | Abstract 2 pages, annex 1 page, poster A0; the QR codes were decoded from the rendered poster and give the live site and the repository |
| Not done | The layout was not checked against the official Template A/B (not available) |
| Citations | Clarke & Wright 1964, Croes 1958, Prins 2004, Luxen & Vetter 2011 and Efron & Tibshirani 1993 were written from memory of the literature and **must be opened and checked by the student**; web sources were read through search results |
| Student check | ☐ read the abstract against the official template ☐ read the pitch aloud with a timer ☐ checked every reference ☐ scanned both QR codes with a phone |

## C. Planned experiments (to be logged by the student, dated, when done)

| # | Planned | Why |
|---|---|---|
| P1 | Present the hypotheses at the weekly standup; if the supervisor changes a target, write a dated amendment **before** a new run | The supervisor asked for the review before the benchmark code |
| P2 | Change one parameter of the genetic algorithm yourself (for example 5,000 generations) as a **labelled exploratory run**, and write what happens | Shows ownership of the code and tests the explanation of why Clarke–Wright wins |
| P3 | Add a fifth method of your choice (for example Or-opt) and compare it in the Research table | Genuine step-by-step experimentation |
| P4 | Ask Regia Autosalubritate (or the city hall) for real fill levels or collection logs, and re-run the benchmark with them as an amendment | Replaces the biggest assumption |
| P5 | Get one real quote for a fill-level sensor platform (hardware, connectivity, software) and enter it on the Research page | The sensor comparison is a placeholder |

## D. Items the student must do

- Fill in each *Student check* box only after really doing the item.
- The supervisor said the solo entry is fine (the student's word, 2026-11-13); keep the roles table and Q&A answer 17 in `docs/PITCH.md` as written, and be able to say what each role delivered. **Still open:** show the hypotheses to the supervisor at the weekly standup (P1).
- Be ready to explain, without AI, every solver (`nearestNeighbour`, `savings`, `localSearch`, `genetic`), `seededRandom` (mulberry32) and the bootstrap; `docs/DEFENCE_NOTES.md` is the start, not a substitute for reading the code.
