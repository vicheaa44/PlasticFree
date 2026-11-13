/**
 * The registered benchmark (research/PREREGISTRATION.md): four route-planning methods on the real container
 * sites and road distances of Chișinău.
 *
 *   node research/benchmark.ts          registered run → research/results/benchmark.json
 *   node research/benchmark.ts --dev    3 instances per size, other seeds, prints only (debugging)
 */
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { drawInstance, symmetricInstance, totalLength, totalTime, validate, type InstanceSettings, type Pool } from '../src/utils/routing/instance.ts'
import { METHOD_IDS, solve, type MethodId } from '../src/utils/routing/solvers.ts'
import { REGISTERED_GA } from '../src/utils/routing/genetic.ts'
import {
  BASE_SETTINGS, BOOTSTRAP_RESAMPLES, BOOTSTRAP_SEED, CO2_KG_PER_LITRE, EDGE_DEPOT, FUEL_L_PER_100KM, INSTANCES_PER_SIZE, SEED_PREFIX, SIZES,
  TARGETS, VARIATIONS, type Variation,
} from './config.ts'
import { bootstrapReduction, hypothesisVerdict, type Comparison, type Interval } from './stats.ts'

const dev = process.argv.includes('--dev')
const PER_SIZE = dev ? 3 : INSTANCES_PER_SIZE
const RESAMPLES = dev ? 300 : BOOTSTRAP_RESAMPLES
const PREFIX = dev ? 'dev|v1' : SEED_PREFIX
const BOOT_SEED = dev ? 'dev|boot' : BOOTSTRAP_SEED

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const readJson = async <T>(path: string) => JSON.parse(await readFile(here(path), 'utf8')) as T

const round = (x: number, digits = 4) => Number(x.toFixed(digits))
const interval = (i: Interval) => ({ estimate: round(i.estimate), low: round(i.low), high: round(i.high) })
const mean = (values: ArrayLike<number>) => {
  let total = 0
  for (let i = 0; i < values.length; i++) total += values[i]
  return total / values.length
}

interface Outcome {
  km: number
  minutes: number
  routes: number
  ms: number
}
type Series = Record<MethodId, Outcome[]>

/** Solves `count` instances of one kind with every method; distances are measured on the one-way-aware matrix. */
function runCell(pool: Pool, size: number, settings: Omit<InstanceSettings, 'size'>, count: number, tag: string, candidates?: number[]): Series {
  const series = Object.fromEntries(METHOD_IDS.map((m) => [m, [] as Outcome[]])) as Series
  for (let i = 0; i < count; i++) {
    const seed = `${PREFIX}|${tag}|${i}`
    const { instance } = drawInstance(pool, { ...settings, size }, seed, candidates)
    const symmetric = symmetricInstance(instance)
    for (const method of METHOD_IDS) {
      const started = performance.now()
      const routes = solve(method, symmetric, `${seed}|ga`, REGISTERED_GA)
      const ms = performance.now() - started
      const problem = validate(instance, routes)
      if (problem) throw new Error(`${method} gave an invalid solution on ${seed}: ${problem}`)
      series[method].push({ km: totalLength(instance.dist, routes) / 1000, minutes: totalTime(instance, routes) / 60, routes: routes.length, ms })
    }
  }
  return series
}

const column = (series: Outcome[], key: keyof Outcome) => Float64Array.from(series, (o) => o[key])

function compare(cells: Series[], method: MethodId, base: MethodId): Comparison {
  return { method: cells.map((cell) => column(cell[method], 'km')), base: cells.map((cell) => column(cell[base], 'km')) }
}

function cellsWon(cells: Series[], method: MethodId, base: MethodId): number {
  return cells.filter((cell) => mean(column(cell[method], 'km')) < mean(column(cell[base], 'km'))).length
}

const started = Date.now()
const prereg = (await readFile(here('./PREREGISTRATION.md'), 'utf8')).replaceAll('\r\n', '\n')

