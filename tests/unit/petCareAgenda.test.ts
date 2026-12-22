import { describe, it, expect } from 'vitest';
import { friendlyError, hourRange, isHourFree, nextDays, overlaps } from '../../src/lib/petCareAgenda.js';

describe('agenda de PET CARE: horarios', () => {
  const day = new Date(2026, 11, 22); // martes 22 dic 2026
  it('un bloque de 1 hora empieza en punto y termina una hora después', () => {
    const { start, end } = hourRange(day, 9);
    expect(start.getHours()).toBe(9);
    expect(end.getHours()).toBe(10);
  });
  it('detecta solapamientos, incluidos los que tocan parte de la hora', () => {
    const a = new Date(2026, 11, 22, 9), b = new Date(2026, 11, 22, 10);
    expect(overlaps(a, b, new Date(2026, 11, 22, 9, 30), new Date(2026, 11, 22, 10, 30))).toBe(true);
    expect(overlaps(a, b, b, new Date(2026, 11, 22, 11))).toBe(false); // se tocan, no se cruzan
  });
  it('una hora ocupada no se ofrece; una pasada tampoco', () => {
    const now = new Date(2026, 11, 22, 8, 30);
    const busy = [{ starts_at: new Date(2026, 11, 22, 10).toISOString(), ends_at: new Date(2026, 11, 22, 11).toISOString() }];
    expect(isHourFree(day, 10, busy, now)).toBe(false);
    expect(isHourFree(day, 11, busy, now)).toBe(true);
    expect(isHourFree(day, 8, busy, now)).toBe(false); // 8:00 ya pasó
  });
  it('genera 7 días desde hoy a medianoche', () => {
    const days = nextDays(7, new Date(2026, 11, 22, 15));
    expect(days).toHaveLength(7);
    expect(days[0].getHours()).toBe(0);
    expect(days[6].getDate()).toBe(28);
  });
});

describe('agenda de PET CARE: mensajes de error', () => {
  it('traduce los códigos del servidor a un texto claro', () => {
    expect(friendlyError({ message: 'SLOT_BUSY' })).toContain('ya no está disponible');
    expect(friendlyError({ message: 'RATE_LIMITED' })).toContain('varias solicitudes');
    expect(friendlyError({ code: 'EXPIRED' })).toContain('sesión expiró');
  });
  it('usa un mensaje genérico si el error es desconocido', () => {
    expect(friendlyError({ message: 'algo raro' }, 'Inténtalo de nuevo.')).toBe('Inténtalo de nuevo.');
  });
});
