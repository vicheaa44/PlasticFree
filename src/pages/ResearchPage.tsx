import { useState, type ReactNode } from 'react'
import benchmark from '../../research/results/benchmark.json'
import { PageHeader } from '../components/PageHeader'
import { SectionTitle, Wrap } from '../components/SectionTitle'
import { useLanguage } from '../i18n/LanguageContext'
import { researchTexts } from '../i18n/research'
import { routesTexts } from '../i18n/routes'
import { formatNumber } from '../utils/format'
import { DEFAULT_COSTS, DEFAULT_SCHOOL, districtSavings, schoolSavings, sensorComparison } from '../utils/routeEconomics'
import { fill, findingValues, formatFixed, formatPercent, hypothesisVerdict, type Verdict } from '../utils/research'

type MethodId = 'nn' | 'cw' | 'ls' | 'ga'
const METHODS: MethodId[] = ['nn', 'cw', 'ls', 'ga']
const HYPOTHESES = ['H1', 'H2', 'H3'] as const
const SIZES = [50, 100, 150] as const

const pooled = benchmark.primary.pooled
const bySize = benchmark.primary.bySize

const VERDICT_STYLE: Record<Verdict, string> = {
  supported: 'bg-[#12361f] text-[#7ee0a2]',
  partial: 'bg-[#3a2f10] text-[#f2cb6b]',
  notSupported: 'bg-[#3a1a18] text-[#ff9b8f]',
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[4px] bg-card p-5 sm:p-6 ${className}`}>{children}</div>
}

function Th({ children, align = 'right' }: { children: ReactNode; align?: 'left' | 'right' }) {
  return <th className={`whitespace-nowrap px-3 py-2 ${align === 'left' ? 'text-left' : 'text-right'} font-mono text-[0.68rem] font-medium uppercase tracking-[0.06em] text-white/45`}>{children}</th>
}

function Td({ children, align = 'right', strong = false }: { children: ReactNode; align?: 'left' | 'right'; strong?: boolean }) {
  return <td className={`px-3 py-3 ${align === 'left' ? 'text-left' : 'text-right'} tabular-nums ${strong ? 'text-white' : 'text-white/70'}`}>{children}</td>
}

function Table({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-2 overflow-x-auto px-2">
      <table className="w-full min-w-[34rem] border-collapse text-sm [&_tbody_tr]:border-t [&_tbody_tr]:border-white/10">{children}</table>
    </div>
  )
}

function Slider({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3 text-sm text-white/70">
        <span>{label}</span>
        <span className="font-mono text-base text-white">{format ? format(value) : value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[#1e6ef3]" />
    </label>
  )
}

function Segmented<T extends string | number>({ options, value, onChange, label }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div>
      <p className="text-sm text-white/70">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={String(option.id)}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={`rounded-[4px] px-3 py-1.5 text-sm tracking-[-0.02em] ${value === option.id ? 'bg-brand text-white' : 'bg-black text-white/65 hover:text-white'}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ResearchPage() {
  const { lang } = useLanguage()
  const r = researchTexts[lang]
  const methods = routesTexts[lang].method
  const pct = (x: number, digits = 1, signed = false) => formatPercent(x, lang, digits, signed)
  const n = (x: number, digits = 0) => formatNumber(x, lang, digits)

  const [size, setSize] = useState<(typeof SIZES)[number]>(100)
  const [rounds, setRounds] = useState(3)
  const [diesel, setDiesel] = useState(DEFAULT_COSTS.dieselMdlPerLitre)
  const [method, setMethod] = useState<Exclude<MethodId, 'nn'>>('cw')
  const [sensor, setSensor] = useState(350)
  const [students, setStudents] = useState(DEFAULT_SCHOOL.students)
  const [adoption, setAdoption] = useState(DEFAULT_SCHOOL.adoption)

  const values = findingValues(benchmark)
  const findings = r.findings.map((text) => fill(text, { a: formatFixed(values.a, lang), b: formatFixed(values.b, lang), c: formatFixed(values.c, lang), d: formatFixed(values.d, lang), e: formatFixed(values.e, lang), f: formatFixed(values.f, lang), s: n(values.s) }))

  // district economics: kilometres per round from the benchmark; minutes from the average speed of each method's routes
  const costs = { ...DEFAULT_COSTS, dieselMdlPerLitre: diesel }
  const row = bySize.find((s) => s.size === size)!
  const trip = (id: MethodId) => ({ km: row.methods[id].km, minutes: row.methods[id].km * (pooled[id].minutes / pooled[id].km) })
  const savings = districtSavings(trip('nn'), trip(method), rounds * 52, costs)
  const perRound = districtSavings(trip('nn'), trip(method), 1, costs)
  const sensorResult = sensorComparison(savings, size, sensor)
  const school = schoolSavings({ ...DEFAULT_SCHOOL, students, adoption })

  return (
    <div>
      <PageHeader eyebrow={r.eyebrow} title={r.title} sub={r.sub} />

      <Wrap className="space-y-20 pb-20">
        <p className="rounded-[4px] border border-white/15 bg-card px-5 py-4 text-sm leading-relaxed text-white/70">{r.banner}</p>

        {/* Hypotheses */}
        <section>
          <SectionTitle eyebrow={r.hypEyebrow} title={r.hypTitle} />
          <p className="mt-4 max-w-3xl text-white/60">{fill(r.hypIntro, { date: benchmark.meta.date })}</p>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {HYPOTHESES.map((id) => {
              const h = benchmark.primary.hypotheses[id]
              const verdict = hypothesisVerdict(h.estimate, h.low, h.target)
              return (
                <Card key={id} className="flex flex-col">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-lg leading-tight tracking-[-0.03em]">{r.hyp[id].title}</h3>
                    <span className={`rounded-[2px] px-2 py-1 font-mono text-[0.62rem] uppercase tracking-[0.06em] ${VERDICT_STYLE[verdict]}`}>{r.verdict[verdict]}</span>
                  </div>
                  <p className="mt-3 flex-1 text-sm text-white/60">{r.hyp[id].text}</p>
                  <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
                    <div>
                      <dt className="eyebrow">{r.target}</dt>
                      <dd className="mt-1 text-2xl tracking-[-0.04em]">≥ {pct(h.target, 0)}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow">{r.observed}</dt>
                      <dd className="mt-1 text-2xl tracking-[-0.04em]">{pct(h.estimate)}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow">{r.interval}</dt>
                      <dd className="mt-1 text-xs text-white/60">
                        {pct(h.low)} … {pct(h.high)}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-white/45">{fill(r.sizesWon, { n: h.sizesWon })}</p>
                </Card>
              )
            })}
          </div>
          <p className="mt-6 max-w-3xl text-sm text-white/45">{r.hypNote}</p>
        </section>

        {/* Benchmark */}
        <section>
          <SectionTitle eyebrow={r.benchEyebrow} title={r.benchTitle} />
          <p className="mt-4 max-w-3xl text-white/60">{fill(r.benchNote, { instances: benchmark.meta.totalInstances })}</p>
          <Card className="mt-8">
            <Table>
              <thead>
                <tr>
                  <Th align="left">{r.colMethod}</Th>
                  <Th>{r.colKm}</Th>
                  <Th>{r.colRoutes}</Th>
                  <Th>{r.colTime}</Th>
                  <Th>{r.colFuel}</Th>
                  <Th>{r.colCo2}</Th>
                  <Th>{r.colMs}</Th>
                </tr>
              </thead>
              <tbody>
                {METHODS.map((id) => (
                  <tr key={id}>
                    <Td align="left" strong>
                      {methods[id].name}
                      <span className="block text-xs font-normal text-white/45">{methods[id].desc}</span>
                    </Td>
                    <Td strong>{n(pooled[id].km, 1)} km</Td>
                    <Td>{n(pooled[id].routes, 1)}</Td>
                    <Td>{n(pooled[id].minutes / 60, 1)} h</Td>
                    <Td>{n(pooled[id].fuelLitres)} L</Td>
                    <Td>{n(pooled[id].co2Kg)} kg</Td>
                    <Td>{pooled[id].ms < 10 ? `${n(pooled[id].ms, 1)} ms` : `${n(pooled[id].ms)} ms`}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <p className="mt-3 text-xs text-white/45">{r.referenceNote}</p>

            <h3 className="mt-8 text-lg tracking-[-0.03em]">{r.bySizeTitle}</h3>
            <div className="mt-3">
              <Table>
                <thead>
                  <tr>
                    <Th align="left">{r.colSize}</Th>
                    {METHODS.map((id) => (
                      <Th key={id}>{methods[id].name}</Th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bySize.map((s) => (
                    <tr key={s.size}>
                      <Td align="left" strong>
                        {fill(r.sizeLabel, { n: s.size })}
                      </Td>
                      {METHODS.map((id) => (
                        <Td key={id}>{n(s.methods[id].km, 1)}</Td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card>

          <h3 className="mt-12 text-2xl tracking-[-0.03em]">{r.findingsTitle}</h3>
          <ol className="mt-5 max-w-3xl space-y-4">
            {findings.map((text, i) => (
              <li key={i} className="flex gap-4">
                <span className="mt-0.5 font-mono text-sm text-brand">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-white/70">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Sensitivity */}
        <section>
          <SectionTitle title={r.sensTitle} />
          <p className="mt-4 max-w-3xl text-white/60">{r.sensNote}</p>
          <Card className="mt-6">
            <Table>
              <thead>
                <tr>
                  <Th align="left">{r.colAssumption}</Th>
                  <Th>{r.colLs}</Th>
                  <Th>{r.colGa}</Th>
                  <Th>{r.colCw}</Th>
                </tr>
              </thead>
              <tbody>
                {benchmark.sensitivity.map((v) => (
                  <tr key={v.id}>
                    <Td align="left">{r.variations[v.id] ?? v.label}</Td>
                    <Td>{pct(v.lsVsNn.estimate, 1, true)}</Td>
                    <Td>{pct(v.gaVsNn.estimate, 1, true)}</Td>
                    <Td>{pct(v.cwVsNn.estimate, 1, true)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </section>

        {/* Economics */}
        <section>
          <SectionTitle eyebrow={r.econEyebrow} title={r.econTitle} />
          <p className="mt-4 max-w-3xl text-white/60">{r.econIntro}</p>

          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <h3 className="text-xl tracking-[-0.03em]">{r.districtTitle}</h3>
              <div className="mt-5 space-y-5">
                <Segmented label={r.fSize} value={size} onChange={setSize} options={SIZES.map((s) => ({ id: s, label: String(s) }))} />
                <Segmented
                  label={r.fMethod}
                  value={method}
                  onChange={setMethod}
                  options={(['cw', 'ls', 'ga'] as const).map((id) => ({ id, label: methods[id].name }))}
                />
                <Slider label={r.fRounds} value={rounds} min={1} max={7} step={1} onChange={setRounds} />
                <Slider label={r.fDiesel} value={diesel} min={15} max={35} step={1} onChange={setDiesel} format={(v) => `${v} MDL`} />
              </div>
              <div className="mt-6">
                <Table>
                  <thead>
                    <tr>
                      <Th align="left"> </Th>
                      <Th>{r.perRound}</Th>
                      <Th>{r.perYear}</Th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <Td align="left">{r.rowKm}</Td>
                      <Td>{n(perRound.kmSaved, 1)} km</Td>
                      <Td strong>{n(savings.kmSaved)} km</Td>
                    </tr>
                    <tr>
                      <Td align="left">{r.rowFuel}</Td>
                      <Td>{n(perRound.fuelLitresSaved)} L</Td>
                      <Td strong>{n(savings.fuelLitresSaved)} L</Td>
                    </tr>
                    <tr>
                      <Td align="left">{r.rowCo2}</Td>
                      <Td>{n(perRound.co2KgSaved)} kg</Td>
                      <Td strong>{n(savings.co2KgSaved / 1000, 1)} t</Td>
                    </tr>
                    <tr>
                      <Td align="left">{r.rowMoney}</Td>
                      <Td>{n(perRound.mdlSaved)} MDL</Td>
                      <Td strong>{n(savings.mdlSaved)} MDL</Td>
                    </tr>
                  </tbody>
                </Table>
              </div>
              <p className="mt-4 text-white">{fill(r.districtSummary, { km: n(savings.kmSaved), co2: n(savings.co2KgSaved / 1000, 1), mdl: n(savings.mdlSaved), eur: n(savings.eurSaved) })}</p>
              <p className="mt-3 text-sm text-white/45">{r.timeNote}</p>
            </Card>

            <div className="space-y-4">
              <Card>
                <h3 className="text-xl tracking-[-0.03em]">{r.sensorTitle}</h3>
                <div className="mt-5">
                  <Slider label={r.fSensor} value={sensor} min={50} max={800} step={25} onChange={setSensor} format={(v) => `€${v}`} />
                </div>
                <p className="mt-5 text-white">{fill(r.sensorSaving, { eur: n(sensorResult.routeSavingPerContainerEur) })}</p>
                <p className="mt-2 text-white/70">
                  {sensorResult.paybackYears === null ? r.sensorNever : fill(r.sensorPayback, { years: n(sensorResult.paybackYears, 1) })}
                </p>
                <p className="mt-3 text-sm text-white/45">{r.sensorNote}</p>
              </Card>

              <Card>
                <h3 className="text-xl tracking-[-0.03em]">{r.schoolTitle}</h3>
                <div className="mt-5 space-y-5">
                  <Slider label={r.fStudents} value={students} min={200} max={2000} step={100} onChange={setStudents} format={(v) => n(v)} />
                  <Slider label={r.fAdoption} value={adoption} min={0.1} max={1} step={0.05} onChange={setAdoption} format={(v) => pct(v, 0)} />
                </div>
                <p className="mt-5 text-white">{fill(r.schoolSummary, { adopters: n(school.adopters), kg: n(school.plasticKgPerYear), eur: n(school.studentsEurPerYear) })}</p>
                <p className="mt-2 text-white/70">{fill(r.schoolMore, { oneoff: n(school.oneOffEur), disposal: n(school.disposalEurPerYear) })}</p>
                <p className="mt-3 text-sm text-white/45">{r.schoolNote}</p>
              </Card>
            </div>
          </div>
        </section>

        <section className="max-w-3xl">
          <h3 className="text-2xl tracking-[-0.03em]">{r.limitsTitle}</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-white/65">
            {r.limits.map((limit) => (
              <li key={limit}>{limit}</li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-white/45">{r.repoNote}</p>
        </section>
      </Wrap>
    </div>
  )
}
