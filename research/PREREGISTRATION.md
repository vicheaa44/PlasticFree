# Pre-registration: plastic collection routes in Chișinău

**Status: DRAFT for the weekly standup.** Written on **2026-11-13**, **before** any solver was written and before any route was computed. The supervisor asked to review the hypothesis before the benchmark code is written; if the supervisor changes anything, the change is made here as a dated amendment *before* the registered run, never after it.

## Question

PlasticFree's map shows where the recycling points are. A municipality, or a school running its own collection, still has to decide **in which order a truck visits them**. Does a smarter route-planning method cut the distance, fuel and CO₂ compared with the simple rule most people would use ("always drive to the nearest point next")?

## The problem being solved (a Capacitated Vehicle Routing Problem, CVRP)

* One **depot**, where trucks start and finish.
* **N collection points** (real recycling points of Chișinău). Each has some plastic waiting, in kg.
* Every truck has a **capacity** in kg. When it is full it must go back to the depot, then start a new route.
* **Goal:** visit every point once, with the **smallest total distance driven**.

## Hypotheses

| Id | Statement | Target |
|---|---|---|
| **H1** | A local-search method (nearest-neighbour start, then 2-opt and relocate moves) reduces the total route distance **relative to the greedy nearest-neighbour rule** by at least | **10%** |
| **H2** | A genetic algorithm reduces the total route distance relative to the greedy nearest-neighbour rule by at least | **15%** |
| **H3** | The genetic algorithm reduces the total route distance **relative to the local-search method** by at least | **2%** |

The targets were chosen **before any run**, from the general literature on heuristics for routing problems (greedy nearest-neighbour routes are typically 20–25% longer than the best known; local search closes much of that gap). They are not tuned. H3 asks whether the more expensive genetic algorithm is worth its extra computing time. The three methods are explained in plain words in `docs/DEFENCE_NOTES.md`.

## Methods compared

| Id | Method |
|---|---|
| **NN** | Greedy nearest-neighbour: from the current position drive to the nearest unvisited point that still fits in the truck; when none fits, return to the depot and start a new route (**baseline**) |
| **CW** | Clarke–Wright savings, a classical constructive heuristic (**reference**, not part of any hypothesis) |
| **LS** | NN routes improved by local search: 2-opt inside each route and relocate/swap moves between routes, repeated until no move shortens the total (**the "2-opt" method of H1**) |
| **GA** | Genetic algorithm: a chromosome is an order of all points ("giant tour"), cut into capacity-feasible routes by an optimal split; order crossover, swap and inversion mutation, tournament selection (size 3), elitism (best 2 kept). Population 100 (the NN order plus 99 random orders), 1,000 generations, crossover probability 0.9, mutation probability 0.3. Because the NN order is in the starting population and the best 2 are kept, the GA can never end worse than NN. **Not tuned on any test instance** |

All four are written from scratch in TypeScript (`research/solvers/`).

## Data

| | |
|---|---|
| Points | The **container sites** of Chișinău: every `amenity=recycling` and `amenity=waste_disposal` element returned by the Overpass API within **12 km** of the centre (47.0105 N, 28.8638 E) on the download date (OpenStreetMap contributors, ODbL). The file is committed (`research/data/sites.json`). *Why both kinds:* on 2026-11-13 OpenStreetMap has only 121 recycling points within 12 km (144 within 20 km), too few for instances of 150 distinct points, and 359 waste-disposal container sites. A municipal collection route visits all container sites; the plastic waiting at each is the assumed demand. Sites within 30 m of one already kept (recycling points are kept first) are merged into one stop, which leaves **396 sites, 118 of them recycling points**. **These choices were made after counting points and before any route was computed.** The recycling-only pool is used in one sensitivity run (N = 50) |
| Distances and times | Real driving distances (m) and durations (s) between all pairs of points and the depot from the OSRM routing engine's public demo server (OpenStreetMap road network), stored in `research/data/matrix.json` |
| Depot | A fixed point at the centre of Chișinău (an assumption: a real depot would be elsewhere) |
| Plastic at each point | **Assumed**, not measured: whole kg drawn uniformly from 20 to 120 |
| Truck capacity | **Assumed**: 800 kg of plastic |
| Fuel and CO₂ | **Assumed**: 70 L per 100 km (published values for urban refuse trucks lie between about 55 and 80 L/100 km); 2.66 kg CO₂ per litre of diesel (UK DEFRA factor for mineral diesel, read through a data aggregator, to be checked against the official workbook) |

