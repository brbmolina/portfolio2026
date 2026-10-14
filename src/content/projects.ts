import type { Project } from './types'

export const projects: Project[] = [
  {
    slug: 'proyecto-uno',
    title: 'Proyecto uno',
    summary: 'Una frase que explique el problema y tu solución.',
    description: 'Descripción más larga: contexto, tu rol, decisiones técnicas y resultados.',
    year: 2026,
    tags: ['React', 'TypeScript'],
    links: { demo: 'https://example.com', repo: 'https://github.com/' },
  },
  {
    slug: 'proyecto-dos',
    title: 'Proyecto dos',
    summary: 'Una frase que explique el problema y tu solución.',
    description: 'Descripción más larga: contexto, tu rol, decisiones técnicas y resultados.',
    year: 2025,
    tags: ['Diseño', 'Figma'],
  },
  {
    slug: 'proyecto-tres',
    title: 'Proyecto tres',
    summary: 'Una frase que explique el problema y tu solución.',
    description: 'Descripción más larga: contexto, tu rol, decisiones técnicas y resultados.',
    year: 2025,
    tags: ['Node.js', 'API'],
  },
]
