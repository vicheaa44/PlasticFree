/**
 * Builds the data of the benchmark from the raw OpenStreetMap download:
 *
 *   node research/buildData.ts
 *
 * 1. research/data/overpass-raw.json  (the answer of the Overpass API to SITES_QUERY in src/utils/routing/sites.ts)
 *    → research/data/sites.json       (merged container sites)
 * 2. Real driving distances and times between the depot and all sites from the OSRM routing engine's public
 *    demo server (OpenStreetMap road network), in blocks of 50 × 50 → research/data/matrix.json
 * 3. src/data/recyclingPool.json: the recycling points only, for the route planner page of the app.
 *
 * The public servers are shared: requests are sent one at a time, with a pause between them.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { MERGE_DISTANCE_M, parseSites } from '../src/utils/routing/sites.ts'

const DEPOT = { lat: 47.0105, lon: 28.8638 }
const OSRM = 'https://router.project-osrm.org'
const BLOCK = 50
const PAUSE_MS = 1200

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

interface Point {
  lat: number
  lon: number
}

async function tableBlock(points: Point[], sources: number[], destinations: number[]) {
  // coordinates of this request: the sources first, then the destinations (at most 100 in all)
  const used = [...sources, ...destinations]
  const coordinates = used.map((i) => `${points[i].lon.toFixed(6)},${points[i].lat.toFixed(6)}`).join(';')
  const sourceIds = sources.map((_, k) => k).join(';')
  const destinationIds = destinations.map((_, k) => sources.length + k).join(';')
  const url = `${OSRM}/table/v1/driving/${coordinates}?sources=${sourceIds}&destinations=${destinationIds}&annotations=duration,distance`
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'research-benchmark-client/0.1' } })
      if (response.ok) {
        const json = (await response.json()) as { code: string; distances: (number | null)[][]; durations: (number | null)[][] }
        if (json.code === 'Ok') return json
      }
    } catch {
      // network hiccup: wait and try again
    }
    await sleep(3000 * attempt)
  }
  throw new Error('OSRM did not answer for a block')
}

async function main() {
  const raw = JSON.parse(await readFile(here('./data/overpass-raw.json'), 'utf8')) as { osm3s?: { timestamp_osm_base?: string } }
  const sites = parseSites(raw)
  console.log(`${sites.length} sites (${sites.filter((s) => s.kind === 'recycling').length} recycling points)`)

  const points: Point[] = [DEPOT, ...sites]
  const size = points.length
  const distanceM = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  const durationS = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  const blocks = Array.from({ length: Math.ceil(size / BLOCK) }, (_, b) => Array.from({ length: Math.min(BLOCK, size - b * BLOCK) }, (_, k) => b * BLOCK + k))

  let done = 0
  for (const rows of blocks) {
    for (const columns of blocks) {
      const answer = await tableBlock(points, rows, columns)
      rows.forEach((r, i) =>
        columns.forEach((c, j) => {
          const distance = answer.distances[i][j]
          const duration = answer.durations[i][j]
          if (distance === null || duration === null) throw new Error(`no road between points ${r} and ${c}`)
          distanceM[r][c] = Math.round(distance)
          durationS[r][c] = Math.round(duration)
        })
      )
      done++
      process.stdout.write(`\rblock ${done}/${blocks.length ** 2}`)
      await sleep(PAUSE_MS)
    }
  }
  console.log()

  const date = new Date().toISOString().slice(0, 10)
  await mkdir(here('./data'), { recursive: true })
  await writeFile(here('./data/sites.json'), JSON.stringify({ osmBase: raw.osm3s?.timestamp_osm_base, mergeDistanceM: MERGE_DISTANCE_M, depot: DEPOT, sites }) + '\n')
  await writeFile(here('./data/matrix.json'), JSON.stringify({ source: 'OSRM public demo server, driving profile (OpenStreetMap road network)', date, distanceM, durationS }) + '\n')

  // the planner page only needs the recycling points (the rest of the city's container sites stay in the benchmark)
  const keep = [0, ...sites.map((s, i) => (s.kind === 'recycling' ? i + 1 : -1)).filter((i) => i > 0)]
  const cut = (matrix: number[][]) => keep.map((r) => keep.map((c) => matrix[r][c]))
  await mkdir(here('../src/data'), { recursive: true })
  await writeFile(
    here('../src/data/recyclingPool.json'),
    JSON.stringify({ date, osmBase: raw.osm3s?.timestamp_osm_base, depot: DEPOT, sites: keep.slice(1).map((i) => sites[i - 1]), distanceM: cut(distanceM), durationS: cut(durationS) }) + '\n'
  )
  console.log('wrote research/data/sites.json, research/data/matrix.json and src/data/recyclingPool.json')
}

await main()
