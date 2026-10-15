import type { FlowerName } from '@/components/flowers/names'

export interface Profile {
  name: string
  greeting: string
  role: string
  location: string
  about: string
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

/** Un proyecto; se escribe en src/content/projects/<slug>/index.md */
export interface Project {
  /** Nombre de la carpeta del proyecto */
  slug: string
  title: string
  /** Equipo o empresa, ej. "Uber Eats Manager - Uber" */
  company: string
  /** Periodo, ej. "2025 - 2026" */
  period: string
  /** Flor que acompaña al proyecto en la lista de Work */
  icon: FlowerName
  /** Posición en la lista de Work (1 = primero) */
  order: number
  /** Imagen de portada; sin ella la tarjeta muestra un candado */
  cover?: string
  /** Texto, imágenes y videos del caso, en orden */
  blocks: ProjectBlock[]
}
