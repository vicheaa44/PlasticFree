/**
 * Builds docs/poster/poster-A0.html: an A0 vertical poster (841 x 1189 mm) from the same data as the abstract.
 *
 *   node research/makePoster.ts
 *   chrome --headless --no-pdf-header-footer --print-to-pdf=docs/poster/poster-A0.pdf file:///.../docs/poster/poster-A0.html
 *
 * The two QR codes are the SVG files docs/poster/qr-site.svg and qr-code.svg, inlined into the poster.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { CAPACITY_KG, DEMAND } from './config.ts'
import {
  assertVerdicts, bySize, cwShorterThanGa, distanceBars, district, edge, extra, fmt, hyp, meta, names, order, pct, pooled, range, reductionBars,
  ROUNDS_PER_WEEK, school, sensor, SENSOR_EUR, sensitivityBars, timeScatter,
} from './docs.ts'
import { DEFAULT_COSTS, DEFAULT_SCHOOL } from '../src/utils/routeEconomics.ts'

assertVerdicts()

const OUT = fileURLToPath(new URL('../docs/poster/poster-A0.html', import.meta.url))
const qr = async (name: string) => (await readFile(new URL(`../docs/poster/${name}.svg`, import.meta.url), 'utf8')).replace(/^<\?xml[^>]*>/, '')
const qrSite = await qr('qr-site')
const qrCode = await qr('qr-code')

const rows = order
  .map((id) => `<tr><td class="l">${names[id]}</td><td>${fmt(pooled[id].km, 1)}</td><td>${fmt(pooled[id].co2Kg)}</td><td>${pooled[id].ms < 10 ? fmt(pooled[id].ms, 1) : fmt(pooled[id].ms)}</td></tr>`)
  .join('')

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>PlasticFree — poster A0</title>
<style>
  @page { size: 841mm 1189mm; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { width: 841mm; height: 1189mm; font-family: Arial, Helvetica, sans-serif; font-size: 41pt; line-height: 1.22; color: #0b1220; background: #fff; position: relative; overflow: hidden; }
  header { background: #000; color: #fff; padding: 30mm 40mm 24mm; }
  header h1 { font-size: 88pt; line-height: 1.05; margin: 0; }
  header p { font-size: 36pt; margin: 10mm 0 0; color: #9ec2ff; }
  .band { display: flex; gap: 20mm; padding: 18mm 40mm; background: #e8f0ff; }
  .band > div { flex: 1; }
  .big { font-size: 100pt; font-weight: bold; color: #1558c9; line-height: 1; }
  .bandcap { font-size: 30pt; margin-top: 4mm; }
  main { padding: 16mm 40mm 0; }
  .cols { display: flex; gap: 14mm; }
  .cols > section { flex: 1; min-width: 0; }
  h2 { font-size: 60pt; margin: 0 0 6mm; color: #1558c9; border-bottom: 3mm solid #1e6ef3; padding-bottom: 3mm; }
  section { margin-bottom: 12mm; }
  p { margin: 0 0 5mm; }
  .cap { font-size: 33pt; margin: 1mm 0 6mm; }
  .badge { display: inline-block; border: 1.2mm solid #1d7a45; color: #14532d; border-radius: 10mm; padding: 0.5mm 6mm; font-weight: bold; font-size: 33pt; margin: 2mm 0; }
  .hyp { border-left: 4mm solid #1e6ef3; padding-left: 7mm; margin-bottom: 8mm; }
  svg { width: 100%; height: auto; display: block; font-family: Arial, Helvetica, sans-serif; }
  table { border-collapse: collapse; width: 100%; font-size: 33pt; margin-bottom: 5mm; }
  th, td { border: 0.8mm solid #0b1220; padding: 1.5mm 3mm; text-align: center; }
  td.l, th.l { text-align: left; }
  th { background: #e8f0ff; }
  ul { margin: 0; padding-left: 10mm; }
  li { margin-bottom: 3mm; }
  .qr { display: flex; gap: 12mm; align-items: center; }
  .qr .qrbox { width: 64mm; flex: none; text-align: center; font-size: 20pt; color: #9ec2ff; }
  .qr .qrbox svg { width: 64mm; height: 64mm; display: block; border: 2mm solid #fff; }
  footer { position: absolute; left: 0; right: 0; bottom: 0; background: #000; color: #fff; padding: 9mm 40mm; font-size: 26pt; }
  .url { font-size: 36pt; font-weight: bold; word-break: break-all; color: #fff; }
</style>
</head>
<body>
<header>
  <h1>Which route collects the plastic with the fewest kilometres?</h1>
  <p>PlasticFree · Victor Mamaliga (Grade 12) · Liceul Teoretic „Orizont”, filiala Durlești · Supervisor: Azamat Jauysh · III. Information Technology</p>
</header>

<div class="band">
  <div><div class="big">${fmt(meta.poolSites)}</div><div class="bandcap">real container sites of Chișinău from OpenStreetMap, with real road distances</div></div>
  <div><div class="big">${pct(hyp.H2.estimate, 0)}</div><div class="bandcap">shorter routes with a genetic algorithm than with the greedy rule (${meta.totalInstances} simulated days)</div></div>
  <div><div class="big">${fmt(district.co2KgSaved / 1000, 0)} t</div><div class="bandcap">CO₂ a year saved by a 100-container district (assumed truck)</div></div>
</div>

<main>
<div class="cols">
  <section>
    <h2>Question and hypotheses</h2>
    <p>A truck must empty many recycling containers. The order of the visits decides the kilometres, the fuel and the CO₂. Does smarter planning beat “always drive to the nearest one”? Written down <b>before the first route was computed</b>.</p>
    <div class="hyp"><b>H1</b> Local search shortens the routes by at least ${pct(hyp.H1.target, 0)}.<br><span class="badge">SUPPORTED</span><br>Observed ${pct(hyp.H1.estimate)} (${range(hyp.H1.low, hyp.H1.high)}).</div>
    <div class="hyp"><b>H2</b> A genetic algorithm shortens them by at least ${pct(hyp.H2.target, 0)}.<br><span class="badge">SUPPORTED</span><br>Observed ${pct(hyp.H2.estimate)} (${range(hyp.H2.low, hyp.H2.high)}).</div>
    <div class="hyp"><b>H3</b> The genetic algorithm beats local search by at least ${pct(hyp.H3.target, 0)}.<br><span class="badge">SUPPORTED</span><br>Observed ${pct(hyp.H3.estimate)} (${range(hyp.H3.low, hyp.H3.high)}).</div>

    <h2>Method</h2>
    <p>${meta.totalInstances} random collection days (40 each of 50, 100 and 150 containers). Every method solves the same days. Real road distances from the OSRM engine; one-way streets included. <b>The plastic in each container (${DEMAND.min}–${DEMAND.max} kg), the truck (${fmt(CAPACITY_KG)} kg) and the depot are assumptions</b>: nobody has published the real fill levels.</p>
    <svg viewBox="0 0 310 ${6 + bySize.length * 50 + 18}">${reductionBars()}</svg>
    <p class="cap">Saving against greedy, by size of the problem</p>
  </section>

  <section>
    <h2>Results</h2>
    <svg viewBox="0 0 310 122" style="font-size:11px">${distanceBars()}</svg>
    <p class="cap">Mean distance per collection day</p>
    <table>
      <tr><th class="l">Method</th><th>km</th><th>kg CO₂</th><th>ms</th></tr>
      ${rows}
    </table>
    <h2>A surprise</h2>
    <p>The <b>1964 savings method</b> is ${pct(extra.cw_vs_nn.estimate, 0)} shorter than greedy, <b>${pct(cwShorterThanGa)} shorter than the genetic algorithm</b>, and about ${fmt(pooled.ga.ms / pooled.cw.ms, 0)} times faster.</p>
    <svg viewBox="0 0 310 142">${timeScatter()}</svg>
    <p class="cap">Computing time against distance</p>
  </section>

  <section>
    <h2>What it depends on</h2>
    <svg viewBox="0 0 310 ${6 + 7 * 27 + 4}">${sensitivityBars()}</svg>
    <p style="margin-top:4mm">Saving against greedy. With the depot at the edge of the city the genetic algorithm saves only ${pct(edge.gaVsNn.estimate, 0)}.</p>

    <h2>Money and CO₂</h2>
    <table>
      <tr><th class="l">100 containers, ${ROUNDS_PER_WEEK} rounds a week</th><th>per year</th></tr>
      <tr><td class="l">Kilometres saved</td><td>${fmt(district.kmSaved)}</td></tr>
      <tr><td class="l">Diesel saved</td><td>${fmt(district.fuelLitresSaved)} L</td></tr>
      <tr><td class="l">Money saved</td><td>${fmt(district.mdlSaved)} MDL</td></tr>
    </table>
    <p>About ${fmt(sensor.routeSavingPerContainerEur)} € per container per year with no hardware; a ${SENSOR_EUR} € sensor is a placeholder, not a quote. A school: ${fmt(school.plasticKgPerYear)} kg of plastic a year from ${fmt(school.adopters)} of ${fmt(DEFAULT_SCHOOL.students)} students. <b>Diesel ${DEFAULT_COSTS.dieselMdlPerLitre} MDL/L, crew cost and adoption are assumptions.</b></p>

    <h2>Limits</h2>
    <ul>
      <li>No real fill levels, fleet or depot.</li>
      <li>Only the order of visits is optimised.</li>
      <li>Next: a pilot with the collection company.</li>
    </ul>
  </section>
</div>
</main>

<footer>
  <div class="qr">
    <div class="qrbox">${qrSite}<div>live site</div></div>
    <div class="qrbox">${qrCode}<div>source code</div></div>
    <div>
      <div class="url">plastic-free-kappa.vercel.app</div>
      <div class="url">github.com/vicheaa44/PlasticFree</div>
      <div style="margin-top:5mm"><b>AI cited:</b> Claude Code (Anthropic), Claude Sonnet 5.5. Every prompt: docs/AI_USAGE.md. Code MIT-licensed. Map data © OpenStreetMap contributors.</div>
    </div>
  </div>
</footer>
</body>
</html>
`

await mkdir(fileURLToPath(new URL('../docs/poster/', import.meta.url)), { recursive: true })
await writeFile(OUT, html)
console.log(`wrote ${OUT}`)
