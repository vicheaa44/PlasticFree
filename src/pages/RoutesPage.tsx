import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Btn } from '../components/Btn'
import { PageHeader } from '../components/PageHeader'
import { RouteMap, type MapStop } from '../components/RouteMap'
import { Wrap } from '../components/SectionTitle'
import pool from '../data/recyclingPool.json'
import { useLanguage } from '../i18n/LanguageContext'
import { routesTexts } from '../i18n/routes'
import { formatNumber } from '../utils/format'
import { drawInstance, symmetricInstance, totalLength, totalTime, type Pool, type Routes } from '../utils/routing/instance'
import { METHOD_IDS, solve, type MethodId } from '../utils/routing/solvers'
import { tripCost } from '../utils/routeEconomics'

const POOL = pool as unknown as Pool
const MAX_STOPS = POOL.sites.length
const DEMAND = { min: 20, max: 120 }

function fill(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, String(value)), template)
}

interface Plan {
  day: number
  stops: MapStop[]
  results: Record<MethodId, { routes: Routes; km: number; minutes: number }>
}

export function RoutesPage() {
  const { lang } = useLanguage()
  const r = routesTexts[lang]
  const [size, setSize] = useState(40)
  const [capacity, setCapacity] = useState(800)
  const [day, setDay] = useState(1)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [busy, setBusy] = useState(false)
  const [shown, setShown] = useState<MethodId>('ga')

  function run(nextDay: number) {
    setBusy(true)
    // let the browser paint "Planning…" before the (about one second) computation starts
    window.setTimeout(() => {
      const seed = `ui|${size}|${nextDay}`
      const { instance, siteIndices } = drawInstance(POOL, { size, demandMin: DEMAND.min, demandMax: DEMAND.max, capacity }, seed)
      const symmetric = symmetricInstance(instance)
      const results = {} as Plan['results']
      for (const method of METHOD_IDS) {
        const routes = solve(method, symmetric, `${seed}|ga`)
        results[method] = { routes, km: totalLength(instance.dist, routes) / 1000, minutes: totalTime(instance, routes) / 60 }
      }
      const stops: MapStop[] = siteIndices.map((siteIndex, k) => {
        const site = POOL.sites[siteIndex]
        return { lat: site.lat, lon: site.lon, n: k + 1, kg: instance.demand[k + 1], name: site.name }
      })
      setPlan({ day: nextDay, stops, results })
      setDay(nextDay)
      setBusy(false)
    }, 30)
  }

  const labels = useMemo(
    () => ({ depot: r.depot, stop: (n: number, kg: number) => fill(r.stopInfo, { n, kg }), route: r.routeLabel, unnamed: r.unnamed }),
    [r]
  )

  const baseline = plan?.results.nn.km ?? 0
  const shortest = plan ? Math.min(...METHOD_IDS.map((m) => plan.results[m].km)) : 0

  return (
    <div>
      <PageHeader eyebrow={r.eyebrow} title={r.title} sub={r.sub} />

      <Wrap className="pb-16">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <section className="min-w-0 rounded-[4px] bg-card p-5 sm:p-6">
            <h2 className="text-xl tracking-[-0.03em]">{r.controlsTitle}</h2>
            <div className="mt-5 space-y-6">
              <label className="block">
                <span className="flex items-baseline justify-between text-sm text-white/70">
                  <span>{r.stops}</span>
                  <span className="font-mono text-base text-white">{size}</span>
                </span>
                <input type="range" min={10} max={Math.min(100, MAX_STOPS)} step={5} value={size} onChange={(e) => setSize(Number(e.target.value))} className="mt-2 w-full accent-[#1e6ef3]" />
              </label>
              <label className="block">
                <span className="flex items-baseline justify-between text-sm text-white/70">
                  <span>{r.capacity}</span>
                  <span className="font-mono text-base text-white">{formatNumber(capacity, lang)}</span>
                </span>
                <input type="range" min={300} max={1500} step={100} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className="mt-2 w-full accent-[#1e6ef3]" />
              </label>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Btn onClick={() => run(day)} disabled={busy}>
                {busy ? r.planning : r.plan}
              </Btn>
              <Btn variant="ghost" onClick={() => run(day + 1)} disabled={busy}>
                {r.newDay}
              </Btn>
            </div>
            {plan && <p className="eyebrow mt-4">{fill(r.drawn, { n: plan.day })}</p>}
            <p className="mt-5 text-sm leading-relaxed text-white/50">{r.assumptions}</p>
          </section>

          <section className="min-w-0 rounded-[4px] bg-card p-5 sm:p-6">
            <h2 className="text-xl tracking-[-0.03em]">{r.resultsTitle}</h2>
            {!plan ? (
              <p className="mt-6 text-white/60">{r.empty}</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[40rem] border-collapse text-sm">
                  <thead>
                    <tr className="text-left font-mono text-[0.68rem] uppercase tracking-[0.06em] text-white/45">
                      <th className="py-2 pr-3">{r.colMethod}</th>
                      <th className="px-3 py-2 text-right">{r.colKm}</th>
                      <th className="px-3 py-2 text-right">{r.colRoutes}</th>
                      <th className="px-3 py-2 text-right">{r.colTime}</th>
                      <th className="px-3 py-2 text-right">{r.colFuel}</th>
                      <th className="px-3 py-2 text-right">{r.colCo2}</th>
                      <th className="px-3 py-2 text-right">{r.colCost}</th>
                      <th className="pl-3 py-2 text-right">{r.colSaved}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {METHOD_IDS.map((method) => {
                      const result = plan.results[method]
                      const cost = tripCost({ km: result.km, minutes: result.minutes })
                      const saved = baseline > 0 ? 1 - result.km / baseline : 0
                      return (
                        <tr key={method} className="border-t border-white/10 align-top">
                          <td className="py-3 pr-3">
                            <span className="text-white">{r.method[method].name}</span>
                            {Math.abs(result.km - shortest) < 1e-9 && <span className="ml-2 rounded-[2px] bg-brand px-1.5 py-0.5 font-mono text-[0.62rem] uppercase">{r.best}</span>}
                            <span className="mt-0.5 block text-xs text-white/45">{r.method[method].desc}</span>
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums">{formatNumber(result.km, lang, 1)} km</td>
                          <td className="px-3 py-3 text-right tabular-nums">{result.routes.length}</td>
                          <td className="px-3 py-3 text-right tabular-nums">{formatNumber(result.minutes / 60, lang, 1)} h</td>
                          <td className="px-3 py-3 text-right tabular-nums">{formatNumber(cost.fuelLitres, lang, 0)} L</td>
                          <td className="px-3 py-3 text-right tabular-nums">{formatNumber(cost.co2Kg, lang, 0)} kg</td>
                          <td className="px-3 py-3 text-right tabular-nums">{formatNumber(cost.totalMdl, lang, 0)} MDL</td>
                          <td className="pl-3 py-3 text-right tabular-nums">{method === 'nn' ? '—' : `−${formatNumber(saved * 100, lang, 1)}%`}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-5 text-sm">
              <Link to="/research" className="text-brand underline underline-offset-4">
                {r.researchLink}
              </Link>
            </p>
          </section>
        </div>

        {plan && (
          <section className="mt-4 rounded-[4px] bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl tracking-[-0.03em]">{r.mapTitle}</h2>
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label={r.showOnMap}>
                {METHOD_IDS.map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setShown(method)}
                    aria-pressed={shown === method}
                    className={`rounded-[4px] px-3 py-1.5 text-sm tracking-[-0.02em] ${shown === method ? 'bg-brand text-white' : 'bg-black text-white/65 hover:text-white'}`}
                  >
                    {r.method[method].name}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 h-[28rem] overflow-hidden rounded-[4px] sm:h-[34rem]">
              <RouteMap depot={POOL.depot} stops={plan.stops} routes={plan.results[shown].routes} labels={labels} />
            </div>
            <p className="mt-3 text-sm text-white/50">{r.mapNote}</p>
          </section>
        )}
      </Wrap>
    </div>
  )
}
