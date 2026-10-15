import { existsSync, readdirSync } from 'node:fs'
import { basename, dirname, extname, join } from 'node:path'
import type { Plugin } from 'vite'
import { FLOWER_NAMES } from '../src/components/flowers/names'

/**
 * Convierte cada `src/content/projects/<slug>/index.md` en un módulo con los datos del proyecto
 * (ver src/content/types.ts). El cuerpo solo admite párrafos de texto e imágenes, en ese orden
 * de arriba hacia abajo, para que todos los proyectos tengan la misma estructura.
 *
 * Validaciones:
 * - error: falta un campo obligatorio, `icon` no existe, `order` no es un número,
 *   una imagen referenciada no existe o comparte párrafo con texto
 * - aviso: una imagen de la carpeta no se usa, o una imagen no tiene texto alternativo
 */

const PROJECT_FILE = /\/src\/content\/projects\/([^/]+)\/index\.md$/
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.svg'])
const REQUIRED_FIELDS = ['title', 'company', 'period', 'icon', 'order'] as const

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
      const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
      if (!frontmatter) fail('falta el encabezado entre líneas --- con title, company, period, icon y order')

      const fields: Record<string, string> = {}
      for (const line of frontmatter![1].split(/\r?\n/)) {
        if (!line.trim() || line.trim().startsWith('#')) continue
        const pair = line.match(/^([a-zA-Z]+):\s*(.*)$/)
        if (!pair) fail(`no entiendo la línea del encabezado "${line}" (formato: campo: valor)`)
        fields[pair![1]] = pair![2].trim().replace(/^(['"])(.*)\1$/, '$2')
      }

      for (const field of REQUIRED_FIELDS) {
        if (!fields[field]) fail(`falta el campo "${field}" en el encabezado`)
      }
      if (!(FLOWER_NAMES as readonly string[]).includes(fields.icon)) {
        fail(`icon "${fields.icon}" no existe; usa uno de: ${FLOWER_NAMES.join(', ')}`)
      }
      const order = Number(fields.order)
      if (!Number.isFinite(order)) fail(`order debe ser un número (está "${fields.order}")`)

      // ---------- Imágenes ----------
      const imports: string[] = []
      const used = new Set<string>()
      const importImage = (path: string, where: string) => {
        if (!path.startsWith('./')) fail(`${where}: la ruta "${path}" debe empezar con ./ (imagen en la misma carpeta)`)
        const absolute = join(dir, path)
        if (!existsSync(absolute)) fail(`${where}: no existe la imagen "${path}" en la carpeta del proyecto`)
        used.add(basename(absolute))
        const name = `image${imports.length}`
        imports.push(`import ${name} from ${JSON.stringify(path)}`)
        return name
      }

      const cover = fields.cover ? importImage(fields.cover, 'cover') : undefined

      // ---------- Cuerpo: párrafos de texto e imágenes ----------
      const body = source
        .slice(frontmatter![0].length)
        .replace(/<!--[\s\S]*?-->/g, '') // comentarios: notas que no se publican
        .trim()

      const blocks: string[] = []
      for (const raw of body ? body.split(/\r?\n\s*\r?\n/) : []) {
        const block = raw.trim()
        if (!block) continue

        const image = block.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
        if (image) {
          const [, alt, path] = image
          if (!alt.trim()) warn(`la imagen "${path}" no tiene texto alternativo: escríbelo entre los corchetes ![así](${path})`)
          blocks.push(`{ type: 'image', src: ${importImage(path, 'imagen')}, alt: ${JSON.stringify(alt.trim())} }`)
          continue
        }
        if (/!\[[^\]]*\]\([^)]*\)/.test(block)) {
          fail(`cada imagen debe ir sola en su propio párrafo, separada del texto por una línea en blanco:\n${block}`)
        }

        const text = block.split(/\r?\n/).map((line) => line.trim()).join(' ')
        blocks.push(`{ type: 'text', spans: ${JSON.stringify(parseInline(text))} }`)
      }

      // Imágenes que están en la carpeta pero no se usan
      for (const entry of readdirSync(dir)) {
        if (IMAGE_EXTENSIONS.has(extname(entry).toLowerCase()) && !used.has(entry)) {
          warn(`la imagen "${entry}" está en la carpeta pero no se usa en el texto ni como cover`)
        }
      }

      const data = [
        `slug: ${JSON.stringify(slug)}`,
        `title: ${JSON.stringify(fields.title)}`,
        `company: ${JSON.stringify(fields.company)}`,
        `period: ${JSON.stringify(fields.period)}`,
        `icon: ${JSON.stringify(fields.icon)}`,
        `order: ${order}`,
        `cover: ${cover ?? 'undefined'}`,
        `blocks: [${blocks.join(', ')}]`,
      ]

      return { code: `${imports.join('\n')}\nexport default { ${data.join(', ')} }\n`, map: null }
    },
  }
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
