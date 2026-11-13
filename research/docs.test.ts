import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import benchmark from './results/benchmark.json' with { type: 'json' }
import { abstractHtml, annexHtml, assertVerdicts, district, extra, fmt, hyp, pct, pooled } from './docs.ts'

// Git on Windows may check files out with CRLF line endings; everything below compares text with LF
const lf = (text: string) => text.replaceAll('\r\n', '\n')
const file = (name: string) => lf(readFileSync(new URL(`../${name}`, import.meta.url), 'utf8'))
const sha = (text: string) => createHash('sha256').update(text).digest('hex')

describe('the pre-registration', () => {
  it('is the file the benchmark ran against (its SHA-256 is recorded in the results)', () => {
    expect(sha(file('research/PREREGISTRATION.md'))).toBe(benchmark.meta.preregistrationSha256)
  })

  it('states the hypotheses and the targets the code tests', () => {
    const text = file('research/PREREGISTRATION.md')
    for (const id of ['H1', 'H2', 'H3']) expect(text).toContain(`**${id}**`)
    expect(text).toContain('**10%**')
    expect(text).toContain('**15%**')
    expect(text).toContain('**2%**')
    expect([hyp.H1.target, hyp.H2.target, hyp.H3.target]).toEqual([0.1, 0.15, 0.02])
  })

  it('says it is a draft for the weekly standup, which the supervisor has not reviewed', () => {
    expect(file('research/PREREGISTRATION.md')).toContain('DRAFT for the weekly standup')
  })

  it('was run with N ≥ 100 instances', () => {
    expect(benchmark.meta.totalInstances).toBeGreaterThanOrEqual(100)
    expect(benchmark.meta.totalInstances).toBe(benchmark.meta.instancesPerSize * benchmark.meta.sizes.length)
    expect(benchmark.meta.run).toBe('registered')
  })
})

describe('docs/moldsef are built from the benchmark', () => {
  it('has an abstract that is exactly what research/docs.ts builds (run makeDocs.ts after a new benchmark)', () => {
    expect(file('docs/moldsef/abstract.html')).toBe(abstractHtml())
  })

  it('has a visual annex that is exactly what research/docs.ts builds', () => {
    expect(file('docs/moldsef/visual-annex.html')).toBe(annexHtml())
  })

  it('writes prose that matches the verdicts of the benchmark', () => {
    expect(() => assertVerdicts()).not.toThrow()
    for (const h of Object.values(hyp)) expect(h.verdict).toBe('supported')
    expect(file('docs/moldsef/abstract.html')).toContain('<b>All three hypotheses are supported.</b>')
    expect(file('docs/moldsef/abstract.html')).toContain('<b>But the genetic algorithm is not the best method.</b>')
  })

  it('quotes the main numbers of the benchmark', () => {
    const abstract = file('docs/moldsef/abstract.html')
    expect(abstract).toContain(`${pct(hyp.H1.estimate)} against greedy`)
    expect(abstract).toContain(`${fmt(pooled.ga.km, 1)}`)
    expect(abstract).toContain(`${fmt(district.mdlSaved)} MDL`)
    expect(abstract).toContain(`${pct(extra.cw_vs_nn.estimate)} against greedy`)
  })

  it('says what is assumed and what is not verified', () => {
    const abstract = file('docs/moldsef/abstract.html')
    expect(abstract).toContain('Nobody has published how full the containers are')
    expect(abstract).toContain('Unverified or assumed')
    expect(abstract).toContain('the supervisor has not yet reviewed them')
  })

  it('uses Times New Roman at 12 pt and stays small enough to upload', () => {
    const abstract = file('docs/moldsef/abstract.html')
    expect(abstract).toContain('font-family: "Times New Roman"')
    expect(abstract).toContain('font-size: 12pt')
    expect(Buffer.byteLength(abstract)).toBeLessThan(1_000_000)
  })

  it('has PDFs of the documents, each under 1 MB', () => {
    for (const name of ['docs/moldsef/abstract.pdf', 'docs/moldsef/visual-annex.pdf', 'docs/poster/poster-A0.pdf']) {
      const size = readFileSync(new URL(`../${name}`, import.meta.url)).length
      expect(size, name).toBeGreaterThan(10_000)
      expect(size, name).toBeLessThan(1_000_000)
    }
  })

  it('has a poster with two inlined QR codes and the registered numbers', () => {
    const poster = file('docs/poster/poster-A0.html')
    expect(poster).toContain('@page { size: 841mm 1189mm; margin: 0; }')
    expect(poster).toContain(file('docs/poster/qr-site.svg').trim())
    expect(poster).toContain(file('docs/poster/qr-code.svg').trim())
    expect(poster).toContain('plastic-free-kappa.vercel.app')
    expect(poster).toContain(pct(hyp.H1.estimate))
  })
})

describe('the pitch and the defence notes', () => {
  const pitch = file('docs/PITCH.md')

  it('quotes the benchmark and the cost model', () => {
    expect(pitch).toContain(`${(hyp.H1.estimate * 100).toFixed(1)}%`)
    expect(pitch).toContain(`${(hyp.H2.estimate * 100).toFixed(1)}%`)
    expect(pitch).toContain(`${(hyp.H3.estimate * 100).toFixed(1)}%`)
    expect(pitch).toContain(`${(extra.cw_vs_nn.estimate * 100).toFixed(1)}%`)
    expect(pitch).toContain(`${((1 - pooled.cw.km / pooled.ga.km) * 100).toFixed(1)}%`)
    expect(pitch).toContain(`${fmt(Math.round(district.kmSaved / 100) * 100)} kilometres`)
    expect(pitch).toContain(`${Math.round(district.co2KgSaved / 1000)} tonnes`)
    expect(pitch).toContain(`${Math.round(district.mdlSaved / 1000)},000 lei`)
  })

  it('is about three minutes: 350–520 words in the pitch section', () => {
    const section = pitch.split('## The pitch')[1].split('### Demo steps')[0]
    const words = section.split(/\s+/).filter(Boolean).length
    expect(words).toBeGreaterThan(350)
    expect(words).toBeLessThan(520)
  })

  it('has defence notes that explain each method and the questions of the jury', () => {
    expect(existsSync(new URL('../docs/DEFENCE_NOTES.md', import.meta.url))).toBe(true)
    const notes = file('docs/DEFENCE_NOTES.md')
    for (const word of ['nearest-neighbour', 'Clarke–Wright', '2-opt', 'genetic algorithm', 'bootstrap', 'mulberry32', 'split']) expect(notes).toContain(word)
  })
})

describe('the logbook', () => {
  const log = file('docs/moldsef/logbook.md')

  it('has the five original iterations and the upgrade entries', () => {
    for (const n of [1, 2, 3, 4, 5]) expect(log).toContain(`| ${n} | 2026-10-21 |`)
    for (const n of [6, 7, 8, 9, 10, 11]) expect(log).toContain(`### Entry ${n} —`)
  })

  it('does not tick any student-check box and records that the supervisor accepted a solo entry', () => {
    expect(log).not.toContain('☑')
    expect(log).not.toContain('✅')
    expect(log).toContain('the supervisor said a solo entry is fine')
  })

  it('quotes real commit hashes', () => {
    for (const hash of ['5e9ba0d', '2a0af63', '04dcca6', '3f63522', 'ec59004']) expect(log).toContain(hash)
  })
})
