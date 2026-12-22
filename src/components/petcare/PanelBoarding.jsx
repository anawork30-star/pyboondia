import { useState } from 'react'
import { Ban, LogIn, LogOut, Plus } from 'lucide-react'
import { blockDate, careError, isoDay, occupancy, saveStay, setCapacity, unblockDate } from '../../lib/petCareCare.js'
import { addDaysLocal, formatDay, formatTime } from '../../lib/petCareAgenda.js'
import { BTN, CARD, Empty, FIELD, PageTitle } from './panelUi.jsx'

export default function PanelBoarding({ care, requests, reload, setToast }) {
  const [form, setForm] = useState(null)
  const today = isoDay()
  const petName = (id) => care.pets.find((p) => p.id === id)?.name ?? 'Mascota'
  const inHouse = care.stays.filter((s) => s.status === 'en_casa')
  const upcoming = care.stays.filter((s) => s.status === 'reservada')
  const days = Array.from({ length: 14 }, (_, i) => addDaysLocal(new Date(), i))
  const asked = requests.filter((r) => r.service === 'Guardería en casa' && r.kind === 'cita' && r.status === 'pendiente')

  async function run(fn, ok) {
    try {
      await fn()
      setToast(ok)
      await reload()
      return true
    } catch (err) {
      setToast(careError(err))
      return false
    }
  }

  return (
    <div>
      <PageTitle kicker="Servicio de guardería" title="Guardería">
        <button type="button" disabled={!care.pets.length} onClick={() => setForm({ pet_id: care.pets[0]?.id, check_in: today, check_out: today, notes: '' })} className={`${BTN} bg-[#0D6C75] text-white`}>
          <Plus size={16} aria-hidden="true" /> Nueva reserva
        </button>
      </PageTitle>
      {!care.pets.length && <p className="mb-5 text-sm text-[#042E3A]/65">Para reservar, primero crea la ficha de la mascota en <a href="#mascotas" className="font-semibold text-[#0D6C75] underline">Mascotas</a>.</p>}

      {form && <StayForm key={form.id ?? 'new'} initial={form} pets={care.pets} onClose={() => setForm(null)} run={run} />}

      <section className={CARD}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-medium">Cupos de los próximos 14 días</h2>
          <label className="flex items-center gap-2 text-sm font-semibold">Capacidad
            <input type="number" min="1" max="50" key={care.capacity} defaultValue={care.capacity} onBlur={(e) => { const n = Number(e.target.value); if (n >= 1 && n <= 50 && n !== care.capacity) run(() => setCapacity(n), 'Capacidad actualizada.') }} className={`${FIELD} !w-20 !py-2`} />
          </label>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {days.map((d) => {
            const day = isoDay(d)
            const used = occupancy(care.stays, day)
            const blocked = care.blocked.some((b) => b.day === day)
            const full = used >= care.capacity
            return (
              <button key={day} type="button" title={blocked ? 'Desbloquear fecha' : 'Bloquear fecha'} onClick={() => run(() => (blocked ? unblockDate(day) : blockDate(day)), blocked ? 'Fecha desbloqueada.' : 'Fecha bloqueada.')} className={`rounded-2xl p-2.5 text-center transition-transform hover:-translate-y-0.5 ${blocked ? 'bg-[#042E3A] text-white' : full ? 'bg-[#0D6C75] text-white' : used ? 'bg-[#BDEDEF]' : 'bg-[#E8F9FA]'}`}>
                <span className="block text-[11px] font-semibold uppercase opacity-70">{formatDay(d).split(',')[0]} {d.getDate()}</span>
                <span className="mt-1 block font-display text-xl font-medium">{blocked ? <Ban size={20} className="mx-auto" aria-label="Bloqueada" /> : `${used}/${care.capacity}`}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-[#042E3A]/55">Toca un día para bloquearlo o desbloquearlo.</p>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[['Hospedadas ahora', inHouse, 'Nadie está hospedado en este momento.'], ['Próximas reservas', upcoming, 'No hay reservas próximas.']].map(([title, list, empty]) => (
          <section key={title}>
            <h2 className="mb-3 font-display text-xl font-medium">{title}</h2>
            {list.length === 0 ? <Empty text={empty} /> : (
              <ul className="space-y-3">
                {list.map((s) => (
                  <li key={s.id} className={CARD}>
                    <p className="font-display text-lg font-medium">{petName(s.pet_id)}</p>
                    <p className="text-sm text-[#042E3A]/60">Entra {s.check_in} · Sale {s.check_out}</p>
                    {s.notes && <p className="mt-1 text-sm">{s.notes}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {s.status === 'reservada' ? (
                        <button type="button" onClick={() => run(() => saveStay({ id: s.id, status: 'en_casa', checked_in_at: new Date().toISOString() }), 'Entrada registrada.')} className={`${BTN} bg-[#1FA37A] text-white`}><LogIn size={15} aria-hidden="true" /> Registrar entrada</button>
                      ) : (
                        <button type="button" onClick={() => run(() => saveStay({ id: s.id, status: 'finalizada', checked_out_at: new Date().toISOString() }), 'Salida registrada.')} className={`${BTN} bg-[#0D6C75] text-white`}><LogOut size={15} aria-hidden="true" /> Registrar salida</button>
                      )}
                      <button type="button" onClick={() => setForm({ id: s.id, pet_id: s.pet_id, check_in: s.check_in, check_out: s.check_out, notes: s.notes ?? '' })} className={`${BTN} bg-[#E8F9FA] text-[#0D6C75]`}>Modificar</button>
                      <button type="button" onClick={() => window.confirm('¿Cancelar esta reserva?') && run(() => saveStay({ id: s.id, status: 'cancelada' }), 'Reserva cancelada.')} className={`${BTN} bg-[#042E3A]/8`}>Cancelar</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {asked.length > 0 && (
        <section className={`${CARD} mt-6`}>
          <h2 className="font-display text-lg font-medium">Solicitudes de guardería desde la página</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {asked.map((r) => <li key={r.id} className="rounded-xl bg-[#E8F9FA] p-3">{r.name}{r.pet ? ` · ${r.pet}` : ''} · {formatDay(new Date(r.starts_at))} {formatTime(new Date(r.starts_at))}</li>)}
          </ul>
          <p className="mt-3 text-xs text-[#042E3A]/55">Se confirman en <a href="#agenda" className="font-semibold underline">Agenda</a>. Para apartar cupo, crea la reserva aquí.</p>
        </section>
      )}
    </div>
  )
}

function StayForm({ initial, pets, onClose, run }) {
  const [stay, setStay] = useState(initial)
  const set = (k) => (e) => setStay((s) => ({ ...s, [k]: e.target.value }))
  async function save(e) {
    e.preventDefault()
    if (await run(() => saveStay({ ...stay, notes: stay.notes.trim() || null }), 'Reserva guardada.')) onClose()
  }
  return (
    <form onSubmit={save} className={`${CARD} mb-6`}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="min-w-0 text-xs font-semibold text-[#042E3A]/60">Mascota
          <select className={`${FIELD} mt-1`} value={stay.pet_id} onChange={set('pet_id')}>
            {pets.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.owner_name})</option>)}
          </select>
        </label>
        <label className="min-w-0 text-xs font-semibold text-[#042E3A]/60">Entrada
          <input type="date" required className={`${FIELD} mt-1`} value={stay.check_in} onChange={set('check_in')} />
        </label>
        <label className="min-w-0 text-xs font-semibold text-[#042E3A]/60">Salida
          <input type="date" required min={stay.check_in} className={`${FIELD} mt-1`} value={stay.check_out} onChange={set('check_out')} />
        </label>
      </div>
      <input className={`${FIELD} mt-3`} maxLength={1000} value={stay.notes} onChange={set('notes')} placeholder="Notas de la estadía" aria-label="Notas de la estadía" />
      <div className="mt-4 flex gap-2">
        <button type="submit" className={`${BTN} bg-[#0D6C75] text-white`}>Guardar reserva</button>
        <button type="button" onClick={onClose} className={`${BTN} bg-[#042E3A]/8`}>Cerrar</button>
      </div>
    </form>
  )
}
