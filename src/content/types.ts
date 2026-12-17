import type { CategoryId } from './categories'
import type { Localized } from '@/i18n/language'

export interface Profile {
  name: string
  /** Presentación de la home, un párrafo por elemento, en cada idioma */
  intro: Localized<string[]>
  /**
   * Texto del modal About me: un bloque por párrafo (separados por una línea en blanco).
   * Dentro de un bloque, \n es un salto de línea y *texto* va en cursiva. Uno por idioma.
   */
  about: Localized<string[]>
  email: string
  links: { label: string; url: string }[]
}

/** Fragmento de un párrafo con su formato (**negrita**, *cursiva*, [enlace](…)) */
export interface TextSpan {
  text: string
  bold?: boolean
  italic?: boolean
  href?: string
}

/** Bloques del contenido de un proyecto, en el orden en que aparecen en su index.md */
export type ProjectBlock =
  | { type: 'text'; spans: TextSpan[] }
  | { type: 'image'; src: string; alt: string }
  | { type: 'video'; src: string; alt: string }

/** Textos de un proyecto que cambian según el idioma */
export interface ProjectText {
  title: string
  company: string
  period: string
  blocks: ProjectBlock[]
}

/**
 * Un proyecto; se escribe en src/content/projects/<slug>/index.md (inglés).
 * La versión en español va en index.es.md, en la misma carpeta (opcional).
 */
export interface Project {
  /** Nombre de la carpeta del proyecto */
  slug: string
  title: string
  /** Equipo o empresa, ej. "Uber Eats Manager - Uber" */
  company: string
  /** Periodo, ej. "2025 - 2026" */
  period: string
  /** Pestañas en que aparece el proyecto (una o más) */
  categories: CategoryId[]
  /** Posición en la grilla de la home (1 = primero) */
  order: number
  /** Color de fondo de la tarjeta; si falta, se usa la paleta del diseño */
  color?: string
  /** Imagen de portada; sin ella la tarjeta muestra un candado */
  cover?: string
  /** Texto, imágenes y videos del caso, en orden */
  blocks: ProjectBlock[]
  /** Versión en español (de index.es.md); lo que falte se toma del inglés */
  es?: ProjectText
}
