// Barrios de Medellín para ubicar citas en el mapa. Coordenadas aproximadas (centro del barrio),
// suficientes para ver la zona de atención; la dirección exacta siempre se muestra como texto.
export const MEDELLIN_BARRIOS = [
  { name: 'El Poblado', lat: 6.2088, lng: -75.568 },
  { name: 'Laureles', lat: 6.2466, lng: -75.5955 },
  { name: 'Envigado', lat: 6.1704, lng: -75.5834 },
  { name: 'Sabaneta', lat: 6.1517, lng: -75.6167 },
  { name: 'Belén', lat: 6.229, lng: -75.6007 },
  { name: 'La Estrella', lat: 6.1573, lng: -75.6427 },
  { name: 'Buenos Aires', lat: 6.2437, lng: -75.5611 },
  { name: 'Robledo', lat: 6.2791, lng: -75.5963 },
  { name: 'Castilla', lat: 6.2802, lng: -75.5805 },
  { name: 'Aranjuez', lat: 6.2869, lng: -75.5536 },
  { name: 'Manrique', lat: 6.2736, lng: -75.5507 },
  { name: 'Guayabal', lat: 6.2302, lng: -75.5893 },
  { name: 'La Candelaria', lat: 6.2518, lng: -75.5636 },
  { name: 'Otro barrio', lat: 6.2442, lng: -75.5812 },
]

export const barrioCoords = (name) => MEDELLIN_BARRIOS.find((b) => b.name === name) ?? null
