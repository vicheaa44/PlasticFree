# Research plan — PlasticFree

**Author:** Victor MAMALIGA, Grade 12 · **Institution:** Liceul Teoretic „Orizont”, filiala Durlești · **Supervisor:** Azamat Jauysh · **Category:** III. Information Technology

> Written on 2026-11-28 for the competition folder. The binding plan is `research/PREREGISTRATION.md`, committed on 2026-11-13 before any solver was written. Nothing here changes it. The supervisor has not yet reviewed the hypotheses.

## 1. Problem and research question

A truck collects plastic from many containers and returns to a depot. Does a smarter route-planning method cut the distance, fuel and CO₂ compared with the rule "always drive to the nearest point next"?

## 2. Hypotheses

- **H1.** Local search (greedy start, then 2-opt and relocate moves) shortens the total distance by at least 10% against the greedy nearest-neighbour rule.
- **H2.** A genetic algorithm shortens it by at least 15% against the greedy rule.
- **H3.** The genetic algorithm shortens it by at least 2% against local search.

A hypothesis is supported if the estimate reaches the target and the 95% interval is above zero; partially supported if only the interval is above zero; otherwise not supported.

## 3. Variables

| Type | Variables |
|---|---|
| Independent | Method: greedy, Clarke–Wright (reference), local search, genetic algorithm |
| Dependent | Distance in km; trips, hours, fuel, CO₂ and computing time |
| Controlled | The same instances, road matrix and seeds for every method |
| Changed one at a time | Truck capacity, plastic per container, set of sites, depot position |

## 4. Materials

396 container sites of Chișinău from OpenStreetMap; road distances and times from the OSRM demo server; four solvers written in TypeScript. No hardware. The plastic amounts, truck, depot and fuel use are assumptions.

## 5. Procedure

1. Commit the pre-registration.
2. Download the sites and the road matrix.
3. Write and test the solvers; debug with other seeds and discard those numbers.
4. Run the registered benchmark once: 40 instances each of 50, 100 and 150 containers.
5. Run the sensitivity checks of Amendment 1.
6. Report the verdicts as computed.

## 6. Data analysis

Paired bootstrap with 2,000 resamples within each size; 95% percentile intervals.

## 7. Risks, ethics and limitations

No real fill levels, fleet or depot. Only the order of visits is optimised. No personal data. OpenStreetMap data are used under the ODbL.

## 8. Timeline

| Date | Step |
|---|---|
| 2026-10-21 | Web application |
| 2026-11-13 | Pre-registration, data, solvers, benchmark, cost model, documents |
| 2026-11-28 | Documents adapted to the track templates |
| Next | Review of the hypotheses with the supervisor; real fill levels; a pilot |

## 9. Bibliography

1. Clarke G., Wright J.W. Operations Research 1964;12(4):568–581.
2. Croes G.A. Operations Research 1958;6(6):791–812.
3. Prins C. Computers & Operations Research 2004;31(12):1985–2002.
4. Luxen D., Vetter C. Proc. 19th ACM SIGSPATIAL GIS 2011:513–516.
5. OpenStreetMap contributors. openstreetmap.org/copyright (ODbL).
