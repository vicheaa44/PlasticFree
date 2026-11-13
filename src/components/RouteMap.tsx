import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import type { Routes } from '../utils/routing/instance'

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

/** Colours that stay readable on the dark map; trips repeat the list when there are more of them. */
const ROUTE_COLORS = ['#1e6ef3', '#f5a623', '#3ddc97', '#ff5d73', '#b388ff', '#2ee6d6', '#ffd166', '#ff8fab', '#9bd14c', '#7dc4ff']

export interface MapStop {
  lat: number
  lon: number
  /** 1-based number of the stop (index in the instance) */
  n: number
  kg: number
  name?: string
}

interface RouteMapProps {
  depot: { lat: number; lon: number }
  stops: MapStop[]
  routes: Routes
  labels: { depot: string; stop: (n: number, kg: number) => string; route: string; unnamed: string }
}

function popupFor(title: string, line: string): HTMLElement {
  const root = document.createElement('div')
  root.style.cssText = 'font:500 13px/1.4 Inter Tight,system-ui,sans-serif;color:#111;min-width:140px'
  const heading = document.createElement('strong')
  heading.textContent = title
  heading.style.cssText = 'display:block;font-size:14px;margin-bottom:2px'
  const text = document.createElement('div')
  text.textContent = line
  text.style.color = '#555'
  root.append(heading, text)
  return root
}

/** The stops of one planned day and the trips between them, drawn on the dark OpenStreetMap. */
export function RouteMap({ depot, stops, routes, labels }: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const map = L.map(container, { center: [depot.lat, depot.lon], zoom: 12, zoomControl: true, attributionControl: true })
    L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19, className: 'pf-tiles' }).addTo(map)
    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
    // the map is created once; the effect below redraws it whenever the plan changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    if (!map || !layer) return
    layer.clearLayers()
    const byNumber = new Map(stops.map((s) => [s.n, s]))
    const bounds = L.latLngBounds([[depot.lat, depot.lon]])

    routes.forEach((route, r) => {
      const color = ROUTE_COLORS[r % ROUTE_COLORS.length]
      const path: L.LatLngTuple[] = [[depot.lat, depot.lon]]
      for (const n of route) {
        const stop = byNumber.get(n)
        if (stop) path.push([stop.lat, stop.lon])
      }
      path.push([depot.lat, depot.lon])
      L.polyline(path, { color, weight: 3, opacity: 0.85 }).bindTooltip(`${labels.route} ${r + 1}`, { sticky: true }).addTo(layer)
      for (const n of route) {
        const stop = byNumber.get(n)
        if (!stop) continue
        bounds.extend([stop.lat, stop.lon])
        const marker = L.circleMarker([stop.lat, stop.lon], { radius: 5, color: '#ffffff', weight: 1.5, fillColor: color, fillOpacity: 1 })
        marker.bindPopup(popupFor(stop.name ?? labels.unnamed, labels.stop(stop.n, stop.kg)))
        marker.addTo(layer)
      }
    })

    L.marker([depot.lat, depot.lon], {
      icon: L.divIcon({ className: '', html: '<span class="pf-pin" style="display:block;background:#ffffff"></span>', iconSize: [14, 14], iconAnchor: [7, 7] }),
      title: labels.depot,
    }).addTo(layer)

    if (bounds.isValid() && routes.length > 0) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 })
  }, [depot.lat, depot.lon, stops, routes, labels])

  return <div ref={containerRef} className="h-full w-full" role="application" aria-label="Route map" />
}
