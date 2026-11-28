# PlasticFree — 3-minute pitch and 7-minute Q&A

Speaker: Victor Mamaliga. This is a script to learn from, not to read out: say it in your own words and practise with a timer. Every number below is in `research/results/benchmark.json`, the abstract or the Research page; `research/docs.test.ts` fails if they drift apart. The algorithms are explained in plain words in `docs/DEFENCE_NOTES.md`: read it next to the code.

## The pitch (about 3 minutes, about 430 words)

**0:00 · The problem (25 s)**
"Only about 9% of all plastic ever made has been recycled. And recycling starts with a truck that has to empty containers all over the city. Which container the truck visits next decides how many kilometres it drives, how much diesel it burns and how much CO₂ it makes."

**0:25 · The tool (30 s)**
"PlasticFree started as a calculator, swaps, an ocean and a map. I turned the map into a route planner for Chișinău. It uses real container sites from OpenStreetMap and real road distances. You choose how many containers and how big the truck is, and four methods plan the day. Here is a day on the map, with the trips in different colours."

**0:55 · The question (35 s)**
"But I did not want to just say it works. I asked: does smarter planning beat the simple rule, always drive to the nearest container? I wrote three hypotheses and their targets before I computed a single route: local search at least 10% shorter, a genetic algorithm at least 15% shorter, and the genetic algorithm at least 2% better than local search. Then I ran 120 simulated days, 50, 100 and 150 containers, with four methods on exactly the same days."

**1:30 · The result (55 s)**
"All three hypotheses are supported. Local search shortens the routes by 12.7%, the genetic algorithm by 18.5%, and the genetic algorithm beats local search by 6.6%. But there is a surprise. A method from 1964, Clarke–Wright savings, is 21.5% shorter than greedy, 3.7% shorter than my genetic algorithm, and it needs 2 milliseconds instead of about a second. So the honest advice for a city is the simple method. And the saving shrinks to 12% if the depot is at the edge of the city instead of the centre."

**2:25 · The money (25 s)**
"For a district of 100 containers collected three times a week, the better plan saves about 9,800 kilometres, 18 tonnes of CO₂ and about 198,000 lei a year, with no hardware. A sensor in every container is a different product: it also skips containers that are not full. I could not find real prices, so the page lets you enter one."

**2:50 · Limits and AI (10 s)**
"The plastic amounts, the truck and the fuel price are assumptions: nobody has published how full the containers are. The next step is a pilot with the collection company. Claude Code helped me write the code; every prompt is in AI_USAGE.md."

### Demo steps

1. Open the live site, page *Routes*. Leave 40 containers and 800 kg. Press *Plan the routes*.
2. Read the table: distance, trips, fuel, CO₂, cost for the four methods. Say which is the shortest.
3. Click the buttons above the map to show the same day planned by each method.
4. Press *New random day* and plan again: the order of the methods can change.
5. Page *Research*: the three verdicts, the benchmark table and the money sliders.
6. Fallback if the site is slow: screenshots of steps 2–3.

## Varianta în română (aproximativ 3 minute)

**0:00 · Problema.** „Doar circa 9% din tot plasticul produs vreodată a fost reciclat. Iar reciclarea începe cu un camion care golește containerele din tot orașul. Ordinea în care le vizitează decide câți kilometri parcurge, câtă motorină arde și cât CO₂ emite.”

**0:25 · Unealta.** „PlasticFree a început ca un calculator, înlocuiri de produse, un ocean și o hartă. Harta a devenit un planificator de trasee pentru Chișinău, cu containere reale din OpenStreetMap și distanțe rutiere reale. Alegi numărul de containere și mărimea camionului, iar patru metode planifică ziua.”

**0:55 · Întrebarea.** „Planificarea mai deșteaptă bate regula simplă «mergi mereu la cel mai apropiat container»? Trei ipoteze au fost scrise înainte de a calcula vreun traseu: căutarea locală cu cel puțin 10% mai scurtă, algoritmul genetic cu cel puțin 15% și algoritmul genetic cu cel puțin 2% mai bun decât căutarea locală. Apoi 120 de zile simulate, cu 50, 100 și 150 de containere.”

**1:30 · Rezultatul.** „Toate cele trei ipoteze sunt confirmate: 12,7%, 18,5% și 6,6%. Dar există o surpriză: o metodă din 1964, Clarke–Wright, e cu 21,5% mai scurtă decât regula simplă, cu 3,7% mai scurtă decât algoritmul genetic și are nevoie de circa 2 milisecunde în loc de o secundă. Sfatul sincer pentru un oraș este metoda simplă. Dacă depoul e la marginea orașului, economia scade la circa 12%.”

