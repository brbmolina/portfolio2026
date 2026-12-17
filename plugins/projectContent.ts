import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { basename, dirname, extname, join } from 'node:path'
import type { Plugin } from 'vite'
import { CATEGORIES } from '../src/content/categories'

/**
 * Convierte cada `src/content/projects/<slug>/index.md` en un módulo con los datos del proyecto
 * (ver src/content/types.ts). El cuerpo solo admite párrafos de texto e imágenes, en ese orden
 * de arriba hacia abajo, para que todos los proyectos tengan la misma estructura.
 *
 * Validaciones:
 * - error: falta un campo obligatorio, una `category` no existe, `order` no es un número,
 *   `color` no es un color hex,
 *   una imagen o video referenciado no existe, comparte párrafo con texto o es .mov/.avi
 * - aviso: una imagen o video de la carpeta no se usa, no tiene descripción,
 *   o un video pesa más de 10 MB
 *
 * Los videos (.mp4, .webm) se escriben igual que una imagen: ![descripción](./video.mp4)
 *
 * Español: si la carpeta tiene un `index.es.md`, se agrega como `es` al proyecto. Su encabezado
 * solo admite title, company y period, y su cuerpo sigue las mismas reglas. Lo que no tenga
 * (un campo, o el cuerpo entero) se toma del index.md en inglés.
 */

const PROJECT_FILE = /\/src\/content\/projects\/([^/]+)\/index\.md$/
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.svg'])
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm'])
/** Formatos de video que no todos los navegadores reproducen: se pide exportarlos como MP4 */
const UNSUPPORTED_VIDEO = new Set(['.mov', '.avi', '.mkv', '.m4v'])
const MAX_VIDEO_MB = 10
const REQUIRED_FIELDS = ['title', 'company', 'period', 'category', 'order'] as const
/** Campos que se traducen en index.es.md; el resto (category, order, cover, color) es común */
const TRANSLATED_FIELDS = ['title', 'company', 'period'] as const
const SPANISH_FILE = 'index.es.md'

interface Span {
  text: string
  bold?: boolean
  italic?: boolean
  href?: string
}

