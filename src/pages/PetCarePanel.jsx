import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Archive, CalendarDays, Check, ChevronLeft, ChevronRight, CircleDollarSign, Images, Inbox, LayoutDashboard, LoaderCircle,
  LogOut, Map as MapIcon, MessageCircle, PawPrint, Plus, Settings, Stethoscope, Trash2, UserRound, Users, Baby, X, Ban,
} from 'lucide-react'
import { toLogin, usePortalSession } from '../lib/portalSession.js'
import {
  addDaysLocal, buildClientWhatsAppUrl, colorForService, confirmRequest, createBlock, deleteBlock, deleteRequest, formatDay,
  formatTime, friendlyError, isPetCareAdmin, loadAgenda, setRequestStatus, splitContact, startOfDay, SERVICE_COLORS,
  PETCARE_WHATSAPP,
} from '../lib/petCareAgenda.js'
import { PET_CARE } from '../data/petCare'
import PanelCalendar from '../components/petcare/PanelCalendar.jsx'
import CitasMap from '../components/petcare/CitasMap.jsx'
import './petcare.css'

const PANEL_PATH = '/pet-care/panel/'
const ROUTES = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'mensajes', label: 'Mensajes', icon: Inbox },
  { id: 'agenda', label: 'Agenda', icon: CalendarDays },
  { id: 'guarderia', label: 'Reservas de guardería', icon: Baby },
  { id: 'mascotas', label: 'Mascotas', icon: PawPrint },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'servicios', label: 'Servicios', icon: Stethoscope },
  { id: 'galeria', label: 'Galería', icon: Images },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
  { id: 'perfil', label: 'Mi perfil', icon: UserRound },
]
const GALLERY = [
  { src: '/images/salvus/portada-perrito-corgi.webp', title: 'Portada' },
  { src: '/images/salvus/cachorro-dorado.webp', title: 'Cachorro dorado' },
  { src: '/images/salvus/perro-sofa.webp', title: 'Perro en el sofá' },
  { src: '/images/salvus/gato-manta.webp', title: 'Gato en manta' },
  { src: '/images/salvus/veterinaria-domicilio.webp', title: 'Enfermería a domicilio' },
]
const BTN = 'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50'
const CARD = 'rounded-[1.75rem] bg-white p-5 shadow-[0_18px_45px_-28px_rgb(86_48_168/0.55)] ring-1 ring-[#5630A8]/8 sm:p-6'
const FIELD = 'w-full rounded-2xl border border-[#272235]/15 bg-white px-4 py-3 text-[15px] focus:border-[#5630A8] focus:outline-none focus:ring-4 focus:ring-[#5630A8]/15'

/** Estado de la bandeja de mensajes (nuevo, leído, respondido, archivado). */
const MSG_STATE = {
  pendiente: { label: 'Nuevo', cls: 'bg-[#6935C5] text-white' },
  leida: { label: 'Leído', cls: 'bg-[#D9C8FA] text-[#3B2380]' },
  respondida: { label: 'Respondido', cls: 'bg-[#1FA37A] text-white' },
  archivada: { label: 'Archivado', cls: 'bg-[#272235]/10 text-[#272235]/60' },
}
/** Estado de las citas (agenda). */
const CITA_STATE = {
  pendiente: { label: 'Pendiente', cls: 'bg-[#E0A030] text-white' },
  confirmada: { label: 'Confirmada', cls: 'bg-[#5630A8] text-white' },
  rechazada: { label: 'Cancelada', cls: 'bg-[#272235]/10 text-[#272235]/60' },
}

