import { useState } from 'react'
import { ArrowUpRight, CalendarHeart, HeartPulse, House, PawPrint, Sparkles } from 'lucide-react'
import Reveal from '../components/Reveal'
import { PET_CARE, INSTAGRAM, INSTAGRAM_POSTS } from '../data/petCare'
import { DrawLine } from '../components/PetCareVisuals.jsx'
import RequestDialog from '../components/petcare/RequestDialog.jsx'
import CatIcon from '../components/petcare/CatIcon.jsx'
import './petcare.css'

// Subpágina de marca "SALVUS". Su identidad es independiente del sitio de la agencia:
// paleta violeta propia (clases con los hex de la marca), tipografía editorial y composiciones asimétricas.

const ICONS = { HeartPulse, CalendarHeart, House, Sparkles }

const TONES = {
  white: { card: 'bg-[#FFFAF8] text-[#272235]', icon: 'bg-[#7952D8] text-white', text: 'text-[#272235]/70', ring: 'ring-[#272235]/5' },
  lila: { card: 'bg-[#D9C8FA] text-[#272235]', icon: 'bg-[#5630A8] text-white', text: 'text-[#272235]/75', ring: 'ring-[#5630A8]/10' },
  violet: { card: 'bg-[#5630A8] text-[#FFFAF8]', icon: 'bg-[#FFFAF8] text-[#5630A8]', text: 'text-[#FFFAF8]/80', ring: 'ring-white/10' },
}

const BUTTON =
  'group inline-flex items-center justify-center gap-2 rounded-full bg-[#5630A8] px-7 py-4 text-sm font-semibold text-[#FFFAF8] shadow-[0_14px_34px_-14px_rgb(86_48_168/0.7)] transition-[transform,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#7952D8] hover:shadow-[0_20px_40px_-16px_rgb(86_48_168/0.8)] focus-visible:outline-[#7952D8]'


export default function PetCare() {
  const [dialog, setDialog] = useState(null) // { mode, service } | null
  const open = (mode, service = '') => setDialog({ mode, service })
  return (
    <div className="min-h-dvh bg-[#FFFAF8] font-sans text-[#272235] antialiased selection:bg-[#D9C8FA]">
      <Header />
      <main id="contenido">
        <Hero onMessage={() => open('mensaje')} onBook={() => open('cita')} />
        <Marquee />
        <Concept />
        <Process />
        <PhotoBand />
        <Services onBook={(service) => open('cita', service)} />
        <InstagramWork />
        <Cta onMessage={() => open('mensaje')} />
      </main>
      <Footer />
      {dialog && <RequestDialog key={`${dialog.mode}-${dialog.service}`} mode={dialog.mode} initialService={dialog.service} onClose={() => setDialog(null)} />}
    </div>
  )
}

function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-8">
      <nav
        aria-label="Principal"
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full bg-[#FFFAF8]/80 px-4 py-2.5 shadow-[0_12px_40px_-18px_rgb(86_48_168/0.4)] ring-1 ring-[#5630A8]/10 backdrop-blur-xl sm:px-6"
      >
        <a href="/pet-care/" className="flex items-center gap-2.5 font-display text-base font-semibold text-[#5630A8]" aria-label={PET_CARE.name}>
          <CatIcon className="h-9 w-9" />
          <span className="tracking-tight">SALVUS</span>
        </a>
        <div className="flex items-center gap-2 sm:gap-4">
          <a href="#servicios" className="hidden text-sm font-medium text-[#272235]/70 transition-colors hover:text-[#5630A8] sm:inline">
            Servicios
          </a>
          <a href="/pet-care/panel/" className="rounded-full bg-[#5630A8] px-4 py-2 text-sm font-semibold text-[#FFFAF8] transition-colors hover:bg-[#7952D8]">
            Ingresar
          </a>
        </div>
      </nav>
    </header>
  )
}

function Paw({ className }) {
  return (
    <svg aria-hidden="true" className={`pointer-events-none absolute ${className}`} viewBox="0 0 24 24" fill="currentColor">
      <ellipse cx="4.5" cy="10" rx="2" ry="2.6" /><ellipse cx="9" cy="5" rx="2" ry="2.6" /><ellipse cx="15" cy="5" rx="2" ry="2.6" /><ellipse cx="19.5" cy="10" rx="2" ry="2.6" /><path d="M12 11c-3 0-6 4-6 7 0 2 1.5 3 3 3 1.2 0 1.8-.7 3-.7s1.8.7 3 .7c1.5 0 3-1 3-3 0-3-3-7-6-7z" />
    </svg>
  )
}

