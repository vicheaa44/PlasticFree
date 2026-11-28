# PlasticFree: shorter routes for collecting plastic in Chișinău

**Victor MAMALIGA**, Grade 12, Liceul Teoretic „Orizont”, filiala Durlești · Supervisor: Azamat Jauysh · III. Information Technology

## Summary

In a pre-registered benchmark of 120 simulated collection days on real container sites and road distances of Chișinău, local search shortened routes by 12.7% and a genetic algorithm by 18.5% against the greedy rule; the genetic algorithm beat local search by 6.6%. All three hypotheses are supported. The classical Clarke–Wright method, not part of any hypothesis, did best: 21.5% shorter than greedy. The plastic amounts, truck and depot are assumptions.

## 1. Introduction

Only about 9% of all plastic ever made has been recycled [1]. Recycling points must be emptied by truck, and the order of the visits decides the distance driven.

## 2. Background

The task is a Capacitated Vehicle Routing Problem. Methods used here include the savings method [2], 2-opt moves [3] and a genetic algorithm with optimal splitting [4].

## 3. Question and hypotheses

- **H1.** Local search is at least 10% shorter than greedy.
- **H2.** The genetic algorithm is at least 15% shorter than greedy.
- **H3.** The genetic algorithm is at least 2% shorter than local search.

The targets were committed in `research/PREREGISTRATION.md` before any solver was written. The supervisor has not yet reviewed them.

## 4. Materials and methods

### 4.1 Data

396 container sites (118 recycling points and waste-disposal sites) within 12 km of the centre, from OpenStreetMap [5]; driving distances and times from OSRM [6]. 19% of pairs differ by more than 10% between the two directions. The methods optimise on the mean of both directions; the reported distance is the driven distance.

### 4.2 Assumptions

20–120 kg of plastic per container, an 800 kg truck, a depot in the city centre, 70 L of diesel per 100 km.

### 4.3 Methods

Greedy nearest-neighbour (baseline); Clarke–Wright savings; local search (2-opt, relocate, swap); a genetic algorithm (population 100, 1,000 generations, not tuned on any instance).

### 4.4 Design and statistics

40 instances each of 50, 100 and 150 containers; every method solves the same instances; one registered run; paired bootstrap with 2,000 resamples [7].

### 4.5 Software architecture

The solvers are TypeScript modules in `src/utils/routing/`, used both by the Routes page in the browser and by `research/benchmark.ts`. The documents and the poster are built from `benchmark.json`.

## 5. Results

### 5.1 Main experiment (mean per collection day, 120 instances)

| Method | km | Trips | Hours | Fuel, L | CO₂, kg | Computing time, ms |
|---|---|---|---|---|---|---|
| Greedy nearest-neighbour | 305.5 | 9.3 | 9.2 | 214 | 569 | below 0.1 |
| Clarke–Wright savings | 239.9 | 9.6 | 7.6 | 168 | 447 | 1.7 |
| 2-opt local search | 266.8 | 9.3 | 8.3 | 187 | 497 | 1.0 |
| Genetic algorithm | 249.1 | 9.5 | 7.9 | 174 | 464 | 980 |

| Hypothesis | Saving (95% interval) | Target | Verdict |
|---|---|---|---|
| H1 | 12.7% (11.8–13.6%) | 10% | Supported |
| H2 | 18.5% (17.6–19.4%) | 15% | Supported |
| H3 | 6.6% (5.7–7.5%) | 2% | Supported |

### 5.2 By size (km per day)

| Containers | Greedy | Clarke–Wright | Local search | Genetic |
|---|---|---|---|---|
| 50 | 195.2 | 150.8 | 164.8 | 150.4 |
| 100 | 305.7 | 243.0 | 269.4 | 249.5 |
| 150 | 415.7 | 326.1 | 366.3 | 347.6 |

Clarke–Wright is 3.7% shorter than the genetic algorithm over all sizes; the genetic algorithm wins only at 50 containers.

### 5.3 Sensitivity (saving against greedy; exploratory)

| Assumption changed | Local search | Genetic | Clarke–Wright |
|---|---|---|---|
| Truck 500 kg | 11.7% | 19.2% | 21.5% |
| Truck 1,200 kg | 13.3% | 17.7% | 19.5% |
| Light containers | 15.8% | 19.2% | 20.3% |
| Heavy containers | 12.9% | 18.7% | 20.1% |
| Recycling points only | 17.7% | 25.6% | 24.2% |
| Depot at the city edge | 7.3% | 11.6% | 12.2% |

