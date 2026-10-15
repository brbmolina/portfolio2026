export interface Hsv {
  /** Tono, 0–360 */
  h: number
  /** Saturación, 0–1 */
  s: number
  /** Brillo, 0–1 */
  v: number
}

export interface Rgb {
  r: number
  g: number
  b: number
}

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0)
  }
  return { r: Math.round(f(5) * 255), g: Math.round(f(3) * 255), b: Math.round(f(1) * 255) }
}

export function rgbToHsv({ r, g, b }: Rgb): Hsv {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255]
  const max = Math.max(rn, gn, bn)
  const delta = max - Math.min(rn, gn, bn)
  let h = 0
  if (delta) {
    if (max === rn) h = ((gn - bn) / delta) % 6
    else if (max === gn) h = (bn - rn) / delta + 2
    else h = (rn - gn) / delta + 4
  }
  return { h: (h * 60 + 360) % 360, s: max ? delta / max : 0, v: max }
}

export const rgbToHex = ({ r, g, b }: Rgb) =>
  `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`.toUpperCase()

/** Acepta "#E89623", "E89623" o la forma corta "#E92"; devuelve null si no es válido */
export function hexToRgb(hex: string): Rgb | null {
  let value = hex.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(value)) value = [...value].map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(value)) return null
  const n = parseInt(value, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

/** Luminancia relativa (WCAG) */
export function luminance({ r, g, b }: Rgb) {
  const channel = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** Contraste (WCAG) entre dos colores, de 1 a 21 */
export function contrast(a: Rgb, b: Rgb) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/**
 * Si el color no alcanza el contraste mínimo contra el fondo, lo oscurece lo justo para lograrlo,
 * manteniendo su tono y saturación. Los colores que ya cumplen se devuelven sin cambios.
 */
export function withMinContrast(color: Rgb, background: Rgb, minRatio: number): Rgb {
  if (contrast(color, background) >= minRatio) return color
  const hsv = rgbToHsv(color)
  // Búsqueda binaria del brillo más alto que todavía cumple
  let low = 0
  let high = hsv.v
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2
    if (contrast(hsvToRgb({ ...hsv, v: mid }), background) >= minRatio) low = mid
    else high = mid
  }
  return hsvToRgb({ ...hsv, v: low })
}
