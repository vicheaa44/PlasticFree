import type { Site } from './instance.ts'

/** Two sites closer than this are one stop: a platform often has several mapped containers (and a node and a way). */
export const MERGE_DISTANCE_M = 30

/** The query that produced research/data/overpass-raw.json (12 km around the centre of Chișinău). */
export const SITES_QUERY =
  '[out:json][timeout:90];(nwr["amenity"="recycling"](around:12000,47.0105,28.8638);nwr["amenity"="waste_disposal"](around:12000,47.0105,28.8638););out center tags;'

export function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 6371000 * 2 * Math.asin(Math.min(1, Math.sqrt(a)))
}

interface RawElement {
  type?: string
  id?: number
  lat?: number
  lon?: number
  center?: { lat?: number; lon?: number }
  tags?: Record<string, string>
}

function takesPlastic(tags: Record<string, string>): boolean {
  return Object.entries(tags).some(([key, value]) => key.startsWith('recycling:plastic') && value === 'yes')
}

/**
 * Turns an Overpass answer into the list of container sites: recycling points and waste-disposal containers.
 * Recycling points are kept first (then by OpenStreetMap id as text), and any site within 30 m of one already
 * kept is merged into it. Elements without coordinates or of another kind are skipped.
 */
export function parseSites(json: unknown): Site[] {
  const elements = (json as { elements?: unknown } | null)?.elements
  if (!Array.isArray(elements)) return []

  const candidates: Site[] = []
  for (const raw of elements as RawElement[]) {
    if (!raw || typeof raw.id !== 'number' || typeof raw.type !== 'string') continue
    const lat = raw.lat ?? raw.center?.lat
    const lon = raw.lon ?? raw.center?.lon
    if (typeof lat !== 'number' || typeof lon !== 'number') continue
    const tags = raw.tags ?? {}
    const kind = tags.amenity
    if (kind !== 'recycling' && kind !== 'waste_disposal') continue
    const site: Site = { id: `${raw.type}/${raw.id}`, lat, lon, kind }
    if (tags.name) site.name = tags.name
    if (kind === 'recycling' && takesPlastic(tags)) site.plastic = true
    candidates.push(site)
  }

  candidates.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'recycling' ? -1 : 1) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))

  const kept: Site[] = []
  for (const site of candidates) {
    if (kept.some((other) => distanceMeters(other.lat, other.lon, site.lat, site.lon) < MERGE_DISTANCE_M)) continue
    kept.push(site)
  }
  return kept
}
