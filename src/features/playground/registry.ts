import type { AnyWidget } from './types'
import { draggableSkills } from './widgets/DraggableSkills'
import { dotField } from './widgets/DotField'

/** Para añadir un widget: crea su carpeta en widgets/ y regístralo aquí. */
export const widgets: AnyWidget[] = [draggableSkills, dotField]
