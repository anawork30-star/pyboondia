import { useEffect, useState } from 'react'
import { PawPrint, Pencil, Plus, Trash2, X } from 'lucide-react'
import { ageLabel, careError, deletePet, petHistory, petPhotoUrl, savePet } from '../../lib/petCareCare.js'
import { formatDay, formatTime, splitContact } from '../../lib/petCareAgenda.js'
import { BTN, CARD, Empty, FIELD, PageTitle } from './panelUi.jsx'

const EMPTY = { name: '', species: 'Perro', breed: '', birth_date: '', owner_name: '', owner_email: '', owner_phone: '', notes: '' }
const STAY_LABEL = { reservada: 'Reservada', en_casa: 'En casa', finalizada: 'Finalizada', cancelada: 'Cancelada' }

function Photo({ pet, className }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    let alive = true
    if (pet.photo_path) petPhotoUrl(pet.photo_path).then((u) => alive && setUrl(u)).catch(() => {})
    return () => { alive = false }
  }, [pet.photo_path])
  if (pet.photo_path && url) return <img src={url} alt={`Foto de ${pet.name}`} className={`${className} object-cover`} />
  return (
    <span className={`${className} grid place-items-center bg-gradient-to-br from-[#7BD6D9] to-[#0D6C75] text-white`}>
      <PawPrint size={28} aria-hidden="true" />
    </span>
  )
}

