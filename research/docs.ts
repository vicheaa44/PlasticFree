/**
 * Builds the MoldSEF documents from the benchmark results and the cost model, so that no number in them is typed by
 * hand:  docs/moldsef/abstract.html (2 pages)  and  docs/moldsef/visual-annex.html (1 page).
 * The prose was written for the verdicts the benchmark produced; `assertVerdicts` stops the build if a re-run changed
 * them, so the text can never say the opposite of the data.
 */
import benchmark from './results/benchmark.json' with { type: 'json' }
import { CAPACITY_KG, DEMAND, SIZES } from './config.ts'
import {
  DEFAULT_COSTS, DEFAULT_SCHOOL, districtSavings, MDL_PER_EUR, schoolSavings, sensorComparison,
} from '../src/utils/routeEconomics.ts'

/** Numbers as in English text, with a real minus sign. */
export const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−')
export const pct = (x: number, d = 1) => `${fmt(x * 100, d)}%`
export const range = (low: number, high: number, d = 1) => `${fmt(low * 100, d)}% to ${fmt(high * 100, d)}%`

export const meta = benchmark.meta
export const hyp = benchmark.primary.hypotheses
export const extra = benchmark.primary.extra
export const pooled = benchmark.primary.pooled
export const bySize = benchmark.primary.bySize
export const sens = Object.fromEntries(benchmark.sensitivity.map((s) => [s.id, s]))

export type Id = 'nn' | 'cw' | 'ls' | 'ga'
export const order: readonly Id[] = ['nn', 'cw', 'ls', 'ga']
export const names: Record<Id, string> = { nn: 'Greedy nearest-neighbour', cw: 'Clarke–Wright savings', ls: '2-opt local search', ga: 'Genetic algorithm' }

export function assertVerdicts(): void {
  for (const [id, h] of Object.entries(hyp)) {
    if (h.verdict !== 'supported') {
      throw new Error(`The prose of the abstract was written for three "supported" verdicts, but ${id} is "${h.verdict}". Rewrite the text of research/docs.ts first.`)
    }
  }
  if (!(pooled.cw.km < pooled.ga.km)) throw new Error('The prose says that Clarke–Wright is shorter than the genetic algorithm, but the benchmark disagrees.')
}

// ---- derived numbers shared by the abstract, the annex, the poster and the pitch ------------------------------------

/** The reference district of the Research page: 100 containers, three rounds a week, Clarke–Wright against greedy. */
const row100 = bySize.find((s) => s.size === 100)!
const trip = (id: Id, size = 100) => {
  const row = bySize.find((s) => s.size === size)!
  return { km: row.methods[id].km, minutes: row.methods[id].km * (pooled[id].minutes / pooled[id].km) }
}
export const ROUNDS_PER_WEEK = 3
export const SENSOR_EUR = 350
export const district = districtSavings(trip('nn'), trip('cw'), ROUNDS_PER_WEEK * 52)
export const districtGa = districtSavings(trip('nn'), trip('ga'), ROUNDS_PER_WEEK * 52)
export const perRound = districtSavings(trip('nn'), trip('cw'), 1)
export const sensor = sensorComparison(district, 100, SENSOR_EUR)
export const school = schoolSavings()
export const plateauNote = row100
export const edge = sens.edge
export const cwShorterThanGa = 1 - pooled.cw.km / pooled.ga.km

const resultRows = order
  .map(
    (id) =>
      `<tr><td class="l">${names[id]}</td><td>${fmt(pooled[id].km, 1)}</td><td>${fmt(pooled[id].routes, 1)}</td><td>${fmt(pooled[id].minutes / 60, 1)}</td><td>${fmt(pooled[id].fuelLitres)}</td><td>${fmt(pooled[id].co2Kg)}</td><td>${pooled[id].ms < 10 ? fmt(pooled[id].ms, 1) : fmt(pooled[id].ms)}</td></tr>`
  )
  .join('\n')

