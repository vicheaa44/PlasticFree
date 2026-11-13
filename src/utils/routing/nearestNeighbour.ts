import { customerCount, type Instance, type Routes } from './instance.ts'

/**
 * Greedy nearest-neighbour (the baseline). The truck leaves the depot and always drives to the closest point
 * not yet visited whose plastic still fits in the truck. When nothing fits, it returns to the depot and a new
 * truck starts. Ties go to the lower point number, so the result is always the same.
 */
export function nearestNeighbour(instance: Instance): Routes {
  const n = customerCount(instance)
  const { dist, demand, capacity } = instance
  const visited = new Array<boolean>(n + 1).fill(false)
  const routes: Routes = []
  let remaining = n

  while (remaining > 0) {
    const route: number[] = []
    let load = 0
    let position = 0
    for (;;) {
      let best = -1
      let bestDistance = Infinity
      for (let c = 1; c <= n; c++) {
        if (visited[c] || load + demand[c] > capacity) continue
        if (dist[position][c] < bestDistance) {
          bestDistance = dist[position][c]
          best = c
        }
      }
      if (best === -1) break
      route.push(best)
      visited[best] = true
      load += demand[best]
      position = best
      remaining--
    }
    if (route.length === 0) throw new Error('a point holds more plastic than one truck can carry')
    routes.push(route)
  }
  return routes
}
