import { customerCount, type Instance, type Routes } from './instance.ts'

/**
 * Clarke–Wright savings (1964), a classical reference method. Start with one truck per point; the "saving" of
 * joining points i and j into one trip is d(0,i) + d(0,j) − d(i,j): the distance no longer driven back and forth
 * to the depot. Join the pairs with the biggest saving first, as long as both are ends of their routes and the
 * truck is not overloaded.
 */
export function clarkeWright(instance: Instance): Routes {
  const n = customerCount(instance)
  const { dist, demand, capacity } = instance

  const savings: { i: number; j: number; value: number }[] = []
  for (let i = 1; i <= n; i++) {
    for (let j = i + 1; j <= n; j++) savings.push({ i, j, value: dist[0][i] + dist[0][j] - dist[i][j] })
  }
  savings.sort((a, b) => b.value - a.value || a.i - b.i || a.j - b.j)

  const routes: number[][] = []
  const routeOf = new Array<number>(n + 1).fill(-1)
  const load: number[] = []
  for (let c = 1; c <= n; c++) {
    routeOf[c] = routes.length
    routes.push([c])
    load.push(demand[c])
    if (demand[c] > capacity) throw new Error('a point holds more plastic than one truck can carry')
  }

  for (const { i, j, value } of savings) {
    if (value <= 0) break
    const ri = routeOf[i]
    const rj = routeOf[j]
    if (ri === rj || load[ri] + load[rj] > capacity) continue
    const a = routes[ri]
    const b = routes[rj]
    let merged: number[] | null = null
    if (a[a.length - 1] === i && b[0] === j) merged = a.concat(b)
    else if (b[b.length - 1] === j && a[0] === i) merged = b.concat(a)
    else if (a[a.length - 1] === i && b[b.length - 1] === j) merged = a.concat(b.slice().reverse())
    else if (a[0] === i && b[0] === j) merged = a.slice().reverse().concat(b)
    if (!merged) continue
    for (const c of merged) routeOf[c] = ri
    routes[ri] = merged
    load[ri] += load[rj]
    routes[rj] = []
    load[rj] = 0
  }
  return routes.filter((route) => route.length > 0)
}
