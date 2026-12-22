import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, CalendarDays, CheckCircle2, LoaderCircle, MessageCircleHeart, X } from 'lucide-react'
import { MEDELLIN_BARRIOS } from '../../data/medellin.js'
import {
  HOURS,
  buildWhatsAppUrl,
  SERVICE_OPTIONS,
  fetchBusy,
  formatDay,
  formatTime,
  friendlyError,
  hourRange,
  isHourFree,
  nextDays,
  submitRequest,
} from '../../lib/petCareAgenda.js'

const INPUT =
  'w-full rounded-2xl border border-[#272235]/15 bg-white px-4 py-3 text-[15px] text-[#272235] placeholder:text-[#272235]/40 transition-colors hover:border-[#5630A8]/40 focus:border-[#5630A8] focus:outline-none focus:ring-4 focus:ring-[#5630A8]/15'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const LABEL = 'mb-1.5 block text-sm font-semibold text-[#272235]'

/**
 * mode: 'cita' (elige un horario libre y deja tus datos) | 'mensaje' (solo escribe a Sara).
 * La cita queda como solicitud: Sara la confirma y entonces el horario se bloquea.
 */
export default function RequestDialog({ mode, initialService = '', onClose }) {
  const ref = useRef(null)
  const days = useMemo(() => nextDays(7), [])
  const [busy, setBusy] = useState(null) // null = cargando
  const [loadError, setLoadError] = useState('')
  const [day, setDay] = useState(days[0])
  const [hour, setHour] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', pet: '', service: initialService, address: '', barrio: '', message: '', consent: false })
  const [waUrl, setWaUrl] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | done
  const [error, setError] = useState('')
  const [now] = useState(() => new Date())

  useEffect(() => {
    const d = ref.current
    d?.showModal()
    return () => d?.close()
  }, [])

  useEffect(() => {
    if (mode !== 'cita') return
    fetchBusy(days[0], new Date(days[days.length - 1].getTime() + 24 * 3600 * 1000))
      .then((list) => {
        setBusy(list)
        const firstFree = days.find((d) => HOURS.some((h) => isHourFree(d, h, list, new Date())))
        if (firstFree) setDay(firstFree)
      })
      .catch((err) => {
        setLoadError(friendlyError(err, 'No pudimos cargar la disponibilidad. Puedes escribir a Sara con el formulario de mensaje.'))
        setBusy([])
      })
  }, [mode, days])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const isCita = mode === 'cita'
  const uid = `rq-${mode}`

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!form.name.trim() || form.name.trim().length < 2) return setError('Escribe tu nombre.')
    if (!EMAIL_RE.test(form.email.trim())) return setError('Escribe un correo válido (ej.: nombre@correo.com).')
    if (form.phone.replace(/\D/g, '').length < 7) return setError('Escribe un teléfono de contacto válido.')
    if (!form.consent) return setError('Marca la autorización para tratar tus datos.')
    if (isCita && !hour && hour !== 0) return setError('Elige un horario libre.')
    if (isCita && form.address.trim().length < 5) return setError('Escribe la dirección donde será la cita (calle, carrera, número y barrio).')
    if (!form.service) return setError('Elige el servicio que te interesa.')
    if (!isCita && form.message.trim().length < 5) return setError('Cuéntale a Sara en qué te podemos ayudar.')

    setStatus('sending')
    try {
      const range = isCita ? hourRange(day, hour) : null
      await submitRequest({
        kind: mode,
        name: form.name.trim(),
        contact: `${form.email.trim()} · ${form.phone.trim()}`,
        pet: form.pet.trim(),
        service: form.service,
        address: form.address.trim(),
        barrio: form.barrio,
        message: form.message.trim(),
        consent: form.consent,
        start: range?.start,
        end: range?.end,
      })
      if (!isCita) setWaUrl(buildWhatsAppUrl({ name: form.name.trim(), phone: form.phone.trim(), service: form.service, message: form.message.trim() }))
      setStatus('done')
    } catch (err) {
      console.error('[SALVUS agenda]', err)
      const detail = err?.message ? ` Detalle: ${String(err.message).slice(0, 160)}` : ''
      setError(friendlyError(err) + detail)
      setStatus('idle')
      if (String(err?.message).includes('SLOT_BUSY')) setBusy(await fetchBusy(days[0], new Date(days[6].getTime() + 86400000)).catch(() => busy))
    }
  }

  const title = isCita ? 'Agendar una cita' : 'Hablar con Sara'

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby={`${uid}-title`}
      className="m-auto max-h-[92dvh] w-[min(40rem,calc(100vw-1.5rem))] max-w-[calc(100vw-1.5rem)] overflow-x-hidden overflow-y-auto rounded-[2rem] bg-[#FFFAF8] p-0 text-[#272235] shadow-2xl backdrop:bg-[#272235]/50 backdrop:backdrop-blur-sm"
    >
      {status === 'done' ? (
        <div className="p-8 text-center sm:p-12">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#D9C8FA] text-[#5630A8]">
            <CheckCircle2 size={32} aria-hidden="true" />
          </span>
          <h2 id={`${uid}-title`} className="mt-6 font-display text-3xl font-medium">
            {isCita ? '¡Recibimos tu solicitud!' : '¡Mensaje enviado!'}
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-[#272235]/70">
            {isCita
              ? 'Sara revisará el horario y te escribirá para confirmarlo.'
              : 'Sara te responderá al contacto que nos dejaste.'}
          </p>
          {waUrl && (
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#1FA37A] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#178a66]">
              Abrir WhatsApp de Sara
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
          <button type="button" onClick={onClose} className="mt-3 block w-full rounded-full px-7 py-3 text-sm font-semibold text-[#5630A8] transition-colors hover:bg-[#F0E9FF] sm:mx-auto sm:inline-block sm:w-auto">
            Cerrar
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="min-w-0 p-6 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5630A8]">SALVUS</p>
              <h2 id={`${uid}-title`} className="mt-2 font-display text-3xl font-medium tracking-[-0.02em]">
                {title}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white ring-1 ring-[#272235]/10 hover:bg-[#F0E9FF]" aria-label="Cerrar">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {isCita && (
            <fieldset className="mt-7 min-w-0">
              <legend className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <CalendarDays size={16} className="text-[#5630A8]" aria-hidden="true" /> Elige un horario
              </legend>
              <div role="tablist" aria-label="Días" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                {days.map((d) => (
                  <button
                    key={d.toISOString()}
                    type="button"
                    role="tab"
                    aria-selected={d.getTime() === day.getTime()}
                    onClick={() => {
                      setDay(d)
                      setHour(null)
                    }}
                    className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                      d.getTime() === day.getTime() ? 'bg-[#5630A8] text-[#FFFAF8]' : 'bg-white text-[#272235]/70 ring-1 ring-[#272235]/10 hover:text-[#5630A8]'
                    }`}
                  >
                    {formatDay(d)}
                  </button>
                ))}
              </div>

              {busy === null && (
                <p className="mt-3 flex items-center gap-2 text-sm text-[#272235]/60" role="status">
                  <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Revisando disponibilidad…
                </p>
              )}
              {loadError && <p className="mt-3 text-sm text-[#a52a12]">{loadError}</p>}
              {busy !== null && (
                <ul className="mt-4 grid w-full grid-cols-3 gap-2 sm:grid-cols-5" aria-label="Horarios">
                  {HOURS.map((h) => {
                    const free = isHourFree(day, h, busy, now)
                    const selected = free && hour === h
                    const { start } = hourRange(day, h)
                    const past = start <= now
                    return (
                      <li key={h}>
                        <button
                          type="button"
                          disabled={!free}
                          aria-pressed={selected}
                          onClick={() => setHour(h)}
                          className={`w-full rounded-2xl px-2 py-3 text-sm font-semibold transition-all duration-200 ${
                            selected
                              ? 'bg-[#5630A8] text-[#FFFAF8] shadow-[0_12px_24px_-12px_rgb(86_48_168/0.8)]'
                              : free
                                ? 'bg-white text-[#272235] ring-1 ring-[#5630A8]/25 hover:-translate-y-0.5 hover:ring-[#5630A8]'
                                : 'cursor-not-allowed bg-[#272235]/5 text-[#272235]/35 line-through'
                          }`}
                        >
                          {formatTime(start)}
                          <span className="block text-[10px] font-medium no-underline">{free ? 'Libre' : past ? 'Pasado' : 'Ocupado'}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
              <p className="mt-3 text-xs text-[#272235]/55">Por privacidad solo vemos si un horario está ocupado, no los detalles de la agenda.</p>
            </fieldset>
          )}

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-name`} className={LABEL}>
                Tu nombre
              </label>
              <input id={`${uid}-name`} className={INPUT} maxLength={80} autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} />
            </div>
            <div>
              <label htmlFor={`${uid}-email`} className={LABEL}>
                Correo electrónico <span className="text-[#5630A8]">*</span>
              </label>
              <input id={`${uid}-email`} type="email" required className={INPUT} maxLength={254} autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
            </div>
            <div>
              <label htmlFor={`${uid}-phone`} className={LABEL}>
                Teléfono <span className="text-[#5630A8]">*</span>
              </label>
              <input id={`${uid}-phone`} type="tel" required className={INPUT} maxLength={24} autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {isCita && (
              <div>
                <label htmlFor={`${uid}-pet`} className={LABEL}>
                  Nombre de tu mascota
                </label>
                <input id={`${uid}-pet`} className={INPUT} maxLength={60} value={form.pet} onChange={(e) => set('pet', e.target.value)} />
              </div>
            )}
            <div>
              <label htmlFor={`${uid}-service`} className={LABEL}>
                ¿Qué servicio necesitas?
              </label>
              <select id={`${uid}-service`} className={INPUT} value={form.service} onChange={(e) => set('service', e.target.value)}>
                <option value="">Elige un servicio</option>
                {SERVICE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isCita && (
            <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_12rem]">
              <div>
                <label htmlFor={`${uid}-address`} className={LABEL}>
                  Dirección de la cita
                </label>
                <input id={`${uid}-address`} className={INPUT} maxLength={200} autoComplete="street-address" placeholder="Calle o carrera, número, apto" value={form.address} onChange={(e) => set('address', e.target.value)} />
              </div>
              <div>
                <label htmlFor={`${uid}-barrio`} className={LABEL}>
                  Barrio
                </label>
                <select id={`${uid}-barrio`} className={INPUT} value={form.barrio} onChange={(e) => set('barrio', e.target.value)}>
                  <option value="">Elige un barrio</option>
                  {MEDELLIN_BARRIOS.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="mt-4">
            <label htmlFor={`${uid}-message`} className={LABEL}>
              {isCita ? 'Algo que debamos saber (opcional)' : 'Tu mensaje'}
            </label>
            <textarea
              id={`${uid}-message`}
              rows={isCita ? 2 : 4}
              maxLength={1000}
              className={`${INPUT} resize-y`}
              value={form.message}
              onChange={(e) => set('message', e.target.value)}
            />
          </div>

          <label className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-[#272235]/75">
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#5630A8]" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} />
            <span>
              Autorizo que SALVUS use mis datos para responder esta solicitud, según su política de privacidad.
            </span>
          </label>

          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-[#FFE1D9] px-4 py-3 text-sm font-medium text-[#a52a12]">
              {error}
            </p>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-[#272235]/55">
              <MessageCircleHeart size={14} aria-hidden="true" />
              {isCita ? 'Sara confirma cada cita antes de bloquear el horario.' : 'Respondemos por el contacto que nos dejes.'}
            </p>
            <button
              type="submit"
              disabled={status === 'sending' || (isCita && busy === null)}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#5630A8] px-7 py-3.5 text-sm font-semibold text-[#FFFAF8] shadow-[0_14px_34px_-14px_rgb(86_48_168/0.7)] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#7952D8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'sending' && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
              {isCita ? 'Solicitar esta hora' : 'Enviar mensaje'}
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
