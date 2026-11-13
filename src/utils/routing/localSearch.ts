import { routeLoad, type Instance, type Routes } from './instance.ts'

const EPSILON = 1e-9
const MAX_PASSES = 10_000

/**
 * Local search (the "2-opt" method). Start from some routes and keep making small changes while any of them
 * makes the total shorter; stop when no change helps. Three kinds of change, tried in this order:
 *
 *  1. 2-opt: inside one route, reverse a stretch of it (removes crossings);
 *  2. relocate: move one point to another place, in the same or another route;
 *  3. swap: exchange two points between two routes.
 *
 * Relocate and swap only happen if no truck becomes overloaded. Works on a symmetric distance matrix.
 */
export function localSearch(instance: Instance, start: Routes): Routes {
  const { dist, demand, capacity } = instance
  const routes = start.map((route) => route.slice())
  const loads = routes.map((route) => routeLoad(instance, route))

  const prev = (route: number[], i: number) => (i === 0 ? 0 : route[i - 1])
  const next = (route: number[], i: number) => (i === route.length - 1 ? 0 : route[i + 1])

  function twoOpt(): boolean {
    for (const route of routes) {
      for (let i = 0; i < route.length - 1; i++) {
        for (let j = i + 1; j < route.length; j++) {
          const a = prev(route, i)
          const b = route[i]
          const c = route[j]
          const d = next(route, j)
          const delta = dist[a][c] + dist[b][d] - dist[a][b] - dist[c][d]
          if (delta < -EPSILON) {
            for (let lo = i, hi = j; lo < hi; lo++, hi--) [route[lo], route[hi]] = [route[hi], route[lo]]
            return true
          }
        }
      }
    }
    return false
  }

  function relocate(): boolean {
    for (let r = 0; r < routes.length; r++) {
      const from = routes[r]
      for (let p = 0; p < from.length; p++) {
        const c = from[p]
        const a = prev(from, p)
        const b = next(from, p)
        const removalGain = dist[a][c] + dist[c][b] - dist[a][b]
        for (let s = 0; s < routes.length; s++) {
          if (s !== r && loads[s] + demand[c] > capacity) continue
          // the route we insert into, without c if it is the same route
          const target = s === r ? from.filter((_, k) => k !== p) : routes[s]
          for (let q = 0; q <= target.length; q++) {
            if (s === r && q === p) continue
            const x = q === 0 ? 0 : target[q - 1]
            const y = q === target.length ? 0 : target[q]
            const insertionCost = dist[x][c] + dist[c][y] - dist[x][y]
            if (insertionCost - removalGain < -EPSILON) {
              from.splice(p, 1)
              const into = s === r ? from : routes[s]
              into.splice(q, 0, c)
              if (s !== r) {
                loads[r] -= demand[c]
                loads[s] += demand[c]
              }
              return true
            }
          }
        }
      }
    }
    return false
  }

  function swap(): boolean {
    for (let r = 0; r < routes.length; r++) {
      for (let s = r + 1; s < routes.length; s++) {
        const first = routes[r]
        const second = routes[s]
        for (let p = 0; p < first.length; p++) {
          for (let q = 0; q < second.length; q++) {
            const c = first[p]
            const e = second[q]
            if (loads[r] - demand[c] + demand[e] > capacity || loads[s] - demand[e] + demand[c] > capacity) continue
            const a = prev(first, p)
            const b = next(first, p)
            const x = prev(second, q)
            const y = next(second, q)
            const delta = dist[a][e] + dist[e][b] - dist[a][c] - dist[c][b] + (dist[x][c] + dist[c][y] - dist[x][e] - dist[e][y])
            if (delta < -EPSILON) {
              first[p] = e
              second[q] = c
              loads[r] += demand[e] - demand[c]
              loads[s] += demand[c] - demand[e]
              return true
            }
          }
        }
      }
    }
    return false
  }

  for (let pass = 0; pass < MAX_PASSES; pass++) {
    if (twoOpt() || relocate() || swap()) continue
    break
  }
  return routes.filter((route) => route.length > 0)
}
