# Defence notes: the route planner, in plain words

For the 7-minute questions of the jury. The supervisor wants you to own every algorithm, so this file explains each one in everyday words, points to the exact file, and lists the questions you are likely to get. **Read the code next to this file and run it yourself** (`npm test`, `node research/benchmark.ts --dev`): an explanation you have not tried will not survive a follow-up question.

## 1. The problem in one minute

A truck has to collect plastic from many containers around Chișinău and come back to the depot. The truck can carry only so much (800 kg in the model). So the plan has two parts: **which containers go on the same trip**, and **in which order the truck visits them**. A bad plan means more kilometres, more diesel, more CO₂ and more driver hours. This is a famous problem called the **Capacitated Vehicle Routing Problem (CVRP)**.

No computer can find the perfect answer quickly for 100 or 150 containers, so everyone uses **heuristics**: clever rules that find a good, not perfect, answer fast. The project compares four of them.

## 2. The four methods

### NN: greedy nearest-neighbour (`src/utils/routing/nearestNeighbour.ts`)
"Always go to the closest container you have not visited, if its plastic still fits in the truck. If nothing fits, go home and send the next truck." Easy to explain, easy to code, and usually **not good**: it rushes to the near containers first and, at the end, has to cross the whole city to reach the ones it skipped. It is the **baseline** that the others must beat.

### CW: Clarke–Wright savings (`savings.ts`), the reference
Start with one truck per container (a star: depot → container → depot). If two containers *i* and *j* share a trip, the truck saves one round trip to the depot. The saving is `d(depot,i) + d(depot,j) − d(i,j)`. Sort all pairs by saving, biggest first, and join them whenever the trip stays within capacity. A classic from 1964 and still hard to beat.

### LS: local search, "2-opt" (`localSearch.ts`)
Take the NN plan and keep improving it with small changes until nothing helps:
1. **2-opt:** if the route crosses itself, reverse the stretch between the two crossing points; that uncrosses it and makes it shorter.
2. **Relocate:** move one container to another position or another truck, if that makes the total shorter and the truck is not overloaded.
3. **Swap:** exchange two containers between two trucks.
A change is made only if it **strictly shortens** the total, so the process must end.

### GA: genetic algorithm (`genetic.ts`)
Imitates evolution.
* A **chromosome** is just an **order of all the containers** (a "giant tour").
* To judge an order we cut it into trucks in the cheapest way that respects capacity (`split`, a small dynamic-programming routine: "best[j] = the cheapest way to serve the first j containers"). The cost of that cut is the order's **fitness**.
* Start with 100 orders: the NN order and 99 random ones.
* Each generation: keep the best 2 (**elitism**); make the rest from children: pick two parents by **tournament** (take 3 random orders, the best of them wins), combine them with **order crossover** (keep a stretch of one parent, fill the rest in the other parent's order), and with probability 0.3 **mutate** (swap two containers or reverse a stretch).
* Repeat 1,000 generations; return the best order, cut into trucks.
Because the NN order is in the first population and the best are always kept, the GA can **never end worse than NN**.

## 3. How the experiment is made fair (`research/benchmark.ts`)

* **Real data.** 396 real container sites of Chișinău from OpenStreetMap and **real road distances** from the OSRM routing engine (`research/data/`). Not straight lines.
* **Same problems for every method.** An *instance* is N random sites with random plastic amounts; all four methods solve the same instance.
* **N ≥ 100 runs.** 40 instances for each of 3 sizes (50, 100, 150 containers) = 120 instances.
* **Seeded randomness.** `random.ts` holds `seededRandom` (mulberry32): a tiny generator that gives the same "random" numbers for the same text seed, so anybody can rebuild the exact same 120 instances. The text seed (for example `pf|v1|50|7`) is turned into a number by the FNV-1a hash.
* **Hypotheses written first.** `research/PREREGISTRATION.md` says what would count as success **before** any run; the targets were never changed after seeing results.
* **Uncertainty.** A *bootstrap*: redraw the 120 results with replacement 2,000 times, recompute the improvement each time; the middle 95% of those values is the interval. It tells whether a difference could be luck.
* **One-way streets.** The road matrix is not symmetric (A→B ≠ B→A). The methods work on the average of both directions (so 2-opt is exact) but **the reported distance is the real driven distance**.

## 4. Where the numbers are assumptions

* How many kg are in each container (20–120 kg), the truck capacity (800 kg), the depot (the city centre), the fuel use (70 L per 100 km), the diesel price, the crew cost.
* There is **no information** about how full real containers are. A real system would measure that.
* The study changes only the **order** of visits. A sensor-based platform also skips containers that are not full, which this study does not model.

## 5. Questions you may get

1. **What is the problem you solve?** (Section 1.)
2. **Why not find the perfect route?** The number of possible plans explodes; for 100 containers no known method finds the perfect one quickly. Heuristics give good answers in milliseconds.
3. **How does nearest-neighbour fail?** It leaves far containers for the end. (Section 2.)
4. **What does 2-opt do?** Reverses a stretch of the route to remove a crossing; the total gets shorter.
5. **Why does local search stop?** Each change strictly shortens the total and there is a finite number of plans.
6. **How does your genetic algorithm judge an order?** By cutting it into trucks with `split` and adding up the distance.
7. **What is order crossover and why not simply swap halves?** Halves of two orders would repeat or lose containers. Order crossover keeps a stretch of one parent and fills the rest in the other's order, so every container appears exactly once.
8. **Why is the GA never worse than NN?** The NN order is in the starting population and the 2 best are always kept.
9. **How do you know your code is right?** Tests: every solution visits each container once and respects capacity; `split` is checked against brute force on small cases; 2-opt fixes a crossing; local search never lengthens a plan. `npm test`.
10. **Where does the data come from?** OpenStreetMap (ODbL) and the OSRM demo server; the raw downloads are in `research/data/`.
11. **What is a pre-registration?** A text written before the experiment that fixes the hypotheses and the decision rule so that nobody (including me) can move the goalposts after seeing the results.
12. **What did the results show?** See the Research page and `research/results/benchmark.json`; say the verdicts in the words of the pre-registration, including the ones that did not reach the target.
13. **What is `mulberry32`?** A small random-number generator: it adds a constant to a 32-bit state and scrambles the bits with multiplications and shifts. Same seed, same numbers.
14. **What is a bootstrap?** (Section 3.)
15. **What are the weaknesses?** Section 4: assumed amounts and truck, no real fleet data, only the order of visits is optimised.
16. **How much money and CO₂ does it save?** Use the numbers of the Research page; say clearly which inputs are assumptions (diesel price, crew cost, fuel use).
17. **How is this different from commercial smart-waste platforms?** They put a sensor in every container and can skip containers that are not full yet; this tool needs no hardware, but it only changes the order of visits. The page lets you compare with the price of a sensor; their real prices could not be found.
18. **Did you write the code yourself?** Say honestly what you wrote and what the AI assistant wrote, and point to `docs/AI_USAGE.md`. Be ready to explain any function the jury opens.
