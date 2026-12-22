// Fotos y videos reales de SALVUS: carrusel que avanza solo y videos que se reproducen al verlos.
import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'

const BASE = '/images/salvus/historias/'
const PHOTOS = [
  { id: 'gato', title: 'Abrazos que calman', alt: 'Sara, con gorro y tapabocas, abraza a un gato gris' },
  { id: 'cachorros', title: 'Los primeros días de vida', alt: 'Sara sostiene a varios cachorros recién nacidos' },
  { id: 'rottweiler', title: 'Confianza que se construye', alt: 'Sara besa a un rottweiler recostado' },
  { id: 'conejo', title: 'También los más pequeños', alt: 'Sara sostiene un conejo gris', wide: true },
  { id: 'abrazo', title: 'Paciencia y cariño', alt: 'Sara abraza a un cachorro rottweiler' },
  { id: 'pastor', title: 'Sonrisas en cada visita', alt: 'Sara junto a un cachorro pastor alemán', wide: true },
  { id: 'procedimiento', title: 'Atención clínica con detalle', alt: 'Sara, con ropa quirúrgica, durante un procedimiento', wide: true },
  { id: 'golden', title: 'A su altura, a su ritmo', alt: 'Sara sentada en el piso acaricia a un golden retriever' },
]
const VIDEOS = [
  { id: 'cosquillas', title: 'Cuidado en casa' },
  { id: 'recuperacion', title: 'Acompañando la recuperación' },
  { id: 'siesta', title: 'Compañía que calma' },
]

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function Video({ id, title }) {
  const ref = useRef(null)
  const stopped = useRef(false) // la persona lo pausó: no volver a arrancarlo solo
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause()
        else if (!stopped.current && !reducedMotion()) v.play().catch(() => {})
      },
      { threshold: 0.6 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])

  function toggle() {
    const v = ref.current
    stopped.current = !v.paused
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  return (
    <li className="w-[68vw] max-w-[17rem] shrink-0 snap-center md:w-auto md:max-w-none">
      <button type="button" onClick={toggle} aria-label={`${playing ? 'Pausar' : 'Reproducir'} video: ${title}`} className="group relative block aspect-[9/14] w-full overflow-hidden rounded-[2rem] bg-[#042E3A] shadow-[0_30px_60px_-30px_rgb(4_46_58/0.8)]">
        <video ref={ref} src={`${BASE}${id}.mp4`} poster={`${BASE}${id}.webp`} muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="h-full w-full object-cover" />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#042E3A]/85 to-transparent p-4 pt-12 text-left text-[#FFFFFF]">
          <span className="font-display text-lg font-bold leading-tight">{title}</span>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFFFFF] text-[#042E3A] transition-transform group-hover:scale-110">
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </span>
        </span>
      </button>
    </li>
  )
}

export default function StoryGallery() {
  const track = useRef(null)
  const hold = useRef(0) // momento hasta el que no avanza solo (la persona está mirando)
  const visible = useRef(false)

  const move = useCallback((dir) => {
    const el = track.current
    if (!el) return
    const end = el.scrollWidth - el.clientWidth
    const step = (el.firstElementChild?.offsetWidth ?? 280) + 16
    let left = el.scrollLeft + dir * step
    if (dir > 0 && el.scrollLeft >= end - 4) left = 0
    if (dir < 0 && el.scrollLeft <= 4) left = end
    el.scrollTo({ left, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el || typeof IntersectionObserver === 'undefined' || reducedMotion()) return
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    const t = setInterval(() => visible.current && Date.now() > hold.current && move(1), 3200)
    return () => {
      io.disconnect()
      clearInterval(t)
    }
  }, [move])

  const pause = () => (hold.current = Date.now() + 7000)
  const arrow = 'grid h-11 w-11 place-items-center rounded-full bg-[#FFFFFF] text-[#042E3A] shadow-md transition-colors hover:bg-[#042E3A] hover:text-[#FFFFFF]'

  return (
    <section id="historias" aria-labelledby="historias-titulo" className="overflow-hidden bg-[#E8F9FA] py-12 sm:py-16">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-5 sm:px-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0D6C75]">Con Sara</p>
          <h2 id="historias-titulo" className="mt-3 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Historias que cuidamos</h2>
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label="Foto anterior" onClick={() => { pause(); move(-1) }} className={arrow}><ChevronLeft size={20} aria-hidden="true" /></button>
          <button type="button" aria-label="Foto siguiente" onClick={() => { pause(); move(1) }} className={arrow}><ChevronRight size={20} aria-hidden="true" /></button>
        </div>
      </div>

      <ul ref={track} onPointerEnter={pause} onPointerDown={pause} onTouchMove={pause} onPointerMove={pause} className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 [scrollbar-width:none] sm:px-8">
        {PHOTOS.map((p, i) => (
          <li key={p.id} className={`group relative h-[24rem] shrink-0 snap-center overflow-hidden rounded-[2rem] shadow-[0_24px_40px_-28px_rgb(4_46_58/0.9)] sm:h-[28rem] ${p.wide ? 'w-[82vw] max-w-[35rem]' : 'w-[72vw] max-w-[21rem]'} ${i % 2 ? 'mt-6' : 'mb-6'}`}>
            <img src={`${BASE}${p.id}.webp`} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#042E3A]/85 to-transparent p-5 pt-14 font-display text-xl font-bold text-[#FFFFFF]">{p.title}</p>
          </li>
        ))}
      </ul>

      <ul className="mx-auto mt-6 flex max-w-4xl snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:px-8 md:grid md:grid-cols-3 md:overflow-visible">
        {VIDEOS.map((v) => <Video key={v.id} {...v} />)}
      </ul>
    </section>
  )
}
