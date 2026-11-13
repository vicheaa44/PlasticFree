import { describe, expect, it } from 'vitest'
import { seededRandom } from '../src/utils/routing/random.ts'
import { bootstrapReduction, hypothesisVerdict, percentile, pooledReduction } from './stats.ts'

describe('pooled reduction', () => {
  it('is 1 − method / baseline of the equal-weight mean of the cell means', () => {
    const base = [Float64Array.from([10, 10]), Float64Array.from([20, 20, 20, 20])]
    const method = [Float64Array.from([9, 9]), Float64Array.from([16, 16, 16, 16])]
    // pooled base = (10 + 20) / 2 = 15; pooled method = (9 + 16) / 2 = 12.5; reduction = 1 − 12.5 / 15
    expect(pooledReduction({ method, base })).toBeCloseTo(1 - 12.5 / 15, 12)
  })

  it('is negative when the method is longer than the baseline', () => {
    expect(pooledReduction({ method: [Float64Array.from([12])], base: [Float64Array.from([10])] })).toBeCloseTo(-0.2, 12)
  })
})

describe('bootstrap', () => {
  it('a method that is exactly 20% shorter on every instance gives 20% with a zero-width interval', () => {
    const base = [Float64Array.from([10, 12, 14, 9]), Float64Array.from([30, 31, 29])]
    const method = base.map((cell) => cell.map((v) => v * 0.8))
    const [result] = bootstrapReduction([{ method, base }], 300, 'test|boot')
    expect(result.estimate).toBeCloseTo(0.2, 10)
    expect(result.low).toBeCloseTo(0.2, 10)
    expect(result.high).toBeCloseTo(0.2, 10)
  })

  it('is reproducible and the interval contains the estimate', () => {
    const rand = seededRandom('stats|data')
    const base = [Float64Array.from({ length: 80 }, () => 100 + 20 * rand())]
    const method = [base[0].map((v) => v * 0.9 + (rand() - 0.5) * 8)]
    const first = bootstrapReduction([{ method, base }], 500, 'test|boot')[0]
    const second = bootstrapReduction([{ method, base }], 500, 'test|boot')[0]
    expect(first).toEqual(second)
    expect(first.low).toBeLessThanOrEqual(first.estimate)
    expect(first.high).toBeGreaterThanOrEqual(first.estimate)
  })

  it('percentile interpolates', () => {
    expect(percentile([1, 2, 3, 4, 5], 0.5)).toBe(3)
    expect(percentile([0, 10], 0.25)).toBe(2.5)
  })
})

describe('the registered decision rule', () => {
  it('supports a hypothesis only if the estimate reaches the target and the interval stays above zero', () => {
    expect(hypothesisVerdict(0.12, 0.08, 0.1)).toBe('supported')
    expect(hypothesisVerdict(0.07, 0.04, 0.1)).toBe('partial')
    expect(hypothesisVerdict(0.12, -0.01, 0.1)).toBe('notSupported')
    expect(hypothesisVerdict(-0.05, -0.1, 0.1)).toBe('notSupported')
  })
})
