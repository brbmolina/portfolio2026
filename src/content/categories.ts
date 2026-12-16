/** Categorías de proyectos: son las pestañas de la home y el campo `category` de cada index.md */
export const CATEGORIES = [
  { id: 'product-design', label: 'Product design' },
  { id: 'art', label: 'Art' },
  { id: 'photography', label: 'Photography' },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']

/** Colores de fondo de las tarjetas del diseño de Figma (116:373), en orden de lectura */
export const CARD_COLORS = ['#EDFAF1', '#F6F3F9', '#EDFAFA', '#F9F8F3'] as const