function Hero({ onMessage, onBook }) {
  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_50%_60%,#8A63E6_0%,#6935C5_45%,#5630A8_100%)] pt-28 text-[#FFFAF8] lg:h-[max(100svh,45rem)] lg:pt-32">
      <Paw className="-left-12 top-44 -z-10 h-72 w-72 -rotate-12 text-[#FFFAF8]/[0.07]" />
      <Paw className="-right-14 top-24 -z-10 h-72 w-72 rotate-12 text-[#FFFAF8]/[0.07]" />

      <div className="relative z-0 px-4 text-center">
        <p style={{ '--d': '0ms' }} className="pc-rise inline-block rounded-full bg-[#FFFAF8]/12 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F0E9FF] ring-1 ring-[#FFFAF8]/25">
          El amor también se cuida
        </p>
        <h1 style={{ '--d': '120ms' }} className="pc-rise mt-5 font-display text-[clamp(2.9rem,8.6vw,8.25rem)] font-semibold leading-[0.93] tracking-[-0.045em]">
          <span className="block lg:whitespace-nowrap">Ellos hacen tu vida</span>
          <span className="block">más bonita.</span>
          <span className="mt-4 block text-[clamp(1.5rem,2.6vw,2.4rem)] font-medium italic leading-tight tracking-[-0.02em] text-[#D9C8FA] lg:sr-only">
            Nosotros cuidamos la suya.
          </span>
        </h1>
      </div>

      {/* Perrito recortado (misma foto del proyecto, sin fondo) montado sobre el título */}
      <div className="relative z-10 mx-auto mt-4 flex min-h-0 justify-center lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[min(58%,35rem)]">
        <img
          src="/images/salvus/cachorro-recortado.webp"
          alt="Cachorro dorado sentado, sonriendo"
          width="455"
          height="865"
          fetchPriority="high"
          style={{ '--d': '260ms' }}
          className="pc-rise h-[24rem] w-auto drop-shadow-[0_30px_40px_rgb(39_34_53/0.45)] sm:h-[30rem] lg:h-full"
        />
      </div>

      <div className="relative z-20 mx-auto grid w-full max-w-7xl gap-4 px-5 pb-10 sm:grid-cols-2 sm:px-8 lg:mt-auto lg:grid-cols-[20rem_1fr_22rem] lg:items-end lg:pb-12">
        <div style={{ '--d': '420ms' }} className="pc-rise order-2 rounded-[1.75rem] bg-[#FFFAF8] p-6 text-[#272235] shadow-[0_30px_60px_-20px_rgb(39_34_53/0.6)] sm:order-1">
          <p className="font-display text-xl font-semibold leading-tight">Bienestar, acompañamiento y cuidado para quienes hacen parte de nuestra familia.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Enfermería a domicilio', 'Guardería en casa'].map((t) => (
              <span key={t} className="rounded-full bg-[#F0E9FF] px-3 py-1 text-xs font-semibold text-[#5630A8]">{t}</span>
            ))}
          </div>
          <a href="#servicios" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#5630A8] underline-offset-4 hover:underline">
            Explorar servicios <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>

        <div style={{ '--d': '540ms' }} className="pc-rise order-1 rounded-[1.75rem] bg-[#D9C8FA] p-6 text-[#272235] shadow-[0_30px_60px_-20px_rgb(39_34_53/0.6)] sm:order-2 lg:col-start-3">
          <p aria-hidden="true" className="hidden font-display text-3xl font-semibold italic leading-[1.05] tracking-[-0.02em] text-[#3B2380] lg:block">Nosotros cuidamos la suya.</p>
          <div className="flex flex-wrap gap-3 lg:mt-5">
            <button type="button" onClick={onBook} className={BUTTON}>
              Reservar una cita
              <ArrowUpRight size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={onMessage} className="rounded-full px-5 py-4 text-sm font-semibold text-[#3B2380] ring-1 ring-[#3B2380]/40 transition-colors hover:bg-[#FFFAF8]">
              Hablar con Sara
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

const MARQUEE = ['Calma', 'Cercanía', 'Seguimiento', 'Amor incondicional', 'Bienestar', 'Confianza']

function Marquee() {
  const row = [...MARQUEE, ...MARQUEE]
  return (
    <div aria-hidden="true" className="relative overflow-hidden bg-[#5630A8] py-5 text-[#FFFAF8]">
      <div className="pc-marquee flex w-max gap-10 whitespace-nowrap font-display text-2xl italic sm:text-3xl">
        {row.map((word, i) => (
          <span key={i} className="flex items-center gap-10">
            {word}
            <PawPrint size={18} className="text-[#D9C8FA]" />
          </span>
        ))}
      </div>
    </div>
  )
}