export function projectContent(): Plugin {
  return {
    name: 'project-content',
    enforce: 'pre',
    transform(source, id) {
      const match = id.match(PROJECT_FILE)
      if (!match) return null

      const slug = match[1]
      const dir = dirname(id)
      // Vite ya antepone la ruta del archivo a estos mensajes
      const fail = (message: string): never => this.error(message)
      const warn = (message: string) => this.warn(message)

      // ---------- Encabezado (entre las líneas ---) ----------
      const { fields, body: englishBody } = splitDocument(source, fail)

      for (const field of REQUIRED_FIELDS) {
        if (!fields[field]) fail(`falta el campo "${field}" en el encabezado`)
      }
      // category: una o más, separadas por coma (ej. "art, photography")
      const validCategories = CATEGORIES.map((category) => category.id as string)
      const categories = fields.category.split(',').map((value) => value.trim()).filter(Boolean)
      for (const category of categories) {
        if (!validCategories.includes(category)) {
          fail(`category "${category}" no existe; usa una o más de: ${validCategories.join(', ')}`)
        }
      }
      if (fields.color && !/^#[0-9a-f]{6}$/i.test(fields.color)) {
        fail(`color "${fields.color}" no es válido; usa un color hex como #EDFAF1`)
      }
      const order = Number(fields.order)
      if (!Number.isFinite(order)) fail(`order debe ser un número (está "${fields.order}")`)

      // ---------- Imágenes y videos ----------
      const imports: string[] = []
      const used = new Set<string>()
      const importAsset = (path: string, where: string, fail: (message: string) => never) => {
        if (!path.startsWith('./')) fail(`${where}: la ruta "${path}" debe empezar con ./ (imagen en la misma carpeta)`)
        const absolute = join(dir, path)
        if (!existsSync(absolute)) fail(`${where}: no existe "${path}" en la carpeta del proyecto`)
        used.add(basename(absolute))
        const name = `image${imports.length}`
        imports.push(`import ${name} from ${JSON.stringify(path)}`)
        return name
      }

      const cover = fields.cover ? importAsset(fields.cover, 'cover', fail) : undefined

      // ---------- Cuerpo: párrafos de texto e imágenes (se usa para index.md e index.es.md) ----------
      const parseBody = (body: string, fail: (message: string) => never, warn: (message: string) => void) => {
        const blocks: string[] = []
        for (const raw of body ? body.split(/\r?\n\s*\r?\n/) : []) {
          const block = raw.trim()
          if (!block) continue

          const media = block.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
          if (media) {
            const [, alt, path] = media
            const extension = extname(path).toLowerCase()
            if (UNSUPPORTED_VIDEO.has(extension)) {
              fail(`el video "${path}" es ${extension}, que no todos los navegadores reproducen; expórtalo como .mp4 (H.264)`)
            }
            const isVideo = VIDEO_EXTENSIONS.has(extension)
            const kind = isVideo ? 'video' : 'imagen'
            if (!alt.trim()) warn(`${isVideo ? 'el video' : 'la imagen'} "${path}" no tiene descripción: escríbela entre los corchetes ![así](${path})`)
            const src = importAsset(path, kind, fail)
            if (isVideo) {
              const mb = statSync(join(dir, path)).size / 1024 / 1024
              if (mb > MAX_VIDEO_MB) warn(`el video "${path}" pesa ${mb.toFixed(1)} MB; conviene comprimirlo a menos de ${MAX_VIDEO_MB} MB (ej. con HandBrake)`)
            }
            blocks.push(`{ type: '${isVideo ? 'video' : 'image'}', src: ${src}, alt: ${JSON.stringify(alt.trim())} }`)
            continue
          }
          if (/!\[[^\]]*\]\([^)]*\)/.test(block)) {
            fail(`cada imagen o video debe ir solo en su propio párrafo, separado del texto por una línea en blanco:\n${block}`)
          }

          const text = block.split(/\r?\n/).map((line) => line.trim()).join(' ')
          blocks.push(`{ type: 'text', spans: ${JSON.stringify(parseInline(text))} }`)
        }
        return `[${blocks.join(', ')}]`
      }

      const blocks = parseBody(englishBody, fail, warn)

      // ---------- Versión en español (index.es.md, opcional) ----------
      const spanishPath = join(dir, SPANISH_FILE)
      this.addWatchFile(spanishPath)
      let spanish = 'undefined'
      if (existsSync(spanishPath)) {
        const failEs = (message: string): never => this.error(`${SPANISH_FILE}: ${message}`)
        const warnEs = (message: string) => this.warn(`${SPANISH_FILE}: ${message}`)
        const es = splitDocument(readFileSync(spanishPath, 'utf8'), failEs)
        for (const field of Object.keys(es.fields)) {
          if (!(TRANSLATED_FIELDS as readonly string[]).includes(field)) {
            warnEs(`el campo "${field}" se ignora: en ${SPANISH_FILE} solo van ${TRANSLATED_FIELDS.join(', ')} (el resto se toma de index.md)`)
          }
        }
        const text = TRANSLATED_FIELDS.map((field) => `${field}: ${JSON.stringify(es.fields[field] || fields[field])}`)
        text.push(`blocks: ${es.body ? parseBody(es.body, failEs, warnEs) : blocks}`)
        spanish = `{ ${text.join(', ')} }`
      }

      // Imágenes que están en la carpeta pero no se usan
      for (const entry of readdirSync(dir)) {
        const extension = extname(entry).toLowerCase()
        const isMedia = IMAGE_EXTENSIONS.has(extension) || VIDEO_EXTENSIONS.has(extension) || UNSUPPORTED_VIDEO.has(extension)
        if (isMedia && !used.has(entry)) {
          warn(`el archivo "${entry}" está en la carpeta pero no se usa en el texto ni como cover`)
        }
      }

      const data = [
        `slug: ${JSON.stringify(slug)}`,
        `title: ${JSON.stringify(fields.title)}`,
        `company: ${JSON.stringify(fields.company)}`,
        `period: ${JSON.stringify(fields.period)}`,
        `categories: ${JSON.stringify(categories)}`,
        `color: ${fields.color ? JSON.stringify(fields.color) : 'undefined'}`,
        `order: ${order}`,
        `cover: ${cover ?? 'undefined'}`,
        `blocks: ${blocks}`,
        `es: ${spanish}`,
      ]

      return { code: `${imports.join('\n')}\nexport default { ${data.join(', ')} }\n`, map: null }
    },
  }
}

/** Separa el encabezado (campos entre líneas ---) del cuerpo, sin los comentarios <!-- --> */
function splitDocument(source: string, fail: (message: string) => never) {
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!frontmatter) fail('falta el encabezado entre líneas --- (con title, company, period…)')

  const fields: Record<string, string> = {}
  for (const line of frontmatter![1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const pair = line.match(/^([a-zA-Z]+):\s*(.*)$/)
    if (!pair) fail(`no entiendo la línea del encabezado "${line}" (formato: campo: valor)`)
    fields[pair![1]] = pair![2].trim().replace(/^(['"])(.*)\1$/, '$2')
  }

  const body = source
    .slice(frontmatter![0].length)
    .replace(/<!--[\s\S]*?-->/g, '') // comentarios: notas que no se publican
    .trim()

  return { fields, body }
}

/** Formato dentro de un párrafo: **negrita**, *cursiva* y [enlaces](https://…) */
function parseInline(text: string): Span[] {
  const spans: Span[] = []
  const pattern = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) spans.push({ text: text.slice(last, match.index) })
    if (match[1]) spans.push({ text: match[1], bold: true })
    else if (match[2]) spans.push({ text: match[2], italic: true })
    else spans.push({ text: match[3], href: match[4] })
    last = match.index + match[0].length
  }
  if (last < text.length) spans.push({ text: text.slice(last) })
  return spans
}