**2:25 · Banii.** „Pentru un sector cu 100 de containere golite de trei ori pe săptămână, planul mai bun economisește circa 9.800 de kilometri, 18 tone de CO₂ și circa 198.000 de lei pe an, fără echipamente. Un senzor în fiecare container este un produs diferit. Nu am găsit prețuri reale, așa că pagina permite introducerea unuia.”

**2:50 · Limite și IA.** „Cantitatea de plastic, camionul și prețul motorinei sunt presupuneri: nimeni nu a publicat cât de pline sunt containerele. Pasul următor e un pilot cu firma de colectare. Claude Code a ajutat la scrierea codului; fiecare prompt este în AI_USAGE.md.”

## What did you do yourself? / Ce ai făcut tu?

Write only what is true, before the defense. / Scrie doar ce este adevărat, înainte de susținere.

- I opened, tried and analysed the sites of the other four authors (reported by the team on 28 November 2026). / Am deschis, am încercat și am analizat site-urile celorlalți patru autori.
- __________
- __________

## Questions and short answers (7 minutes)

Before you use any answer, read the code or the page it points to, so that it is true for you. More answers: `docs/DEFENCE_NOTES.md`, section 5.

1. **What problem do you solve?** A truck with limited capacity must collect plastic from many containers and return to the depot, driving as little as possible. It is the Capacitated Vehicle Routing Problem.
2. **Why not find the perfect route?** The number of possible plans explodes; for 100 containers no known method finds the perfect one quickly. Heuristics give good answers in milliseconds.
3. **How does greedy nearest-neighbour fail?** It takes the near containers first and has to cross the city at the end for the ones it left.
4. **What does 2-opt do?** If a route crosses itself, it reverses the stretch between the two crossing points; the route becomes shorter. Local search also relocates and swaps containers while the total gets shorter.
5. **How does your genetic algorithm work?** A chromosome is an order of all containers. `split` cuts it into trucks in the cheapest way within capacity. Each generation keeps the best two, and makes children by tournament selection, order crossover and mutation. 100 orders, 1,000 generations.
6. **Why is the genetic algorithm never worse than greedy?** The greedy order is in the first population and the best two are always kept.
7. **Why did Clarke–Wright beat your genetic algorithm?** It is a strong classical method, and a genetic algorithm starting from random orders needs many more generations on 100 containers. I did not tune it on the test instances; that would have been unfair.
8. **How do you know the code is right?** Tests: every solution visits each container once within capacity; `split` is checked against brute force on small cases; 2-opt fixes a crossing; local search never lengthens a plan.
9. **Where does the data come from?** OpenStreetMap through the Overpass API (396 container sites) and road distances from the OSRM routing engine; the raw files are in `research/data/`.
10. **Why are the distances real but the plastic amounts not?** Nobody has published how full the containers are. The amounts, the truck and the depot are assumptions, and the sensitivity table shows what changes if I change them.
11. **What is a pre-registration?** A text written before the experiment that fixes the hypotheses and the decision rule so nobody can move the goalposts after seeing the results. Mine is in `research/PREREGISTRATION.md`; the supervisor has not reviewed it yet.
12. **What is a bootstrap?** Redraw the 120 results with replacement 2,000 times and recompute the saving each time; the middle 95% of those values is the interval. It shows whether a difference could be luck.
13. **What is `mulberry32`?** A small random-number generator: it adds a constant to a 32-bit state and scrambles the bits with multiplications and shifts. Same text seed, same numbers, so anyone can rebuild the same 120 days.
14. **What are the weaknesses?** Assumed plastic amounts, no real fleet or depot, only the order of visits is optimised, free-flow road times.
15. **How is this different from commercial smart-waste platforms?** They put a sensor in every container and can skip containers that are not full yet; this tool needs no hardware but only changes the order. I could not find their prices, so the page has a price field to fill in.
16. **Where do the money numbers come from?** The kilometres are measured in the benchmark. Diesel price, crew cost and fuel use are assumptions (diesel caps reported in 2026 were between about 20 and 29 lei); the CO₂ factor is the UK DEFRA value for mineral diesel read through a data aggregator.
17. **Team roles?** I entered alone and the supervisor said that is fine. I carried both roles: Role A, tech and algorithms (the application, the solvers, the tests, the deployment), and Role B, research and economics (the hypotheses, the benchmark, the money model, the documents). *(If a teammate joins later, name who did what.)*
18. **Did you write the code yourself?** *(Be honest: say what you wrote and what Claude Code wrote, point to `docs/AI_USAGE.md`, and be ready to explain any function the jury opens. The supervisor asked you to write the research code step by step; read it, run it, change it, and note what you did in the logbook.)*
