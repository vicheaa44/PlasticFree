# 🌊 PlasticFree

**Every year, millions of tonnes of plastic leak into rivers and the sea, and it feels too big for one person to matter.** PlasticFree makes it personal: it measures how much plastic *you* throw away, shows the few swaps that matter most and what they cost, lets you watch an ocean fill up or clear out depending on your choices, turns it into a 30-day habit, and puts the nearest recycling points and free water refills on a map.

Built for **Sustainable Development Goal 14, Life Below Water**, and the UN's #BeatPlasticPollution campaign. Project prepared for Infomatrix, category **Software Development** (Project Contest).

### 🔴 [Try the live app → plastic-free-kappa.vercel.app](https://plastic-free-kappa.vercel.app)

**Research:** the map became a **collection route planner** for Chișinău, benchmarked in a pre-registered test of four routing methods on 120 simulated days with real container sites and road distances. All three hypotheses reach their targets, but a 1964 method beats the genetic algorithm. See [section 8](#8-research-hypothesis-benchmark-and-economics), the **Routes** tool (`/routes`) and the **Research** page (`/research`). MoldSEF documents: [abstract](docs/moldsef/abstract.pdf), [visual annex](docs/moldsef/visual-annex.pdf), [logbook](docs/moldsef/logbook.md), [A0 poster](docs/poster/poster-A0.pdf), [pitch](docs/PITCH.md), [defence notes](docs/DEFENCE_NOTES.md).

### Infomatrix requirements checklist

| Requirement (Infomatrix regulations and Software Development page) | Where it is met |
|---|---|
| Entry in English | The site opens in English by default (Romanian and Russian are optional); all documentation is in English |
| At most two students and a supervisor, as distinct roles | [People involved](#2-people-involved) |
| Description with sketches or images of the idea | [Screenshots](#screenshots) and the [design plan](docs/design/plan.svg) (site map, shared state, layout, palette, user flow) |
| Early-stage plans and designs | [Early-stage plan & design decisions](#3-early-stage-plan-design-decisions--timeline) and the [design plan](docs/design/plan.svg) |
| Iterations during development | [Development timeline](#development-timeline) and the Git history |
| Software and hardware specifications | [Specifications](#5-software--hardware-specifications) |
| Problems faced and how they were solved | [Problems faced](#6-problems-faced--how-they-were-solved) |
| Open source, original work, no third-party rights infringed | Public repository under the [MIT licence](LICENSE); every third-party resource and its licence is in [Third-party content](#third-party-content--licences) |
| Documentation uploaded with the entry | This README, also as a PDF: [docs/PlasticFree-documentation.pdf](docs/PlasticFree-documentation.pdf) |
| Cite all prompts, models and AI resources | [Responsible AI](#7-responsible-ai-usage) and the full [AI usage log](docs/AI_USAGE.md), also summarised on the site's *About* page |
| A real-world problem, practical and user-friendly | [The problem](#the-problem); the app works on desktop and phone |
| *MoldSEF:* testable hypothesis, benchmark N ≥ 100, economics | [Section 8](#8-research-hypothesis-benchmark-and-economics) |
| *MoldSEF:* abstract, visual annex, logbook, A0 poster draft, pitch | [Section 8.9](#89-moldsef-documents) |

---

## 1. Project Description

### The problem

- About **400 million tonnes** of plastic are produced every year, and only an estimated **9%** of all plastic ever made has been recycled ([UNEP, *Drowning in Plastics*, 2021](https://www.unep.org/resources/report/drowning-plastics-marine-litter-and-plastic-waste-vital-graphics))
- Estimates of how much reaches the ocean each year range from about **1.7 million tonnes** ([OECD data via Our World in Data](https://ourworldindata.org/how-much-plastic-waste-ends-up-in-the-ocean), 2019) to about **11 million tonnes**, rising toward 29 million by 2040 if nothing changes (UNEP, 2021). Methods differ and the figures are uncertain; both say it has to go down.
- A 2016 report by the Ellen MacArthur Foundation and the World Economic Forum projected that, **if nothing changes, the ocean could hold more plastic than fish by weight by 2050**. A scenario, not a forecast ([source](https://weforum.org/press/2016/01/more-plastic-than-fish-in-the-ocean-by-2050-report-offers-blueprint-for-change/)).
- The average EU resident generated **36.1 kg** of plastic packaging waste in 2022 ([Eurostat](https://ec.europa.eu/eurostat/en/web/products-eurostat-news/w/ddn-20241024-3))

The problem is not a lack of awareness. It is that the numbers are global and abstract, while the plastic in one person's bin is small, daily and invisible. Nobody knows what *their* footprint is, which swaps would change it, or where to take the rest.

### The solution

Five tools, one habit:

1. **Plastic footprint calculator** — five questions (bottles, bags, food packaging, takeaway, cleaning and care) give your yearly kilograms of plastic, a breakdown by source, a comparison with a stated "typical person" and with the EU average, and your biggest source.
2. **Swap it** — twelve everyday plastic products, each with its alternative, what it costs in the first year, how soon it pays for itself and how much plastic it saves. You build a plan; quantities follow your calculator answers.
3. **Ocean simulation** — an animated ocean on a canvas. Plastic drifts in and fish disappear as your footprint rises; clean-up rings sweep pieces away as it falls. Three scenarios (business as usual, your choices, zero plastic) and a "if a school or a city did the same" multiplier.
4. **30-day challenge** — one small task a day, a locked calendar that opens a day at a time, a counter of plastic saved so far, a streak, and a projection of the yearly saving *if the habits stick*.
5. **Recycling & refill map** — recycling points (with the materials each takes, and a "takes plastic" filter), bulk and zero-waste shops, and free drinking-water points, live from OpenStreetMap for any city or for your location. Places missing from the map can be added and stay on your device.

**Added on 2026-11-13: a sixth tool and the research behind it.** The **Routes** tool plans the collection of plastic from the recycling and container sites of Chișinău with four methods (greedy, Clarke–Wright savings, 2-opt local search, a genetic algorithm), on real road distances, and shows the trips on the map with the distance, fuel, CO₂ and cost of each. The **Research** page shows the pre-registered benchmark and a money and CO₂ calculator ([section 8](#8-research-hypothesis-benchmark-and-economics)).

The tools share one state: swaps and challenge progress reduce your footprint, and the ocean reacts to the result. Everything is stored in your own browser; there are no accounts.

Available in **English, Romanian and Russian**.

### How it is different

- **Honest numbers.** Every figure is either a cited statistic or labelled an estimate with its formula one click away. Where sources disagree (how much reaches the ocean), both are shown.
- **Swap prices include the downside.** A razor or a toothbrush costs more at first; the page says so instead of promising savings.
- **The map admits its gaps.** Bulk and zero-waste shops are barely mapped in OpenStreetMap; the app says so and lets you add your own.
- **No tracking, no accounts, no backend to run.**

### Screenshots

![Home: ripples of dashes, the headline and the toolkit](docs/screenshots/01-home.png)

*Home — the left navigation, the animated hero and the call to action.*

![Calculator with the result panel](docs/screenshots/02-calculator.png)

*Footprint calculator — five sliders on the left, the yearly result, breakdown and comparisons on the right.*

![Swap it with a plan summary](docs/screenshots/03-swap.png)

*Swap it — alternative, first-year cost, payback and plastic saved for each product.*

![Ocean simulation, polluted](docs/screenshots/04-ocean.png)

*Ocean simulation — the water, plastic and fish for a typical footprint.*

![30-day challenge calendar](docs/screenshots/05-challenge.png)

*30-day challenge — a calendar that opens one day at a time, and the running counters.*

![Map of Chișinău with recycling points and water refills](docs/screenshots/06-map.png)

*Map — 66 recycling points and 16 free water points around Chișinău, from OpenStreetMap, with an honest note that no bulk shops are mapped there.*

<img src="docs/screenshots/07-mobile.jpg" alt="The calculator on a phone, in Romanian" width="320">

*The same app on a phone, in Romanian — the navigation becomes a drawer and every tool stacks into one column.*

---

## 2. People Involved

| Role | Name |
|---|---|
| Student developer | Victor Mamaliga (GitHub: vicheaa44) |
| Supervisor | Azamat Jauysh |

Team size: 1 student (solo entry), within the category's 1–2 student limit.

**Roles.** The supervisor's evaluation says the Advanced Track expects two roles. **Status: the supervisor said a solo entry is fine** (the student's word, recorded on 13 November 2026). The student therefore carries both: **Role A, tech and algorithms** (`src/`, solvers, tests, deployment) and **Role B, research and economics** (`research/`, `docs/`). If a teammate joins, their name goes against the role they take here and in the [logbook](docs/moldsef/logbook.md).

---

## 3. Early-Stage Plan, Design Decisions & Timeline

The project started from one framing question: *how do you make a planetary problem (ocean plastic) feel like something one person can act on, today?* Three early decisions followed:

1. **Make the footprint personal first.** The first screen after the story is a calculator, not a statistic. Everything else (swaps, ocean, challenge) is built on its number.
2. **Connect the tools through one shared state.** Swaps and challenge progress feed the same "pollution level" the ocean draws, so a choice on one page is visible on another.
3. **Use open data and no backend.** Maps and search come straight from OpenStreetMap services in the browser; personal data never leaves the device. This also keeps the project free to host.

![PlasticFree design plan: site map, shared state, layout sketch, palette and user flow](docs/design/plan.svg)

*Early design plan — the site map, how the tools share one state, the layout with the navigation on the left, the palette and the user flow.*

The structure follows the student's earlier projects (ClimaWatch and WasteLand): a Problem page, a Solution page, interactive tools, an About page with the documentation, English / Romanian / Russian, and a test suite. The look follows a reference site, [DeepBook](https://deepbook-v2-wip.webflow.io): pure black, a single electric blue, dark panels, isometric illustrations, a split "stack" section and coloured stat tiles. Only the *visual language* was taken (palette, layout patterns, the 4 px button radius); no code, images or fonts were copied. The reference's typeface (TWK Everett) is commercial, so **Inter Tight** is used instead, with **JetBrains Mono** for small labels. The navigation sits on the **left**, as a fixed panel on large screens and a slide-in drawer on phones.

### Development timeline

This timeline follows the project's Git history.

| Date | What happened |
|---|---|
| **21 Oct 2026** | **Project and logic.** Vite + React + TypeScript scaffold, Tailwind v4 design tokens, and the tested core: footprint calculator, swap catalogue and money model, 30-day challenge, ocean level, map query and parsing, and validated local storage. |
| **21 Oct 2026** | **Interface and content.** Translations (English, Romanian, Russian), the left navigation, the animated hero, the isometric illustrations, the home page and the Problem and Solution pages. |
| **21 Oct 2026** | **The five tools.** Calculator, Swap it, Ocean simulation, 30-day challenge and the Leaflet map. Checked in a browser on desktop and phone width; the map's tile source and Overpass strategy were changed after testing (see [Problems faced](#6-problems-faced--how-they-were-solved)). |
| **21 Oct 2026** | **Documentation.** README, screenshots, About page and the AI usage log. |
| **21 Oct 2026** | **Publication.** Public GitHub repository, live deployment on Vercel (every push to `main` deploys), the student and supervisor credited, the design-plan sketch and a PDF copy of the documentation for upload. |
| **13 Nov 2026** | **Iteration 2: scientific core.** After the supervisor's evaluation (58%): the direction *route optimisation* was chosen; the hypotheses were pre-registered and committed first; real container sites (OpenStreetMap) and road distances (OSRM) were downloaded; four solvers were written with tests; one registered benchmark of 120 instances (all three hypotheses supported; Clarke–Wright beats the genetic algorithm); the cost model, the Routes tool, the trilingual Research page; the MoldSEF abstract, annex, logbook, A0 poster with QR codes, pitch and defence notes. 134 tests. Written with the AI assistant in one working session; the supervisor has not yet reviewed the hypotheses (see [8.7](#87-how-this-part-was-made-process-and-honesty)). |

---

## 4. Architecture

```mermaid
flowchart LR
  V[Visitor] --> UI[React pages: five tools, Routes and Research]
  UI --> CTX[PlasticProvider, saved in localStorage]
  UI --> ROUTE[utils/routing: four route solvers]
  OSM[(OpenStreetMap and OSRM data)] --> ROUTE
  ROUTE --> BM[research/benchmark.ts]
  BM --> JSON[(benchmark.json)]
  JSON --> UI
  JSON --> DOCS[Abstract, annex, poster]
```

```
Browser (React, no server of ours)
┌────────────────────────────────────────────────────────────────────┐
│  pages/            Home, Problem, Solution, Calculator, Swap,        │
│                    Ocean, Challenge, Map (lazy-loaded), About        │
│  context/          PlasticProvider: answers, swaps, challenge, spots │
│                    ── saved to localStorage, validated on load ──    │
│  utils/            footprint · swaps · challenge · ocean · map       │
│                    (pure functions, unit-tested)                     │
└───────────────┬──────────────────────────────┬─────────────────────┘
                │ POST (Overpass QL)           │ GET
                ▼                              ▼
   overpass.openstreetmap.fr          nominatim.openstreetmap.org
   overpass-api.de (fallback)         (city search)
   maps.mail.ru (fallback)            tile.openstreetmap.org (map tiles)
```

- **State.** One React context holds everything the user enters. It is saved to `localStorage` and re-validated field by field on load (`utils/storage.ts`), so a corrupted or hand-edited entry can never crash the app.
- **One shared number.** `pollutionLevel = (footprint − savings) ÷ typical footprint` feeds the ocean. It is shown on the Ocean page with every term.
- **Map data.** One Overpass query returns recycling points, drinking-water points and bulk / zero-waste shops together; the response is classified by tags. Three mirrors are tried in turn, each with a timeout, and results are cached per query.
- **No backend.** The map services are public and need no key, so there is nothing to hide and nothing to host.

---

## 5. Software & Hardware Specifications

| | |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router |
| Map | [Leaflet](https://leafletjs.com) with OpenStreetMap tiles (darkened with a CSS filter), lazy-loaded as its own chunk |
| Live data | Overpass API (places), Nominatim (city search), both from OpenStreetMap, called from the browser |
| Charts & animation | Hand-written canvas (hero ripples, ocean) and SVG (isometric illustrations) — no chart or animation library |
| Chart embed | [Our World in Data](https://ourworldindata.org/grapher/plastic-waste-emitted-to-the-ocean) |
| Translations | Custom React context, English / Romanian / Russian, no external library |
| Typography | Inter Tight and JetBrains Mono (Google Fonts, SIL Open Font License) |
| Testing | Vitest |
| Hardware | None. PlasticFree is a web application; it runs in any modern browser on any device with an internet connection. The optional "use my location" button uses the browser's geolocation, only when pressed. |

### Project structure

```
src/
  components/      Sidebar, Ticker, Footer, HeroWaves, StackSection, OceanCanvas, MapView, ...
    illustrations/ Isometric toolkit (boxes, cylinders, bottles) and the seven scenes
  pages/           Home, Problem, Solution, Calculator, Swap, Ocean, Challenge, Map, Routes, Research, About
  context/         PlasticProvider (shared state)
  hooks/           useCountUp, useInView
  i18n/            en / ro / ru translations + language context
  utils/           footprint, swaps, challenge, ocean, map, storage, format, routeEconomics (+ tests)
    routing/       The four route solvers, instances, sites, seeded random numbers (+ tests)
  data/            recyclingPool.json: the recycling points and their road distances (for the Routes tool)
  constants/       Map layer colours
research/
  PREREGISTRATION.md   Hypotheses, decision rule and design, written before the benchmark
  buildData.ts, osrm.ts, buildEdgeDepot.ts   Download the road distances
  benchmark.ts, stats.ts, config.ts   The registered benchmark, its statistics and every setting
  data/, results/      Raw OpenStreetMap download, sites, road matrices, benchmark.json
  docs.ts, makeDocs.ts, makePoster.ts   Build the abstract, annex and poster from the results
docs/
  moldsef/         Abstract, visual annex (HTML + PDF) and the laboratory logbook
  poster/          A0 poster draft and QR codes;  PITCH.md  pitch and Q&A;  DEFENCE_NOTES.md  the algorithms in plain words
```

---

## 6. Problems Faced & How They Were Solved

- **The map's dark tiles stopped working.** The first version used CARTO's free dark basemap; testing showed every tile replaced by an "API KEY REQUIRED" watermark. *Solution:* the standard OpenStreetMap tiles, darkened in CSS (`invert` + `hue-rotate`), with the required attribution.
- **The public Overpass server was too slow.** The main server answered in 30–40 seconds, and regular-expression filters made it worse. *Solution:* exact `key=value` filters only (covered by a test), one combined query instead of three, the fast `overpass.openstreetmap.fr` mirror first (about 1.5 s) with two fallbacks, a 15-second timeout per mirror and a per-query cache.
- **Bulk and zero-waste shops are almost absent from OpenStreetMap.** In Chișinău and Bucharest, the tags used for them return nothing. *Solution:* the interface says so plainly instead of showing an empty map, links to OpenStreetMap's "fix the map" page, and lets people add their own spots, which stay on their device.
- **Place names come from volunteers.** Anyone can put anything in a `name` tag. *Solution:* map popups are built from DOM nodes with `textContent`, never from HTML strings.
- **Sources disagree on how much plastic reaches the ocean.** Estimates differ by a factor of six. *Solution:* the Problem page shows both, names the sources and says the methods differ, rather than picking the scarier number.
- **Mixing yearly and one-off savings.** Swaps are yearly; the challenge counts plastic actually avoided so far. *Solution:* the ocean level formula is explicit and shown (`(footprint − swaps − challenge) ÷ typical`), and the challenge separately projects the yearly figure "if the habits stick".
- **A calculator must not invent precision.** *Solution:* every weight lives in one tested module and is listed in a "How is this calculated?" note; the "typical person" it compares against is stated openly; the About page lists the limits.
- **Honest money.** Several swaps cost more in year one. *Solution:* the card shows "costs €X more" and "pays for itself after the first year" instead of hiding it (tested for the razor).
- **Reduced motion blanked the canvases.** With `prefers-reduced-motion` the hero and ocean draw one still frame, but resizing a canvas clears it. Found while capturing screenshots. *Solution:* both redraw on resize when motion is reduced.
- **A "30 days" calendar needs real dates.** *Solution:* day numbers are computed from local calendar days (not 24-hour blocks, so daylight-saving changes cannot skip or repeat a day), a new day unlocks at midnight without reloading, and the logic is unit-tested.
- **Corrupted or hand-edited saved data.** *Solution:* `sanitizeState` rebuilds the state from whatever it finds and falls back to defaults field by field (tested).
- **A left-hand navigation on a phone.** *Solution:* a fixed panel from the `lg` breakpoint up, and on smaller screens a top bar with a slide-in drawer (closes on route change and on Escape, locks scrolling while open).
- **A commercial typeface.** The reference site uses TWK Everett. *Solution:* Inter Tight, a free tight grotesque, with the same negative tracking.

---

## 7. Responsible AI Usage

AI tools were used during development, in line with the category's rules on citing AI assistance.

- **Tool used:** [Claude Code](https://claude.com/claude-code) (Anthropic), an AI coding assistant, used as a pair-programming tool.
- **Model:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), for the application and for the research part of 13 November 2026.
- **Prompts:** every prompt is quoted, with what it produced and how it was checked, in [docs/AI_USAGE.md](docs/AI_USAGE.md).
- **How it was used:** scaffolding the project on the structure of the student's earlier projects, writing the TypeScript, generating the tests, translating the interface and drafting this README, from directions and requirements given by the student.
- **Human oversight:** generated code is reviewed, run and tested before being kept. Product decisions (the topic, the five tools, the left-hand navigation, the reference design) were directed by the student.
- **A weakness the supervisor named applies to the research part.** The solvers, the benchmark, the economics, the pages and the documents of section 8 were written with the AI assistant in **one working session**, at a classmate's direction, not step by step by the student over weeks. What makes it checkable: the hypotheses were committed before the benchmark code ran; 83 new unit tests; every number in the documents comes from `benchmark.json` and tests fail if they drift apart; [docs/DEFENCE_NOTES.md](docs/DEFENCE_NOTES.md) explains every algorithm in plain words. **Still to be done by the student:** read, change and re-run the research code, log it in the logbook, and be able to answer for every function. Web sources were read through search results, not full pages, and five literature references were first written from memory (their details were checked against Crossref on 28 November 2026; see [8.7](#87-how-this-part-was-made-process-and-honesty)).
- **What was not AI-generated:** the statistics and their sources, the Our World in Data chart, the TEDxDelft talk and all map data are real external sources, credited below. There are no AI-generated images.

No AI-generated text, image or code in this project is presented as original human work without this disclosure.

---

## 8. Research: hypothesis, benchmark and economics

*Added on 2026-11-13, after the supervisor's evaluation of Submission #1 (58%, 6/10). Everything below is reproducible: the pre-registration is [research/PREREGISTRATION.md](research/PREREGISTRATION.md), the code is in [research/](research/) and [src/utils/routing/](src/utils/routing/), the data in [research/data/](research/data/), the raw results in [research/results/benchmark.json](research/results/benchmark.json), and the same figures are on the live site's **Research** page (`/research`, in English, Romanian and Russian). The route planner itself is the **Routes** tool (`/routes`).*

> **Read this first.** The container sites, the roads and the distances are **real** (OpenStreetMap). The plastic in each container (20–120 kg), the truck (800 kg), the depot (the city centre) and the fuel use are **assumptions**: nobody has published how full the containers of Chișinău are. Every result says what the methods do *in that model*.

### 8.1 Direction chosen and scientific hypothesis

The supervisor asked for one of two directions. This project took **Option B, route optimisation**: the map tool became a *Capacitated Vehicle Routing Problem* solver for the collection of plastic in Chișinău, benchmarked over 120 runs. (Option A, a camera scanner, needs a trained model and 100+ labelled photos of real plastic packaging, which were not available.)

> **Hypotheses.** For collection days of 50–150 containers of Chișinău, (H1) local search shortens the total distance by at least 10% compared with the greedy nearest-neighbour rule, (H2) a genetic algorithm by at least 15%, and (H3) the genetic algorithm by at least 2% compared with local search.

The targets were chosen **before any run**, from the general literature on routing heuristics, and were not adjusted. The decision rule was fixed in advance: *supported* if the estimate reaches the target **and** the 95% paired-bootstrap interval is above zero; *partially supported* if the interval is above zero but the estimate is below the target; otherwise *not supported*. **The supervisor has not yet reviewed these hypotheses** (they asked to see them at the weekly standup); if they change, that is a dated amendment before a new run.

| Id | Comparison | Target | Observed (95% interval) | Better in | Verdict |
|---|---|---|---|---|---|
| **H1** | Local search (2-opt) vs greedy nearest-neighbour | ≥ 10% | **12.7%** (11.8% to 13.6%) | 3 / 3 | **Supported** |
| **H2** | Genetic algorithm vs greedy nearest-neighbour | ≥ 15% | **18.5%** (17.6% to 19.4%) | 3 / 3 | **Supported** |
| **H3** | Genetic algorithm vs local search | ≥ 2% | **6.6%** (5.7% to 7.5%) | 3 / 3 | **Supported** |

### 8.2 Benchmark design (120 instances ≥ 100)

* **Four methods, written from scratch** ([src/utils/routing/](src/utils/routing/)): **NN** greedy nearest-neighbour (baseline); **CW** Clarke–Wright savings (classical reference, not in the hypotheses); **LS** local search (NN start, then 2-opt, relocate and swap moves); **GA** genetic algorithm (giant-tour chromosomes, optimal split into trucks, order crossover, swap/inversion mutation, population 100 with the NN order inside, 1,000 generations, not tuned on any instance). Plain-language explanations: [docs/DEFENCE_NOTES.md](docs/DEFENCE_NOTES.md).
* **Real data.** 396 container sites (118 recycling points + waste-disposal sites, within 12 km of the centre, merged within 30 m) from OpenStreetMap, and real driving distances and times from the OSRM routing engine. One-way streets make the matrix asymmetric (19% of pairs differ by more than 10%): the methods optimise on the mean of both directions, and the reported distance is the **real driven distance**.
* **Design.** 40 instances of each of 50, 100 and 150 containers; every method solves the same instance; 2,000 bootstrap resamples; a seeded generator; one registered run (355 s). Unit tests: solutions are valid, `split` matches brute force, 2-opt removes a crossing, local search never lengthens a plan (`npm test`).

### 8.3 Results

| | Method | km / day | Trips | Driving hours | Fuel, L | CO₂, kg | Computing time, ms |
|---|---|---|---|---|---|---|---|
| NN | Greedy nearest-neighbour | 305.5 | 9.3 | 9.2 | 214 | 569 | 0.0 |
| CW | Clarke–Wright savings | 239.9 | 9.6 | 7.6 | 168 | 447 | 1.7 |
| LS | 2-opt local search | 266.8 | 9.3 | 8.3 | 187 | 497 | 1.0 |
| GA | Genetic algorithm | 249.1 | 9.5 | 7.9 | 174 | 464 | 980 |

Kilometres per day by size of the problem:

| Containers | NN | CW | LS | GA |
|---|---|---|---|---|
| 50 | 195.2 | 150.8 | 164.8 | 150.4 |
| 100 | 305.7 | 243.0 | 269.4 | 249.5 |
| 150 | 415.7 | 326.1 | 366.3 | 347.6 |

* All three pre-registered claims reach their targets, in every size.
* **But the genetic algorithm is not the best method.** The classical Clarke–Wright method is 21.5% shorter than greedy (20.5% to 22.3%), its routes are 3.7% shorter than the genetic algorithm's and 10.1% shorter than local search's, and it takes 1.7 ms instead of about 1.0 s. The genetic algorithm wins only on the smallest size. The honest advice for a municipality is the simple method.
* One-way streets matter: the matrix check above is why results are reported on the asymmetric matrix.

### 8.4 How much depends on the assumptions?

One assumption changed at a time (40 instances each; Amendment 1 of the pre-registration), saving against greedy:

| Assumption changed | Containers | 2-opt | Genetic | Clarke–Wright | Genetic vs 2-opt |
|---|---|---|---|---|---|
| Truck capacity 500 kg | 100 | 11.7% | 19.2% | 21.5% | 8.5% |
| Truck capacity 1,200 kg | 100 | 13.3% | 17.7% | 19.5% | 5.0% |
| Light containers (10–60 kg) | 100 | 15.8% | 19.2% | 20.3% | 4.0% |
| Heavy containers (40–200 kg) | 100 | 12.9% | 18.7% | 20.1% | 6.7% |
| Recycling points only (N = 50) | 50 | 17.7% | 25.6% | 24.2% | 9.5% |
| Depot at the edge of the city | 100 | 7.3% | 11.6% | 12.2% | 4.7% |

With the depot at the edge of the city the savings shrink to 11.6% (genetic) and 12.2% (Clarke–Wright): the long trips to and from the depot cannot be shortened by reordering. (The sensitivity runs are exploratory, not part of the decision rule.)

### 8.5 Economics (MDL / EUR)

Inputs: truck 70 L per 100 km (published urban refuse-truck values lie between about 55 and 80 L/100 km), 2.66 kg CO₂ per litre of diesel (UK DEFRA factor, read through a data aggregator), diesel 25 MDL per litre, crew 120 MDL per hour, €1 = 20.1 MDL (BNM, 5–6 Nov 2026 pages, rounded). **The diesel price, crew cost and fuel use are assumptions** (press reports of ANRE price caps gave about 20 lei in February 2026 and 29 lei on 19 May 2026; no figure for November was found). The interactive version is on the Research page.

**A collection district** of 100 containers collected 3 times a week, Clarke–Wright instead of greedy:

| | Per round | Per year |
|---|---|---|
| Distance saved | 62.7 km | 9,786 km |
| Diesel saved | 44 L | 6,850 L |
| CO₂ saved | 117 kg | 18.2 t |
| Fuel and crew time saved | 1,271 MDL | **198,308 MDL (≈ €9,866)** |

The genetic algorithm saves 177,611 MDL a year in the same district. The software needs no hardware: it runs in the browser on open data.

**Compared with commercial smart-waste platforms** (a sensor in every container). The route plan alone saves about **€99 per container per year**. Against a **placeholder** sensor price of €350 (not a quote: no price list could be found; one vendor blog says "under $400", unverified) that would pay back in 3.5 years from route order alone. Vendors claim savings of 30–63% of collection cost, but these are marketing figures from case studies, and sensors also skip containers that are not full, which this study does not measure. Ask for a quote with hardware, connectivity and software before comparing.

**A 1,000-student school that uses PlasticFree's swaps.** With the app's own indicative figures for the three starter swaps (bottle, bag, cup) and an assumed 30% of students adopting them: 300 students keep **2,326 kg of plastic** out of the bin every year; the disposal saving at an assumed €40 per tonne is only €93, so the value lies in recycling and in what students spend, not in waste fees.

### 8.6 What this study cannot show

* How full real containers are, what a real truck carries, where the real depot is, the real driving times at different hours (the road times are free-flow estimates).
* The savings of sensor-based platforms, which also skip containers that are not full yet.
* Anything about other cities.

### 8.7 How this part was made (process and honesty)

* The supervisor asked that the **student writes the research code step by step** and that the **hypothesis is reviewed at the weekly standup before the benchmark code is written**. In this submission the hypotheses were written and committed first (commit `3f63522`), then the code, then one registered run (the Git history shows the order), **but the supervisor's review has not happened yet**, and the code was written with the AI assistant in one working session on 2026-11-13, not over weeks. [docs/AI_USAGE.md](docs/AI_USAGE.md) lists the prompts; [docs/DEFENCE_NOTES.md](docs/DEFENCE_NOTES.md) explains every algorithm in plain words so that the student can answer for it.
* The pre-registration is still marked *draft for the weekly standup*; its SHA-256 is stored in the results.
* A debugging run (3 instances per size, other seeds) was made to check that the code runs; its numbers were not used and no registered setting was changed because of it.
* Unverified or assumed: plastic amounts, truck, depot, diesel price, crew cost, fuel use, the CO₂ factor (aggregator), the sensor price, school adoption, the full texts of the literature references (their bibliographic details were checked against Crossref on 28 November 2026).

### 8.8 Reproduce

```bash
node research/buildData.ts        # sites + OSRM road matrix (needs the internet, about 80 s)
node research/benchmark.ts        # about 6 minutes, writes research/results/benchmark.json
node research/makeDocs.ts         # abstract + annex HTML from the results
node research/makePoster.ts       # A0 poster HTML
npm test                          # unit tests, incl. documents that quote the results
```

The PDFs are the HTML files printed with headless Chrome (`chrome --headless --no-pdf-header-footer --print-to-pdf=… file:///…`).

### 8.9 MoldSEF documents

| Document | File |
|---|---|
| Two-page abstract (Times New Roman 12 pt) | [docs/moldsef/abstract.pdf](docs/moldsef/abstract.pdf) · [html](docs/moldsef/abstract.html) |
| One-page visual annex (architecture + benchmark graphs) | [docs/moldsef/visual-annex.pdf](docs/moldsef/visual-annex.pdf) · [html](docs/moldsef/visual-annex.html) |
| Laboratory logbook | [docs/moldsef/logbook.md](docs/moldsef/logbook.md) |
| A0 poster draft (with QR codes) | [docs/poster/poster-A0.pdf](docs/poster/poster-A0.pdf) · [html](docs/poster/poster-A0.html) |
| 3-minute pitch script and Q&A | [docs/PITCH.md](docs/PITCH.md) |
| Defence notes (algorithms in plain words) | [docs/DEFENCE_NOTES.md](docs/DEFENCE_NOTES.md) |
| Pre-registration | [research/PREREGISTRATION.md](research/PREREGISTRATION.md) |

The layout of the abstract and the logbook was **not** checked against the official MoldSEF Templates A and B (not available when they were written); the student should compare them.

### 8.10 Competition documents (new track guide, 28 November 2026)

- [Research plan](docs/moldsef/PlasticFree_Research_Plan.pdf) · [Research paper](docs/moldsef/PlasticFree_Research_Paper.pdf) · [Logbook (Anexa 3)](docs/moldsef/PlasticFree_Logbook.pdf)
- The abstract now uses the Template A headings of the track guide; the pitch is in English and Romanian.
- `node docs/moldsef/build.mjs` rebuilds the plan, paper and logbook PDFs.

**Cost to build the prototype**

| Item | Cost |
|---|---|
| AI assistant: Claude Pro, paid by the author (as reported) | US$24 |
| Hosting (Vercel) and code storage (GitHub): nothing paid | US$0 |
| Software libraries and map data | no fee paid |
| Working hours (not priced) | About 13 hours (estimate) |

The working hours are an estimate reported on 28 November 2026; they were not timed.

**Testing with people.** A formal usability and classroom test **has not been run yet**. The [test kit](docs/USABILITY_TEST.md) has the tasks, the questionnaire and blank record sheets.

**Informal peer check (not a formal test).** As reported by the team on 28 November 2026, the site was opened, tried and analysed by four other students of the same school who are authors of the other projects. No tasks, notes or measurements were recorded, so no results are claimed.

---

## Running locally

```bash
npm install
npm run dev
```

No API key or `.env` file is needed.

## Testing

```bash
npm test
```

134 tests cover the footprint calculator (every category, clamping, bottle equivalents), the swap catalogue and money model (savings, payback, costs-more cases, unknown ids), the challenge (date logic, unlocking, streaks, yearly projection), the ocean model (level, counts, states, scaling), the map (query construction, layer classification, response parsing, distance, geocoding) and the validation of saved data; and, for the research part, the four route solvers (valid solutions within capacity, `split` against brute force, 2-opt fixes a crossing, local search never lengthens a plan, the genetic algorithm never ends worse than greedy), the real data files, the bootstrap and the decision rule, the economics, the texts of the Research and Routes pages in three languages, and the documents (the abstract, annex, poster and pitch must quote the numbers of the benchmark; the pre-registration must match the hash stored in the results).

```bash
npm run lint
npm run build
```

## Deployment

The live app runs on [Vercel](https://vercel.com) at **https://plastic-free-kappa.vercel.app**, connected to this repository: every push to `main` deploys automatically. It is a static single-page application, so to host your own copy import the repository in Vercel (or run `npx vercel --prod`) and deploy; `vercel.json` rewrites every route to `index.html` so direct links to inner pages work. No environment variables are needed.

## Sources

UNEP, *Drowning in Plastics: Marine Litter and Plastic Waste Vital Graphics* (2021, unep.org); Our World in Data, *How much plastic waste ends up in the ocean?* (ourworldindata.org); Eurostat, packaging waste statistics, 2024 release (ec.europa.eu/eurostat); Ellen MacArthur Foundation and World Economic Forum, *The New Plastics Economy* (2016); United Nations Sustainable Development Goal 14 (sdgs.un.org/goals/goal14); OpenStreetMap contributors (openstreetmap.org; ODbL); OSRM routing engine (Luxen & Vetter, 2011; router.project-osrm.org); Clarke & Wright, *Operations Research* 12(4), 1964; Croes, *Operations Research* 6(6), 1958; Prins, *Computers & Operations Research* 31(12), 2004; Efron & Tibshirani, *An Introduction to the Bootstrap*, 1993 (the details of these five were checked against their Crossref records on 28 November 2026; the full texts were not read in that check); EU JRC Green Best Practice, fuel consumption of waste-collection vehicles; UK DEFRA greenhouse gas conversion factors; ANRE price-cap reports as quoted in the Moldovan press; TEDxDelft, Boyan Slat, *How the oceans can clean themselves*.

## Third-party content & licences

| Content | Licence / terms | How it is used |
|---|---|---|
| Map data from [OpenStreetMap](https://www.openstreetmap.org/copyright) | ODbL 1.0 | Places and city search, attributed on the map |
| OpenStreetMap standard tiles | [Tile usage policy](https://operations.osmfoundation.org/policies/tiles/) | Map background, attributed |
| Overpass API mirrors, Nominatim | Public services, fair use | Called once per search, results cached |
| [Leaflet](https://leafletjs.com) | BSD-2-Clause | Map library |
| Inter Tight, JetBrains Mono | SIL Open Font License | Loaded from Google Fonts |
| [Our World in Data](https://ourworldindata.org/grapher/plastic-waste-emitted-to-the-ocean) chart | CC BY 4.0 | Embedded, with credit |
| TEDxDelft talk by Boyan Slat | YouTube embed | Embedded (privacy-enhanced `youtube-nocookie.com`), with credit |
| Statistics: UNEP, Eurostat, Ellen MacArthur Foundation / WEF, UN | Cited facts | Quoted with their source next to each figure |
| React, Vite, Tailwind CSS, React Router | MIT | Dependencies (see `package.json`) |

No photographs or illustrations from other sources are used: the isometric scenes are drawn in code.

## License

[MIT](LICENSE). Open source, per Infomatrix competition rules.
