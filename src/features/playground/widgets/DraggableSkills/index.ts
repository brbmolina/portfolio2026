import { defineWidget } from '../../types'
import { DraggableSkills } from './DraggableSkills'
import { schema } from './schema'

export const draggableSkills = defineWidget({
  id: 'draggable-skills',
  title: 'Habilidades',
  description: 'Arrastra las fichas y ajusta la física del rebote.',
  schema,
  Component: DraggableSkills,
})
