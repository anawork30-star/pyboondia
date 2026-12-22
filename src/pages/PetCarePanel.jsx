import { useCallback, useEffect, useMemo, useState } from 'react'
import { Ban, CalendarDays, Check, CheckCheck, Inbox, LoaderCircle, LogOut, MessageSquareText, PawPrint, ShieldCheck, Trash2, X } from 'lucide-react'
import { toLogin, usePortalSession } from '../lib/portalSession.js'
import {
  addDaysLocal,
  confirmRequest,
  createBlock,
  deleteBlock,
  formatDay,
  formatTime,
  friendlyError,
  isPetCareAdmin,
  loadAgenda,
  setRequestStatus,
  startOfDay,
} from '../lib/petCareAgenda.js'
import { PET_CARE } from '../data/petCare'
import './petcare.css'

const PANEL_PATH = '/pet-care/panel/'
const BTN = 'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50'
const FIELD =
  'w-full rounded-2xl border border-[#272235]/15 bg-white px-4 py-3 text-[15px] focus:border-[#5630A8] focus:outline-none focus:ring-4 focus:ring-[#5630A8]/15'

const STATUS_STYLE = {
  pendiente: 'bg-[#D9C8FA] text-[#3B2380]',
  confirmada: 'bg-[#5630A8] text-[#FFFAF8]',
  rechazada: 'bg-[#272235]/10 text-[#272235]/60',
  leida: 'bg-[#F0E9FF] text-[#5630A8]',
}
const STATUS_LABEL = { pendiente: 'Por confirmar', confirmada: 'Confirmada', rechazada: 'Rechazada', leida: 'Leído' }

