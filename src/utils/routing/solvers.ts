import type { Instance, Routes } from './instance.ts'
import { geneticAlgorithm, type GeneticSettings } from './genetic.ts'
import { localSearch } from './localSearch.ts'
import { nearestNeighbour } from './nearestNeighbour.ts'
import { clarkeWright } from './savings.ts'

export type MethodId = 'nn' | 'cw' | 'ls' | 'ga'

export const METHOD_IDS: readonly MethodId[] = ['nn', 'cw', 'ls', 'ga']

/** Runs one method. `instance` should be the symmetric version; `seed` only matters for the genetic algorithm. */
export function solve(method: MethodId, instance: Instance, seed: string, ga?: GeneticSettings): Routes {
  switch (method) {
    case 'nn':
      return nearestNeighbour(instance)
    case 'cw':
      return clarkeWright(instance)
    case 'ls':
      return localSearch(instance, nearestNeighbour(instance))
    case 'ga':
      return geneticAlgorithm(instance, seed, ga)
  }
}
