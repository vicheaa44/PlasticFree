import { describe, expect, it } from 'vitest'
import { geneticAlgorithm, REGISTERED_GA, split, type GeneticSettings } from './genetic.ts'
import { routeLength, symmetrize, totalLength, validate, type Instance, type Routes } from './instance.ts'
import { localSearch } from './localSearch.ts'
import { nearestNeighbour } from './nearestNeighbour.ts'
import { hashString, randomInt, seededRandom, shuffled } from './random.ts'
import { clarkeWright } from './savings.ts'
import { distanceMeters, MERGE_DISTANCE_M, parseSites } from './sites.ts'
import { METHOD_IDS, solve } from './solvers.ts'

/** Points on a plane with straight-line distances; point 0 is the depot. */
function planar(points: [number, number][], demand: number[], capacity: number): Instance {
  const dist = points.map(([x1, y1]) => points.map(([x2, y2]) => Math.hypot(x1 - x2, y1 - y2)))
  return { dist, time: dist.map((row) => row.map((v) => v * 2)), demand: [0, ...demand], capacity }
}

function randomPlanar(seed: string, n: number, capacity = 100): Instance {
  const rand = seededRandom(seed)
  const points: [number, number][] = [[50, 50]]
  const demand: number[] = []
  for (let i = 0; i < n; i++) {
    points.push([rand() * 100, rand() * 100])
    demand.push(randomInt(rand, 5, 40))
  }
  return planar(points, demand, capacity)
}

const FAST_GA: GeneticSettings = { population: 20, generations: 30, crossover: 0.9, mutation: 0.3, tournament: 3, elite: 2 }

