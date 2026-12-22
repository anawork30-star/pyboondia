// Contenido de SALVUS. Los textos de servicios son un BORRADOR para que Sara los revise
// y ajuste: no reflejan precios, plazos ni servicios confirmados.

export const INSTAGRAM = { handle: '@salvus_vet', url: 'https://www.instagram.com/salvus_vet/' }

// Piezas del módulo de Instagram. Para mostrar una publicación real, pon su enlace en `url`.
export const INSTAGRAM_POSTS = [
  { kind: 'Enfermería', title: 'Tu mascota, tranquila en su territorio', caption: 'Enfermería veterinaria a domicilio', tone: 'linear-gradient(160deg,#0D6C75,#042E3A)', url: '' },
  { kind: 'Guardería', title: '¿Viajas? Tu compañero se queda con alguien que lo ama', caption: 'Guardería en casa, con rutina', tone: 'linear-gradient(160deg,#7BD6D9,#0D6C75)', url: '' },
  { kind: 'Consejo', title: '¿Tu mascota anda diferente?', caption: 'Señales de alerta que no conviene pasar por alto', tone: 'linear-gradient(160deg,#17808A,#042E3A)', url: '' },
]

export const PET_CARE = {
  name: 'SALVUS',
  owner: 'Sara Hoyos',
  concept: 'Mucho más que cuidado. Bienestar para quienes nos dan amor incondicional.',
  eyebrow: 'Bienestar animal · Enfermería en casa',
  services: [
    {
      id: 'chequeo',
      icon: 'HeartPulse',
      title: 'Chequeos de bienestar',
      text: 'Revisiones periódicas para entender cómo está tu mascota, con seguimiento claro en el tiempo.',
      tone: 'white',
    },
    {
      id: 'rutinas',
      icon: 'CalendarHeart',
      title: 'Rutinas y acompañamiento',
      text: 'Planes de cuidado diario adaptados a la edad, la energía y la personalidad de cada compañero.',
      tone: 'lila',
    },
    {
      id: 'hogar',
      icon: 'House',
      title: 'Cuidado en casa',
      text: 'Atención cercana en tu hogar, para que tu mascota esté tranquila en su territorio.',
      tone: 'violet',
    },
    {
      id: 'bienestar',
      icon: 'Sparkles',
      title: 'Bienestar y estética',
      text: 'Momentos de cuidado consentido: higiene, pelo y piel, con calma y respeto por cada animal.',
      tone: 'white',
    },
  ],
  pillars: ['Calma', 'Cercanía', 'Seguimiento', 'Amor incondicional'],
}
