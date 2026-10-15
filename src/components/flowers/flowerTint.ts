import { hexToRgb, rgbToHex, withMinContrast, type Rgb } from '@/components/colorPicker/color'

/** Color principal de las flores tal como están dibujadas en Figma */
export const FLOWER_BASE_COLOR = '#A05BC3'

/**
 * Contraste mínimo del color principal contra el fondo blanco. Los colores más claros se
 * oscurecen hasta alcanzarlo, para que las flores no se pierdan en el fondo.
 */
export const MIN_CONTRAST = 3
const WHITE: Rgb = { r: 255, g: 255, b: 255 }

/** Contraste mínimo para usar el color elegido en texto pequeño sobre blanco (WCAG AA) */
const TEXT_MIN_CONTRAST = 4.5

/** Versión del color elegido apta para texto: mismo tono, oscurecido si hace falta */
export const textColorFor = (pickedHex: string) => {
  const picked = hexToRgb(pickedHex)
  return picked ? rgbToHex(withMinContrast(picked, WHITE, TEXT_MIN_CONTRAST)) : FLOWER_BASE_COLOR
}

/**
 * Brillo máximo del filtro. Aclarar mucho la flor lleva sus partes claras (lavandas, grises) al
 * blanco y desaparecen; con el contraste mínimo de arriba, el color principal nunca necesita más.
 */
const MAX_BRIGHTNESS = 1.3

export interface Tint {
  /** Grados de hue-rotate() */
  hue: number
  /** Factor de saturate() */
  saturate: number
  /** Factor de brightness() */
  brightness: number
}

type Matrix = number[] // 3×3, por filas

// Matrices de las funciones de filtro CSS (spec Filter Effects), aplicadas en sRGB como hace el navegador
function hueRotateMatrix(deg: number): Matrix {
  const a = (deg * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return [
    0.213 + cos * 0.787 - sin * 0.213, 0.715 - cos * 0.715 - sin * 0.715, 0.072 - cos * 0.072 + sin * 0.928,
    0.213 - cos * 0.213 + sin * 0.143, 0.715 + cos * 0.285 + sin * 0.14, 0.072 - cos * 0.072 - sin * 0.283,
    0.213 - cos * 0.213 - sin * 0.787, 0.715 - cos * 0.715 + sin * 0.715, 0.072 + cos * 0.928 + sin * 0.072,
  ]
}

function saturateMatrix(s: number): Matrix {
  return [
    0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
  ]
}

const clamp255 = (v: number) => Math.min(Math.max(v, 0), 255)

function multiply(m: Matrix, [r, g, b]: number[]) {
  return [
    clamp255(m[0] * r + m[1] * g + m[2] * b),
    clamp255(m[3] * r + m[4] * g + m[5] * b),
    clamp255(m[6] * r + m[7] * g + m[8] * b),
  ]
}

/** Resultado de aplicar el filtro a un color (mismo orden que tintToFilter) */
export function applyTint({ r, g, b }: Rgb, tint: Tint): Rgb {
  let c = multiply(hueRotateMatrix(tint.hue), [r, g, b])
  c = multiply(saturateMatrix(tint.saturate), c)
  c = c.map((v) => clamp255(v * tint.brightness))
  return { r: c[0], g: c[1], b: c[2] }
}

export const tintToFilter = ({ hue, saturate, brightness }: Tint) =>
  `hue-rotate(${hue.toFixed(2)}deg) saturate(${saturate.toFixed(3)}) brightness(${brightness.toFixed(3)})`

const distance = (a: Rgb, b: Rgb) => (a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2

/**
 * Busca el filtro que convierte el color base de las flores en el color elegido. Los filtros CSS
 * no preservan el tono de forma exacta, así que se ajusta numéricamente hasta que el color
 * principal coincida; el resto de los colores de la flor cambia en la misma relación.
 */
export function tintFor(targetHex: string): Tint {
  const base = hexToRgb(FLOWER_BASE_COLOR)!
  const picked = hexToRgb(targetHex)
  if (!picked) return { hue: 0, saturate: 1, brightness: 1 }
  const target = withMinContrast(picked, WHITE, MIN_CONTRAST)

  const error = (tint: Tint) => distance(applyTint(base, tint), target)

  // Búsqueda gruesa; se refinan los mejores puntos de partida para no quedar en un mínimo local
  const starts: { tint: Tint; error: number }[] = []
  for (let hue = 0; hue < 360; hue += 10) {
    for (const saturate of [0.25, 0.75, 1.25, 2, 3]) {
      for (const brightness of [0.4, 0.7, 1, MAX_BRIGHTNESS]) {
        const tint = { hue, saturate, brightness }
        starts.push({ tint, error: error(tint) })
      }
    }
  }
  starts.sort((a, b) => a.error - b.error)

  let best = starts[0].tint
  let bestError = starts[0].error
  for (const start of starts.slice(0, 6)) {
    const refined = refine(start.tint, error)
    if (refined.error < bestError) [best, bestError] = [refined.tint, refined.error]
    if (bestError <= 0.25) break
  }

  return { ...best, hue: ((best.hue % 360) + 360) % 360 }
}

/** Refinamiento por coordenadas: prueba pasos en cada parámetro y los reduce a la mitad al estancarse */
function refine(start: Tint, error: (tint: Tint) => number) {
  let tint = start
  let current = error(start)
  let steps = { hue: 5, saturate: 0.2, brightness: 0.2 }
  for (let i = 0; i < 300 && current > 0.25 && steps.hue > 0.001; i++) {
    let improved = false
    for (const key of ['hue', 'saturate', 'brightness'] as const) {
      for (const dir of [-1, 1]) {
        const candidate = { ...tint, [key]: tint[key] + dir * steps[key] }
        if (candidate.saturate < 0 || candidate.brightness < 0 || candidate.brightness > MAX_BRIGHTNESS) continue
        const e = error(candidate)
        if (e < current) [tint, current, improved] = [candidate, e, true]
      }
    }
    if (!improved) steps = { hue: steps.hue / 2, saturate: steps.saturate / 2, brightness: steps.brightness / 2 }
  }
  return { tint, error: current }
}
