import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, LockKeyhole, Menu, X } from 'lucide-react'
import Logo from './Logo'
import { NAV } from '../config/brand'
import { HOME_PATH } from '../lib/auth.js'

const hrefFor = (id, onHome) => (onHome ? `#${id}` : `${HOME_PATH}#${id}`)

export default function Header({ onHome = true }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('inicio')
  const toggleRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Resalta la sección visible en la navegación.
  useEffect(() => {
    if (!onHome || typeof IntersectionObserver === 'undefined') return
    const sections = NAV.map((n) => document.getElementById(n.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [onHome])

  // Menú móvil: bloquea el scroll del fondo y se cierra con Escape.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)')
    const onChange = () => mq.matches && setOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const solid = scrolled || open

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[padding] duration-300 ${solid ? 'py-3' : 'py-5'}`}
      >
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Saltar al contenido
        </a>
        {/* Al hacer scroll, la barra se convierte en una píldora flotante. */}
        <div className="container-x">
          <div
            className={`flex items-center justify-between gap-6 rounded-full transition-[background-color,box-shadow,padding] duration-300 ${
              solid
                ? 'bg-white/85 py-2 pl-6 pr-2 shadow-[0_12px_40px_-12px_rgb(20_18_24/0.25)] ring-1 ring-ink/5 backdrop-blur-xl'
                : 'py-0'
            }`}
          >
            <a href={onHome ? '#inicio' : HOME_PATH} aria-label="AIDU, ir al inicio" onClick={() => setOpen(false)} className="shrink-0">
              <Logo label={false} className={`w-auto transition-[height] duration-300 ${solid ? 'h-9' : 'h-11'}`} />
            </a>
    
            <nav aria-label="Principal" className="hidden xl:block">
              <ul
                className={`flex items-center gap-1 rounded-full border p-1.5 transition-colors ${
                  solid ? 'border-transparent' : 'border-ink/10 bg-paper/70 backdrop-blur'
                }`}
              >
                {NAV.map((item) => {
                  const isActive = onHome && active === item.id
                  return (
                    <li key={item.id}>
                      <a
                        href={hrefFor(item.id, onHome)}
                        aria-current={isActive ? 'location' : undefined}
                        className={`block rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                          isActive ? 'bg-ink text-paper' : 'text-ink/75 hover:bg-ink/5 hover:text-ink'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
    
            <div className="flex items-center gap-2">
              <a
                href="/login/"
                className="btn border border-ink/15 bg-white/70 px-4 py-2.5 text-ink hover:border-ink hover:bg-white sm:px-5 sm:py-3.5"
              >
                <LockKeyhole size={15} aria-hidden="true" /> Ingresar
              </a>
              <a href={hrefFor('contacto', onHome)} className="btn btn-primary hidden sm:inline-flex">
                Solicitar cotización <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <button
                ref={toggleRef}
                type="button"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink text-paper xl:hidden"
                aria-expanded={open}
                aria-controls="menu-movil"
                aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
                onClick={() => setOpen((o) => !o)}
              >
                {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Fuera del <header>: su backdrop-filter crearía un contenedor que recortaría este panel fijo. */}
      <div
        id="menu-movil"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[88px] z-40 overflow-y-auto bg-paper xl:hidden"
      >
        <nav aria-label="Menú móvil" className="container-x flex min-h-full flex-col justify-between gap-10 py-8">
          <ul className="flex flex-col">
            {NAV.map((item, i) => (
              <li key={item.id} className="border-b border-ink/10">
                <a
                  href={hrefFor(item.id, onHome)}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-4 font-display text-4xl font-bold tracking-tight"
                >
                  {item.label}
                  <span className="text-sm font-medium text-muted">0{i + 1}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3">
            <a href={hrefFor('contacto', onHome)} onClick={() => setOpen(false)} className="btn btn-primary w-full py-4 text-base">
              Solicitar cotización <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a href="/login/" className="btn btn-outline w-full py-4 text-base">
              <LockKeyhole size={18} aria-hidden="true" /> Ingresar
            </a>
          </div>
        </nav>
      </div>
    </>
  )
}