**There is no real information about how full the containers are**, nor about the real fleet or depot of Chișinău. Demand, capacity, depot and fuel use are assumptions, and every result is a statement about *this model*, not a measurement of a real fleet.

## Design

* **Instances.** An instance is **N** points drawn at random without replacement from the pool, each with a random demand, solved by all four methods. Sizes **N = 50, 100 and 150**, **40 instances of each size = 120 instances** (the requirement is N ≥ 100 runs). The instance seed is `pf|v1|N|i`.
* **Objective for the optimisation.** Total distance on the *symmetrised* matrix (the mean of the two directions) so that the standard 2-opt move is exact. **The reported distance is the real driven distance** of the produced routes on the original, asymmetric matrix (one-way streets).
* **Metrics.** Total distance (km, primary), number of routes, driving time (min), fuel (L) and CO₂ (kg) derived from the distance, computing time (ms).
* **Pooling.** The pooled value of a method is the equal-weight mean of its three size means. Relative reduction = 1 − pooled(method) / pooled(baseline).
* **Uncertainty.** 95% paired bootstrap interval (2,000 resamples of the instances within each size; seed `pf|boot|v1`).
* **The GA is stochastic.** One run per instance, with a seed derived from the instance seed.

## Decision rule

| Outcome | Condition |
|---|---|
| **Supported** | point estimate ≥ target **and** interval lower bound > 0 |
| **Partially supported** | interval lower bound > 0, but point estimate < target |
| **Not supported** | otherwise |

## Reported but not part of the decision rule

1. Clarke–Wright against NN, and against LS and GA.
2. Results by size, and the computing time of every method.
3. Sensitivity (one assumption changed at a time): capacity 500 kg and 1,200 kg; demand 10–60 kg and 40–200 kg; the recycling-only pool (N = 50, 40 instances); a depot at the edge of the city (a fixed point chosen now: 47.0500 N, 28.7600 E).
4. A check of the matrix: share of pairs where the two directions differ by more than 10%.

## Economics (no hypothesis test)

Built on the same results: fuel, CO₂ and money saved per year by a collection district; a comparison with commercial smart-waste platforms (sensor in every container); and the plastic and money saved by a 1,000-student school that uses PlasticFree's own swaps. Every price and rate is listed with its source or marked as an assumption. See `src/utils/economics.ts` and the Research page.

## What this study cannot show

* How full real containers are, what a real Chișinău truck carries, where the real depot is, or the real working rules of the collection company.
* Savings of **sensor-based** platforms, which also skip containers that are not full; this study only changes the *order* of visits.
* Anything about cities other than Chișinău.

## Process commitments

* Solvers are debugged with a different seed prefix (`dev|`) and few instances; those numbers are discarded and no registered setting is changed because of them.
* The registered run is made once. If a bug is found afterwards, it is fixed and the run is repeated with the same settings, and the logbook says so.
* Anything learned later is added as a dated amendment, never by editing this file.

## Amendment 1 (2026-11-13, before any benchmark run)

Two details the first version left open, fixed now **before any route was computed and before the registered run**:

* The one-at-a-time sensitivity runs use **N = 100 points and 40 instances each**, except the recycling-only run (N = 50, 40 instances, drawn from the 118 recycling points). Each variation changes one assumption and keeps the other registered settings.
* The edge depot (47.0500 N, 28.7600 E) has its own road distances to and from every site (`research/data/edge-depot.json`, from the same OSRM server); the rest of the matrix is unchanged.
