import { defineWidget } from '../../types'
import { DotField } from './DotField'
import { schema } from './schema'

export const dotField = defineWidget({
  id: 'dot-field',
  title: 'Campo de puntos',
  description: 'Mueve el cursor sobre el lienzo y cambia cómo reaccionan los puntos.',
  schema,
  Component: DotField,
})
