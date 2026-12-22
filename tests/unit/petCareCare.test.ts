import { describe, expect, it } from 'vitest'
import { ageLabel, careError, occupancy, petHistory } from '../../src/lib/petCareCare.js'

describe('guardería y fichas', () => {
  const stay = (check_in: string, check_out: string, status = 'reservada') => ({ check_in, check_out, status })
  it('cuenta solo reservas activas de ese día', () => {
    const stays = [stay('2027-01-01', '2027-01-03'), stay('2027-01-03', '2027-01-04', 'en_casa'), stay('2027-01-03', '2027-01-03', 'cancelada')]
    expect(occupancy(stays, '2027-01-03')).toBe(2)
    expect(occupancy(stays, '2027-01-05')).toBe(0)
  })
  it('muestra la edad en meses o años', () => {
    const now = new Date(2027, 0, 15)
    expect(ageLabel('2026-12-01', now)).toBe('1 mes')
    expect(ageLabel('2024-01-16', now)).toBe('2 años')
    expect(ageLabel(null, now)).toBe('')
  })
  it('une el historial por dueño y nombre de mascota', () => {
    const pet = { name: 'Luna', owner_email: 'ana@x.com', owner_phone: '300 111 2222' }
    const req = (contact: string, petName: string) => ({ kind: 'cita', pet: petName, contact })
    expect(petHistory(pet, [req('ana@x.com · 999', 'luna'), req('otro@x.com · 3001112222', 'Luna'), req('otro@x.com · 1', 'Luna'), req('ana@x.com · 1', 'Toby')])).toHaveLength(2)
  })
  it('explica los rechazos de la base', () => {
    expect(careError({ message: 'CAPACITY_FULL' })).toMatch(/cupo/)
    expect(careError({ code: 'PGRST205' })).toMatch(/0012/)
  })
})
