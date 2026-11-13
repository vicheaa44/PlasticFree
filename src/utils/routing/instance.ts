import { randomInt, seededRandom, shuffled } from './random.ts'

/**
 * A Capacitated Vehicle Routing Problem. Index 0 is the depot, 1…n are the collection points.
 * A truck starts at the depot, visits some points, and returns; its load must never pass `capacity`.
 */
export interface Instance {
  /** Driving distance in metres from i to j (not always equal to j to i: one-way streets). */
  dist: number[][]
  /** Driving time in seconds, same indexing as `dist`. */
  time: number[][]
  /** Kilograms of plastic waiting at each point; demand[0] is 0 for the depot. */
  demand: number[]
  /** Kilograms one truck can carry. */
  capacity: number
}

/** A solution: each route lists the points in the order a truck visits them (the depot is implied at both ends). */
export type Routes = number[][]

export function customerCount(instance: Instance): number {
  return instance.demand.length - 1
}

/** Metres driven by one truck: depot → route → depot, following the direction of travel. */
export function routeLength(dist: number[][], route: readonly number[]): number {
  if (route.length === 0) return 0
  let total = dist[0][route[0]]
  for (let i = 0; i + 1 < route.length; i++) total += dist[route[i]][route[i + 1]]
  return total + dist[route[route.length - 1]][0]
}

export function totalLength(dist: number[][], routes: Routes): number {
  let total = 0
  for (const route of routes) total += routeLength(dist, route)
  return total
}

/** Seconds spent driving (the same sum over the time matrix). */
export function totalTime(instance: Instance, routes: Routes): number {
  return totalLength(instance.time, routes)
}

export function routeLoad(instance: Instance, route: readonly number[]): number {
  let load = 0
  for (const customer of route) load += instance.demand[customer]
  return load
}

/** null when the routes are a valid solution, otherwise a sentence saying what is wrong. */
export function validate(instance: Instance, routes: Routes): string | null {
  const n = customerCount(instance)
  const seen = new Array<number>(n + 1).fill(0)
  for (const route of routes) {
    if (route.length === 0) return 'an empty route'
    for (const customer of route) {
      if (!Number.isInteger(customer) || customer < 1 || customer > n) return `point ${customer} does not exist`
      seen[customer]++
    }
    if (routeLoad(instance, route) > instance.capacity) return `a route carries more than ${instance.capacity} kg`
  }
  for (let c = 1; c <= n; c++) {
    if (seen[c] === 0) return `point ${c} is never visited`
    if (seen[c] > 1) return `point ${c} is visited ${seen[c]} times`
  }
  return null
}

/**
 * The mean of the two directions, so that d(i, j) = d(j, i). The solvers work on this matrix, which makes the
 * classical 2-opt move exact; results are always reported on the original, one-way-aware matrix.
 */
export function symmetrize(dist: number[][]): number[][] {
  return dist.map((row, i) => row.map((value, j) => (value + dist[j][i]) / 2))
}

/** What the solvers see: the same problem with symmetric distances. */
export function symmetricInstance(instance: Instance): Instance {
  return { ...instance, dist: symmetrize(instance.dist), time: symmetrize(instance.time) }
}

// ---------------------------------------------------------------------------------------------
// Instances drawn from the real map data
// ---------------------------------------------------------------------------------------------

export interface Site {
  id: string
  lat: number
  lon: number
  kind: 'recycling' | 'waste_disposal'
  name?: string
  /** Recycling points tagged as taking plastic in OpenStreetMap. */
  plastic?: boolean
}

/** Every real site of the city and the road distances between all of them; index 0 is the depot. */
export interface Pool {
  depot: { lat: number; lon: number }
  sites: Site[]
  distanceM: number[][]
  durationS: number[][]
}

export interface InstanceSettings {
  /** How many collection points. */
  size: number
  demandMin: number
  demandMax: number
  capacity: number
}

export interface DrawnInstance {
  instance: Instance
  /** Pool site indices (0-based, into `pool.sites`) of customers 1…n. */
  siteIndices: number[]
}

/**
 * Draws `size` different sites at random, gives each a random amount of plastic, and cuts the matching rows and
 * columns out of the pool's matrices. Deterministic for a given seed. `candidates` limits the draw to some sites
 * (for example the recycling points only).
 */
export function drawInstance(pool: Pool, settings: InstanceSettings, seed: string, candidates?: readonly number[]): DrawnInstance {
  const rand = seededRandom(seed)
  const available = candidates ?? pool.sites.map((_, i) => i)
  if (settings.size > available.length) throw new Error(`asked for ${settings.size} points but only ${available.length} exist`)
  const siteIndices = shuffled(rand, available).slice(0, settings.size)
  const demand = [0, ...siteIndices.map(() => randomInt(rand, settings.demandMin, settings.demandMax))]
  const rows = [0, ...siteIndices.map((i) => i + 1)]
  const cut = (matrix: number[][]) => rows.map((r) => rows.map((c) => matrix[r][c]))
  return { instance: { dist: cut(pool.distanceM), time: cut(pool.durationS), demand, capacity: settings.capacity }, siteIndices }
}
