// Fichas de mascotas y guardería. La seguridad y los cupos viven en la migración 0012.
import { getSupabase } from './supabase.js'
import { splitContact } from './petCareAgenda.js'

const BUCKET = 'pet-care-pets'

async function client() {
  const supabase = await getSupabase()
  if (!supabase) throw new Error('La agenda no está disponible en este momento.')
  return supabase
}

function unwrap({ data, error }) {
  if (error) throw error
  return data
}

const CARE_MESSAGES = {
  CAPACITY_FULL: 'No hay cupo en esas fechas.',
  DATE_BLOCKED: 'Hay una fecha bloqueada dentro de ese rango.',
  PET_ALREADY_BOOKED: 'Esa mascota ya tiene una reserva en esas fechas.',
}

export function careError(err) {
  const text = String(err?.message ?? '')
  for (const [code, msg] of Object.entries(CARE_MESSAGES)) if (text.includes(code)) return msg
  if (err?.code === '42P01' || err?.code === 'PGRST205') return 'Falta correr la migración 0012 en Supabase.'
  return 'No pudimos completar la acción. Inténtalo de nuevo.'
}

export async function loadCare() {
  const supabase = await client()
  const [pets, stays, settings, blocked] = await Promise.all([
    supabase.from('pet_care_pets').select('*').order('name'),
    supabase.from('pet_care_stays').select('*').order('check_in'),
    supabase.from('pet_care_settings').select('capacity'),
    supabase.from('pet_care_blocked_dates').select('*').order('day'),
  ]).then((res) => res.map(unwrap))
  return { pets, stays, capacity: settings?.[0]?.capacity ?? 3, blocked }
}

export async function savePet(pet, photo) {
  const supabase = await client()
  const { id, ...fields } = pet
  const row = id
    ? unwrap(await supabase.from('pet_care_pets').update(fields).eq('id', id).select().single())
    : unwrap(await supabase.from('pet_care_pets').insert(fields).select().single())
  if (photo) {
    const ext = { 'image/png': 'png', 'image/webp': 'webp' }[photo.type] ?? 'jpg'
    const path = `${row.id}/${Date.now()}.${ext}`
    unwrap(await supabase.storage.from(BUCKET).upload(path, photo, { contentType: photo.type }))
    unwrap(await supabase.from('pet_care_pets').update({ photo_path: path }).eq('id', row.id))
    if (row.photo_path) await supabase.storage.from(BUCKET).remove([row.photo_path])
  }
}

export async function deletePet(pet) {
  const supabase = await client()
  unwrap(await supabase.from('pet_care_pets').delete().eq('id', pet.id))
  if (pet.photo_path) await supabase.storage.from(BUCKET).remove([pet.photo_path])
}

/** URL temporal de la foto (el bucket es privado). */
export async function petPhotoUrl(path) {
  const supabase = await client()
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600)
  return data?.signedUrl ?? ''
}

export async function saveStay({ id, ...fields }) {
  const supabase = await client()
  unwrap(id ? await supabase.from('pet_care_stays').update(fields).eq('id', id) : await supabase.from('pet_care_stays').insert(fields))
}

export async function setCapacity(capacity) {
  const supabase = await client()
  unwrap(await supabase.from('pet_care_settings').update({ capacity }).eq('id', true))
}

export async function blockDate(day, reason) {
  const supabase = await client()
  unwrap(await supabase.from('pet_care_blocked_dates').upsert({ day, reason: reason || null }))
}

export async function unblockDate(day) {
  const supabase = await client()
  unwrap(await supabase.from('pet_care_blocked_dates').delete().eq('day', day))
}

// ---------------------------------------------------------------- Utilidades puras

/** 'AAAA-MM-DD' en hora local. */
export function isoDay(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Mascotas hospedadas o reservadas un día dado. */
export function occupancy(stays, day) {
  return stays.filter((s) => (s.status === 'reservada' || s.status === 'en_casa') && s.check_in <= day && s.check_out >= day).length
}

export function ageLabel(birth, now = new Date()) {
  if (!birth) return ''
  const [y, m, d] = birth.split('-').map(Number)
  let months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m)
  if (now.getDate() < d) months -= 1
  if (months < 0) return ''
  if (months < 12) return `${months} ${months === 1 ? 'mes' : 'meses'}`
  const years = Math.floor(months / 12)
  return `${years} ${years === 1 ? 'año' : 'años'}`
}

/** Solicitudes del mismo dueño (correo o teléfono) que nombran a esta mascota. */
export function petHistory(pet, requests) {
  const email = (pet.owner_email ?? '').toLowerCase()
  const phone = (pet.owner_phone ?? '').replace(/\D/g, '')
  const name = pet.name.trim().toLowerCase()
  return requests.filter((r) => {
    if (r.kind !== 'cita' || (r.pet ?? '').trim().toLowerCase() !== name) return false
    const c = splitContact(r.contact)
    return (email && c.email.toLowerCase() === email) || (phone && c.phone.replace(/\D/g, '') === phone)
  })
}
