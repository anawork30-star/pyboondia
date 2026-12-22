/** Icono original de gatito negro (dibujado para AIDU PET CARE, no es una fotografía). */
export default function CatIcon({ className = 'h-9 w-9', title = 'AIDU PET CARE' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <circle cx="32" cy="32" r="31" fill="#5630A8" />
      {/* Cola */}
      <path d="M44 52 C 56 50, 58 40, 52 34" fill="none" stroke="#0E0B14" strokeWidth="4.5" strokeLinecap="round" />
      {/* Cuerpo */}
      <ellipse cx="32" cy="46" rx="14" ry="11" fill="#0E0B14" />
      {/* Cabeza y orejas */}
      <path d="M17 30 L19 12 L30 22 Z" fill="#0E0B14" />
      <path d="M47 30 L45 12 L34 22 Z" fill="#0E0B14" />
      <ellipse cx="32" cy="30" rx="16" ry="14" fill="#0E0B14" />
      {/* Ojos */}
      <ellipse cx="25.5" cy="29" rx="3" ry="3.6" fill="#D9C8FA" />
      <ellipse cx="38.5" cy="29" rx="3" ry="3.6" fill="#D9C8FA" />
      <circle cx="25.8" cy="29.4" r="1.4" fill="#0E0B14" />
      <circle cx="38.8" cy="29.4" r="1.4" fill="#0E0B14" />
      {/* Nariz y boca */}
      <path d="M30.2 36 L33.8 36 L32 38 Z" fill="#A98AEF" />
      <path d="M32 38 Q 30 40.5, 28 39.5 M32 38 Q 34 40.5, 36 39.5" fill="none" stroke="#A98AEF" strokeWidth="1.2" strokeLinecap="round" />
      {/* Bigotes */}
      <path d="M22 36 L12 34 M22 39 L12 40 M42 36 L52 34 M42 39 L52 40" stroke="#D9C8FA" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}
