import { customerCount, type Instance, type Routes } from './instance.ts'
import { nearestNeighbour } from './nearestNeighbour.ts'
import { randomInt, seededRandom, shuffled } from './random.ts'

export interface GeneticSettings {
  population: number
  generations: number
  crossover: number
  mutation: number
  tournament: number
  elite: number
}

/** The values written in research/PREREGISTRATION.md; they were not tuned on any test instance. */
export const REGISTERED_GA: GeneticSettings = { population: 100, generations: 1000, crossover: 0.9, mutation: 0.3, tournament: 3, elite: 2 }

export interface Split {
  routes: Routes
  cost: number
}

/**
 * Cuts one long order of all the points (a "giant tour") into trucks, in the cheapest way that keeps every truck
 * within capacity (Prins, 2004). Dynamic programming: best[j] is the cheapest way to serve the first j points of
 * the order, found by trying every possible last truck that ends at point j.
 */
export function split(instance: Instance, order: readonly number[]): Split {
  const { dist, demand, capacity } = instance
  const n = order.length
  const best = new Array<number>(n + 1).fill(Infinity)
  const from = new Array<number>(n + 1).fill(0)
  best[0] = 0
  for (let i = 1; i <= n; i++) {
    let load = 0
    let tripLength = 0
    for (let j = i; j <= n; j++) {
      const c = order[j - 1]
      load += demand[c]
      if (load > capacity) break
      tripLength = j === i ? dist[0][c] : tripLength + dist[order[j - 2]][c]
      const cost = best[i - 1] + tripLength + dist[c][0]
      if (cost < best[j]) {
        best[j] = cost
        from[j] = i - 1
      }
    }
  }
  const routes: Routes = []
  for (let j = n; j > 0; j = from[j]) routes.push(order.slice(from[j], j))
  routes.reverse()
  return { routes, cost: best[n] }
}

/** Order crossover: keep a stretch of the first parent, fill the rest in the order of the second parent. */
function orderCrossover(rand: () => number, a: readonly number[], b: readonly number[]): number[] {
  const n = a.length
  let lo = randomInt(rand, 0, n - 1)
  let hi = randomInt(rand, 0, n - 1)
  if (lo > hi) [lo, hi] = [hi, lo]
  const child = new Array<number>(n).fill(0)
  const used = new Set<number>()
  for (let k = lo; k <= hi; k++) {
    child[k] = a[k]
    used.add(a[k])
  }
  let write = (hi + 1) % n
  for (let k = 0; k < n; k++) {
    const gene = b[(hi + 1 + k) % n]
    if (used.has(gene)) continue
    child[write] = gene
    write = (write + 1) % n
  }
  return child
}

/** Either swap two points, or reverse a stretch of the order (an "inversion"). */
function mutate(rand: () => number, order: number[]): void {
  const n = order.length
  const i = randomInt(rand, 0, n - 1)
  const j = randomInt(rand, 0, n - 1)
  if (rand() < 0.5) {
    ;[order[i], order[j]] = [order[j], order[i]]
  } else {
    const lo = Math.min(i, j)
    const hi = Math.max(i, j)
    for (let a = lo, b = hi; a < b; a++, b--) [order[a], order[b]] = [order[b], order[a]]
  }
}

interface Individual {
  order: number[]
  cost: number
}

/**
 * Genetic algorithm for the routing problem. A "chromosome" is an order of all the points; its quality is the
 * cost of the best way to cut that order into trucks (`split`). Each generation keeps the best few, and fills
 * the rest with children of good parents (tournament selection, order crossover, random mutation).
 *
 * The starting population holds the greedy nearest-neighbour order plus random orders, and the best are always
 * kept, so the result can never be worse than the greedy baseline.
 */
export function geneticAlgorithm(instance: Instance, seed: string, settings: GeneticSettings = REGISTERED_GA): Routes {
  const n = customerCount(instance)
  if (n === 0) return []
  const rand = seededRandom(seed)
  const evaluate = (order: number[]): Individual => ({ order, cost: split(instance, order).cost })

  const points = Array.from({ length: n }, (_, k) => k + 1)
  const greedyOrder = nearestNeighbour(instance).flat()
  let population: Individual[] = [evaluate(greedyOrder)]
  while (population.length < settings.population) population.push(evaluate(shuffled(rand, points)))

  const pick = (): Individual => {
    let winner = population[randomInt(rand, 0, population.length - 1)]
    for (let k = 1; k < settings.tournament; k++) {
      const challenger = population[randomInt(rand, 0, population.length - 1)]
      if (challenger.cost < winner.cost) winner = challenger
    }
    return winner
  }

  for (let generation = 0; generation < settings.generations; generation++) {
    population.sort((x, y) => x.cost - y.cost)
    const next: Individual[] = population.slice(0, settings.elite)
    while (next.length < settings.population) {
      const mother = pick()
      const father = pick()
      const order = rand() < settings.crossover && n > 1 ? orderCrossover(rand, mother.order, father.order) : mother.order.slice()
      if (rand() < settings.mutation && n > 1) mutate(rand, order)
      next.push(evaluate(order))
    }
    population = next
  }
  population.sort((x, y) => x.cost - y.cost)
  return split(instance, population[0].order).routes
}