// ---- data
const { sites, depot } = await readJson<{ sites: Pool['sites']; depot: Pool['depot'] }>('./data/sites.json')
const matrix = await readJson<{ distanceM: number[][]; durationS: number[][] }>('./data/matrix.json')
const pool: Pool = { depot, sites, distanceM: matrix.distanceM, durationS: matrix.durationS }
const edge = await readJson<{ toSitesM: number[]; toSitesS: number[]; fromSitesM: number[]; fromSitesS: number[] }>('./data/edge-depot.json')
const edgePool: Pool = {
  depot: EDGE_DEPOT,
  sites,
  distanceM: pool.distanceM.map((row, i) => row.map((v, j) => (i === 0 ? (j === 0 ? 0 : edge.toSitesM[j - 1]) : j === 0 ? edge.fromSitesM[i - 1] : v))),
  durationS: pool.durationS.map((row, i) => row.map((v, j) => (i === 0 ? (j === 0 ? 0 : edge.toSitesS[j - 1]) : j === 0 ? edge.fromSitesS[i - 1] : v))),
}
const recyclingIndices = sites.map((s, i) => (s.kind === 'recycling' ? i : -1)).filter((i) => i >= 0)

// check of the matrix: how often do the two directions differ by more than 10%?
let pairs = 0
let asymmetric = 0
for (let i = 0; i < pool.distanceM.length; i++) {
  for (let j = i + 1; j < pool.distanceM.length; j++) {
    const a = pool.distanceM[i][j]
    const b = pool.distanceM[j][i]
    pairs++
    if (Math.abs(a - b) > 0.1 * Math.max(a, b, 1)) asymmetric++
  }
}

// ---- primary: 3 sizes × PER_SIZE instances
const cells = SIZES.map((size) => runCell(pool, size, BASE_SETTINGS, PER_SIZE, `${size}`))

const hypothesisDefs = [
  { id: 'H1', label: 'Local search vs greedy nearest-neighbour', method: 'ls' as const, base: 'nn' as const, target: TARGETS.H1 },
  { id: 'H2', label: 'Genetic algorithm vs greedy nearest-neighbour', method: 'ga' as const, base: 'nn' as const, target: TARGETS.H2 },
  { id: 'H3', label: 'Genetic algorithm vs local search', method: 'ga' as const, base: 'ls' as const, target: TARGETS.H3 },
]
const extraDefs = [
  { id: 'cw_vs_nn', method: 'cw' as const, base: 'nn' as const },
  { id: 'cw_vs_ls', method: 'cw' as const, base: 'ls' as const },
  { id: 'ga_vs_cw', method: 'ga' as const, base: 'cw' as const },
  { id: 'ls_vs_cw', method: 'ls' as const, base: 'cw' as const },
]
const primaryIntervals = bootstrapReduction(
  [...hypothesisDefs, ...extraDefs].map((d) => compare(cells, d.method, d.base)),
  RESAMPLES,
  BOOT_SEED
)
const hypotheses = Object.fromEntries(
  hypothesisDefs.map((d, k) => [
    d.id,
    {
      label: d.label,
      method: d.method,
      baseline: d.base,
      target: d.target,
      ...interval(primaryIntervals[k]),
      verdict: hypothesisVerdict(primaryIntervals[k].estimate, primaryIntervals[k].low, d.target),
      sizesWon: cellsWon(cells, d.method, d.base),
    },
  ])
)
const extra = Object.fromEntries(extraDefs.map((d, k) => [d.id, { ...interval(primaryIntervals[hypothesisDefs.length + k]), sizesWon: cellsWon(cells, d.method, d.base) }]))

