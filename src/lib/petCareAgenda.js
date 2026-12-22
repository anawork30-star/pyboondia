// Agenda de AIDU PET CARE: disponibilidad pública (sin detalle), solicitudes y gestión de Sara.
// La seguridad vive en RLS y en las funciones de supabase/migrations/0008_pet_care_agenda.sql.
import { getSupabase } from './supabase.js'

export const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17] // inicio de cada bloque de 1 hora

/** Color por línea de negocio, para que Sara distinga cada cita de un vistazo. */
export const SERVICE_COLORS = {
  'Chequeos de bienestar': '#0D6C75',
  'Rutinas y acompañamiento': '#E0A030',
  'Cuidado en casa': '#6E8B1F',
  'Bienestar y estética': '#E4568A',
  'Guardería en casa': '#2F7FD6',
  'No estoy seguro': '#6B7280',
}
export const colorForService = (service) => SERVICE_COLORS[service] ?? '#7BD6D9'

export const SERVICE_OPTIONS = ['Chequeos de bienestar', 'Rutinas y acompañamiento', 'Cuidado en casa', 'Guardería en casa', 'Bienestar y estética', 'No estoy seguro']

const MESSAGES = {
  SLOT_BUSY: 'Ese horario ya no está disponible. Elige otro, por favor.',
  SCHEDULE_IN_PAST: 'Esa hora ya pasó. Elige una fecha futura.',
  SCHEDULE_INVALID: 'Revisa el horario que elegiste.',
  CONSENT_REQUIRED: 'Necesitamos tu autorización para tratar tus datos.',
  RATE_LIMITED: 'Ya enviaste varias solicitudes con este contacto. Intenta más tarde.',
  KIND_INVALID: 'No pudimos procesar la solicitud.',
  ADDRESS_REQUIRED: 'Escribe la dirección donde será la cita.',
  NOT_ADMIN: 'Tu usuario no tiene acceso a la agenda.',
  REQUEST_NOT_FOUND: 'Esa solicitud ya no existe.',
}

/** Mensaje amable para un error de Supabase/RPC. */
export function friendlyError(err, fallback = 'No pudimos completar la acción. Inténtalo de nuevo.') {
  const text = String(err?.message ?? err?.details ?? '')
  for (const [code, msg] of Object.entries(MESSAGES)) if (text.includes(code)) return msg
  if (err?.code === 'EXPIRED') return 'Tu sesión expiró. Ingresa de nuevo.'
  return fallback
}

// ---------------------------------------------------------------- Fechas y horas (hora local)

export function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
export function addDaysLocal(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}
/** Próximos `count` días desde hoy, a medianoche local. */
export function nextDays(count = 7, from = new Date()) {
  return Array.from({ length: count }, (_, i) => addDaysLocal(startOfDay(from), i))
}
/** Inicio y fin (Date) de una hora concreta de un día. */
export function hourRange(day, hour) {
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0, 0, 0)
  return { start, end: new Date(start.getTime() + 60 * 60 * 1000) }
}
export const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && aEnd > bStart

/** Una hora está libre si es futura y no cruza ningún bloque ocupado. */
export function isHourFree(day, hour, busy, now = new Date()) {
  const { start, end } = hourRange(day, hour)
  if (start <= now) return false
  return !busy.some((b) => overlaps(start, end, new Date(b.starts_at), new Date(b.ends_at)))
}

export function formatDay(d) {
  return d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })
}
export function formatTime(d) {
  return d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
}

// ---------------------------------------------------------------- Público

async function client() {
  const supabase = await getSupabase()
  if (!supabase) throw new Error('La agenda no está disponible en este momento.')
  return supabase
}

/** Horarios ocupados entre dos fechas. Solo traen inicio y fin, nunca detalles. */
export async function fetchBusy(from, to) {
  const supabase = await client()
  const { data, error } = await supabase.rpc('pet_care_busy', { p_from: from.toISOString(), p_to: to.toISOString() })
  if (error) throw error
  return data ?? []
}

