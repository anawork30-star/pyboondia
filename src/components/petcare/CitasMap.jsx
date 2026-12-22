import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { barrioCoords } from '../../data/medellin.js'

const CENTER = [6.2442, -75.5812] // centro de Medellín

/** Mapa con las citas confirmadas y pendientes, agrupadas por barrio. */
export default function CitasMap({ items }) {
  const el = useRef(null)
  const map = useRef(null)
  const layer = useRef(null)

  useEffect(() => {
    if (!map.current) {
      map.current = L.map(el.current, { scrollWheelZoom: false }).setView(CENTER, 13)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap',
      }).addTo(map.current)
      layer.current = L.layerGroup().addTo(map.current)
    }
    layer.current.clearLayers()
    const groups = new Map()
    for (const it of items) {
      const c = barrioCoords(it.barrio)
      if (!c) continue
      groups.set(c.name, [...(groups.get(c.name) ?? []), it])
    }
    for (const [name, list] of groups) {
      const c = barrioCoords(name)
      list.forEach((it, i) => {
        // Pequeño desplazamiento para que varias citas del mismo barrio no se encimen.
        const angle = (i / Math.max(list.length, 1)) * Math.PI * 2
        const lat = c.lat + Math.sin(angle) * 0.0025
        const lng = c.lng + Math.cos(angle) * 0.0025
        const color = it.status === 'confirmada' ? '#5630A8' : '#A98AEF'
        const marker = L.circleMarker([lat, lng], { radius: 9, color: '#FFFAF8', weight: 2, fillColor: color, fillOpacity: 0.95 })
        const when = new Date(it.starts_at).toLocaleString('es-CO', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
        marker.bindPopup(
          `<strong>${escapeHtml(it.name)}${it.pet ? ' · ' + escapeHtml(it.pet) : ''}</strong><br/>${escapeHtml(when)}<br/>${escapeHtml(it.address ?? '')}<br/><em>${it.status === 'confirmada' ? 'Confirmada' : 'Por confirmar'}</em>`,
        )
        marker.addTo(layer.current)
      })
    }
    if (groups.size) {
      const bounds = L.latLngBounds([...groups.keys()].map((n) => [barrioCoords(n).lat, barrioCoords(n).lng]))
      map.current.fitBounds(bounds.pad(0.35), { maxZoom: 14 })
    }
  }, [items])

  useEffect(() => () => map.current?.remove(), [])

  return <div ref={el} className="h-[28rem] w-full overflow-hidden rounded-[2rem] ring-1 ring-[#272235]/10" role="region" aria-label="Mapa de citas en Medellín" />
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}