export default function PetCarePanel() {
  const { session, email, logout, leaving } = usePortalSession()
  const [access, setAccess] = useState('checking') // checking | ok | denied
  const [data, setData] = useState({ requests: [], slots: [] })
  const [tab, setTab] = useState('solicitudes')
  const [toast, setToast] = useState('')
  const [busyId, setBusyId] = useState(null)

  const refresh = useCallback(async () => {
    try {
      setData(await loadAgenda())
    } catch (err) {
      if (err?.code === 'EXPIRED') return toLogin('expirada', PANEL_PATH)
      setToast(friendlyError(err, 'No pudimos cargar la agenda.'))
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
    const t = setTimeout(() => setToast(''), 4500)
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

  const pending = data.requests.filter((r) => r.status === 'pendiente')
  const upcoming = useMemo(() => {
    const now = new Date()
    return data.slots.filter((s) => new Date(s.ends_at) > now)
  }, [data.slots])

  if (access === 'checking' || !session) {
    return (
      <Shell email="" onLogout={logout} leaving={leaving}>
        <p role="status" className="flex items-center gap-3 text-[#272235]/70">
          <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Verificando acceso…
        </p>
      </Shell>
    )
  }
  if (access === 'denied') {
    return (
      <Shell email={email} onLogout={logout} leaving={leaving}>
        <div className="max-w-md rounded-[2rem] bg-white p-8 ring-1 ring-[#272235]/10">
          <h1 className="font-display text-3xl font-medium">Sin acceso a la agenda</h1>
          <p className="mt-3 text-[#272235]/70">Tu usuario no está habilitado para gestionar la agenda de AIDU PET CARE.</p>
        </div>
      </Shell>
    )
  }

  return (
    <Shell email={email} onLogout={logout} leaving={leaving}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5630A8]">Panel de {PET_CARE.owner}</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Tu agenda</h1>
        </div>
        <div className="flex gap-3">
          <Stat label="Por confirmar" value={pending.length} />
          <Stat label="Próximos bloques" value={upcoming.length} />
        </div>
      </div>

      <div role="tablist" aria-label="Secciones" className="mt-8 inline-flex rounded-full bg-white p-1 shadow-sm ring-1 ring-[#272235]/10">
        {[
          { id: 'solicitudes', label: `Solicitudes${pending.length ? ` (${pending.length})` : ''}`, icon: Inbox },
          { id: 'agenda', label: 'Agenda', icon: CalendarDays },
          { id: 'bloquear', label: 'Bloquear horario', icon: Ban },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`${BTN} py-2 ${tab === id ? 'bg-[#272235] text-[#FFFAF8]' : 'text-[#272235]/65 hover:text-[#5630A8]'}`}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'solicitudes' && (
          <ul className="space-y-4">
            {data.requests.length === 0 && <Empty text="Aún no hay solicitudes." />}
            {data.requests.map((r, i) => (
              <li key={r.id} className="pc-rise rounded-[1.75rem] bg-white p-5 shadow-[0_14px_40px_-26px_rgb(86_48_168/0.5)] ring-1 ring-[#272235]/5 sm:p-6" style={{ '--d': `${Math.min(i, 8) * 60}ms` }}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#272235]/50">{r.kind === 'cita' ? 'Cita' : 'Mensaje'}</span>
                    </p>
                    <h2 className="mt-2 font-display text-xl font-medium">
                      {r.name}
                      {r.pet && <span className="text-[#272235]/55"> · {r.pet}</span>}
                    </h2>
                    <p className="text-sm text-[#272235]/65">{r.contact}</p>
                  </div>
                  {r.kind === 'cita' && r.starts_at && (
                    <p className="rounded-2xl bg-[#F0E9FF] px-4 py-2 text-sm font-semibold text-[#5630A8]">
                      {formatDay(new Date(r.starts_at))} · {formatTime(new Date(r.starts_at))}
                    </p>
                  )}
                </div>
                {r.service && <p className="mt-3 text-sm"><span className="font-semibold">Servicio:</span> {r.service}</p>}
                {r.message && (
                  <p className="mt-3 flex gap-2 rounded-2xl bg-[#FFFAF8] p-4 text-[15px] leading-relaxed text-[#272235]/80">
                    <MessageSquareText size={16} className="mt-1 shrink-0 text-[#5630A8]" aria-hidden="true" />
                    {r.message}
                  </p>
                )}
                {r.status === 'pendiente' && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {r.kind === 'cita' ? (
                      <button type="button" disabled={busyId === r.id} onClick={() => act(r.id, () => confirmRequest(r.id), 'Cita confirmada. El horario quedó bloqueado.')} className={`${BTN} bg-[#5630A8] text-[#FFFAF8] hover:bg-[#7952D8]`}>
                        <Check size={16} aria-hidden="true" /> Confirmar cita
                      </button>
                    ) : (
                      <button type="button" disabled={busyId === r.id} onClick={() => act(r.id, () => setRequestStatus(r.id, 'leida'), 'Marcado como leído.')} className={`${BTN} bg-[#5630A8] text-[#FFFAF8] hover:bg-[#7952D8]`}>
                        <CheckCheck size={16} aria-hidden="true" /> Marcar leído
                      </button>
                    )}
                    <button type="button" disabled={busyId === r.id} onClick={() => act(r.id, () => setRequestStatus(r.id, 'rechazada'), 'Solicitud rechazada.')} className={`${BTN} bg-[#272235]/5 text-[#272235]/70 hover:bg-[#FFE1D9] hover:text-[#a52a12]`}>
                      <X size={16} aria-hidden="true" /> Rechazar
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {tab === 'agenda' && (
          <ul className="space-y-3">
            {upcoming.length === 0 && <Empty text="No tienes bloques próximos. Las citas confirmadas y los horarios que bloquees aparecen aquí." />}
            {upcoming.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-white p-4 ring-1 ring-[#272235]/5 sm:p-5">
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#5630A8] text-[#FFFAF8]">
                    <PawPrint size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold capitalize">{formatDay(new Date(s.starts_at))}</p>
                    <p className="text-sm text-[#272235]/65">
                      {formatTime(new Date(s.starts_at))} – {formatTime(new Date(s.ends_at))}
                      {s.note && <span className="text-[#5630A8]"> · {s.note}</span>}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busyId === s.id}
                  onClick={() => act(s.id, () => deleteBlock(s.id), 'Horario liberado.')}
                  className={`${BTN} bg-[#272235]/5 text-[#272235]/70 hover:bg-[#FFE1D9] hover:text-[#a52a12]`}
                >
                  <Trash2 size={15} aria-hidden="true" /> Liberar
                </button>
              </li>
            ))}
          </ul>
        )}

        {tab === 'bloquear' && <BlockForm onCreated={refresh} setToast={setToast} />}
      </div>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {toast && <p className="rounded-2xl bg-[#272235] px-5 py-3 text-sm font-medium text-[#FFFAF8] shadow-xl">{toast}</p>}
      </div>
    </Shell>
  )
}

function BlockForm({ onCreated, setToast }) {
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
      setNote('')
      onCreated()
    } catch (err) {
      setToast(friendlyError(err, 'No pudimos bloquear ese horario. Revisa si ya hay un bloque.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="max-w-xl rounded-[2rem] bg-white p-6 shadow-[0_14px_40px_-26px_rgb(86_48_168/0.5)] ring-1 ring-[#272235]/5 sm:p-8">
      <p className="text-sm text-[#272235]/70">Bloquea un horario cuando no estés disponible. Los clientes verán esa hora como “Ocupado”, sin detalles.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <label className="block sm:col-span-3">
          <span className="mb-1.5 block text-sm font-semibold">Fecha</span>
          <input type="date" className={FIELD} value={date} min={toInput(today)} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Desde</span>
          <input type="time" step="1800" className={FIELD} value={from} onChange={(e) => setFrom(e.target.value)} required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Hasta</span>
          <input type="time" step="1800" className={FIELD} value={to} onChange={(e) => setTo(e.target.value)} required />
        </label>
        <label className="block sm:col-span-3">
          <span className="mb-1.5 block text-sm font-semibold">Nota privada (opcional)</span>
          <input className={FIELD} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ej.: almuerzo, cita personal…" />
        </label>
      </div>
      <button type="submit" disabled={saving} className={`${BTN} mt-6 bg-[#5630A8] px-6 text-[#FFFAF8] hover:bg-[#7952D8]`}>
        {saving && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
        Bloquear horario
      </button>
    </form>
  )
}

function toInput(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function Stat({ label, value }) {
  return (
    <div className="rounded-[1.5rem] bg-white px-5 py-3 text-center shadow-sm ring-1 ring-[#272235]/5">
      <p className="font-display text-3xl font-medium text-[#5630A8]">{value}</p>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#272235]/55">{label}</p>
    </div>
  )
}

function Empty({ text }) {
  return <li className="list-none rounded-[1.5rem] border border-dashed border-[#5630A8]/25 p-8 text-center text-[#272235]/60">{text}</li>
}

function Shell({ email, onLogout, leaving, children }) {
  return (
    <div className="min-h-dvh bg-[#FFFAF8] font-sans text-[#272235] antialiased">
      <header className="sticky top-0 z-40 border-b border-[#5630A8]/10 bg-[#FFFAF8]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-2.5 font-display font-semibold text-[#5630A8]">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#5630A8] text-[#FFFAF8]">
              <ShieldCheck size={17} aria-hidden="true" />
            </span>
            AIDU PET CARE
          </div>
          <div className="flex items-center gap-3">
            {email && <span className="hidden text-sm text-[#272235]/55 sm:inline">{email.split('@')[0]}</span>}
            <a href="/pet-care/" className="hidden text-sm font-medium text-[#5630A8] hover:underline sm:inline">
              Ver sitio
            </a>
            <button type="button" onClick={onLogout} disabled={leaving} className={`${BTN} bg-[#272235]/5 px-3.5 text-[#272235] hover:bg-[#272235] hover:text-[#FFFAF8]`} aria-label="Cerrar sesión">
              {leaving ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : <LogOut size={15} aria-hidden="true" />}
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>
      <main id="contenido" className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        {children}
      </main>
    </div>
  )
}

