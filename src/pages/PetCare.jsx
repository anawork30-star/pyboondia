import { useState } from 'react'
import { ArrowUpRight, CalendarHeart, HeartPulse, House, PawPrint, Sparkles } from 'lucide-react'
import Reveal from '../components/Reveal'
import { PET_CARE, INSTAGRAM, INSTAGRAM_POSTS } from '../data/petCare'
import { DrawLine } from '../components/PetCareVisuals.jsx'
import RequestDialog from '../components/petcare/RequestDialog.jsx'
import Logo from '../components/petcare/Logo.jsx'
import './petcare.css'

// Subpágina de marca "SALVUS". Su identidad es independiente del sitio de la agencia:
// colores del manual de marca (clases con sus hex), tipografía editorial y composiciones asimétricas.

const ICONS = { HeartPulse, CalendarHeart, House, Sparkles }

const TONES = {
  white: { card: 'bg-[#FFFFFF] text-[#042E3A]', icon: 'bg-[#17808A] text-white', text: 'text-[#042E3A]/70', ring: 'ring-[#042E3A]/5' },
  lila: { card: 'bg-[#D4FDFF] text-[#042E3A]', icon: 'bg-[#0D6C75] text-white', text: 'text-[#042E3A]/75', ring: 'ring-[#0D6C75]/10' },
  violet: { card: 'bg-[#0D6C75] text-[#FFFFFF]', icon: 'bg-[#FFFFFF] text-[#0D6C75]', text: 'text-[#FFFFFF]/80', ring: 'ring-white/10' },
}

const BUTTON =
  'group inline-flex items-center justify-center gap-2 rounded-full bg-[#042E3A] px-7 py-4 text-sm font-bold text-[#FFFFFF] shadow-[0_14px_34px_-14px_rgb(4_46_58/0.6)] transition-[transform,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#0D6C75] focus-visible:outline-[#042E3A]'


