import type { Project } from './types'

// Cada carpeta de ./projects con un index.md es un proyecto (las que empiezan con _ se ignoran,
// como la plantilla). El plugin plugins/projectContent.ts convierte y valida cada archivo.
const files = import.meta.glob<Project>(['./projects/*/index.md', '!./projects/_*/index.md'], {
  eager: true,
  import: 'default',
})

export const projects: Project[] = Object.values(files).sort((a, b) => a.order - b.order)