const pooledMean = (key: keyof Outcome, method: MethodId) => mean(cells.map((cell) => mean(column(cell[method], key))))
const pooled = Object.fromEntries(
  METHOD_IDS.map((m) => {
    const km = pooledMean('km', m)
    const fuel = (km * FUEL_L_PER_100KM) / 100
    return [
      m,
      { km: round(km, 2), minutes: round(pooledMean('minutes', m), 1), routes: round(pooledMean('routes', m), 2), ms: round(pooledMean('ms', m), 1), fuelLitres: round(fuel, 2), co2Kg: round(fuel * CO2_KG_PER_LITRE, 2) },
    ]
  })
)
const bySize = SIZES.map((size, c) => ({
  size,
  methods: Object.fromEntries(
    METHOD_IDS.map((m) => [m, { km: round(mean(column(cells[c][m], 'km')), 2), routes: round(mean(column(cells[c][m], 'routes')), 2), ms: round(mean(column(cells[c][m], 'ms')), 1) }])
  ),
}))
const instances = SIZES.flatMap((size, c) =>
  Array.from({ length: PER_SIZE }, (_, i) => ({ size, i, km: Object.fromEntries(METHOD_IDS.map((m) => [m, round(cells[c][m][i].km, 3)])) }))
)

// ---- sensitivity: one assumption changed at a time
function runVariation(v: Variation) {
  const candidates = v.recyclingOnly ? recyclingIndices : undefined
  const cell = runCell(v.edgeDepot ? edgePool : pool, v.size, v.settings, PER_SIZE, `var|${v.id}`, candidates)
  const wrap = [cell]
  const pairsToTest = [compare(wrap, 'ls', 'nn'), compare(wrap, 'ga', 'nn'), compare(wrap, 'ga', 'ls'), compare(wrap, 'cw', 'nn')]
  const [ls, ga, gaLs, cw] = bootstrapReduction(pairsToTest, RESAMPLES, BOOT_SEED)
  return {
    id: v.id,
    label: v.label,
    size: v.size,
    instances: PER_SIZE,
    lsVsNn: interval(ls),
    gaVsNn: interval(ga),
    gaVsLs: interval(gaLs),
    cwVsNn: interval(cw),
    km: Object.fromEntries(METHOD_IDS.map((m) => [m, round(mean(column(cell[m], 'km')), 2)])),
  }
}
const sensitivity = VARIATIONS.map(runVariation)

const output = {
  meta: {
    run: dev ? 'dev (discarded)' : 'registered',
    date: new Date().toISOString().slice(0, 10),
    node: process.version,
    sizes: SIZES,
    instancesPerSize: PER_SIZE,
    totalInstances: SIZES.length * PER_SIZE,
    bootstrapResamples: RESAMPLES,
    seedPrefix: PREFIX,
    bootstrapSeed: BOOT_SEED,
    poolSites: sites.length,
    recyclingSites: recyclingIndices.length,
    geneticAlgorithm: REGISTERED_GA,
    fuelLitresPer100km: FUEL_L_PER_100KM,
    co2KgPerLitre: CO2_KG_PER_LITRE,
    preregistrationSha256: createHash('sha256').update(prereg).digest('hex'),
    seconds: round((Date.now() - started) / 1000, 1),
  },
  matrixCheck: { pairs, differentByMoreThan10Percent: asymmetric, share: round(asymmetric / pairs) },
  primary: { pooled, bySize, hypotheses, extra },
  sensitivity,
  instances,
}

const text = JSON.stringify(output, null, 1)
if (dev) {
  console.log(text)
} else {
  await writeFile(here('./results/benchmark.json'), text + '\n')
  console.log(`wrote research/results/benchmark.json in ${output.meta.seconds}s`)
}

const pct = (x: number) => `${(x * 100).toFixed(1)}%`
for (const [id, h] of Object.entries(hypotheses)) {
  console.error(`${id} ${h.method} vs ${h.baseline}: ${pct(h.estimate)} [${pct(h.low)}, ${pct(h.high)}]  target ≥ ${pct(h.target)}  → ${h.verdict}  (better in ${h.sizesWon}/3 sizes)`)
}