function useHashRoute() {
  const read = () => (window.location.hash || '#dashboard').slice(1)
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => setRoute(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export default function PetCarePanel() {
  const { session, email, logout, leaving } = usePortalSession()
  const route = useHashRoute()
  const [access, setAccess] = useState('checking')
  const [data, setData] = useState({ requests: [], slots: [] })
  const [toast, setToast] = useState('')
  const [busyId, setBusyId] = useState(null)

  const refresh = useCallback(async () => {
    try {
      setData(await loadAgenda())
    } catch (err) {
      if (err?.code === 'EXPIRED') return toLogin('expirada', PANEL_PATH)
      setToast(friendlyError(err, 'No pudimos cargar la información.'))
    }
  }, [])

  useEffect(() => {
    if (!session) return
    isPetCareAdmin()
      .then((ok) => {
        if (!ok) return setAccess('denied')
        setAccess('ok')
        refresh()
      })
      .catch((err) => {
        if (err?.code === 'EXPIRED') return toLogin('expirada', PANEL_PATH)
        setAccess('denied')
      })
  }, [session, refresh])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(t)
  }, [toast])

  async function act(id, fn, ok) {
    setBusyId(id)
    try {
      await fn()
      setToast(ok)
      await refresh()
    } catch (err) {
      setToast(friendlyError(err))
    } finally {
      setBusyId(null)
    }
  }

  const messages = useMemo(() => data.requests.filter((r) => r.kind === 'mensaje'), [data.requests])
  const citas = useMemo(() => data.requests.filter((r) => r.kind === 'cita'), [data.requests])
  const newMessages = messages.filter((m) => m.status === 'pendiente').length
  const pendingCitas = citas.filter((c) => c.status === 'pendiente')

  if (access === 'checking' || !session) {
    return (
      <Shell route="" email="" onLogout={logout} leaving={leaving}>
        <p role="status" className="flex items-center gap-3 text-[#272235]/70">
          <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Verificando acceso…
        </p>
      </Shell>
    )
  }
  if (access === 'denied') {
    return (
      <Shell route="" email={email} onLogout={logout} leaving={leaving}>
        <div className={`${CARD} max-w-md`}>
          <h1 className="font-display text-3xl font-medium">Sin acceso</h1>
          <p className="mt-3 text-[#272235]/70">Tu usuario no está habilitado para el panel de SALVUS.</p>
        </div>
      </Shell>
    )
  }

  const shared = { data, act, busyId, setToast, refresh, messages, citas, pendingCitas }
  const views = {
    dashboard: <Dashboard {...shared} newMessages={newMessages} />,
    mensajes: <MensajesInbox {...shared} />,
    agenda: <AgendaView {...shared} />,
    guarderia: <Guarderia citas={citas} slots={data.slots} />,
    mascotas: <Mascotas citas={citas} />,
    clientes: <Clientes citas={citas} messages={messages} />,
    servicios: <Servicios citas={citas} />,
    galeria: <Galeria />,
    configuracion: <Configuracion />,
    perfil: <Perfil email={email} onLogout={logout} leaving={leaving} />,
  }
  const current = views[route] ? route : 'dashboard'

  return (
    <Shell route={current} email={email} onLogout={logout} leaving={leaving} badges={{ mensajes: newMessages, agenda: pendingCitas.length }}>
      {views[current]}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {toast && <p className="rounded-2xl bg-[#272235] px-5 py-3 text-sm font-medium text-[#FFFAF8] shadow-xl">{toast}</p>}
      </div>
    </Shell>
  )
}

// ---------------------------------------------------------------- Estructura

