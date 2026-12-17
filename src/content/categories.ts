/** Categorías de proyectos: son las pestañas de la home y el campo `category` de cada index.md */
export const CATEGORIES = [
  { id: 'product-design', label: { en: 'Product design', es: 'Diseño de producto' } },
  { id: 'art', label: { en: 'Art', es: 'Arte' } },
  { id: 'photography', label: { en: 'Photography', es: 'Fotografía' } },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']

/** Colores de fondo de las tarjetas del diseño de Figma (116:373), en orden de lectura */
export const CARD_COLORS = ['#EDFAF1', '#F6F3F9', '#EDFAFA', '#F9F8F3'] as const