describe('seeded random numbers', () => {
  it('give the same sequence for the same seed and another for a different seed', () => {
    const a = seededRandom('pf|v1|50|1')
    const b = seededRandom('pf|v1|50|1')
    const c = seededRandom('pf|v1|50|2')
    const first = [a(), a(), a()]
    expect([b(), b(), b()]).toEqual(first)
    expect([c(), c(), c()]).not.toEqual(first)
  })

  it('stay inside [0, 1) and cover it evenly', () => {
    const rand = seededRandom('range')
    let sum = 0
    for (let i = 0; i < 20000; i++) {
      const x = rand()
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
      sum += x
    }
    expect(sum / 20000).toBeGreaterThan(0.48)
    expect(sum / 20000).toBeLessThan(0.52)
  })

  it('hashes text to a 32-bit number, always the same one', () => {
    expect(hashString('abc')).toBe(hashString('abc'))
    expect(hashString('abc')).not.toBe(hashString('abd'))
    expect(hashString('')).toBe(0x811c9dc5)
  })

  it('randomInt includes both ends and shuffled keeps every item', () => {
    const rand = seededRandom('ints')
    const seen = new Set<number>()
    for (let i = 0; i < 500; i++) seen.add(randomInt(rand, 3, 6))
    expect([...seen].sort()).toEqual([3, 4, 5, 6])
    expect(shuffled(rand, [1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5])
  })
})

describe('route length and validation', () => {
  const instance = planar([[0, 0], [3, 4], [6, 8], [0, 10]], [10, 10, 10], 25)

  it('adds depot → points → depot', () => {
    expect(routeLength(instance.dist, [1])).toBeCloseTo(10)
    expect(routeLength(instance.dist, [1, 2])).toBeCloseTo(5 + 5 + 10)
    expect(routeLength(instance.dist, [])).toBe(0)
    expect(totalLength(instance.dist, [[1, 2], [3]])).toBeCloseTo(20 + 20)
  })

  it('follows the direction of travel on a one-way matrix', () => {
    const oneWay: number[][] = [[0, 1, 9], [9, 0, 1], [1, 9, 0]]
    expect(routeLength(oneWay, [1, 2])).toBe(1 + 1 + 1)
    expect(routeLength(oneWay, [2, 1])).toBe(9 + 9 + 9)
  })

  it('accepts a correct solution and names every kind of mistake', () => {
    expect(validate(instance, [[1, 2], [3]])).toBeNull()
    expect(validate(instance, [[1, 2, 3]])).toMatch(/more than 25 kg/)
    expect(validate(instance, [[1], [3]])).toMatch(/point 2 is never visited/)
    expect(validate(instance, [[1, 2], [2, 3]])).toMatch(/point 2 is visited 2 times/)
    expect(validate(instance, [[1, 2], [3], []])).toMatch(/empty route/)
    expect(validate(instance, [[1, 2], [4]])).toMatch(/does not exist/)
  })

  it('symmetrize makes d(i,j) = d(j,i) as the mean of the two directions', () => {
    const sym = symmetrize([[0, 2, 8], [4, 0, 6], [2, 10, 0]])
    expect(sym[0][1]).toBe(3)
    expect(sym[1][0]).toBe(3)
    expect(sym[1][2]).toBe(8)
    expect(sym[2][1]).toBe(8)
  })
})

describe('nearestNeighbour', () => {
  it('always goes to the closest point that still fits, and starts a new truck when the truck is full', () => {
    // depot at 0; points on a line at 1, 2, 10, 11; each holds 10 kg; capacity 20
    const instance = planar([[0, 0], [1, 0], [2, 0], [10, 0], [11, 0]], [10, 10, 10, 10], 20)
    expect(nearestNeighbour(instance)).toEqual([[1, 2], [3, 4]])
  })

  it('skips a close point that does not fit and takes a farther one that does', () => {
    const instance = planar([[0, 0], [1, 0], [2, 0], [3, 0]], [15, 15, 5], 20)
    expect(nearestNeighbour(instance)).toEqual([[1, 3], [2]])
  })

  it('refuses a point that is heavier than any truck', () => {
    expect(() => nearestNeighbour(planar([[0, 0], [1, 0]], [50], 20))).toThrow(/more plastic/)
  })

  it('visits every point exactly once within capacity on many random instances', () => {
    for (let k = 0; k < 20; k++) {
      const instance = randomPlanar(`nn|${k}`, 40)
      expect(validate(instance, nearestNeighbour(instance))).toBeNull()
    }
  })
})

describe('clarkeWright', () => {
  it('joins two clusters on opposite sides of the depot into two trucks, not one long trip', () => {
    const instance = planar([[0, 0], [10, 0], [11, 0], [-10, 0], [-11, 0]], [10, 10, 10, 10], 40)
    const routes = clarkeWright(instance)
    expect(validate(instance, routes)).toBeNull()
    expect(routes.length).toBe(2)
    expect(totalLength(instance.dist, routes)).toBeCloseTo(22 + 22)
  })

  it('is valid and never needs more trucks than points', () => {
    for (let k = 0; k < 20; k++) {
      const instance = randomPlanar(`cw|${k}`, 40)
      const routes = clarkeWright(instance)
      expect(validate(instance, routes)).toBeNull()
      expect(routes.length).toBeLessThanOrEqual(40)
    }
  })

  it('is usually much shorter than the greedy rule', () => {
    let cw = 0
    let nn = 0
    for (let k = 0; k < 20; k++) {
      const instance = randomPlanar(`cwnn|${k}`, 50)
      cw += totalLength(instance.dist, clarkeWright(instance))
      nn += totalLength(instance.dist, nearestNeighbour(instance))
    }
    expect(cw).toBeLessThan(nn)
  })
})

describe('localSearch', () => {
  it('removes a crossing: 2-opt reverses the stretch', () => {
    // one truck visiting 1, 3, 2, 4 on a line goes back and forth; the best order is 1, 2, 3, 4
    const instance = planar([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [1, 1, 1, 1], 100)
    const fixed = localSearch(instance, [[1, 3, 2, 4]])
    expect(totalLength(instance.dist, fixed)).toBeCloseTo(8)
  })

  it('moves a point to a better truck (relocate)', () => {
    // point 3 sits next to point 4 but was given to the other truck
    const instance = planar([[0, 0], [10, 0], [11, 0], [-10, 0], [-11, 0]], [10, 10, 10, 10], 40)
    const better = localSearch(instance, [[1, 3], [2, 4]])
    expect(totalLength(instance.dist, better)).toBeCloseTo(44)
  })

  it('never makes a solution longer or invalid, and respects capacity', () => {
    for (let k = 0; k < 20; k++) {
      const instance = randomPlanar(`ls|${k}`, 40)
      const start = nearestNeighbour(instance)
      const improved = localSearch(instance, start)
      expect(validate(instance, improved)).toBeNull()
      expect(totalLength(instance.dist, improved)).toBeLessThanOrEqual(totalLength(instance.dist, start) + 1e-6)
    }
  })

  it('does not change the start it was given', () => {
    const instance = randomPlanar('ls|const', 30)
    const start = nearestNeighbour(instance)
    const copy = start.map((route) => route.slice())
    localSearch(instance, start)
    expect(start).toEqual(copy)
  })

  it('cannot be improved further: running it again changes nothing', () => {
    const instance = randomPlanar('ls|again', 40)
    const once = localSearch(instance, nearestNeighbour(instance))
    const twice = localSearch(instance, once)
    expect(totalLength(instance.dist, twice)).toBeCloseTo(totalLength(instance.dist, once))
  })
})

describe('split (cutting one long order into trucks)', () => {
  /** Tries every way to cut the order into consecutive pieces and keeps the cheapest valid one. */
  function bruteForce(instance: Instance, order: number[]): number {
    let best = Infinity
    for (let mask = 0; mask < 1 << (order.length - 1); mask++) {
      const routes: Routes = []
      let current: number[] = [order[0]]
      for (let i = 1; i < order.length; i++) {
        if (mask & (1 << (i - 1))) {
          routes.push(current)
          current = []
        }
        current.push(order[i])
      }
      routes.push(current)
      if (validate(instance, routes) === null) best = Math.min(best, totalLength(instance.dist, routes))
    }
    return best
  }

  it('finds the cheapest cut, as a brute-force search over all cuts confirms', () => {
    for (let k = 0; k < 25; k++) {
      const instance = randomPlanar(`split|${k}`, 7, 60)
      const order = shuffled(seededRandom(`split-order|${k}`), [1, 2, 3, 4, 5, 6, 7])
      const result = split(instance, order)
      expect(result.cost).toBeCloseTo(bruteForce(instance, order), 6)
      expect(totalLength(instance.dist, result.routes)).toBeCloseTo(result.cost, 6)
      expect(validate(instance, result.routes)).toBeNull()
      expect(result.routes.flat()).toEqual(order)
    }
  })
})

describe('geneticAlgorithm', () => {
  it('returns a valid solution, never longer than the greedy baseline', () => {
    for (let k = 0; k < 6; k++) {
      const instance = randomPlanar(`ga|${k}`, 30)
      const routes = geneticAlgorithm(instance, `ga-seed|${k}`, FAST_GA)
      expect(validate(instance, routes)).toBeNull()
      expect(totalLength(instance.dist, routes)).toBeLessThanOrEqual(totalLength(instance.dist, nearestNeighbour(instance)) + 1e-6)
    }
  })

  it('is deterministic for a seed', () => {
    const instance = randomPlanar('ga|det', 25)
    expect(geneticAlgorithm(instance, 'same', FAST_GA)).toEqual(geneticAlgorithm(instance, 'same', FAST_GA))
  })

  it('improves on the greedy order when there is something to gain', () => {
    const instance = randomPlanar('ga|gain', 40)
    const routes = geneticAlgorithm(instance, 'gain', { ...FAST_GA, population: 40, generations: 150 })
    expect(totalLength(instance.dist, routes)).toBeLessThan(totalLength(instance.dist, nearestNeighbour(instance)))
  })

  it('handles one point and keeps the registered settings', () => {
    const one = planar([[0, 0], [3, 4]], [10], 20)
    expect(geneticAlgorithm(one, 'one', FAST_GA)).toEqual([[1]])
    expect(REGISTERED_GA).toEqual({ population: 100, generations: 1000, crossover: 0.9, mutation: 0.3, tournament: 3, elite: 2 })
  })
})

describe('solve', () => {
  it('runs every method on the same problem and returns valid routes', () => {
    const instance = randomPlanar('solve', 30)
    for (const method of METHOD_IDS) {
      expect(validate(instance, solve(method, instance, 'seed', FAST_GA)), method).toBeNull()
    }
  })

  it('local search is the greedy rule plus improvements', () => {
    const instance = randomPlanar('solve|ls', 30)
    expect(totalLength(instance.dist, solve('ls', instance, 'x'))).toBeLessThanOrEqual(totalLength(instance.dist, solve('nn', instance, 'x')))
  })
})

describe('sites from OpenStreetMap', () => {
  const raw = {
    elements: [
      { type: 'node', id: 2, lat: 47.0, lon: 28.8, tags: { amenity: 'waste_disposal' } },
      { type: 'node', id: 1, lat: 47.0, lon: 28.80001, tags: { amenity: 'recycling', name: 'Eco', 'recycling:plastic_bottles': 'yes' } },
      { type: 'way', id: 7, center: { lat: 47.01, lon: 28.81 }, tags: { amenity: 'recycling', 'recycling:glass': 'yes' } },
      { type: 'node', id: 9, lat: 47.02, lon: 28.82, tags: { amenity: 'waste_disposal' } },
      { type: 'node', id: 10, lat: 47.03, lon: 28.83, tags: { amenity: 'bench' } },
      { type: 'node', id: 11, tags: { amenity: 'recycling' } },
      null,
    ],
  }

  it('keeps recycling points and container sites, merges those within 30 m and keeps recycling first', () => {
    const sites = parseSites(raw)
    expect(sites.map((s) => s.id)).toEqual(['node/1', 'way/7', 'node/9'])
    expect(sites[0]).toMatchObject({ kind: 'recycling', name: 'Eco', plastic: true })
    expect(sites[1].plastic).toBeUndefined()
    expect(sites[1].lat).toBeCloseTo(47.01)
    expect(distanceMeters(47.0, 28.8, 47.0, 28.80001)).toBeLessThan(MERGE_DISTANCE_M)
  })

  it('returns nothing for rubbish input', () => {
    expect(parseSites(null)).toEqual([])
    expect(parseSites({})).toEqual([])
    expect(parseSites({ elements: 'x' })).toEqual([])
  })

  it('measures metres between two coordinates', () => {
    expect(distanceMeters(47, 28.8, 47, 28.8)).toBe(0)
    expect(distanceMeters(47, 28.8, 47.01, 28.8)).toBeGreaterThan(1100)
    expect(distanceMeters(47, 28.8, 47.01, 28.8)).toBeLessThan(1120)
  })
})
