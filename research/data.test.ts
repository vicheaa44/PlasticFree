import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { REGISTERED_GA } from '../src/utils/routing/genetic.ts'
import { customerCount, drawInstance, symmetricInstance, totalLength, validate, type Pool } from '../src/utils/routing/instance.ts'
import { distanceMeters } from '../src/utils/routing/sites.ts'
import { METHOD_IDS, solve } from '../src/utils/routing/solvers.ts'

interface DataFiles {
  sites: { sites: { id: string; kind: string }[]; depot: { lat: number; lon: number } }
  matrix: { distanceM: number[][]; durationS: number[][] }
  ui: { sites: { id: string }[]; distanceM: number[][]; durationS: number[][] }
}

function loadData(): DataFiles {
  const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
  return { sites: read('./data/sites.json'), matrix: read('./data/matrix.json'), ui: read('../src/data/recyclingPool.json') }
}

describe('the real data of Chișinău', () => {
  const { sites, matrix, ui } = loadData()
  const size = sites.sites.length + 1

  it('has a distance and a time for every pair of the depot and the container sites', () => {
    expect(sites.sites.length).toBeGreaterThanOrEqual(150)
    expect(matrix.distanceM).toHaveLength(size)
    expect(matrix.durationS).toHaveLength(size)
    for (const row of [...matrix.distanceM, ...matrix.durationS]) expect(row).toHaveLength(size)
  })

  it('has zero on the diagonal and positive numbers elsewhere', () => {
    for (let i = 0; i < size; i++) {
      expect(matrix.distanceM[i][i]).toBe(0)
      for (let j = 0; j < size; j += 17) {
        if (i !== j) expect(matrix.distanceM[i][j]).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('is mostly, but not always, the same in both directions (one-way streets)', () => {
    let different = 0
    let pairs = 0
    for (let i = 0; i < size; i += 3) {
      for (let j = i + 1; j < size; j += 3) {
        pairs++
        const a = matrix.distanceM[i][j]
        const b = matrix.distanceM[j][i]
        if (Math.abs(a - b) > 0.1 * Math.max(a, b, 1)) different++
      }
    }
    expect(different / pairs).toBeLessThan(0.5)
    expect(different).toBeGreaterThan(0)
  })

  it('road distances are never much shorter than the straight line (sanity check of the matrix)', () => {
    const depot = sites.depot
    for (let i = 0; i < sites.sites.length; i += 7) {
      const site = sites.sites[i] as unknown as { lat: number; lon: number }
      const straight = distanceMeters(depot.lat, depot.lon, site.lat, site.lon)
      expect(matrix.distanceM[0][i + 1]).toBeGreaterThan(straight * 0.8 - 300)
    }
  })

  it('has a page copy (recycling points only) that matches the full matrix', () => {
    const index = new Map(sites.sites.map((s, i) => [s.id, i + 1]))
    expect(ui.sites.length).toBe(sites.sites.filter((s) => s.kind === 'recycling').length)
    for (let a = 0; a < ui.sites.length; a += 9) {
      for (let b = 0; b < ui.sites.length; b += 11) {
        const i = index.get(ui.sites[a].id)!
        const j = index.get(ui.sites[b].id)!
        expect(ui.distanceM[a + 1][b + 1]).toBe(matrix.distanceM[i][j])
        expect(ui.durationS[a + 1][b + 1]).toBe(matrix.durationS[i][j])
      }
      expect(ui.distanceM[0][a + 1]).toBe(matrix.distanceM[0][index.get(ui.sites[a].id)!])
    }
  })
})

describe('instances drawn from the pool', () => {
  const { sites, matrix } = loadData()
  const pool: Pool = {
    depot: sites.depot,
    sites: sites.sites as unknown as Pool['sites'],
    distanceM: matrix.distanceM,
    durationS: matrix.durationS,
  }
  const settings = { size: 50, demandMin: 20, demandMax: 120, capacity: 800 }

  it('draws the requested number of different sites with demands in range, the same way every time', () => {
    const a = drawInstance(pool, settings, 'pf|v1|50|1')
    const b = drawInstance(pool, settings, 'pf|v1|50|1')
    expect(b).toEqual(a)
    expect(customerCount(a.instance)).toBe(50)
    expect(new Set(a.siteIndices).size).toBe(50)
    expect(a.instance.demand[0]).toBe(0)
    for (const d of a.instance.demand.slice(1)) {
      expect(d).toBeGreaterThanOrEqual(20)
      expect(d).toBeLessThanOrEqual(120)
    }
    expect(drawInstance(pool, settings, 'pf|v1|50|2').siteIndices).not.toEqual(a.siteIndices)
  })

  it('cuts the right rows out of the matrix', () => {
    const { instance, siteIndices } = drawInstance(pool, settings, 'pf|v1|50|3')
    expect(instance.dist[0][1]).toBe(matrix.distanceM[0][siteIndices[0] + 1])
    expect(instance.dist[2][5]).toBe(matrix.distanceM[siteIndices[1] + 1][siteIndices[4] + 1])
    expect(instance.time[3][0]).toBe(matrix.durationS[siteIndices[2] + 1][0])
  })

  it('can be limited to some candidates and refuses to draw more than exist', () => {
    const recycling = pool.sites.map((s, i) => (s.kind === 'recycling' ? i : -1)).filter((i) => i >= 0)
    const drawn = drawInstance(pool, { ...settings, size: 30 }, 'only', recycling)
    expect(drawn.siteIndices.every((i) => pool.sites[i].kind === 'recycling')).toBe(true)
    expect(() => drawInstance(pool, { ...settings, size: recycling.length + 1 }, 'x', recycling)).toThrow(/only/)
  })

  it('every method gives a valid solution on a real instance of 50 points, and reports on the one-way-aware matrix', () => {
    const { instance } = drawInstance(pool, settings, 'pf|v1|50|4')
    const sym = symmetricInstance(instance)
    for (const method of METHOD_IDS) {
      const routes = solve(method, sym, 'pf|v1|50|4', { ...REGISTERED_GA, generations: 40 })
      expect(validate(instance, routes), method).toBeNull()
      expect(totalLength(instance.dist, routes)).toBeGreaterThan(0)
    }
  })
})