export default function PetCare() {
  const [dialog, setDialog] = useState(null) // { mode, service } | null
  const open = (mode, service = '') => setDialog({ mode, service })
  return (
    <div className="min-h-dvh bg-[#FFFFFF] font-sans text-[#042E3A] antialiased selection:bg-[#BDEDEF]">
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
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full bg-[#0D6C75]/95 px-4 py-2.5 shadow-[0_12px_40px_-18px_rgb(4_46_58/0.6)] ring-1 ring-white/15 backdrop-blur-xl sm:px-6"
      >
        <a href="/salvus/" className="flex items-center gap-2.5 font-display text-base font-semibold text-[#FFFFFF]" aria-label={PET_CARE.name}>
          <Logo variant="isotipo" className="h-9 w-auto brightness-0 invert" />
          <span className="tracking-tight">SALVUS</span>
        </a>
        <div className="flex items-center gap-2 sm:gap-4">
          <a href="#servicios" className="hidden text-sm font-medium text-[#FFFFFF]/85 transition-colors hover:text-[#FFFFFF] sm:inline">
            Servicios
          </a>
          <a href="/salvus/panel/" className="rounded-full bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#0D6C75] transition-colors hover:bg-[#BDEDEF]">
            Ingresar
          </a>
        </div>
      </nav>
    </header>
  )
}

function Hero({ onMessage, onBook }) {
  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-[#7BD6D9] pt-28 text-[#042E3A] sm:pt-32 xl:h-[max(100svh,48rem)]">
      {/* Patrón ilustrado del manual de marca */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[url('/images/salvus/patron.webp')] bg-[length:560px] opacity-40" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_50%_45%,#7BD6D9_35%,transparent)]" />

      <div className="relative z-0 px-4 text-center">
        <p style={{ '--d': '0ms' }} className="pc-rise inline-block rounded-full bg-[#FFFFFF] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#042E3A]">
          El amor también se cuida
        </p>
        <h1 style={{ '--d': '120ms' }} className="pc-rise mt-5 font-display text-[clamp(2.9rem,8.6vw,8.25rem)] font-extrabold leading-[0.93] tracking-[-0.045em]">
          <span className="block lg:whitespace-nowrap">Ellos hacen tu vida</span>
          <span className="block">más bonita.</span>
          <span className="mt-4 block text-[clamp(1.5rem,2.6vw,2.4rem)] font-medium italic leading-tight tracking-[-0.02em] text-[#042E3A] xl:sr-only">
            Nosotros cuidamos la suya.
          </span>
        </h1>
      </div>

      {/* Foto sin fondo montada sobre el título: en escritorio va entre las dos columnas */}
      <div className="relative z-10 mx-auto mt-4 flex w-full min-w-0 justify-center px-3 xl:pointer-events-none xl:absolute xl:inset-x-0 xl:bottom-0 xl:mt-0 xl:h-[min(48%,27rem)] xl:px-0">
        <img
          src="/images/salvus/trio.webp"
          srcSet="/images/salvus/trio-720.webp 720w, /images/salvus/trio.webp 1291w"
          sizes="(min-width: 1280px) 35rem, (min-width: 640px) 36rem, 100vw"
          alt="Un perro dorado sentado entre un gato atigrado y un gatito negro"
          width="1291"
          height="921"
          fetchPriority="high"
          style={{ '--d': '260ms' }}
          className="pc-rise h-auto w-full max-w-[36rem] drop-shadow-[0_24px_30px_rgb(4_46_58/0.35)] xl:h-full xl:max-w-[33rem] xl:object-contain xl:object-bottom"
        />
      </div>

      <div className="relative z-20 mx-auto grid w-full max-w-7xl gap-6 px-5 pb-10 sm:px-8 xl:mt-auto xl:grid-cols-[17rem_1fr_22rem] xl:items-end xl:gap-4 xl:pb-8">
        <div style={{ '--d': '420ms' }} className="pc-rise order-2 mx-auto w-full max-w-md rounded-[1.75rem] bg-[#FFFFFF] p-6 text-[#042E3A] shadow-[0_30px_60px_-20px_rgb(4_46_58/0.6)] xl:order-1">
          <p className="font-display text-xl font-semibold leading-tight">Bienestar, acompañamiento y cuidado para quienes hacen parte de nuestra familia.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Enfermería a domicilio', 'Guardería en casa'].map((t) => (
              <span key={t} className="rounded-full bg-[#E8F9FA] px-3 py-1 text-xs font-semibold text-[#0D6C75]">{t}</span>
            ))}
          </div>
          <a href="#servicios" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#0D6C75] underline-offset-4 hover:underline">
            Explorar servicios <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>

        <div style={{ '--d': '540ms' }} className="pc-rise order-1 mt-3 xl:order-2 xl:col-start-3 xl:mt-0">
          <p aria-hidden="true" className="mb-4 hidden font-display text-3xl font-semibold italic leading-[1.05] tracking-[-0.02em] text-[#042E3A] xl:block">Nosotros cuidamos la suya.</p>
          <div className="flex justify-center gap-2.5 xl:justify-start">
            <button type="button" onClick={onBook} className={`${BUTTON} whitespace-nowrap !px-5`}>
              Reservar una cita
              <ArrowUpRight size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={onMessage} className="whitespace-nowrap rounded-full px-4 py-4 text-sm font-bold text-[#042E3A] ring-2 ring-[#042E3A]/50 transition-colors hover:bg-[#FFFFFF]">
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
    <div aria-hidden="true" className="relative overflow-hidden bg-[#042E3A] py-5 text-[#FFFFFF]">
      <div className="pc-marquee flex w-max gap-10 whitespace-nowrap font-display text-2xl italic sm:text-3xl">
        {row.map((word, i) => (
          <span key={i} className="flex items-center gap-10">
            {word}
            <PawPrint size={18} className="text-[#7BD6D9]" />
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
    <section aria-labelledby="proceso" className="relative bg-[#FFFFFF] pb-12 pt-8 sm:pb-14 sm:pt-8">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0D6C75]">Cómo trabajamos</p>
          <h2 id="proceso" className="mt-4 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">
            Tres pasos, <span className="italic text-[#0D6C75]">sin prisa</span>
          </h2>
        </Reveal>
        <div className="relative mt-10">
          <DrawLine className="absolute left-0 right-0 top-10 hidden h-10 w-full md:block" />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, i) => (
              <Reveal as="li" key={step.n} delay={i * 180} className="list-none">
                <span className="grid h-20 w-20 place-items-center rounded-[2rem_2rem_2rem_0.6rem] bg-[#17808A] font-display text-2xl font-semibold text-[#FFFFFF] shadow-[0_20px_40px_-18px_rgb(4_46_58/0.7)] transition-transform duration-500 hover:-rotate-6 hover:scale-105">
                  {step.n}
                </span>
                <h3 className="mt-6 font-display text-2xl font-medium">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-[#042E3A]/70">{step.text}</p>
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
    <section aria-labelledby="concepto" className="relative bg-[#FFFFFF] pb-4 pt-12 sm:pb-6 sm:pt-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0D6C75]">Nuestra promesa</p>
          <h2 id="concepto" className="mt-4 font-display text-4xl font-medium leading-tight tracking-[-0.02em] sm:text-5xl">
            Cada visita cuenta una historia de <span className="italic text-[#0D6C75]">confianza</span>.
          </h2>
        </Reveal>
        <Reveal delay={150} className="lg:pt-8">
          <p className="font-display text-2xl leading-snug text-[#042E3A]/85 sm:text-3xl">{PET_CARE.concept}</p>
          <ul className="mt-10 flex flex-wrap gap-2.5" aria-label="Pilares de la marca">
            {PET_CARE.pillars.map((p) => (
              <li key={p} className="rounded-full bg-[#E8F9FA] px-4 py-2 text-sm font-medium text-[#0D6C75]">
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
    <section aria-label="Así se ve nuestro cuidado" className="bg-[#FFFFFF] px-5 pb-4 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
        {items.map((it, i) => (
          <figure key={it.src} className="pc-rise group relative overflow-hidden rounded-[2rem] ring-1 ring-[#0D6C75]/10" style={{ '--d': `${i * 120}ms` }}>
            <img src={it.src} alt={it.alt} width="1080" height="1350" loading="lazy" className="block h-auto w-full transition-transform duration-700 group-hover:scale-105" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#042E3A]/80 to-transparent p-6 text-[#FFFFFF]">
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
    <section id="servicios" aria-labelledby="servicios-titulo" className="relative bg-[#E8F9FA] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0D6C75]">Servicios</p>
            <h2 id="servicios-titulo" className="mt-4 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">
              Bienestar en <span className="italic text-[#0D6C75]">cuatro</span> frentes
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-[#042E3A]/65">Textos de referencia; Sara los ajustará a su oferta real.</p>
        </Reveal>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {PET_CARE.services.map((s, i) => {
            const Icon = ICONS[s.icon] ?? Sparkles
            const t = TONES[s.tone]
            return (
              <Reveal as="li" key={s.id} delay={i * 110} className="list-none">
                <article
                  className={`group relative h-full overflow-hidden rounded-[2rem] p-8 shadow-[0_18px_50px_-28px_rgb(4_46_58/0.5)] ring-1 transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_32px_70px_-30px_rgb(4_46_58/0.65)] sm:p-10 ${t.card} ${t.ring}`}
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
    <section id="instagram" className="bg-[#FFFFFF] px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
        <div className="text-center md:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0D6C75]">Instagram</p>
          <h2 className="mt-3 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">Observa nuestro trabajo</h2>
          <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-[#042E3A]/70 md:mx-0">Visitas, cuidados y consejos para tu compañero en {INSTAGRAM.handle}.</p>
          <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#0D6C75] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#042E3A]">
            Seguir {INSTAGRAM.handle}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <InstagramPhone />
      </div>
    </section>
  )
}

/** Celular con el perfil de SALVUS. No es una transmisión en vivo: cada pieza abre Instagram. */
function InstagramPhone() {
  const tiles = [...INSTAGRAM_POSTS, ...INSTAGRAM_POSTS]
  return (
    <div className="mx-auto w-[17.5rem] max-w-full rounded-[2.8rem] bg-[#042E3A] p-2.5 shadow-[0_40px_70px_-30px_rgb(4_46_58/0.7)] ring-1 ring-[#042E3A]">
      <div className="relative overflow-hidden rounded-[2.3rem] bg-[#FFFFFF] pb-5">
        <div aria-hidden="true" className="mx-auto mt-2 h-5 w-24 rounded-full bg-[#042E3A]" />
        <p className="mt-3 border-b border-[#042E3A]/10 pb-2 text-center text-sm font-bold">{INSTAGRAM.handle.slice(1)}</p>
        <div className="flex items-center gap-3 px-4 pt-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#7BD6D9] ring-2 ring-[#0D6C75] ring-offset-2">
            <Logo variant="isotipo" className="h-10 w-auto" />
          </span>
          <div className="min-w-0 text-left">
            <p className="text-sm font-bold">Salvus</p>
            <p className="text-xs leading-snug text-[#042E3A]/70">Enfermería veterinaria a domicilio y guardería en casa.</p>
          </div>
        </div>
        <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className="mx-4 mt-3 block rounded-lg bg-[#0D6C75] py-1.5 text-center text-xs font-bold text-[#FFFFFF]">
          Seguir
        </a>
        <ul className="mt-4 grid grid-cols-3 gap-0.5">
          {tiles.map((post, i) => {
            const brand = i >= INSTAGRAM_POSTS.length
            return (
              <li key={i}>
                <a href={post.url || INSTAGRAM.url} target="_blank" rel="noopener noreferrer" aria-label={brand ? `Ver ${INSTAGRAM.handle} en Instagram` : post.title} className="grid aspect-square place-items-center overflow-hidden p-2 text-center text-[#FFFFFF]" style={{ background: post.tone }}>
                  {brand ? <Logo variant="isotipo" className="h-10 w-auto opacity-90 brightness-0 invert" /> : <span className="font-display text-[11px] font-bold leading-tight">{post.kind}</span>}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

function Cta({ onMessage }) {
  return (
    <section aria-labelledby="cta" className="bg-[#FFFFFF] px-5 py-10 sm:px-8 sm:py-12">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[3rem] bg-gradient-to-br from-[#0D6C75] via-[#17808A] to-[#7BD6D9] px-8 py-12 text-center text-[#FFFFFF] shadow-[0_40px_100px_-40px_rgb(4_46_58/0.8)] sm:px-16 sm:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#BDEDEF]/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-[#E8F9FA]/20 blur-3xl" />
        <Logo className="relative mx-auto h-36 w-auto brightness-0 invert" />
        <h2 id="cta" className="relative mt-6 font-display text-4xl font-medium leading-tight tracking-[-0.02em] sm:text-6xl">
          Cuidemos juntos <span className="italic">a quien más quieres.</span>
        </h2>
        <p className="relative mx-auto mt-6 max-w-md text-[#FFFFFF]/80">Escríbenos y cuéntanos sobre tu compañero.</p>
        <button
          type="button"
          onClick={onMessage}
          className="relative mt-10 inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-8 py-4 text-sm font-semibold text-[#0D6C75] shadow-lg transition-[transform,background-color,color] duration-300 hover:-translate-y-0.5 hover:bg-[#BDEDEF] hover:text-[#042E3A]"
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
    <footer id="informacion" className="border-t border-[#0D6C75]/10 bg-[#FFFFFF] px-5 py-12 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 text-sm text-[#042E3A]/70 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg font-semibold text-[#0D6C75]">{PET_CARE.name}</p>
          <p className="mt-2 max-w-xs">Enfermería veterinaria a domicilio, asistencia a médicos veterinarios y guardería en casa.</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0D6C75]">Información</p>
          <ul className="mt-3 space-y-2">
            <li>Responsable: {PET_CARE.owner}</li>
            <li>
              Instagram:{' '}
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0D6C75] underline-offset-4 hover:underline">
                @salvus_vet
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0D6C75]">Agenda</p>
          <p className="mt-3">Pide tu cita o escribe a {PET_CARE.owner} desde la página.</p>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-6xl text-center text-[11px] text-[#042E3A]/40">Versión {typeof document !== 'undefined' ? document.querySelector('meta[name="salvus-build"]')?.content || 'local' : ''}</p>
    </footer>
  )
}