### 5.4 Confusion matrices

Not used: the methods build routes and do not sort cases into classes. The measures are distance, time and the paired savings above.

## 6. Economic analysis

### 6.0 Cost to build the prototype

| Item | Cost |
|---|---|
| AI assistant: Claude Pro, paid by the author (as reported) | US$24 |
| Hosting (Vercel) and code storage (GitHub): nothing paid | US$0 |
| Software libraries and map data | no fee paid |
| Working hours (not priced) | About 13 hours (estimate) |

The working hours are an estimate reported on 28 November 2026; they were not timed.

### 6.1 District savings (model)

100 containers, three rounds a week, Clarke–Wright instead of greedy: 9,786 km, 6,850 L of diesel, 18.2 t of CO₂ and 198,308 MDL (about €9,866) a year. Inputs: 70 L per 100 km [8], 2.66 kg CO₂ per litre [9], diesel 25 MDL per litre, crew 120 MDL per hour, €1 = 20.1 MDL. Diesel price, crew cost and fuel use are assumptions.

### 6.2 Comparison with sensors

The route plan saves about €99 per container a year. A sensor price of €350 is a placeholder, not a quote, and gives a payback of 3.5 years from route order alone. Vendors claim 30–63% savings in their own case studies [10]; sensors also skip containers that are not full, which this study does not measure.

## 7. The platform

A web app in English, Romanian and Russian with a footprint calculator, product swaps, an ocean simulation, a 30-day challenge, a map, the route planner and a Research page.

## 8. Limitations

No real fill levels, fleet or depot; road times without traffic; only the order of visits is optimised. No formal user test or field test has been done.

**Informal peer check.** As reported by the team on 28 November 2026, the site was opened, tried and analysed by four other students of Liceul Teoretic „Orizont”, filiala Durlești, who are authors of the other projects in the group. The date, tasks, notes and measurements were not recorded, so no results are claimed. This is not a formal usability test. A protocol with blank record sheets for such a test is prepared in docs/USABILITY_TEST.md; it has not been run.

## 9. Responsible AI and privacy

Claude Code (Anthropic) wrote code, tests and document drafts, including the research code, in sessions where a classmate helping the author typed the prompts. Prompts and checks are in `docs/AI_USAGE.md`. The app keeps the user's data in their own browser. The author's own checks are listed in the logbook.

## 10. Conclusions

- All three registered claims reach their targets in this model.
- The simple Clarke–Wright method is shorter and much faster than the genetic algorithm.
- Real fill levels and a pilot are needed before any claim about a real fleet.

## References

1. UNEP. Drowning in Plastics: Marine Litter and Plastic Waste Vital Graphics. 2021.
2. Clarke G., Wright J.W. Scheduling of vehicles from a central depot to a number of delivery points. Operations Research 1964;12(4):568–581. doi:10.1287/opre.12.4.568
3. Croes G.A. A method for solving traveling-salesman problems. Operations Research 1958;6(6):791–812. doi:10.1287/opre.6.6.791
4. Prins C. A simple and effective evolutionary algorithm for the vehicle routing problem. Computers & Operations Research 2004;31(12):1985–2002. doi:10.1016/S0305-0548(03)00158-8
5. OpenStreetMap contributors. openstreetmap.org/copyright (ODbL), accessed 13 November 2026.
6. Luxen D., Vetter C. Real-time routing with OpenStreetMap data. Proc. 19th ACM SIGSPATIAL GIS 2011:513–516. doi:10.1145/2093973.2094062
7. Efron B., Tibshirani R.J. An Introduction to the Bootstrap. Chapman & Hall; 1993. doi:10.1201/9780429246593 (record of the CRC edition, dated 1994)
8. European Commission JRC. EU Green Best Practice: fuel consumption of waste-collection vehicles.
9. UK DEFRA. Greenhouse gas conversion factors for company reporting.
10. Sensoneo. Case studies on waste-collection route optimisation (vendor claims). sensoneo.com.

References 2, 3, 4, 6 and 7 were first written from memory. On 28 November 2026 their bibliographic details were checked against the Crossref records of the DOIs above; the full texts were not read in this check.
