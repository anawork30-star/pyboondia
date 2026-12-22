import { describe, expect, it } from 'vitest'
import { PORTAL_PATH, safeNext } from '../../src/lib/auth.js'

describe('separación entre AIDU y SALVUS', () => {
  it('el login de AIDU nunca redirige a SALVUS', () => {
    for (const next of ['/salvus/', '/salvus/panel/', '/pet-care/', '/SALVUS/panel/']) expect(safeNext(next)).toBe(PORTAL_PATH)
    expect(safeNext('/tareas/')).toBe('/tareas/')
  })
})
