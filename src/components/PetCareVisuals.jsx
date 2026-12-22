import { useEffect, useRef, useState } from 'react'
import { PawPrint } from 'lucide-react'

/** Huellas que "caminan" en una curva: decoración del hero. */
export function PawTrail({ className = '' }) {
  const paws = [
    { x: 10, y: 80, r: -20 },
    { x: 60, y: 50, r: 10 },
    { x: 110, y: 70, r: -8 },
    { x: 160, y: 30, r: 18 },
    { x: 210, y: 50, r: 4 },
  ]
  return (
    <svg viewBox="0 0 230 110" className={className} aria-hidden="true">
      {paws.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r})`} style={{ color: '#0D6C75' }}>
          <g className="pc-step" style={{ '--d': `${400 + i * 260}ms` }}>
          <g fill="currentColor" opacity={i % 2 ? 0.55 : 0.85}>
            <ellipse cx="0" cy="8" rx="9" ry="7.5" />
            <ellipse cx="-9" cy="-4" rx="3.6" ry="4.6" />
            <ellipse cx="-3" cy="-10" rx="3.6" ry="4.6" />
            <ellipse cx="4" cy="-10" rx="3.6" ry="4.6" />
            <ellipse cx="10" cy="-4" rx="3.6" ry="4.6" />
          </g>
          </g>
        </g>
      ))}
    </svg>
  )
}

/** Composición orgánica animada: blob violeta, anillo giratorio con huellas y chips flotantes. */
export function OrbitArt({ label }) {
  return (
    <div role="img" aria-label={label} className="relative mx-auto aspect-square w-full max-w-[34rem]">
      <div className="pc-blob absolute inset-[6%] bg-gradient-to-br from-[#7BD6D9] via-[#17808A] to-[#0D6C75] shadow-[0_50px_100px_-40px_rgb(86_48_168/0.7)]" />
      <div className="pc-blob absolute inset-[14%] bg-gradient-to-tr from-[#BDEDEF]/50 to-transparent mix-blend-soft-light [animation-delay:-5s]" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="pc-orbit relative h-[80%] w-[80%] rounded-full border border-dashed border-[#FFFFFF]/40">
          {[0, 90, 180, 270].map((deg) => (
            <span
              key={deg}
              className="absolute left-1/2 top-0 -ml-4 -mt-4 grid h-8 w-8 place-items-center rounded-full bg-[#FFFFFF] text-[#0D6C75] shadow-md"
              style={{ transform: `rotate(${deg}deg)` }}
            >
              <span className="pc-orbit-rev grid place-items-center" style={{ transform: `rotate(-${deg}deg)` }}>
                <PawPrint size={14} aria-hidden="true" />
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <PawPrint size={96} strokeWidth={1} className="pc-float text-[#FFFFFF]/90" aria-hidden="true" />
      </div>
    </div>
  )
}

/** Línea que se dibuja al entrar en pantalla (conecta los pasos). */
export function DrawLine({ className = '' }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return setOn(true)
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <svg ref={ref} viewBox="0 0 800 40" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M10 20 C 200 0, 300 40, 400 20 S 600 0, 790 20" fill="none" stroke="#17808A" strokeWidth="2" strokeLinecap="round" className={`pc-line ${on ? 'is-on' : ''}`} />
    </svg>
  )
}
