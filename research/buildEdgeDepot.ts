/**
 * Road distances between the edge-of-city depot of the sensitivity run and every site (both directions).
 *
 *   node research/buildEdgeDepot.ts      → research/data/edge-depot.json
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { EDGE_DEPOT } from './config.ts'
import { PAUSE_MS, sleep, tableBlock, type Point } from './osrm.ts'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const BLOCK = 50

const { sites } = JSON.parse(await readFile(here('./data/sites.json'), 'utf8')) as { sites: Point[] }
const points: Point[] = [EDGE_DEPOT, ...sites]
const count = sites.length
const toSitesM = new Array<number>(count).fill(0)
const toSitesS = new Array<number>(count).fill(0)
const fromSitesM = new Array<number>(count).fill(0)
const fromSitesS = new Array<number>(count).fill(0)

for (let start = 1; start <= count; start += BLOCK) {
  const block = Array.from({ length: Math.min(BLOCK, count - start + 1) }, (_, k) => start + k)
  const out = await tableBlock(points, [0], block)
  const back = await tableBlock(points, block, [0])
  block.forEach((p, k) => {
    const a = out.distances[0][k]
    const b = out.durations[0][k]
    const c = back.distances[k][0]
    const d = back.durations[k][0]
    if (a === null || b === null || c === null || d === null) throw new Error(`no road between the edge depot and site ${p}`)
    toSitesM[p - 1] = Math.round(a)
    toSitesS[p - 1] = Math.round(b)
    fromSitesM[p - 1] = Math.round(c)
    fromSitesS[p - 1] = Math.round(d)
  })
  await sleep(PAUSE_MS)
}

await writeFile(
  here('./data/edge-depot.json'),
  JSON.stringify({ source: 'OSRM public demo server, driving profile', date: new Date().toISOString().slice(0, 10), depot: EDGE_DEPOT, toSitesM, toSitesS, fromSitesM, fromSitesS }) + '\n'
)
console.log('wrote research/data/edge-depot.json')
