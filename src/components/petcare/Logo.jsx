/** Logo oficial del manual de identidad. Para fondos oscuros usar `brightness-0 invert`. */
export default function Logo({ variant = 'completo', className = '' }) {
  const isotipo = variant === 'isotipo'
  return (
    <img
      src={isotipo ? '/images/salvus/isotipo.png' : '/images/salvus/logo.png'}
      alt={isotipo ? '' : 'Salvus Enfermería Veterinaria'}
      width={isotipo ? 320 : 600}
      height={isotipo ? 281 : 647}
      className={className}
    />
  )
}
