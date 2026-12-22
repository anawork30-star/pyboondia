import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { signIn } from '../../lib/auth.js'
import Logo from './Logo.jsx'
import { BTN, CARD, FIELD } from './panelUi.jsx'

export default function SalvusLogin({ notice, onSignedIn }) {
  const [user, setUser] = useState('')
  const [password, setPassword] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      await signIn(user, password)
      onSignedIn()
    } catch (err) {
      setError(err.message)
      setPassword('')
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[#7BD6D9] px-5 py-10 font-sans text-[#042E3A]">
      <form onSubmit={submit} className={`${CARD} w-full max-w-sm`}>
        <Logo className="mx-auto h-36 w-auto" />
        <h1 className="mt-6 text-center font-display text-2xl font-bold">Ingreso al panel</h1>
        {notice && <p role="status" className="mt-3 rounded-2xl bg-[#E8F9FA] px-4 py-2 text-center text-sm">{notice}</p>}
        <label className="mt-5 block text-sm font-semibold">Usuario
          <input className={`${FIELD} mt-1`} autoComplete="username" autoCapitalize="none" required value={user} onChange={(e) => setUser(e.target.value)} />
        </label>
        <label className="mt-3 block text-sm font-semibold">Contraseña
          <input type="password" className={`${FIELD} mt-1`} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p role="alert" className="mt-3 rounded-2xl bg-[#FFE1D9] px-4 py-2 text-sm text-[#a52a12]">{error}</p>}
        <button type="submit" disabled={sending} className={`${BTN} mt-5 w-full bg-[#F97070] py-3 font-bold text-[#042E3A]`}>
          {sending && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />} Ingresar
        </button>
        <a href="/salvus/" className="mt-4 block text-center text-sm font-semibold text-[#0D6C75] hover:underline">Volver a SALVUS</a>
      </form>
    </main>
  )
}