const STEPS = [
  { n: '01', title: 'Conocemos a tu compañero', text: 'Una conversación para entender su historia, su energía y lo que tú necesitas.' },
  { n: '02', title: 'Diseñamos su plan', text: 'Un acompañamiento a su medida, con rutinas claras y servicios que tienen sentido para él.' },
  { n: '03', title: 'Hacemos seguimiento', text: 'Ajustamos el plan con el tiempo para que su bienestar siga creciendo.' },
]

function Process() {
  return (
    <section aria-labelledby="proceso" className="relative bg-[#FFFAF8] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5630A8]">Cómo trabajamos</p>
          <h2 id="proceso" className="mt-4 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">
            Tres pasos, <span className="italic text-[#5630A8]">sin prisa</span>
          </h2>
        </Reveal>
        <div className="relative mt-16">
          <DrawLine className="absolute left-0 right-0 top-10 hidden h-10 w-full md:block" />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, i) => (
              <Reveal as="li" key={step.n} delay={i * 180} className="list-none">
                <span className="grid h-20 w-20 place-items-center rounded-[2rem_2rem_2rem_0.6rem] bg-[#7952D8] font-display text-2xl font-semibold text-[#FFFAF8] shadow-[0_20px_40px_-18px_rgb(86_48_168/0.7)] transition-transform duration-500 hover:-rotate-6 hover:scale-105">
                  {step.n}
                </span>
                <h3 className="mt-6 font-display text-2xl font-medium">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-[#272235]/70">{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function Concept() {
  return (
    <section aria-labelledby="concepto" className="relative bg-[#FFFAF8] py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5630A8]">Nuestra promesa</p>
          <h2 id="concepto" className="mt-4 font-display text-4xl font-medium leading-tight tracking-[-0.02em] sm:text-5xl">
            Cada visita cuenta una historia de <span className="italic text-[#5630A8]">confianza</span>.
          </h2>
        </Reveal>
        <Reveal delay={150} className="lg:pt-8">
          <p className="font-display text-2xl leading-snug text-[#272235]/85 sm:text-3xl">{PET_CARE.concept}</p>
          <ul className="mt-10 flex flex-wrap gap-2.5" aria-label="Pilares de la marca">
            {PET_CARE.pillars.map((p) => (
              <li key={p} className="rounded-full bg-[#F0E9FF] px-4 py-2 text-sm font-medium text-[#5630A8]">
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

function PhotoBand() {
  const items = [
    { src: '/images/salvus/gato-manta.webp', alt: 'Gato atigrado descansando en una manta morada', title: 'Descanso en casa' },
    { src: '/images/salvus/veterinaria-domicilio.webp', alt: 'Veterinaria revisando a un perro en casa con su maletín', title: 'Enfermería a domicilio' },
  ]
  return (
    <section aria-label="Así se ve nuestro cuidado" className="bg-[#FFFAF8] px-5 pb-4 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
        {items.map((it, i) => (
          <figure key={it.src} className="pc-rise group relative overflow-hidden rounded-[2rem] ring-1 ring-[#5630A8]/10" style={{ '--d': `${i * 120}ms` }}>
            <img src={it.src} alt={it.alt} width="1080" height="1350" loading="lazy" className="block h-auto w-full transition-transform duration-700 group-hover:scale-105" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#272235]/80 to-transparent p-6 text-[#FFFAF8]">
              <span className="font-display text-2xl font-medium">{it.title}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

function Services({ onBook }) {
  return (
    <section id="servicios" aria-labelledby="servicios-titulo" className="relative bg-[#F0E9FF] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5630A8]">Servicios</p>
            <h2 id="servicios-titulo" className="mt-4 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">
              Bienestar en <span className="italic text-[#5630A8]">cuatro</span> frentes
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-[#272235]/65">Textos de referencia; Sara los ajustará a su oferta real.</p>
        </Reveal>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2">
          {PET_CARE.services.map((s, i) => {
            const Icon = ICONS[s.icon] ?? Sparkles
            const t = TONES[s.tone]
            return (
              <Reveal as="li" key={s.id} delay={i * 110} className="list-none">
                <article
                  className={`group relative h-full overflow-hidden rounded-[2rem] p-8 shadow-[0_18px_50px_-28px_rgb(86_48_168/0.5)] ring-1 transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_32px_70px_-30px_rgb(86_48_168/0.65)] sm:p-10 ${t.card} ${t.ring}`}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-white/10 blur-2xl transition-transform duration-700 group-hover:scale-125" />
                  <span className={`grid h-14 w-14 place-items-center rounded-2xl transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${t.icon}`}>
                    <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h3 className="mt-8 font-display text-2xl font-medium tracking-[-0.01em]">{s.title}</h3>
                  <p className={`mt-3 leading-relaxed ${t.text}`}>{s.text}</p>
                  <button type="button" onClick={() => onBook(s.title)} className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">
                    Agendar
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                </article>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function InstagramWork() {
  return (
    <section id="instagram" className="bg-[#FFFAF8] px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5630A8]">Nuestro trabajo</p>
            <h2 className="mt-3 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Mira cómo cuidamos en Instagram</h2>
          </div>
          <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#5630A8] px-6 py-3 text-sm font-semibold text-[#FFFAF8] transition-colors hover:bg-[#7952D8]">
            Seguir {INSTAGRAM.handle}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INSTAGRAM_POSTS.map((post, i) => (
            <li key={post.title} className="pc-rise" style={{ '--d': `${i * 90}ms` }}>
              <a href={post.url || INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className="group relative flex min-h-[15rem] flex-col justify-between overflow-hidden rounded-[1.75rem] p-6 text-[#FFFAF8] shadow-[0_18px_40px_-24px_rgb(86_48_168/0.7)]" style={{ background: post.tone }}>
                <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 transition-transform duration-700 group-hover:scale-150" aria-hidden="true" />
                <span className="relative w-fit rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]">{post.kind}</span>
                <h3 className="relative mt-6 font-display text-2xl font-medium leading-tight">{post.title}</h3>
                <p className="relative mt-2 text-sm text-white/85">{post.caption}</p>
              </a>
            </li>
          ))}
        </ul>
        
      </div>
    </section>
  )
}

function Cta({ onMessage }) {
  return (
    <section aria-labelledby="cta" className="bg-[#FFFAF8] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[3rem] bg-gradient-to-br from-[#5630A8] via-[#7952D8] to-[#A98AEF] px-8 py-16 text-center text-[#FFFAF8] shadow-[0_40px_100px_-40px_rgb(86_48_168/0.8)] sm:px-16 sm:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#D9C8FA]/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-[#F0E9FF]/20 blur-3xl" />
        <CatIcon className="relative mx-auto h-20 w-20" />
        <h2 id="cta" className="relative mt-6 font-display text-4xl font-medium leading-tight tracking-[-0.02em] sm:text-6xl">
          Cuidemos juntos <span className="italic">a quien más quieres.</span>
        </h2>
        <p className="relative mx-auto mt-6 max-w-md text-[#FFFAF8]/80">Escríbenos y cuéntanos sobre tu compañero.</p>
        <button
          type="button"
          onClick={onMessage}
          className="relative mt-10 inline-flex items-center gap-2 rounded-full bg-[#FFFAF8] px-8 py-4 text-sm font-semibold text-[#5630A8] shadow-lg transition-[transform,background-color,color] duration-300 hover:-translate-y-0.5 hover:bg-[#D9C8FA] hover:text-[#272235]"
        >
          Escribir a Sara
          <ArrowUpRight size={18} aria-hidden="true" />
        </button>
      </Reveal>
    </section>
  )
}

const INSTAGRAM_URL = 'https://www.instagram.com/salvus_vet/'

function Footer() {
  return (
    <footer id="informacion" className="border-t border-[#5630A8]/10 bg-[#FFFAF8] px-5 py-12 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 text-sm text-[#272235]/70 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg font-semibold text-[#5630A8]">{PET_CARE.name}</p>
          <p className="mt-2 max-w-xs">Enfermería veterinaria a domicilio, asistencia a médicos veterinarios y guardería en casa.</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5630A8]">Información</p>
          <ul className="mt-3 space-y-2">
            <li>Responsable: {PET_CARE.owner}</li>
            <li>
              Instagram:{' '}
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#5630A8] underline-offset-4 hover:underline">
                @salvus_vet
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5630A8]">Agenda</p>
          <p className="mt-3">Pide tu cita o escribe a {PET_CARE.owner} desde la página.</p>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-6xl text-center text-[11px] text-[#272235]/40">Versión {typeof document !== 'undefined' ? document.querySelector('meta[name="salvus-build"]')?.content || 'local' : ''}</p>
    </footer>
  )
}