function Shell({ route, email, onLogout, leaving, badges = {}, children }) {
  const label = ROUTES.find((r) => r.id === route)?.label ?? 'Panel'
  return (
    <div className="min-h-dvh bg-[#F0E9FF] font-sans text-[#272235] antialiased lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Barra lateral (escritorio) */}
      <aside className="hidden min-h-dvh flex-col bg-gradient-to-b from-[#6935C5] via-[#5630A8] to-[#272235] p-5 text-[#FFFAF8] lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <a href="#dashboard" className="flex items-center gap-3 px-2 py-3 font-display text-lg font-semibold">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#FFFAF8]/15 backdrop-blur">
            <PawPrint size={20} aria-hidden="true" />
          </span>
          SALVUS
        </a>
        <nav aria-label="Panel" className="mt-6 flex-1 space-y-1 overflow-y-auto pr-1">
          {ROUTES.map(({ id, label: l, icon: Icon }) => (
            <a key={id} href={`#${id}`} aria-current={route === id ? 'page' : undefined} className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${route === id ? 'bg-[#FFFAF8] text-[#5630A8] shadow-lg' : 'text-[#FFFAF8]/80 hover:bg-[#FFFAF8]/10 hover:text-white'}`}>
              <Icon size={18} aria-hidden="true" className="transition-transform duration-200 group-hover:scale-110" />
              <span className="flex-1">{l}</span>
              {badges[id] > 0 && <span className="rounded-full bg-[#FFFAF8] px-2 py-0.5 text-[11px] font-bold text-[#5630A8]">{badges[id]}</span>}
            </a>
          ))}
        </nav>
        <button type="button" onClick={onLogout} disabled={leaving} className="mt-4 flex items-center gap-3 rounded-2xl bg-[#FFFAF8]/10 px-3 py-3 text-sm font-semibold hover:bg-[#FFFAF8]/20">
          {leaving ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <LogOut size={18} aria-hidden="true" />}
          Cerrar sesión
        </button>
      </aside>

      <div className="min-w-0">
        {/* Barra superior (móvil y tablet) */}
        <header className="sticky top-0 z-40 bg-gradient-to-r from-[#6935C5] to-[#5630A8] text-[#FFFAF8] shadow-lg lg:bg-none lg:bg-[#F0E9FF]/90 lg:text-[#272235] lg:shadow-none lg:backdrop-blur">
          <div className="flex items-center justify-between gap-3 px-5 py-3 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#FFFAF8]/15"><PawPrint size={17} aria-hidden="true" /></span>
              <span className="font-display font-semibold">{label}</span>
            </div>
            <p className="hidden text-sm text-[#272235]/60 lg:block">{label}</p>
            <div className="flex items-center gap-3">
              {email && <span className="hidden text-sm font-medium text-[#272235]/60 sm:inline">{email.split('@')[0]}</span>}
              <a href="/pet-care/" className="hidden rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#5630A8] shadow-sm sm:inline-block">Ver sitio</a>
              <button type="button" onClick={onLogout} disabled={leaving} className="rounded-full bg-[#FFFAF8]/15 p-2.5 lg:hidden" aria-label="Cerrar sesión">
                <LogOut size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
          <nav aria-label="Secciones" className="flex gap-2 overflow-x-auto px-5 pb-3 [scrollbar-width:none] lg:hidden">
            {ROUTES.map(({ id, label: l, icon: Icon }) => (
              <a key={id} href={`#${id}`} aria-current={route === id ? 'page' : undefined} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ${route === id ? 'bg-[#FFFAF8] text-[#5630A8]' : 'bg-[#FFFAF8]/15 text-[#FFFAF8]'}`}>
                <Icon size={14} aria-hidden="true" />
                {l}
                {badges[id] > 0 && <span className="rounded-full bg-[#E0A030] px-1.5 text-[10px] text-white">{badges[id]}</span>}
              </a>
            ))}
          </nav>
        </header>
        <main className="min-w-0 px-5 py-8 lg:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  )
}

function Stat({ label, value, icon: Icon, dark = false, hint }) {
  return (
    <div className={`${CARD} relative overflow-hidden ${dark ? 'bg-gradient-to-br from-[#6935C5] to-[#272235] text-[#FFFAF8] ring-0' : ''}`}>
      <span className={`absolute -right-6 -top-6 h-24 w-24 rounded-full ${dark ? 'bg-white/10' : 'bg-[#D9C8FA]/50'}`} aria-hidden="true" />
      <Icon size={20} className={dark ? 'text-[#D9C8FA]' : 'text-[#5630A8]'} aria-hidden="true" />
      <p className="mt-4 font-display text-4xl font-medium tabular-nums">{value}</p>
      <p className={`mt-1 text-xs font-semibold uppercase tracking-[0.14em] ${dark ? 'text-[#D9C8FA]' : 'text-[#272235]/55'}`}>{label}</p>
      {hint && <p className={`mt-2 text-xs ${dark ? 'text-[#FFFAF8]/70' : 'text-[#272235]/50'}`}>{hint}</p>}
    </div>
  )
}

function Empty({ text }) {
  return <div className="rounded-[1.5rem] border border-dashed border-[#5630A8]/30 bg-white/60 p-8 text-center text-[#272235]/60">{text}</div>
}

function PageTitle({ kicker, title, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5630A8]">{kicker}</p>}
        <h1 className="mt-1.5 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  )
}

// ---------------------------------------------------------------- Dashboard

function Dashboard({ data, newMessages, pendingCitas, citas }) {
  const now = new Date()
  const today = startOfDay(now).toDateString()
  const confirmedNext7 = data.slots.filter((s) => new Date(s.starts_at) > now && new Date(s.starts_at) < addDaysLocal(now, 7)).length
  const busyToday = data.slots.filter((s) => new Date(s.starts_at).toDateString() === today).length
  const upcoming = data.slots.filter((s) => new Date(s.ends_at) > now).slice(0, 5)

  // Actividad: horas bloqueadas por día, últimos 7 días (barras).
  const days = Array.from({ length: 7 }, (_, i) => addDaysLocal(startOfDay(now), i - 3))
  const counts = days.map((d) => data.slots.filter((s) => new Date(s.starts_at).toDateString() === d.toDateString()).length)
  const max = Math.max(1, ...counts)

  return (
    <div>
      <PageTitle kicker="Resumen de hoy" title="Hola, Sara">
        <a href="#agenda" className={`${BTN} bg-gradient-to-r from-[#6935C5] to-[#5630A8] text-white shadow-[0_16px_30px_-14px_rgb(86_48_168/0.8)]`}>
          <Plus size={16} aria-hidden="true" /> Revisar agenda
        </a>
      </PageTitle>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Mensajes nuevos" value={newMessages} icon={Inbox} dark hint="Por responder en WhatsApp" />
        <Stat label="Citas por confirmar" value={pendingCitas.length} icon={CalendarDays} hint="Necesitan tu respuesta" />
        <Stat label="Próximos 7 días" value={confirmedNext7} icon={CircleDollarSign} hint="Bloques confirmados o bloqueados" />
        <Stat label="Ocupación de hoy" value={busyToday} icon={Users} hint={`${citas.length} solicitudes en total`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className={CARD}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium">Actividad de la semana</h2>
            <span className="text-xs font-semibold text-[#272235]/50">Horas agendadas</span>
          </div>
          <div className="mt-8 flex h-60 items-end gap-3">
            {days.map((d, i) => {
              const h = Math.max(6, (counts[i] / max) * 100)
              const isToday = d.toDateString() === today
              return (
                <div key={d.toISOString()} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-bold text-[#5630A8]">{counts[i]}</span>
                  <div className="relative h-40 w-full overflow-hidden rounded-2xl bg-[#F0E9FF]">
                    <div className="absolute inset-x-0 bottom-0 origin-bottom rounded-2xl bg-gradient-to-t from-[#5630A8] to-[#A98AEF] transition-all duration-700" style={{ height: `${h}%`, opacity: isToday ? 1 : 0.7 }} />
                  </div>
                  <span className={`text-[11px] font-semibold uppercase ${isToday ? 'text-[#5630A8]' : 'text-[#272235]/50'}`}>{d.toLocaleDateString('es-CO', { weekday: 'short' }).replace('.', '').replace(',', '')}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className={CARD}>
          <h2 className="font-display text-xl font-medium">Próximas citas y bloques</h2>
          {upcoming.length === 0 && <p className="mt-4 text-sm text-[#272235]/60">No hay bloques próximos.</p>}
          <ul className="mt-4 space-y-3">
            {upcoming.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-2xl bg-[#F0E9FF]/60 p-3" style={{ boxShadow: `inset 4px 0 0 ${colorForService(s.service)}` }}>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{s.note || 'Bloqueo'}</p>
                  <p className="truncate text-xs text-[#272235]/60">{formatDay(new Date(s.starts_at))} · {formatTime(new Date(s.starts_at))}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <a href="#mensajes" className="rounded-2xl bg-[#272235] px-3 py-3 text-center text-sm font-semibold text-white hover:bg-[#5630A8]">Responder mensajes</a>
            <a href="#agenda" className="rounded-2xl bg-[#5630A8] px-3 py-3 text-center text-sm font-semibold text-white hover:bg-[#6935C5]">Bloquear horario</a>
          </div>
        </section>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Mensajes (bandeja)

function MensajesInbox({ messages, act, busyId }) {
  const [filter, setFilter] = useState('pendiente')
  const [selectedId, setSelectedId] = useState(null)
  const list = messages.filter((m) => m.status === filter)
  const selected = messages.find((m) => m.id === selectedId) ?? list[0] ?? null
  const counts = Object.fromEntries(Object.keys(MSG_STATE).map((k) => [k, messages.filter((m) => m.status === k).length]))
  const { email, phone } = splitContact(selected?.contact)

  return (
    <div>
      <PageTitle kicker="Mensajes de clientes" title="Bandeja de entrada" />
      <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
        <section className={`${CARD} p-3`}>
          <div className="flex flex-wrap gap-1 p-1">
            {Object.entries(MSG_STATE).map(([k, v]) => (
              <button key={k} type="button" onClick={() => { setFilter(k); setSelectedId(null) }} className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${filter === k ? 'bg-[#5630A8] text-white' : 'text-[#272235]/60 hover:bg-[#F0E9FF]'}`}>
                {v.label} <span className="opacity-70">{counts[k]}</span>
              </button>
            ))}
          </div>
          <ul className="mt-2 max-h-[65vh] space-y-1.5 overflow-y-auto p-1">
            {list.length === 0 && <li className="p-6 text-center text-sm text-[#272235]/55">Sin mensajes en esta carpeta.</li>}
            {list.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => setSelectedId(m.id)} aria-current={selected?.id === m.id} className={`w-full rounded-2xl p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 ${selected?.id === m.id ? 'bg-gradient-to-r from-[#6935C5] to-[#5630A8] text-white shadow-lg' : 'bg-[#FFFAF8] hover:bg-[#F0E9FF]'}`}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{m.name}</span>
                    {m.status === 'pendiente' && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E0A030]" aria-label="Nuevo" />}
                  </span>
                  <span className={`mt-0.5 block truncate text-xs ${selected?.id === m.id ? 'text-white/75' : 'text-[#272235]/55'}`}>{m.service || 'Sin servicio'} · {new Date(m.created_at).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${CARD} min-h-[20rem]`}>
          {!selected && <p className="grid h-full place-items-center py-16 text-[#272235]/55">Elige un mensaje para leerlo.</p>}
          {selected && (
            <article>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${MSG_STATE[selected.status]?.cls}`}>{MSG_STATE[selected.status]?.label}</span>
                  <h2 className="mt-3 font-display text-2xl font-medium">{selected.name}</h2>
                  <p className="text-sm text-[#272235]/60">{new Date(selected.created_at).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
                <span className="rounded-2xl bg-[#F0E9FF] px-4 py-2 text-sm font-semibold text-[#5630A8]">{selected.service || 'Sin servicio'}</span>
              </div>
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-2xl bg-[#FFFAF8] p-4"><dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#272235]/50">Correo</dt><dd className="mt-1 break-all font-medium">{email || '—'}</dd></div>
                <div className="rounded-2xl bg-[#FFFAF8] p-4"><dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#272235]/50">Teléfono</dt><dd className="mt-1 font-medium">{phone || '—'}</dd></div>
              </dl>
              <div className="mt-5 rounded-2xl bg-gradient-to-br from-[#F0E9FF] to-[#FFFAF8] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5630A8]">Mensaje</p>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{selected.message || 'Sin texto.'}</p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {buildClientWhatsAppUrl(phone, `Hola ${selected.name}, te escribe Sara de SALVUS. Recibí tu mensaje sobre ${selected.service || 'nuestros servicios'}.`) && (
                  <a
                    href={buildClientWhatsAppUrl(phone, `Hola ${selected.name}, te escribe Sara de SALVUS. Recibí tu mensaje sobre ${selected.service || 'nuestros servicios'}.`)}
                    target="_blank" rel="noopener noreferrer"
                    onClick={() => selected.status !== 'respondida' && act(selected.id, () => setRequestStatus(selected.id, 'respondida'), 'Marcado como respondido.')}
                    className={`${BTN} bg-[#1FA37A] text-white hover:bg-[#178a66]`}
                  >
                    <MessageCircle size={16} aria-hidden="true" /> Responder por WhatsApp
                  </a>
                )}
                {selected.status === 'pendiente' && (
                  <button type="button" disabled={busyId === selected.id} onClick={() => act(selected.id, () => setRequestStatus(selected.id, 'leida'), 'Marcado como leído.')} className={`${BTN} bg-[#5630A8] text-white`}>
                    <Check size={16} aria-hidden="true" /> Marcar leído
                  </button>
                )}
                {selected.status !== 'archivada' && (
                  <button type="button" disabled={busyId === selected.id} onClick={() => act(selected.id, () => setRequestStatus(selected.id, 'archivada'), 'Mensaje archivado.')} className={`${BTN} bg-[#272235]/8 text-[#272235]`}>
                    <Archive size={16} aria-hidden="true" /> Archivar
                  </button>
                )}
                <button type="button" disabled={busyId === selected.id} onClick={() => window.confirm('¿Eliminar este mensaje? No se puede deshacer.') && act(selected.id, () => deleteRequest(selected.id), 'Mensaje eliminado.')} className={`${BTN} bg-[#FFE1D9] text-[#a52a12]`}>
                  <Trash2 size={16} aria-hidden="true" /> Eliminar
                </button>
              </div>
            </article>
          )}
        </section>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Agenda (citas y reservas)

function AgendaView({ data, act, busyId, setToast, refresh, pendingCitas, citas }) {
  const [view, setView] = useState('dia')
  const [day, setDay] = useState(() => startOfDay(new Date()))
  const [mode, setMode] = useState('calendario')
  const [blocking, setBlocking] = useState(false)
  const [cancelledOpen, setCancelledOpen] = useState(false)
  const cancelled = citas.filter((c) => c.status === 'rechazada')
  const confirmed = citas.filter((c) => c.status === 'confirmada')
  const sameDay = (iso, d) => new Date(iso).toDateString() === d.toDateString()
  const dayCitas = pendingCitas.filter((c) => c.starts_at && sameDay(c.starts_at, day))
  const daySlots = data.slots.filter((s) => sameDay(s.starts_at, day)).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
  const mapItems = [
    ...dayCitas.filter((c) => c.barrio).map((c) => ({ id: `r-${c.id}`, name: c.name, pet: c.pet, starts_at: c.starts_at, address: c.address, barrio: c.barrio, service: c.service, status: 'pendiente' })),
    ...daySlots.filter((s) => s.barrio).map((s) => ({ id: `s-${s.id}`, name: s.note || 'Cita', starts_at: s.starts_at, address: s.address, barrio: s.barrio, service: s.service, status: 'confirmada' })),
  ].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
  const weekStart = addDaysLocal(day, -((day.getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => addDaysLocal(weekStart, i))

  return (
    <div>
      <PageTitle kicker="Citas y reservas" title="Agenda">
        <div className="flex flex-wrap gap-2">
          {[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setView(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${view === k ? 'bg-[#272235] text-white' : 'bg-white text-[#272235]/70 ring-1 ring-[#272235]/10'}`}>{l}</button>
          ))}
          <button type="button" onClick={() => setBlocking((v) => !v)} className={`${BTN} py-2 ${blocking ? 'bg-[#E0A030] text-white' : 'bg-white text-[#272235] ring-1 ring-[#272235]/10'}`}>
            <Ban size={15} aria-hidden="true" /> Bloquear horario
          </button>
        </div>
      </PageTitle>

      {mode === 'mapa' && (
        <section className={`${CARD} mb-6`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="font-display text-lg font-medium capitalize">{day.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <p className="rounded-full bg-[#F0E9FF] px-3 py-1 text-sm font-semibold text-[#5630A8]">{mapItems.length} {mapItems.length === 1 ? 'parada' : 'paradas'}{mapItems.length > 1 ? ' · ruta en moto' : ''}</p>
          </div>
          <CitasMap items={mapItems} route={mapItems.length > 1} />
        </section>
      )}

      {blocking && <BlockForm className="mb-6" onCreated={() => { setBlocking(false); refresh() }} setToast={setToast} />}

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <section className={CARD}>
          {view !== 'mes' && (
            <div className="mb-5 flex items-center justify-between">
              <button type="button" aria-label="Anterior" onClick={() => setDay(addDaysLocal(day, view === 'dia' ? -1 : -7))} className="grid h-10 w-10 place-items-center rounded-full bg-[#F0E9FF] text-[#5630A8]"><ChevronLeft size={18} aria-hidden="true" /></button>
              <p className="font-display text-xl font-medium capitalize">{view === 'dia' ? day.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }) : `${formatDay(week[0])} – ${formatDay(week[6])}`}</p>
              <button type="button" aria-label="Siguiente" onClick={() => setDay(addDaysLocal(day, view === 'dia' ? 1 : 7))} className="grid h-10 w-10 place-items-center rounded-full bg-[#F0E9FF] text-[#5630A8]"><ChevronRight size={18} aria-hidden="true" /></button>
            </div>
          )}

          {view === 'dia' && (
            <div className="space-y-3">
              {daySlots.length === 0 && dayCitas.length === 0 && <Empty text="Nada agendado para este día." />}
              {dayCitas.map((c) => <CitaCard key={c.id} c={c} act={act} busyId={busyId} />)}
              {daySlots.map((s) => (
                <div key={s.id} className="flex items-center gap-4 rounded-2xl bg-[#FFFAF8] p-4" style={{ boxShadow: `inset 5px 0 0 ${colorForService(s.service)}` }}>
                  <div className="w-20 shrink-0 text-sm font-bold text-[#5630A8]">{formatTime(new Date(s.starts_at))}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{s.note || 'Bloqueo'}</p>
                    <p className="truncate text-xs text-[#272235]/60">{s.service || 'Horario bloqueado'}{s.address ? ` · ${s.address}` : ''}</p>
                  </div>
                  <button type="button" disabled={busyId === s.id} onClick={() => act(s.id, () => deleteBlock(s.id), 'Horario liberado.')} className="rounded-full bg-[#272235]/5 px-3 py-1.5 text-xs font-semibold hover:bg-[#FFE1D9]">Liberar</button>
                </div>
              ))}
            </div>
          )}

          {view === 'semana' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
              {week.map((d) => {
                const items = [...pendingCitas.filter((c) => c.starts_at && sameDay(c.starts_at, d)).map((c) => ({ id: c.id, t: c.starts_at, text: c.name, color: '#E0A030' })), ...data.slots.filter((s) => sameDay(s.starts_at, d)).map((s) => ({ id: s.id, t: s.starts_at, text: s.note || 'Bloqueo', color: colorForService(s.service) }))].sort((a, b) => new Date(a.t) - new Date(b.t))
                return (
                  <div key={d.toISOString()} className="rounded-2xl bg-[#FFFAF8] p-3">
                    <p className="text-xs font-bold uppercase text-[#5630A8]">{formatDay(d)}</p>
                    <ul className="mt-2 space-y-1.5">
                      {items.length === 0 && <li className="text-xs text-[#272235]/40">Libre</li>}
                      {items.map((it) => (
                        <li key={it.id} className="rounded-xl bg-white p-2 text-xs shadow-sm" style={{ boxShadow: `inset 3px 0 0 ${it.color}` }}>
                          <span className="font-semibold">{formatTime(new Date(it.t))}</span> · {it.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          )}

          {view === 'mes' && <PanelCalendar slots={data.slots} />}
        </section>

        <aside className="space-y-6">
          <section className={CARD}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium">Por confirmar</h2>
              <span className="rounded-full bg-[#E0A030] px-2.5 py-0.5 text-xs font-bold text-white">{pendingCitas.length}</span>
            </div>
            <div className="mt-4 space-y-3">
              {pendingCitas.length === 0 && <p className="text-sm text-[#272235]/55">No hay citas pendientes.</p>}
              {pendingCitas.map((c) => <CitaCard key={c.id} c={c} act={act} busyId={busyId} compact />)}
            </div>
          </section>

          <section className={CARD}>
            <h2 className="font-display text-lg font-medium">Confirmadas</h2>
            <p className="mt-1 text-sm text-[#272235]/60">{confirmed.length} en el historial</p>
            <button type="button" onClick={() => setCancelledOpen((v) => !v)} className="mt-4 text-sm font-semibold text-[#5630A8] underline-offset-4 hover:underline">
              {cancelledOpen ? 'Ocultar' : 'Ver'} canceladas ({cancelled.length})
            </button>
            {cancelledOpen && (
              <ul className="mt-3 space-y-2">
                {cancelled.map((c) => <li key={c.id} className="rounded-xl bg-[#272235]/5 p-3 text-sm text-[#272235]/70">{c.name} · {c.starts_at ? formatDay(new Date(c.starts_at)) : ''}</li>)}
              </ul>
            )}
          </section>

          <section className={`${CARD} p-3`}>
            <button type="button" onClick={() => setMode(mode === 'mapa' ? 'calendario' : 'mapa')} className={`${BTN} w-full py-2.5 ${mode === 'mapa' ? 'bg-[#5630A8] text-white' : 'bg-[#F0E9FF] text-[#5630A8]'}`}>
              <MapIcon size={15} aria-hidden="true" /> {mode === 'mapa' ? 'Ocultar mapa del día' : 'Ver mapa y ruta del día'}
            </button>
          </section>
        </aside>
      </div>
    </div>
  )
}

function CitaCard({ c, act, busyId, compact = false }) {
  return (
    <div className={`rounded-2xl bg-[#FFFAF8] ${compact ? 'p-3.5' : 'p-4'}`} style={{ boxShadow: `inset 5px 0 0 ${colorForService(c.service)}` }}>
      <div className="flex items-start justify-between gap-3">
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${CITA_STATE[c.status]?.cls ?? ''}`}>{CITA_STATE[c.status]?.label}</span>
      </div>
      <div className="mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold">{c.name}{c.pet ? ` · ${c.pet}` : ''}</p>
          <p className="text-xs text-[#272235]/60">{c.starts_at ? `${formatDay(new Date(c.starts_at))} · ${formatTime(new Date(c.starts_at))}` : ''}</p>
          {c.service && <p className="mt-1 text-xs font-semibold" style={{ color: colorForService(c.service) }}>{c.service}</p>}
          {c.address && <p className="mt-1 text-xs text-[#272235]/65">{c.address}{c.barrio ? ` · ${c.barrio}` : ''}</p>}
        </div>
      </div>
      {c.status === 'pendiente' && (
        <div className="mt-3 flex gap-2">
          <button type="button" disabled={busyId === c.id} onClick={() => act(c.id, () => confirmRequest(c.id), 'Cita confirmada. El horario quedó bloqueado.')} className={`${BTN} flex-1 bg-[#5630A8] py-2 text-white`}>
            <Check size={14} aria-hidden="true" /> Confirmar
          </button>
          <button type="button" disabled={busyId === c.id} onClick={() => act(c.id, () => setRequestStatus(c.id, 'rechazada'), 'Cita cancelada.')} className={`${BTN} flex-1 bg-[#272235]/8 py-2`}>
            <X size={14} aria-hidden="true" /> Cancelar
          </button>
        </div>
      )}
    </div>
  )
}

function BlockForm({ className = '', onCreated, setToast }) {
  const today = startOfDay(new Date())
  const [date, setDate] = useState(() => toInput(addDaysLocal(today, 1)))
  const [from, setFrom] = useState('09:00')
  const [to, setTo] = useState('10:00')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  async function save(e) {
    e.preventDefault()
    const start = new Date(`${date}T${from}:00`)
    const end = new Date(`${date}T${to}:00`)
    if (!(end > start)) return setToast('La hora de fin debe ser posterior a la de inicio.')
    if (start <= new Date()) return setToast('Elige un horario futuro.')
    setSaving(true)
    try {
      await createBlock({ start, end, note })
      setToast('Horario bloqueado.')
      onCreated()
    } catch (err) {
      setToast(friendlyError(err, 'No pudimos bloquear ese horario.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className={`${CARD} ${className}`}>
      <div className="grid gap-3 sm:grid-cols-4">
        <input type="date" className={FIELD} value={date} min={toInput(today)} onChange={(e) => setDate(e.target.value)} required aria-label="Fecha" />
        <input type="time" step="1800" className={FIELD} value={from} onChange={(e) => setFrom(e.target.value)} required aria-label="Desde" />
        <input type="time" step="1800" className={FIELD} value={to} onChange={(e) => setTo(e.target.value)} required aria-label="Hasta" />
        <input className={FIELD} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nota privada" aria-label="Nota privada" />
      </div>
      <button type="submit" disabled={saving} className={`${BTN} mt-4 bg-gradient-to-r from-[#6935C5] to-[#5630A8] text-white`}>
        {saving && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />} Bloquear
      </button>
    </form>
  )
}

function toInput(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ---------------------------------------------------------------- Secciones de consulta

function Guarderia({ citas, slots }) {
  const items = [
    ...citas.filter((c) => c.service === 'Guardería en casa' && c.status !== 'rechazada').map((c) => ({ id: c.id, name: c.name, pet: c.pet, when: c.starts_at, status: c.status })),
  ]
  return (
    <div>
      <PageTitle kicker="Servicio de guardería" title="Reservas de guardería" />
      {items.length === 0 ? (
        <Empty text={`Aún no hay reservas de guardería. ${slots.length ? 'Las citas de guardería aparecerán aquí cuando el cliente elija ese servicio.' : ''}`} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((r) => (
            <div key={r.id} className={CARD}>
              <p className="font-display text-xl font-medium">{r.name}{r.pet ? ` · ${r.pet}` : ''}</p>
              <p className="mt-1 text-sm text-[#272235]/60">{r.when ? `${formatDay(new Date(r.when))} · ${formatTime(new Date(r.when))}` : ''}</p>
              <span className="mt-3 inline-block rounded-full bg-[#2F7FD6]/15 px-3 py-1 text-xs font-semibold text-[#2F7FD6]">{r.status === 'confirmada' ? 'Confirmada' : 'Por confirmar'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Mascotas({ citas }) {
  const map = new Map()
  for (const c of citas) {
    if (!c.pet) continue
    const key = `${c.pet.toLowerCase()}|${c.name.toLowerCase()}`
    map.set(key, { pet: c.pet, owner: c.name, count: (map.get(key)?.count ?? 0) + 1 })
  }
  const list = [...map.values()]
  return (
    <div>
      <PageTitle kicker="Pacientes" title="Mascotas" />
      {list.length === 0 ? <Empty text="Cuando un cliente indique el nombre de su mascota en una cita, aparecerá aquí." /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((m) => (
            <div key={`${m.pet}-${m.owner}`} className={`${CARD} flex items-center gap-4`}>
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#A98AEF] to-[#5630A8] text-white"><PawPrint size={24} aria-hidden="true" /></span>
              <div>
                <p className="font-display text-xl font-medium">{m.pet}</p>
                <p className="text-sm text-[#272235]/60">Dueño: {m.owner} · {m.count} {m.count === 1 ? 'cita' : 'citas'}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Clientes({ citas, messages }) {
  const map = new Map()
  for (const r of [...citas, ...messages]) {
    const { email } = splitContact(r.contact)
    const key = (email || r.name).toLowerCase()
    const prev = map.get(key) ?? { name: r.name, email, phone: splitContact(r.contact).phone, citas: 0, mensajes: 0, last: r.created_at }
    prev[r.kind === 'cita' ? 'citas' : 'mensajes'] += 1
    if (r.created_at > prev.last) prev.last = r.created_at
    map.set(key, prev)
  }
  const list = [...map.values()].sort((a, b) => (a.last < b.last ? 1 : -1))
  return (
    <div>
      <PageTitle kicker="Contactos" title="Clientes" />
      {list.length === 0 ? <Empty text="Aquí aparecerán las personas que te escriban o agenden." /> : (
        <div className={`${CARD} overflow-x-auto p-0`}>
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-[#F0E9FF] text-xs uppercase tracking-[0.12em] text-[#5630A8]">
              <tr><th className="px-5 py-3">Nombre</th><th className="px-5 py-3">Contacto</th><th className="px-5 py-3">Citas</th><th className="px-5 py-3">Mensajes</th><th className="px-5 py-3">Último</th></tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.email || c.name} className="border-t border-[#272235]/5">
                  <td className="px-5 py-3 font-semibold">{c.name}</td>
                  <td className="px-5 py-3 text-[#272235]/70">{c.email}<br /><span className="text-xs">{c.phone}</span></td>
                  <td className="px-5 py-3">{c.citas}</td>
                  <td className="px-5 py-3">{c.mensajes}</td>
                  <td className="px-5 py-3 text-[#272235]/60">{new Date(c.last).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function Servicios({ citas }) {
  return (
    <div>
      <PageTitle kicker="Catálogo" title="Servicios" />
      <div className="grid gap-4 md:grid-cols-2">
        {PET_CARE.services.map((s) => {
          const n = citas.filter((c) => c.service === s.title).length
          return (
            <div key={s.id} className={CARD} style={{ boxShadow: `inset 6px 0 0 ${colorForService(s.title)}` }}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-medium">{s.title}</p>
                  <p className="mt-2 text-sm text-[#272235]/65">{s.text}</p>
                </div>
                <span className="shrink-0 rounded-2xl bg-[#F0E9FF] px-3 py-2 text-center"><span className="block font-display text-2xl font-medium text-[#5630A8]">{n}</span><span className="text-[10px] font-semibold uppercase text-[#272235]/55">reservas</span></span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Galeria() {
  return (
    <div>
      <PageTitle kicker="Imágenes de la marca" title="Galería" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {GALLERY.map((g) => (
          <figure key={g.src} className="group overflow-hidden rounded-[1.75rem] bg-white shadow-[0_18px_45px_-28px_rgb(86_48_168/0.55)] ring-1 ring-[#5630A8]/8">
            <img src={g.src} alt={g.title} loading="lazy" className="block h-auto w-full transition-transform duration-700 group-hover:scale-105" />
            <figcaption className="p-3 text-sm font-semibold">{g.title}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

function Configuracion() {
  return (
    <div>
      <PageTitle kicker="Ajustes" title="Configuración" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className={CARD}>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#5630A8]">WhatsApp de respuesta</p>
          <p className="mt-2 font-display text-2xl font-medium">{PETCARE_WHATSAPP ? `+${PETCARE_WHATSAPP}` : 'Sin configurar'}</p>
          <p className="mt-2 text-sm text-[#272235]/60">Número que se ofrece a los clientes en "Hablar con Sara".</p>
        </div>
        <div className={CARD}>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#5630A8]">Colores por servicio</p>
          <ul className="mt-3 space-y-2">
            {Object.entries(SERVICE_COLORS).map(([name, c]) => (
              <li key={name} className="flex items-center gap-2 text-sm"><i className="h-3 w-3 rounded-full" style={{ background: c }} aria-hidden="true" />{name}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function Perfil({ email, onLogout, leaving }) {
  return (
    <div>
      <PageTitle kicker="Cuenta" title="Mi perfil" />
      <div className={`${CARD} flex flex-wrap items-center gap-5`}>
        <span className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[#6935C5] to-[#272235] text-white"><UserRound size={34} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl font-medium">{PET_CARE.owner}</p>
          <p className="truncate text-sm text-[#272235]/60">{email}</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#5630A8]">Administradora</p>
        </div>
        <button type="button" onClick={onLogout} disabled={leaving} className={`${BTN} bg-[#272235] text-white`}>
          <LogOut size={16} aria-hidden="true" /> Cerrar sesión
        </button>
      </div>
    </div>
  )
}
