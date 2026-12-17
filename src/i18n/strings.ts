/**
 * Textos de la interfaz (botones, etiquetas, mensajes) en cada idioma.
 * Los textos tuyos están en src/content: perfil en profile.ts, pestañas en categories.ts
 * y cada proyecto en su index.md (inglés) e index.es.md (español).
 */
const en = {
  pageTitle: 'Bárbara Molina · Product Designer',
  pageDescription: 'Portfolio of Bárbara Molina, product designer and artist based in Santiago, Chile.',
  aboutMe: 'About me',
  cv: 'CV',
  language: 'Language',
  categoriesLabel: 'Project categories',
  emptyCategory: 'Projects in this category are coming soon.',
  close: 'Close',
  photoOf: (name: string) => `Photo of ${name}`,
  projectView: (title: string) => `View of the project ${title}`,
  confidential: 'Confidential project',
  playVideo: 'Play video',
  pauseVideo: 'Pause video',
  restartVideo: 'Restart video',
}

export type Strings = typeof en

const es: Strings = {
  pageTitle: 'Bárbara Molina · Diseñadora de producto',
  pageDescription: 'Portafolio de Bárbara Molina, diseñadora de producto y artista en Santiago, Chile.',
  aboutMe: 'Sobre mí',
  cv: 'CV',
  language: 'Idioma',
  categoriesLabel: 'Categorías de proyectos',
  emptyCategory: 'Pronto habrá proyectos en esta categoría.',
  close: 'Cerrar',
  photoOf: (name) => `Foto de ${name}`,
  projectView: (title) => `Vista del proyecto ${title}`,
  confidential: 'Proyecto confidencial',
  playVideo: 'Reproducir video',
  pauseVideo: 'Pausar video',
  restartVideo: 'Reiniciar video',
}

export const strings = { en, es }
