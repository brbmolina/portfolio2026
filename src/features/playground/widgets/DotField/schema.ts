import type { ParamSchema } from '../../types'

export const schema = {
  columns: { kind: 'range', label: 'Columnas', default: 18, min: 6, max: 40 },
  radius: { kind: 'range', label: 'Radio de influencia', default: 120, min: 20, max: 300, step: 5 },
  strength: { kind: 'range', label: 'Intensidad', default: 2.5, min: 1, max: 5, step: 0.1 },
  shape: { kind: 'select', label: 'Forma', default: 'círculo', options: ['círculo', 'cuadrado'] },
  color: { kind: 'color', label: 'Color', default: '#ff6b6b' },
} satisfies ParamSchema
