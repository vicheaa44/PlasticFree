import type { Lang } from '../i18n/translations'

export type Verdict = 'supported' | 'partial' | 'notSupported'

/** The pre-registered decision rule (research/PREREGISTRATION.md). */
export function hypothesisVerdict(estimate: number, low: number, target: number): Verdict {
  if (low > 0 && estimate >= target) return 'supported'
  if (low > 0) return 'partial'
  return 'notSupported'
}

const LOCALES: Record<Lang, string> = { en: 'en-GB', ro: 'ro-RO', ru: 'ru-RU' }

/** 0.1907 → "19.1%"; with `signed`, a leading + or − sign. */
export function formatPercent(value: number, lang: Lang, digits = 1, signed = false): string {
  return new Intl.NumberFormat(LOCALES[lang], {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: signed ? 'exceptZero' : 'auto',
  }).format(value)
}

export function formatFixed(value: number, lang: Lang, digits = 1): string {
  return new Intl.NumberFormat(LOCALES[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
}

/** Replaces {placeholders} in a translated sentence. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
}

interface Interval {
  estimate: number
  low: number
  high: number
}

/** The slice of benchmark.json that the sentences of "What the numbers say" quote. */
export interface FindingData {
  primary: {
    pooled: Record<'nn' | 'cw' | 'ls' | 'ga', { km: number; ms: number }>
    hypotheses: Record<'H1' | 'H2' | 'H3', Interval>
    extra: Record<'cw_vs_nn', Interval>
  }
  sensitivity: { id: string; gaVsNn: Interval }[]
}

/** Numbers for the four findings, as percentages with one decimal (the sentences say "{a}%"). */
export function findingValues(data: FindingData): Record<'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 's', number> {
  const { pooled, hypotheses, extra } = data.primary
  const edge = data.sensitivity.find((v) => v.id === 'edge')
  return {
    a: hypotheses.H1.estimate * 100,
    b: hypotheses.H2.estimate * 100,
    c: hypotheses.H3.estimate * 100,
    d: extra.cw_vs_nn.estimate * 100,
    e: (1 - pooled.cw.km / pooled.ga.km) * 100,
    f: (edge?.gaVsNn.estimate ?? 0) * 100,
    s: Math.max(1, Math.round(pooled.cw.ms)),
  }
}
