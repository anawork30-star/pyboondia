// Sesión de SALVUS: independiente de la del portal de AIDU (otra clave de almacenamiento y
// pantalla de ingreso propia). Nunca redirige fuera de /salvus/.
import { useCallback, useEffect, useState } from 'react'
import { getSession, signOut, watchSession } from './auth.js'

export function useSalvusSession() {
  const [state, setState] = useState({ session: null, loading: true, notice: '' })
  const [leaving, setLeaving] = useState(false)
  const [round, setRound] = useState(0)

  useEffect(() => {
    let stop = () => {}
    let alive = true
    ;(async () => {
      const session = await getSession().catch(() => null)
      if (!alive) return
      setState((prev) => ({ session, loading: false, notice: prev.notice }))
      if (!session) return
      const unwatch = await watchSession(() => setState({ session: null, loading: false, notice: 'Sesión cerrada.' }))
      if (!alive) return unwatch()
      stop = unwatch
    })()
    return () => {
      alive = false
      stop()
    }
  }, [round])

  async function logout() {
    setLeaving(true)
    await signOut().catch(() => {})
    setLeaving(false)
    setState({ session: null, loading: false, notice: 'Cerraste sesión.' })
  }

  /** La sesión venció: cierra la local y vuelve a pedir ingreso, sin salir del panel. */
  const expire = useCallback(async () => {
    await signOut().catch(() => {})
    setState({ session: null, loading: false, notice: 'Tu sesión expiró. Ingresa de nuevo.' })
  }, [])

  return {
    ...state,
    email: state.session?.user?.email ?? '',
    logout,
    leaving,
    expire,
    refreshSession: () => setRound((n) => n + 1),
  }
}