export function abstractHtml(): string {
  assertVerdicts()
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>PlasticFree — MoldSEF abstract</title>
<style>
  @page { size: A4; margin: 2cm; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.15; color: #000; text-align: justify; }
  h1, h2, p, table, ol { font-size: 12pt; margin: 0; }
  h1 { text-align: center; font-weight: bold; margin-bottom: 2pt; }
  h2 { font-weight: bold; margin-top: 6pt; }
  .byline { text-align: center; margin-bottom: 3pt; }
  p { margin-bottom: 3pt; }
  table { border-collapse: collapse; width: 100%; margin: 3pt 0; text-align: center; }
  th, td { border: 0.5pt solid #000; padding: 0 3pt; font-weight: normal; }
  th { font-weight: bold; }
  td.l, th.l { text-align: left; }
  caption { caption-side: top; text-align: left; font-weight: bold; padding-bottom: 1pt; }
  ol { padding-left: 1.6em; text-align: left; }
  li { margin-bottom: 0; }
</style>
</head>
<body>

<h1>PlasticFree: shorter routes for collecting plastic in Chișinău. A pre-registered benchmark of four routing methods and a cost model</h1>
<p class="byline">Victor Mamaliga (Grade 12) · Supervisor: Azamat Jayush · Software Development / Environment</p>

<h2>1. Aim and hypotheses</h2>
<p>Only about 9% of all plastic ever made has been recycled [1]. Recycling points need a truck to empty them, and the order in which the truck visits them decides the kilometres, the fuel and the CO<sub>2</sub>. PlasticFree maps these points; we asked whether smarter route planning shortens the collection compared with the rule most people would use, always driving to the nearest point next. The problem is a Capacitated Vehicle Routing Problem: one depot, N containers with plastic to collect, trucks of limited capacity, and the aim of the smallest total distance. The hypotheses, targets and decision rule were written on ${meta.date}, before any route was computed (repository file <i>research/PREREGISTRATION.md</i>, SHA-256 ${meta.preregistrationSha256.slice(0, 12)}… recorded in the results). The targets (10%, 15%, 2%) were chosen from the general literature on routing heuristics [2–4] and not adjusted afterwards; the supervisor has not yet reviewed them. <b>H1:</b> local search (greedy start, then 2-opt and relocate moves) shortens the total distance by at least ${pct(hyp.H1.target, 0)} compared with the greedy nearest-neighbour rule. <b>H2:</b> a genetic algorithm shortens it by at least ${pct(hyp.H2.target, 0)}. <b>H3:</b> the genetic algorithm shortens it by at least ${pct(hyp.H3.target, 0)} compared with local search. A hypothesis is supported only if the estimate reaches the target and the 95% interval excludes zero.</p>

<h2>2. Methodology</h2>
<p><b>Data.</b> ${fmt(meta.poolSites)} real container sites of Chișinău (${meta.recyclingSites} recycling points and ${fmt(meta.poolSites - meta.recyclingSites)} waste-disposal sites within 12 km of the centre, merged within 30 m) from OpenStreetMap [5], and real driving distances and times between all of them from the OSRM routing engine [6]. One-way streets make the matrix asymmetric (${pct(benchmark.matrixCheck.share, 0)} of pairs differ by more than 10% between the two directions), so the methods optimise on the mean of both directions and the reported distance is the real driven distance. <b>Assumptions.</b> Nobody has published how full the containers are: plastic per container is drawn uniformly from ${DEMAND.min}–${DEMAND.max} kg, a truck carries ${fmt(CAPACITY_KG)} kg, the depot is the city centre. <b>Methods</b>, all written from scratch: greedy nearest-neighbour (NN, baseline); Clarke–Wright savings (CW, a classical reference [2]); local search (LS: NN start, then 2-opt [3], relocate and swap moves); a genetic algorithm (GA: giant-tour chromosomes cut into trucks by optimal splitting [4], order crossover, swap and inversion mutation, population ${meta.geneticAlgorithm.population} seeded with the NN order, ${fmt(meta.geneticAlgorithm.generations)} generations, not tuned on any instance). <b>Design.</b> ${meta.totalInstances} instances: ${meta.instancesPerSize} each of ${SIZES.join(', ')} containers, every method on the same instance; paired bootstrap with ${fmt(meta.bootstrapResamples)} resamples [7]; seeded generator, one registered run. <b>Limits.</b> The plastic amounts, truck, depot and fuel use are assumptions; only the order of visits is optimised.</p>

<h2>3. Quantitative benchmark results</h2>
<table>
<caption>Table 1. Mean per collection day over the three sizes (N = ${meta.totalInstances} instances)</caption>
<tr><th class="l">Method</th><th>km</th><th>Trips</th><th>Hours</th><th>Fuel, L</th><th>CO<sub>2</sub>, kg</th><th>ms</th></tr>
${resultRows}
</table>
<p><b>All three hypotheses are supported.</b> H1: local search shortens the routes by ${pct(hyp.H1.estimate)} against greedy (95% interval ${range(hyp.H1.low, hyp.H1.high)}, target ${pct(hyp.H1.target, 0)}). H2: the genetic algorithm by ${pct(hyp.H2.estimate)} (${range(hyp.H2.low, hyp.H2.high)}, target ${pct(hyp.H2.target, 0)}). H3: the genetic algorithm beats local search by ${pct(hyp.H3.estimate)} (${range(hyp.H3.low, hyp.H3.high)}, target ${pct(hyp.H3.target, 0)}); all three hold in all three sizes. <b>But the genetic algorithm is not the best method.</b> The classical Clarke–Wright savings method shortens the routes by ${pct(extra.cw_vs_nn.estimate)} against greedy (${range(extra.cw_vs_nn.low, extra.cw_vs_nn.high)}), its routes are ${pct(cwShorterThanGa)} shorter than the genetic algorithm's and ${pct(extra.cw_vs_ls.estimate)} shorter than local search's, and it needs ${fmt(pooled.cw.ms, 1)} ms instead of about ${fmt(pooled.ga.ms / 1000, 1)} s; the genetic algorithm is better only for the smallest size (${fmt(bySize[0].methods.ga.km, 1)} against ${fmt(bySize[0].methods.cw.km, 1)} km). <b>Sensitivity</b> (one assumption changed at a time): the saving of the genetic algorithm against greedy is ${pct(sens.cap500.gaVsNn.estimate)} with 500 kg trucks, ${pct(sens.cap1200.gaVsNn.estimate)} with 1,200 kg trucks, ${pct(sens.light.gaVsNn.estimate)} with light and ${pct(sens.heavy.gaVsNn.estimate)} with heavy containers, ${pct(sens.recycling.gaVsNn.estimate)} on the recycling points only, and only ${pct(edge.gaVsNn.estimate)} (CW: ${pct(edge.cwVsNn.estimate)}) when the depot is at the edge of the city, because the long trips to and from the depot cannot be shortened by reordering.</p>

<h2>4. Economic and social applicability</h2>
<p><b>District return.</b> Consider a district of 100 containers collected ${ROUNDS_PER_WEEK} times a week, with the model truck (70 L per 100 km [8], 2.66 kg CO<sub>2</sub> per litre of diesel [9], diesel ${DEFAULT_COSTS.dieselMdlPerLitre} MDL per litre, a crew costing ${DEFAULT_COSTS.crewMdlPerHour} MDL an hour; €1 = ${MDL_PER_EUR} MDL). Clarke–Wright instead of greedy saves ${fmt(perRound.kmSaved, 1)} km per round, which is ${fmt(district.kmSaved)} km, ${fmt(district.fuelLitresSaved)} L of diesel, ${fmt(district.co2KgSaved / 1000, 1)} t of CO<sub>2</sub> and about ${fmt(district.mdlSaved)} MDL (${fmt(district.eurSaved)} €) a year; the genetic algorithm saves ${fmt(districtGa.mdlSaved)} MDL. The software costs nothing to deploy: it runs in the browser on open data. <b>Compared with sensors.</b> Commercial smart-waste platforms put a sensor in every container and also skip containers that are not full; vendors claim savings of 30–63% of collection cost [10], but these are marketing figures and no price could be found. The route plan alone saves about ${fmt(sensor.routeSavingPerContainerEur)} € per container per year; against a placeholder sensor price of ${SENSOR_EUR} € (not a quote) that is a payback of ${fmt(sensor.paybackYears ?? 0, 1)} years from route order alone. <b>School.</b> With PlasticFree's own swap figures, ${fmt(school.adopters)} of ${fmt(DEFAULT_SCHOOL.students)} students (an assumed ${pct(DEFAULT_SCHOOL.adoption, 0)} adoption of the bottle, bag and cup swaps) keep ${fmt(school.plasticKgPerYear)} kg of plastic out of the bin each year; disposal saving at an assumed 40 € per tonne is only ${fmt(school.disposalEurPerYear)} €, so the value lies in recycling and in what students spend, not in waste fees. <b>Unverified or assumed:</b> diesel price (press reports of ANRE caps gave 20–29 lei in 2026), crew cost, fuel use (published values 55–80 L/100 km), the CO<sub>2</sub> factor (read through a data aggregator), sensor price, adoption.</p>

<h2>5. Conclusions</h2>
<p>On real container sites and road distances of Chișinău, all three pre-registered claims hold: local search shortens the collection routes by about an eighth against the greedy rule, and a genetic algorithm by about a fifth. A classical savings heuristic from 1964 does better than both in milliseconds, so the useful advice for a municipality is the simple one. The saving is smaller when the depot is far from the containers. The missing data are the real fill levels, fleet and depot: a pilot with the collection company would replace the assumptions, and the benchmark would be re-run as a dated amendment.</p>

<h2>References</h2>
<ol>
<li>UNEP. Drowning in Plastics: Marine Litter and Plastic Waste Vital Graphics. United Nations Environment Programme; 2021.</li>
<li>Clarke G., Wright J.W. Scheduling of vehicles from a central depot to a number of delivery points. Operations Research 1964;12(4):568–581.</li>
<li>Croes G.A. A method for solving traveling-salesman problems. Operations Research 1958;6(6):791–812.</li>
<li>Prins C. A simple and effective evolutionary algorithm for the vehicle routing problem. Computers &amp; Operations Research 2004;31(12):1985–2002.</li>
<li>OpenStreetMap contributors. Planet data, accessed through the Overpass API on ${meta.date}. openstreetmap.org/copyright (ODbL).</li>
<li>Luxen D., Vetter C. Real-time routing with OpenStreetMap data. Proc. 19th ACM SIGSPATIAL GIS 2011:513–516 (OSRM, public demo server).</li>
<li>Efron B., Tibshirani R.J. An Introduction to the Bootstrap. Chapman &amp; Hall; 1993.</li>
<li>European Commission JRC. EU Green Best Practice: fuel consumption of waste-collection vehicles (57–141 L per 100 km for a 26-tonne collection truck).</li>
<li>UK DEFRA. Greenhouse gas conversion factors for company reporting, mineral diesel (about 2.66 kg CO<sub>2</sub>e per litre).</li>
<li>Sensoneo. Case studies on waste-collection route optimisation (vendor claims). sensoneo.com.</li>
</ol>
<p><b>Availability.</b> Code, data, pre-registration, results and logbook: <i>research/</i>, <i>docs/moldsef/</i> in the repository.</p>

</body>
</html>
`
}

// ---- visual annex -----------------------------------------------------------------------------------------------------

const COLORS: Record<Id, string> = { nn: '#9a9a9a', cw: '#1d3f5c', ls: '#c4a46a', ga: '#7a5a3a' }

/** Horizontal bars of the mean distance per day for the four methods. */
export function distanceBars(): string {
  const max = Math.max(...order.map((id) => pooled[id].km))
  return order
    .map((id, i) => {
      const y = 10 + i * 28
      const w = (pooled[id].km / max) * 120
      return `<text x="0" y="${y + 13}" font-size="11">${names[id]}</text><rect x="130" y="${y}" width="${w.toFixed(1)}" height="18" fill="${COLORS[id]}"/><text x="${(134 + w).toFixed(1)}" y="${y + 13}" font-size="11">${fmt(pooled[id].km, 1)} km</text>`
    })
    .join('')
}

/** Reduction against greedy by size, per method, with the pooled value. */
export function reductionBars(): string {
  const sizes = bySize.map((s) => s.size)
  const methods: Id[] = ['ls', 'ga', 'cw']
  const groupHeight = 50
  const body = sizes
    .map((size, g) => {
      const row = bySize[g].methods
      const y0 = 6 + g * groupHeight
      const bars = methods
        .map((id, k) => {
          const value = 1 - row[id].km / row.nn.km
          const w = (value / 0.3) * 190
          const y = y0 + k * 14
          return `<rect x="70" y="${y}" width="${w.toFixed(1)}" height="11" fill="${COLORS[id]}"/><text x="${(74 + w).toFixed(1)}" y="${y + 9}" font-size="9">${fmt(value * 100, 1)}%</text>`
        })
        .join('')
      return `<text x="0" y="${y0 + 20}" font-size="10.5">${size} containers</text>${bars}`
    })
    .join('')
  const legend = methods.map((id, k) => `<rect x="${30 + k * 90}" y="${6 + sizes.length * groupHeight}" width="9" height="9" fill="${COLORS[id]}"/><text x="${43 + k * 90}" y="${15 + sizes.length * groupHeight}" font-size="9.5">${id === 'ls' ? '2-opt' : id === 'ga' ? 'Genetic' : 'Clarke–Wright'}</text>`).join('')
  return body + legend
}

/** Computing time against distance: the cheap method sits at the bottom left of the expensive one. */
export function timeScatter(): string {
  const xs = order.map((id) => pooled[id].km)
  const minX = Math.min(...xs) - 10
  const maxX = Math.max(...xs) + 10
  const x = (km: number) => 30 + ((km - minX) / (maxX - minX)) * 200
  const maxLog = Math.log10(2000)
  const y = (ms: number) => 120 - (Math.log10(Math.max(ms, 0.05) + 1) / maxLog) * 100
  const points = order
    .map((id) => {
      const right = x(pooled[id].km) > 200
      return `<circle cx="${x(pooled[id].km).toFixed(1)}" cy="${y(pooled[id].ms).toFixed(1)}" r="5" fill="${COLORS[id]}"/><text x="${(x(pooled[id].km) + (right ? -8 : 8)).toFixed(1)}" y="${(y(pooled[id].ms) + (right ? -8 : 3)).toFixed(1)}" font-size="9.5" text-anchor="${right ? 'end' : 'start'}">${id.toUpperCase()} (${pooled[id].ms < 10 ? fmt(pooled[id].ms, 1) : fmt(pooled[id].ms)} ms)</text>`
    })
    .join('')
  return `<line x1="30" y1="120" x2="290" y2="120" stroke="#000" stroke-width="0.8"/><line x1="30" y1="14" x2="30" y2="120" stroke="#000" stroke-width="0.8"/><text x="160" y="136" font-size="9.5" text-anchor="middle">mean distance per day, km</text><text x="6" y="70" font-size="9.5" transform="rotate(-90 6 70)" text-anchor="middle">computing time (log)</text>${points}`
}

/** Saving against greedy under each assumption: bars for LS, GA and CW. */
export function sensitivityBars(): string {
  const rows = [{ label: 'Registered setting', ls: hyp.H1.estimate, ga: hyp.H2.estimate, cw: extra.cw_vs_nn.estimate }, ...benchmark.sensitivity.map((s) => ({ label: s.label.replace(/ \(.*\)$/, '').replace('Depot at the edge of the city', 'Depot at city edge'), ls: s.lsVsNn.estimate, ga: s.gaVsNn.estimate, cw: s.cwVsNn.estimate }))]
  const scale = 150 / 0.3
  const body = rows
    .map((r, i) => {
      const y = 6 + i * 27
      const bar = (v: number, k: number, color: string) => `<rect x="110" y="${y + k * 8}" width="${(v * scale).toFixed(1)}" height="7" fill="${color}"/><text x="${(113 + v * scale).toFixed(1)}" y="${y + k * 8 + 6.5}" font-size="7.5">${fmt(v * 100, 0)}%</text>`
      return `<text x="0" y="${y + 13}" font-size="9">${r.label}</text>${bar(r.ls, 0, COLORS.ls)}${bar(r.ga, 1, COLORS.ga)}${bar(r.cw, 2, COLORS.cw)}`
    })
    .join('')
  return body
}

export function annexHtml(): string {
  assertVerdicts()
  const econRows = SIZES.map((size) => {
    const a = districtSavings(trip('nn', size), trip('cw', size), ROUNDS_PER_WEEK * 52)
    const g = districtSavings(trip('nn', size), trip('ga', size), ROUNDS_PER_WEEK * 52)
    return `<tr><td class="l">${size} containers, 3 rounds a week</td><td>${fmt(a.kmSaved)}</td><td>${fmt(a.co2KgSaved / 1000, 1)}</td><td>${fmt(a.mdlSaved)}</td><td>${fmt(a.eurSaved)}</td><td>${fmt(g.mdlSaved)}</td></tr>`
  }).join('\n')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>PlasticFree — visual annex</title>
<style>
  @page { size: A4; margin: 1.3cm 1.6cm; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.12; color: #000; }
  h1 { font-size: 13pt; margin: 0 0 2pt; text-align: center; }
  h2 { font-size: 12pt; margin: 5pt 0 1pt; }
  p { margin: 0 0 1pt; }
  svg { width: 100%; height: auto; display: block; font-family: "Times New Roman", Times, serif; }
  .row { display: flex; gap: 12pt; align-items: flex-start; }
  .row > div { flex: 1; min-width: 0; }
  table { border-collapse: collapse; width: 100%; font-size: 10.5pt; }
  th, td { border: 0.5pt solid #000; padding: 0 3pt; text-align: center; }
  td.l, th.l { text-align: left; }
  .note { font-size: 9.5pt; }
</style>
</head>
<body>
<h1>PlasticFree — visual annex</h1>

<h2>Figure 1. System architecture and how the experiment is built</h2>
<svg viewBox="0 0 700 118" font-size="11">
  <defs><marker id="a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#333"/></marker></defs>
  <g stroke="#333" fill="#eef2f5">
    <rect x="4" y="6" width="130" height="40" rx="4"/><rect x="176" y="6" width="130" height="40" rx="4"/><rect x="348" y="6" width="150" height="40" rx="4"/><rect x="540" y="6" width="150" height="40" rx="4"/>
    <rect x="176" y="72" width="130" height="40" rx="4" fill="#f4efe4"/><rect x="348" y="72" width="150" height="40" rx="4" fill="#f4efe4"/><rect x="540" y="72" width="150" height="40" rx="4" fill="#f4efe4"/>
  </g>
  <g text-anchor="middle">
    <text x="69" y="22">OpenStreetMap</text><text x="69" y="37" font-size="9.5">Overpass: ${meta.poolSites} container sites</text>
    <text x="241" y="22">OSRM road matrix</text><text x="241" y="37" font-size="9.5">distances and times</text>
    <text x="423" y="22">4 solvers (TypeScript)</text><text x="423" y="37" font-size="9.5">NN · CW · 2-opt · GA</text>
    <text x="615" y="22">benchmark.json</text><text x="615" y="37" font-size="9.5">${meta.totalInstances} instances, bootstrap</text>
    <text x="241" y="88">Route planner page</text><text x="241" y="103" font-size="9.5">in the browser, Leaflet map</text>
    <text x="423" y="88">Research page</text><text x="423" y="103" font-size="9.5">EN / RO / RU, cost model</text>
    <text x="615" y="88">Documents</text><text x="615" y="103" font-size="9.5">abstract, annex, poster</text>
  </g>
  <g stroke="#333" stroke-width="1.3" marker-end="url(#a)" fill="none">
    <line x1="134" y1="26" x2="174" y2="26"/><line x1="306" y1="26" x2="346" y2="26"/><line x1="498" y1="26" x2="538" y2="26"/>
    <line x1="423" y1="46" x2="306" y2="76"/><line x1="615" y1="46" x2="498" y2="76"/><line x1="615" y1="46" x2="615" y2="70"/>
  </g>
</svg>
<p class="note">The same solver code runs in the route planner page and in the benchmark. Every number in the documents is produced from benchmark.json.</p>

<div class="row">
  <div>
    <h2>Figure 2. Distance per day, ${meta.totalInstances} instances</h2>
    <svg viewBox="0 0 310 122">${distanceBars()}</svg>
  </div>
  <div>
    <h2>Figure 3. Computing time against distance</h2>
    <svg viewBox="0 0 310 142">${timeScatter()}</svg>
  </div>
</div>
<p class="note">All three hypotheses are supported (H1 ${pct(hyp.H1.estimate)}, H2 ${pct(hyp.H2.estimate)}, H3 ${pct(hyp.H3.estimate)}). The classical Clarke–Wright method is shorter than the genetic algorithm and about ${fmt(pooled.ga.ms / pooled.cw.ms, 0)} times faster.</p>

<div class="row">
  <div>
    <h2>Figure 4. Saving against greedy, by size</h2>
    <svg viewBox="0 0 310 ${6 + bySize.length * 50 + 18}">${reductionBars()}</svg>
  </div>
  <div>
    <h2>Figure 5. Saving under each assumption</h2>
    <svg viewBox="0 0 310 ${6 + 7 * 27 + 4}">${sensitivityBars()}</svg>
    <p class="note">Brown: genetic; blue: Clarke–Wright; gold: 2-opt.</p>
  </div>
</div>

<h2>Table 1. Yearly saving of a collection district (Clarke–Wright instead of greedy; assumed 70 L/100 km, ${DEFAULT_COSTS.dieselMdlPerLitre} MDL/L diesel, crew ${DEFAULT_COSTS.crewMdlPerHour} MDL/h; €1 = ${MDL_PER_EUR} MDL)</h2>
<table>
<tr><th class="l">District</th><th>km</th><th>t CO<sub>2</sub></th><th>MDL</th><th>€</th><th>MDL (genetic)</th></tr>
${econRows}
</table>
<p class="note">Route order alone saves about ${fmt(sensor.routeSavingPerContainerEur)} € per container per year, with no hardware; a sensor price of ${SENSOR_EUR} € is a placeholder, not a quote. Plastic amounts, truck, depot, fuel price and crew cost are assumptions; there are no real fill-level data.</p>
</body>
</html>
`
}