export default function PanelPets({ care, requests, reload, setToast }) {
  const [form, setForm] = useState(null)
  const [openId, setOpenId] = useState(null)
  const open = care.pets.find((p) => p.id === openId)

  async function remove(pet) {
    if (!window.confirm(`¿Eliminar la ficha de ${pet.name} y sus reservas de guardería? No se puede deshacer.`)) return
    try {
      await deletePet(pet)
      setOpenId(null)
      setToast('Ficha eliminada.')
      await reload()
    } catch (err) {
      setToast(careError(err))
    }
  }

  // Nombres que llegaron en citas y todavía no tienen ficha.
  const seen = new Set()
  const suggestions = requests.filter((r) => {
    if (r.kind !== 'cita' || !r.pet) return false
    const key = `${r.pet.trim().toLowerCase()}|${r.contact}`
    if (seen.has(key)) return false
    seen.add(key)
    return !care.pets.some((p) => petHistory(p, [r]).length)
  })

  return (
    <div>
      <PageTitle kicker="Pacientes" title="Mascotas">
        <button type="button" onClick={() => setForm({ ...EMPTY })} className={`${BTN} bg-[#0D6C75] text-white`}>
          <Plus size={16} aria-hidden="true" /> Nueva ficha
        </button>
      </PageTitle>

      {form && <PetForm initial={form} onClose={() => setForm(null)} reload={reload} setToast={setToast} />}

      {suggestions.length > 0 && (
        <div className={`${CARD} mb-6`}>
          <p className="text-sm font-semibold">Mascotas de citas sin ficha</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((r) => {
              const c = splitContact(r.contact)
              return (
                <button key={r.id} type="button" onClick={() => setForm({ ...EMPTY, name: r.pet, owner_name: r.name, owner_email: c.email, owner_phone: c.phone })} className="rounded-full bg-[#E8F9FA] px-3 py-1.5 text-sm font-semibold text-[#0D6C75] hover:bg-[#BDEDEF]">
                  + {r.pet} ({r.name})
                </button>
              )
            })}
          </div>
        </div>
      )}

      {care.pets.length === 0 ? <Empty text="Aún no hay fichas. Crea la primera con «Nueva ficha»." /> : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {care.pets.map((p) => (
            <button key={p.id} type="button" onClick={() => setOpenId(p.id)} aria-pressed={openId === p.id} className={`${CARD} flex items-center gap-4 text-left transition-transform hover:-translate-y-1 ${openId === p.id ? '!ring-2 !ring-[#0D6C75]' : ''}`}>
              <Photo pet={p} className="h-20 w-20 shrink-0 rounded-2xl" />
              <span className="min-w-0">
                <span className="block truncate font-display text-xl font-medium">{p.name}</span>
                <span className="block truncate text-sm text-[#042E3A]/60">{[p.species, p.breed, ageLabel(p.birth_date)].filter(Boolean).join(' · ')}</span>
                <span className="block truncate text-sm text-[#042E3A]/60">{p.owner_name}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {open && <PetSheet pet={open} care={care} requests={requests} onEdit={() => setForm(Object.fromEntries(Object.entries({ id: open.id, ...EMPTY }).map(([k, v]) => [k, open[k] ?? v])))} onDelete={() => remove(open)} onClose={() => setOpenId(null)} />}
    </div>
  )
}

function PetSheet({ pet, care, requests, onEdit, onDelete, onClose }) {
  const history = petHistory(pet, requests).sort((a, b) => (a.starts_at < b.starts_at ? 1 : -1))
  const stays = care.stays.filter((s) => s.pet_id === pet.id).slice().reverse()
  return (
    <section aria-label={`Ficha de ${pet.name}`} className={`${CARD} mt-6`}>
      <div className="flex flex-wrap items-start gap-5">
        <Photo pet={pet} className="h-40 w-40 rounded-[1.5rem]" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-3xl font-medium">{pet.name}</h2>
          <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {[['Especie', pet.species], ['Raza', pet.breed], ['Edad', ageLabel(pet.birth_date)], ['Propietario', pet.owner_name], ['Correo', pet.owner_email], ['Teléfono', pet.owner_phone]].map(([k, v]) => (
              <div key={k} className="min-w-0"><dt className="inline text-[#042E3A]/55">{k}: </dt><dd className="inline break-words font-medium">{v || '—'}</dd></div>
            ))}
          </dl>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onEdit} className={`${BTN} bg-[#E8F9FA] text-[#0D6C75]`}><Pencil size={15} aria-hidden="true" /> Editar</button>
          <button type="button" onClick={onDelete} aria-label="Eliminar ficha" className={`${BTN} bg-[#E8F9FA] text-[#042E3A]`}><Trash2 size={15} aria-hidden="true" /></button>
          <button type="button" onClick={onClose} aria-label="Cerrar ficha" className={`${BTN} bg-[#042E3A]/8`}><X size={15} aria-hidden="true" /></button>
        </div>
      </div>
      {pet.notes && <p className="mt-5 whitespace-pre-line rounded-2xl bg-[#E8F9FA] p-4 text-sm"><strong className="text-[#0D6C75]">Observaciones: </strong>{pet.notes}</p>}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <h3 className="font-display text-lg font-medium">Historial de citas y servicios</h3>
          <ul className="mt-3 space-y-2">
            {history.length === 0 && <li className="text-sm text-[#042E3A]/55">Sin citas registradas.</li>}
            {history.map((r) => <li key={r.id} className="rounded-xl bg-[#FFFFFF] p-3 text-sm"><strong>{r.service || 'Cita'}</strong> · {formatDay(new Date(r.starts_at))} {formatTime(new Date(r.starts_at))} · {r.status === 'rechazada' ? 'cancelada' : r.status}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg font-medium">Historial de guardería</h3>
          <ul className="mt-3 space-y-2">
            {stays.length === 0 && <li className="text-sm text-[#042E3A]/55">Sin reservas de guardería.</li>}
            {stays.map((s) => <li key={s.id} className="rounded-xl bg-[#FFFFFF] p-3 text-sm">{s.check_in} → {s.check_out} · {STAY_LABEL[s.status]}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

function PetForm({ initial, onClose, reload, setToast }) {
  const [pet, setPet] = useState(initial)
  const [photo, setPhoto] = useState(null)
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setPet((p) => ({ ...p, [k]: e.target.value }))

  async function save(e) {
    e.preventDefault()
    if (photo && photo.size > 5 * 1024 * 1024) return setToast('La foto debe pesar menos de 5 MB.')
    setSaving(true)
    try {
      // Los campos vacíos se guardan como null.
      await savePet(Object.fromEntries(Object.entries(pet).map(([k, v]) => [k, typeof v === 'string' ? v.trim() || null : v])), photo)
      setToast('Ficha guardada.')
      await reload()
      onClose()
    } catch (err) {
      setToast(careError(err))
    } finally {
      setSaving(false)
    }
  }

  const input = (k, label, props = {}) => (
    <label className="block min-w-0 text-xs font-semibold text-[#042E3A]/60">{label}
      <input className={`${FIELD} mt-1`} value={pet[k] ?? ''} onChange={set(k)} {...props} />
    </label>
  )
  return (
    <form onSubmit={save} className={`${CARD} mb-6`}>
      <p className="font-display text-xl font-medium">{pet.id ? `Editar a ${initial.name}` : 'Nueva ficha'}</p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {input('name', 'Nombre', { required: true, maxLength: 60 })}
        <label className="block text-xs font-semibold text-[#042E3A]/60">Especie
          <select className={`${FIELD} mt-1`} value={pet.species ?? 'Perro'} onChange={set('species')}>
            {['Perro', 'Gato', 'Conejo', 'Ave', 'Otro'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {input('breed', 'Raza', { maxLength: 60 })}
        {input('birth_date', 'Fecha de nacimiento', { type: 'date' })}
        {input('owner_name', 'Propietario', { required: true, minLength: 2, maxLength: 80 })}
        {input('owner_phone', 'Teléfono', { type: 'tel', maxLength: 30 })}
        {input('owner_email', 'Correo', { type: 'email', maxLength: 120 })}
        <label className="block min-w-0 text-xs font-semibold text-[#042E3A]/60">Fotografía
          <input type="file" accept="image/jpeg,image/png,image/webp" className={`${FIELD} mt-1`} onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        </label>
      </div>
      <label className="mt-3 block text-xs font-semibold text-[#042E3A]/60">Observaciones (alergias, medicamentos, carácter)
        <textarea className={`${FIELD} mt-1`} rows={3} maxLength={2000} value={pet.notes ?? ''} onChange={set('notes')} />
      </label>
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={saving} className={`${BTN} bg-[#0D6C75] text-white`}>{saving ? 'Guardando…' : 'Guardar ficha'}</button>
        <button type="button" onClick={onClose} className={`${BTN} bg-[#042E3A]/8`}>Cancelar</button>
      </div>
    </form>
  )
}
