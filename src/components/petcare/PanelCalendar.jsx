import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, MapPin, PawPrint, Trash2 } from 'lucide-react'
import { SERVICE_COLORS, colorForService, formatTime } from '../../lib/petCareAgenda.js'

/** Mayúscula solo en la primera letra (es-CO no pone mayúsculas en 'de'). */
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1)

const WEEK = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

/** Calendario mensual con los bloques confirmados. Cada día muestra hora, nota y dirección. */
export default function PanelCalendar({ slots, onDelete, busyId }) {
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [selected, setSelected] = useState(() => new Date().toDateString())

  const byDay = useMemo(() => {
    const map = new Map()
    for (const s of slots) {
      const key = new Date(s.starts_at).toDateString()
      map.set(key, [...(map.get(key) ?? []), s])
    }
    return map
  }, [slots])

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const offset = (first.getDay() + 6) % 7 // lunes primero
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const list = Array.from({ length: offset }, () => null)
    for (let d = 1; d <= days; d++) list.push(new Date(month.getFullYear(), month.getMonth(), d))
    while (list.length % 7) list.push(null)
    return list
  }, [month])

  const today = new Date().toDateString()
  const dayItems = byDay.get(selected) ?? []
  const title = cap(month.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }))

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="rounded-[2rem] bg-white p-5 shadow-[0_14px_40px_-26px_rgb(86_48_168/0.5)] ring-1 ring-[#272235]/5 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-2xl font-medium">{title}</h2>
          <div className="flex gap-2">
            <button type="button" aria-label="Mes anterior" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid h-10 w-10 place-items-center rounded-full bg-[#F0E9FF] text-[#5630A8] hover:bg-[#D9C8FA]">
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Mes siguiente" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid h-10 w-10 place-items-center rounded-full bg-[#F0E9FF] text-[#5630A8] hover:bg-[#D9C8FA]">
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-[#272235]/50">
          {WEEK.map((w) => (
            <span key={w} className="py-2">
              {w}
            </span>
          ))}
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[#272235]/70" aria-label="Colores por servicio">
          {Object.entries(SERVICE_COLORS).map(([name, color]) => (
            <li key={name} className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full" style={{ background: color }} aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {cells.map((d, i) => {
            if (!d) return <span key={`e${i}`} />
            const key = d.toDateString()
            const count = byDay.get(key)?.length ?? 0
            const isSel = key === selected
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelected(key)}
                aria-pressed={isSel}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl text-sm font-semibold transition-all duration-200 ${
                  isSel ? 'bg-[#5630A8] text-[#FFFAF8] shadow-lg' : count ? 'bg-[#F0E9FF] text-[#5630A8] hover:-translate-y-0.5' : 'text-[#272235]/75 hover:bg-[#FFFAF8]'
                } ${key === today && !isSel ? 'ring-2 ring-[#A98AEF]' : ''}`}
              >
                {d.getDate()}
                {count > 0 && (
                  <span className="mt-0.5 flex gap-0.5" aria-label={`${count} cita(s)`}>
                    {[...new Set((byDay.get(key) ?? []).map((x) => colorForService(x.service)))].slice(0, 4).map((c) => (
                      <i key={c} className="h-1.5 w-1.5 rounded-full" style={{ background: isSel ? '#FFFAF8' : c }} />
                    ))}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section className="rounded-[2rem] bg-white p-5 shadow-[0_14px_40px_-26px_rgb(86_48_168/0.5)] ring-1 ring-[#272235]/5 sm:p-7" aria-live="polite">
        <h2 className="font-display text-xl font-medium">
          {cap(new Date(selected).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }))}
        </h2>
        {dayItems.length === 0 && <p className="mt-4 text-[#272235]/60">Sin citas ni bloqueos este día.</p>}
        <ul className="mt-4 space-y-3">
          {dayItems
            .slice()
            .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
            .map((s) => (
              <li key={s.id} className="rounded-2xl bg-[#FFFAF8] p-4 pl-5 ring-1 ring-[#272235]/5" style={{ boxShadow: `inset 4px 0 0 ${colorForService(s.service)}` }}>
                <p className="flex items-center gap-2 font-semibold" style={{ color: colorForService(s.service) }}>
                  <PawPrint size={15} aria-hidden="true" />
                  {formatTime(new Date(s.starts_at))} – {formatTime(new Date(s.ends_at))}
                </p>
                {s.note && <p className="mt-1 text-sm text-[#272235]/80">{s.note}</p>}
                {s.service && <p className="mt-1 text-xs font-semibold text-[#272235]/55">{s.service}</p>}
                {s.address ? (
                  <p className="mt-2 flex items-start gap-2 text-sm text-[#272235]/75">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-[#5630A8]" aria-hidden="true" />
                    <span>
                      {s.address}
                      {s.barrio && <span className="text-[#272235]/50"> · {s.barrio}</span>}
                    </span>
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-[#272235]/45">Bloqueo sin dirección</p>
                )}
                {onDelete && (
                  <button type="button" disabled={busyId === s.id} onClick={() => onDelete(s.id)} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#272235]/5 px-3 py-1.5 text-xs font-semibold text-[#272235]/70 transition-colors hover:bg-[#FFE1D9] hover:text-[#a52a12] disabled:opacity-50">
                    <Trash2 size={13} aria-hidden="true" /> Liberar horario
                  </button>
                )}
              </li>
            ))}
        </ul>
      </section>
    </div>
  )
}