/** Envía una cita (con horario) o un mensaje a Sara. Devuelve el id de la solicitud. */
export async function submitRequest(input) {
  const supabase = await client()
  const isCita = input.kind === 'cita'
  const { data, error } = await supabase.rpc('submit_pet_care_request', {
    p_kind: input.kind,
    p_name: input.name,
    p_contact: input.contact,
    p_pet: input.pet ?? null,
    p_service: input.service ?? null,
    p_starts_at: isCita ? input.start.toISOString() : null,
    p_ends_at: isCita ? input.end.toISOString() : null,
    p_message: input.message ?? null,
    p_consent: Boolean(input.consent),
    p_address: isCita ? input.address ?? null : null,
    p_barrio: isCita ? input.barrio ?? null : null,
  })
  if (error) throw error
  return data
}

// ---------------------------------------------------------------- Sara (panel)

export async function isPetCareAdmin() {
  const supabase = await client()
  const { data, error } = await supabase.rpc('is_pet_care_admin')
  if (error) throw error
  return Boolean(data)
}

export async function loadAgenda() {
  const supabase = await client()
  const since = addDaysLocal(new Date(), -30).toISOString()
  const [requests, slots] = await Promise.all([
    supabase
      .from('pet_care_requests')
      .select('id, kind, name, contact, pet, service, starts_at, ends_at, message, status, created_at, address, barrio')
      .order('created_at', { ascending: false })
      .limit(200),
    supabase.from('pet_care_slots').select('id, starts_at, ends_at, note, address, barrio, service').gte('ends_at', since).order('starts_at', { ascending: true }),
  ])
  if (requests.error) throw requests.error
  if (slots.error) throw slots.error
  return { requests: requests.data ?? [], slots: slots.data ?? [] }
}

export async function confirmRequest(id) {
  const supabase = await client()
  const { error } = await supabase.rpc('pet_care_confirm_request', { p_id: id })
  if (error) throw error
}

export async function deleteRequest(id) {
  const supabase = await client()
  const { error } = await supabase.from('pet_care_requests').delete().eq('id', id)
  if (error) throw error
}

export async function setRequestStatus(id, status) {
  const supabase = await client()
  const { error } = await supabase.from('pet_care_requests').update({ status }).eq('id', id)
  if (error) throw error
}

export async function createBlock({ start, end, note }) {
  const supabase = await client()
  const { data, error } = await supabase
    .from('pet_care_slots')
    .insert({ starts_at: start.toISOString(), ends_at: end.toISOString(), note: note?.trim() || null })
    .select('id, starts_at, ends_at, note')
    .single()
  if (error) throw error
  return data
}

export async function deleteBlock(id) {
  const supabase = await client()
  const { error } = await supabase.from('pet_care_slots').delete().eq('id', id)
  if (error) throw error
}

// ---------------------------------------------------------------- WhatsApp de Sara

/** Número de WhatsApp de Sara (solo dígitos, con indicativo). Se configura con VITE_PETCARE_WHATSAPP. */
export const PETCARE_WHATSAPP = String(import.meta.env.VITE_PETCARE_WHATSAPP ?? '').replace(/\D/g, '')

/** Enlace de WhatsApp con el mensaje ya armado: servicio, pregunta y origen (la página web). */
export function buildWhatsAppUrl({ name, phone, service, message }) {
  if (!PETCARE_WHATSAPP) return ''
  const text = [
    'Hola Sara, te escribo desde la página web de SALVUS.',
    `Nombre: ${name}`,
    `Teléfono: ${phone}`,
    `Servicio: ${service}`,
    `Mi pregunta: ${message}`,
  ].join('\n')
  return `https://wa.me/${PETCARE_WHATSAPP}?text=${encodeURIComponent(text)}`
}

/** Separa "correo · teléfono" guardado al enviar el formulario. */
export function splitContact(contact = '') {
  const [email = '', phone = ''] = String(contact).split(' · ')
  return { email: email.trim(), phone: phone.trim() }
}

/** Enlace de WhatsApp para responderle a la persona que escribió (número colombiano si son 10 dígitos). */
export function buildClientWhatsAppUrl(phone, text) {
  let digits = String(phone ?? '').replace(/\D/g, '')
  if (digits.length === 10) digits = `57${digits}`
  if (digits.length < 7) return ''
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}
