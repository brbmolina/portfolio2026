import type { ParamSchema } from '../../types'

export const schema = {
  stiffness: { kind: 'range', label: 'Rigidez del rebote', default: 300, min: 50, max: 1000, step: 10 },
  damping: { kind: 'range', label: 'Amortiguación', default: 20, min: 2, max: 60 },
  snapBack: { kind: 'toggle', label: 'Volver a su sitio', default: false },
  accent: { kind: 'color', label: 'Color', default: '#6d5dfc' },
} satisfies ParamSchema
