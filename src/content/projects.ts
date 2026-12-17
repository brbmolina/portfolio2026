import type { Lang } from '@/i18n/language'
import type { Project, ProjectText } from './types'

// Cada carpeta de ./projects con un index.md es un proyecto (las que empiezan con _ se ignoran,
// como la plantilla). El plugin plugins/projectContent.ts convierte y valida cada archivo,
// y le suma la versión en español si la carpeta tiene un index.es.md.
const files = import.meta.glob<Project>(['./projects/*/index.md', '!./projects/_*/index.md'], {
  eager: true,
  import: 'default',
})

export const projects: Project[] = Object.values(files).sort((a, b) => a.order - b.order)

/** Título, empresa, periodo y contenido del proyecto en el idioma pedido (o en inglés si falta) */
export function projectText(project: Project, lang: Lang): ProjectText {
  const { title, company, period, blocks } = project
  return lang === 'es' && project.es ? project.es : { title, company, period, blocks }
}
