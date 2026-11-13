import { describe, expect, it } from 'vitest'
import benchmark from '../../research/results/benchmark.json'
import { findingValues, formatPercent, hypothesisVerdict, fill } from '../utils/research'
import { researchTexts } from './research'
import { routesTexts } from './routes'

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

function walk(en: unknown, other: unknown, path: string) {
  if (typeof en === 'string') {
    expect(typeof other, path).toBe('string')
    expect(placeholders(other as string), path).toEqual(placeholders(en))
  } else if (Array.isArray(en)) {
    expect(Array.isArray(other), path).toBe(true)
    expect((other as unknown[]).length, path).toBe(en.length)
    en.forEach((item, i) => walk(item, (other as unknown[])[i], `${path}[${i}]`))
  } else if (en && typeof en === 'object') {
    expect(Object.keys(other as object).sort(), path).toEqual(Object.keys(en).sort())
    for (const key of Object.keys(en)) walk((en as Record<string, unknown>)[key], (other as Record<string, unknown>)[key], `${path}.${key}`)
  }
}

describe('texts of the research and route pages', () => {
  it('every language has the same keys and the same {placeholders} as English', () => {
    for (const lang of ['ro', 'ru'] as const) {
      walk(researchTexts.en, researchTexts[lang], `research.${lang}`)
      walk(routesTexts.en, routesTexts[lang], `routes.${lang}`)
    }
  })

  it('has a label for every sensitivity variation of the benchmark', () => {
    for (const variation of benchmark.sensitivity) {
      for (const lang of ['en', 'ro', 'ru'] as const) expect(researchTexts[lang].variations[variation.id], `${lang}.${variation.id}`).toBeTruthy()
    }
  })

  it('no placeholder is left unfilled in the findings', () => {
    const v = findingValues(benchmark)
    for (const lang of ['en', 'ro', 'ru'] as const) {
      for (const text of researchTexts[lang].findings) expect(fill(text, { ...v })).not.toMatch(/\{\w+\}/)
    }
  })
})

describe('the claims in the findings match the registered results', () => {
  const h = benchmark.primary.hypotheses
  const v = findingValues(benchmark)

  it('finding 1: all three hypotheses reached their targets, with intervals above zero', () => {
    for (const id of ['H1', 'H2', 'H3'] as const) {
      expect(h[id].verdict).toBe('supported')
      expect(h[id].low).toBeGreaterThan(0)
      expect(h[id].estimate).toBeGreaterThanOrEqual(h[id].target)
    }
    expect(v.a).toBeLessThan(v.b)
  })

  it('finding 2: Clarke–Wright is shorter than the genetic algorithm and is far faster', () => {
    const { cw, ga } = benchmark.primary.pooled
    expect(cw.km).toBeLessThan(ga.km)
    expect(cw.ms * 100).toBeLessThan(ga.ms)
    expect(benchmark.primary.extra.ga_vs_cw.high).toBeLessThan(0)
    expect(v.e).toBeGreaterThan(0)
  })

  it('finding 3: the saving is smaller when the depot is at the edge of the city', () => {
    expect(v.f).toBeLessThan(v.b)
    expect(v.f).toBeGreaterThan(0)
  })

  it('reports the verdicts with the rule fixed in the pre-registration', () => {
    for (const x of Object.values(h)) expect(x.verdict).toBe(hypothesisVerdict(x.estimate, x.low, x.target))
  })
})

describe('formatPercent', () => {
  it('formats with the language’s own separators and an explicit sign', () => {
    expect(formatPercent(0.127, 'en', 1, true)).toBe('+12.7%')
    expect(formatPercent(0.127, 'ro', 1)).toMatch(/12,7/)
  })
})
