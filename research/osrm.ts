/** Road distances and times from the OSRM routing engine's public demo server (OpenStreetMap road network). */
export const OSRM = 'https://router.project-osrm.org'
export const PAUSE_MS = 1200

export interface Point {
  lat: number
  lon: number
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** One /table request: distances and durations from the `sources` to the `destinations` (at most 100 coordinates in all). */
export async function tableBlock(points: Point[], sources: number[], destinations: number[]) {
  const used = [...sources, ...destinations]
  const coordinates = used.map((i) => `${points[i].lon.toFixed(6)},${points[i].lat.toFixed(6)}`).join(';')
  const sourceIds = sources.map((_, k) => k).join(';')
  const destinationIds = destinations.map((_, k) => sources.length + k).join(';')
  const url = `${OSRM}/table/v1/driving/${coordinates}?sources=${sourceIds}&destinations=${destinationIds}&annotations=duration,distance`
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'research-benchmark-client/0.1' } })
      if (response.ok) {
        const json = (await response.json()) as { code: string; distances: (number | null)[][]; durations: (number | null)[][] }
        if (json.code === 'Ok') return json
      }
    } catch {
      // network hiccup: wait and try again
    }
    await sleep(3000 * attempt)
  }
  throw new Error('OSRM did not answer for a block')
}
