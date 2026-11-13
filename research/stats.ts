/**
 * Paired bootstrap for the relative reduction of the total distance.
 *
 * Data come in cells (the three instance sizes). A pooled value is the equal-weight mean of the cell means.
 * Each resample redraws the instances of every cell with replacement, using the *same* instance indices for the
 * method and the baseline, so that the pairing is kept. Reduction = 1 − pooled(method) / pooled(baseline).
 */
import { seededRandom } from '../src/utils/routing/random.ts'

/** One comparison: per-cell series for the method and for the baseline (same lengths, lower is better). */
export interface Comparison {
  method: ArrayLike<number>[]
  base: ArrayLike<number>[]
}

export interface Interval {
  estimate: number
  low: number
  high: number
}

function pooledMean(cells: ArrayLike<number>[]): number {
  let total = 0
  for (const cell of cells) {
    let sum = 0
    for (let i = 0; i < cell.length; i++) sum += cell[i]
    total += sum / cell.length
  }
  return total / cells.length
}

export function pooledReduction(comparison: Comparison): number {
  return 1 - pooledMean(comparison.method) / pooledMean(comparison.base)
}

/** Percentile of an ascending-sorted array (linear interpolation). */
export function percentile(sorted: ArrayLike<number>, q: number): number {
  const position = (sorted.length - 1) * q
  const lower = Math.floor(position)
  const upper = Math.ceil(position)
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower)
}

/** 95% percentile intervals for several comparisons at once; they share the same resamples. */
export function bootstrapReduction(comparisons: Comparison[], resamples: number, seed: string): Interval[] {
  const rand = seededRandom(seed)
  const cellCount = comparisons[0].method.length
  const sizes = comparisons[0].method.map((cell) => cell.length)
  const draws = comparisons.map(() => new Float64Array(resamples))
  const indices = sizes.map((n) => new Int32Array(n))

  for (let b = 0; b < resamples; b++) {
    for (let c = 0; c < cellCount; c++) {
      const n = sizes[c]
      for (let i = 0; i < n; i++) indices[c][i] = Math.floor(rand() * n)
    }
    comparisons.forEach((comparison, k) => {
      let methodTotal = 0
      let baseTotal = 0
      for (let c = 0; c < cellCount; c++) {
        let methodSum = 0
        let baseSum = 0
        for (let i = 0; i < sizes[c]; i++) {
          methodSum += comparison.method[c][indices[c][i]]
          baseSum += comparison.base[c][indices[c][i]]
        }
        methodTotal += methodSum / sizes[c]
        baseTotal += baseSum / sizes[c]
      }
      draws[k][b] = 1 - methodTotal / baseTotal
    })
  }

  return comparisons.map((comparison, k) => {
    const sorted = Float64Array.from(draws[k]).sort()
    return { estimate: pooledReduction(comparison), low: percentile(sorted, 0.025), high: percentile(sorted, 0.975) }
  })
}

export type Verdict = 'supported' | 'partial' | 'notSupported'

/** The pre-registered decision rule. */
export function hypothesisVerdict(estimate: number, low: number, target: number): Verdict {
  if (low > 0 && estimate >= target) return 'supported'
  if (low > 0) return 'partial'
  return 'notSupported'
}
