import type { Profile } from './types'

export const profile: Profile = {
  name: 'Tu Nombre',
  role: 'Desarrolladora / Diseñadora',
  tagline: 'Construyo experiencias web con las que dan ganas de jugar.',
  about:
    'Un párrafo corto sobre ti: qué haces, qué te interesa y qué tipo de proyectos buscas.',
  email: 'hola@ejemplo.com',
  links: [
    { label: 'GitHub', url: 'https://github.com/' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/' },
  ],
  skills: ['React', 'TypeScript', 'CSS', 'Figma', 'Node.js', 'Animación', 'UX', 'Git'],
}
