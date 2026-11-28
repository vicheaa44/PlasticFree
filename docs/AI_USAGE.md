# Responsible AI usage log

Infomatrix asks Software Development entrants to *"cite all prompts, models, or AI resources used and give proper credit in their documentation and presentation."* This file is that citation: what was used, the prompts, what the AI produced, and how a human checked it.

## Tool and model

| | |
|---|---|
| Tool | [Claude Code](https://claude.com/claude-code), Anthropic's AI coding assistant (desktop app) |
| Model | Claude Sonnet 5.5 (`claude-sonnet-5-5`), Anthropic |
| Role | Pair programmer: wrote code, tests, translations and documentation from the student's instructions |
| Not used | No AI-generated images. The isometric illustrations are drawn in code. Statistics come from UNEP, Eurostat and others, the chart from Our World in Data, the video from TEDxDelft, the map data from OpenStreetMap. |

## Prompts

The student's prompts, as typed (spelling kept; a GitHub e-mail address is left out):

1. > hey hey inca un site despre :
   >
   > „PlasticFree” – plasticul din oceane (ODD 14)
   > Problema: în fiecare an ajung în oceane milioane de tone de plastic, iar până în 2050 ar putea fi mai mult plastic decât pește (ca greutate). E una dintre cele mai cunoscute campanii ONU (#BeatPlasticPollution).
   > Ce face site-ul:
   >
   > 1. Calculator de amprentă plastic: răspunzi la câteva întrebări (sticle, pungi, ambalaje) și afli câți kg de plastic produci pe an.
   > 2. „Schimbă-l cu”: alegi un produs din plastic, iar site-ul îți arată alternativa, cât costă și cât plastic economisești.
   > 3. Simulare ocean: o animație în care oceanul se umple sau se curăță în funcție de alegerile tale.
   > 4. Provocarea 30 de zile fără plastic: un checklist zilnic și un contor cu plasticul economisit.
   > 5. Hartă: puncte de reciclare și magazine vrac din oraș.
   >
   > Aceiaasi structura ca la climawatch si WasteLand dar doresc NavBarul sa fie pe Stanga
   > Siteul trebuie sa contina asa design: https://deepbook-v2-wip.webflow.io (la fel si culorile )

2. > inainte sa stii ca fac de pe alkt account de github

3. > username: *(GitHub username)*
   > gmail: *(e-mail)*
   >
   > nam creat inca niciun repo dai tu bataie

4. > ok acum pentru vicor. Acestea sunt cerintele pentru proiectul lui "PLASTICFREE"

   *(Typed by a classmate helping the student, followed by the supervisor's evaluation message of 2026-11-13 pasted in full: score 58% (6/10); a testable hypothesis and a benchmark of two or three algorithms over N ≥ 100 runs on one of two directions, A (camera scanner) or B (route optimisation); a systemic economic analysis; the MoldSEF abstract, annex and laboratory logbook; the team-role question; and the remark that the whole code had come from one prompt in one session, that the student should write the research code step by step, and that the hypothesis should be reviewed at the weekly standup before the benchmark code is written.)*

5. > SPUNEMI CARE ESTE PROBLEMA SI SOLUTII MAI SCURT SI MAI USOR DE INTELES

6. > da, fa B

## What the AI did with them

| Prompt | Output |
|---|---|
| 1 | Read the student's two earlier projects (ClimaWatch and WasteLand) and mirrored their structure: Problem and Solution pages, interactive tools, an About page, English / Romanian / Russian, tests. Studied the reference site's visual language (palette `#000` / `#1b1b1b` / `#1e6ef3`, tight tracking, split "stack" panel, stat tiles, blue footer with a giant wordmark) without copying its code, images or its commercial font. Moved the navigation to a fixed left panel with a mobile drawer. Designed and wrote the five tools and the shared state, 51 tests, the translations and this documentation. Verified the statistics and every source link; looked up the OpenStreetMap tags and tested the Overpass servers. |
| 2 and 3 | Set up a new, separate Git repository with the commit name and e-mail of the account the student named, instead of reusing the existing one. |
| 4, 5 and 6 | Read the code and the supervisor's message and explained the problem and the two directions in plain words; **Option B (route optimisation)** was chosen with the classmate (Option A needs a trained model and 100+ real labelled photos that were not available). The assistant then wrote `research/PREREGISTRATION.md` (hypotheses, decision rule, data, design) and committed it before the benchmark; downloaded the real container sites of Chișinău from OpenStreetMap and real road distances from OSRM; wrote four solvers from scratch (greedy nearest-neighbour, Clarke–Wright, 2-opt local search, a genetic algorithm), the benchmark and the statistics; the economics model, the **Routes** tool and the **Research** page in three languages; the MoldSEF abstract and annex, the A0 poster, the pitch, the logbook and `docs/DEFENCE_NOTES.md`; and 83 new tests. **What it reported honestly:** all three hypotheses reach their targets, but a 1964 method (Clarke–Wright) beats the genetic algorithm; the saving shrinks when the depot is at the edge of the city; plastic amounts, truck, depot and fuel price are assumptions; the hypothesis was not reviewed by the supervisor before the benchmark. |

## Human oversight

- Every product decision came from the student: the topic and its five tools, the requirement to follow ClimaWatch's and WasteLand's structure, the left-hand navigation, the reference design and the account to publish under.
- The code is run, not just generated. Automated tests (`npm test`), a TypeScript build (`npm run build`) and a linter (`npm run lint`) are run; every page was opened in a real browser on desktop and at phone width, and the map was tested against live OpenStreetMap servers. Problems found that way were fixed before release and are listed in the README (for example the map tiles that required an API key and the canvases that blanked with reduced motion).
- Every statistic links to its source. The calculator lists its weights and formula in the interface, and the About page lists the limits.
- Swap prices and per-item weights are estimates and are labelled as such; the ocean is described as a stylised model, not a measurement.
- **For prompts 4–6 (the research part), a weakness the supervisor named applies:** the research code was written with the AI assistant in **one working session on 2026-11-13**, at a classmate's direction, not step by step by the student over weeks. What was done to make it checkable: the hypotheses were committed before the benchmark code ran; the code has 83 unit tests (solutions are valid, `split` matches brute force, local search never lengthens a plan); a debugging run with other seeds was used only to check the code runs and its numbers were discarded; every number in the documents comes from `research/results/benchmark.json` and tests fail if they drift apart; `docs/DEFENCE_NOTES.md` explains every algorithm in plain words. **Not done:** the supervisor has not reviewed the hypotheses; the student has not yet written any of the research code; the web sources were read through search results; five literature references were written from memory. The student must read the code, change and re-run it, log it in `docs/moldsef/logbook.md`, and be able to answer for every function.

## 28 November 2026: new track guide

At the request of a classmate helping the student, Claude Code (model claude-sonnet-5-5) put the abstract into the Template A headings, wrote the research plan, full paper, Anexa 3 logbook table and the Romanian pitch, added a diagram and a cost table to the README, added the school to the poster, and recorded the costs, working hours and informal peer check as the team reported them. The supervisor's name, written "Jayush" before, was changed to "Jauysh" to match the supervisor's email address. The assistant then checked the details of the five references first written from memory (Clarke and Wright, Croes, Prins, Luxen and Vetter, Efron and Tibshirani) against their Crossref records; authors, titles, venues and, for the articles, pages matched. The full texts were not read. No experiment was run again. The student's own checks of these files are still to be done.

## 28 November 2026: usability test kit

At the request of a classmate helping the student, Claude Code (model claude-sonnet-5-5) prepared `docs/USABILITY_TEST.md` (not run) and mentioned it in the README, paper and logbook. The student has not yet checked it.

## Reproducing the process

```bash
npm install
npm test        # 134 tests
npm run lint
npm run build
npm run dev     # http://localhost:5173
```

The Git history shows each step of the work.
