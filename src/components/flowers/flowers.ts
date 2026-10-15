// Flores del diseño de Figma (archivo "Pagina web", nodos Landing 54:235 y Work 18:22).
// Cada flor está compuesta por varias piezas. Las coordenadas están en px de Figma,
// relativas a la esquina superior izquierda de la flor; <Flower> las convierte a %
// para que la flor escale con el ancho que le dé su contenedor.

import type { FlowerName } from './names'

const files = import.meta.glob<string>('/src/assets/figma/*.{svg,png}', {
  eager: true,
  import: 'default',
  query: '?url',
})

const asset = (name: string) => files[`/src/assets/figma/${name}`]

export interface FlowerPiece {
  src: string
  /** Caja que ocupa la pieza (ya rotada) */
  x: number
  y: number
  w: number
  h: number
  /** Tamaño original de la pieza antes de rotar, centrada dentro de la caja */
  inner?: { w: number; h: number; transform: string }
  /** Margen en % que el SVG sobresale de la caja (trazos exteriores) */
  overflow?: number
  /** Pieza translúcida que se mezcla en modo overlay */
  overlay?: boolean
}

export interface FlowerShape {
  w: number
  h: number
  pieces: FlowerPiece[]
}

type Opts = Omit<FlowerPiece, 'src' | 'x' | 'y' | 'w' | 'h'>

const p = (file: string, x: number, y: number, w: number, h: number, opts: Opts = {}): FlowerPiece => ({
  src: asset(file),
  x,
  y,
  w,
  h,
  ...opts,
})

const rot = (w: number, h: number, transform: string) => ({ inner: { w, h, transform } })

/* ---------- Landing ---------- */

/** Estrella de ocho puntas (54:356) */
const star: FlowerShape = {
  w: 106.274,
  h: 106.273,
  pieces: [
    p('7fa36.svg', 0, 0, 106.274, 106.273, { overflow: 3.03 }),
    p('37a57.svg', 33.82, 34.36, 11.272, 11.808),
    p('17a50.svg', 60.12, 60.12, 11.272, 11.808, rot(11.272, 11.808, 'rotate(180deg)')),
    p('dc401.svg', 45.09, 27.91, 16.32, 16.32, rot(11.272, 11.808, 'rotate(45deg)')),
    p('2c812.svg', 45.09, 63.34, 16.32, 16.32, rot(11.272, 11.808, 'rotate(-135deg)')),
    p('ff638.svg', 60.12, 34.36, 11.808, 11.272, rot(11.272, 11.808, 'rotate(90deg)')),
    p('bbdc7.svg', 33.28, 61.19, 11.808, 11.272, rot(11.272, 11.808, 'rotate(-90deg)')),
    p('10b2a.svg', 61.19, 45.09, 16.32, 16.32, rot(11.272, 11.808, 'rotate(135deg)')),
    p('6ad8b.svg', 26.84, 45.09, 16.32, 16.32, rot(11.272, 11.808, 'rotate(-45deg)')),
    p('aeda9.png', 39.72, 40.8, 25.763, 25.763),
  ],
}

/** Trébol de cuatro pétalos (54:384) */
const clover: FlowerShape = {
  w: 108.534,
  h: 108.294,
  pieces: [
    p('5ef51.svg', 0, 0, 53.884, 53.884, rot(40.667, 35.536, 'rotate(-45deg)')),
    p('58b7d.svg', 0, 54.41, 53.884, 53.884, rot(40.667, 35.536, 'rotate(45deg) scaleY(-1)')),
    p('736f0.svg', 54.65, 53.48, 53.884, 53.884, rot(40.667, 35.536, 'rotate(135deg)')),
    p('276dd.svg', 54.65, 0, 53.884, 53.884, rot(40.667, 35.536, 'rotate(-135deg) scaleY(-1)')),
    p('bab86.svg', 12.57, 11.39, 84.164, 84.164, { overlay: true }),
    p('1bfb9.png', 42.49, 55.17, 23.846, 45.996),
    p('1bfb9.png', 42.49, 4.68, 23.846, 45.996, rot(23.846, 45.996, 'scaleY(-1)')),
    p('eda74.png', 6.55, 41.15, 45.996, 23.846, rot(23.846, 45.996, 'rotate(-90deg) scaleY(-1)')),
    p('a8713.png', 56.11, 41.15, 45.996, 23.846, rot(23.846, 45.996, 'rotate(-90deg)')),
  ],
}

/** Margarita dentada (54:397) */
const daisy: FlowerShape = {
  w: 108.09,
  h: 108.879,
  pieces: [
    p('0bc07.svg', 0, 0, 108.09, 108.879),
    p('cba53.svg', 7.3, 7.49, 93.494, 93.888),
    p('6fdc1.png', 15.39, 15.77, 77.32, 77.32),
    p('cb71c.svg', 36.89, 39.44, 11.835, 12.229),
    p('dd5af.svg', 45.17, 32.34, 16.98, 17.008, rot(11.835, 12.229, 'rotate(42.11deg)')),
    p('9de8c.svg', 45.17, 62.32, 16.962, 16.998, rot(11.835, 12.229, 'rotate(-138.7deg)')),
    p('e52c3.svg', 37.28, 60.75, 12.229, 11.835, rot(11.835, 12.229, 'rotate(-90deg)')),
    p('f9918.svg', 30.18, 47.33, 17.016, 17.016, rot(11.835, 12.229, 'rotate(-45deg)')),
    p('2359a.svg', 59.38, 59.96, 11.835, 12.229, rot(11.835, 12.229, 'rotate(180deg)')),
    p('ceb98.svg', 57.8, 38.66, 12.814, 12.44, rot(11.835, 12.229, 'rotate(87.09deg)')),
    p('cfc9d.svg', 60.16, 47.33, 17.012, 16.987, rot(11.835, 12.229, 'rotate(132.5deg)')),
    p('b9b23.svg', 40.44, 41.81, 26.825, 26.825),
    p('28a7f.svg', 47.54, 48.91, 12.624, 12.624),
  ],
}

/** Medallón (54:411) */
const medallion: FlowerShape = {
  w: 112.626,
  h: 112.626,
  pieces: [
    p('dc2fc.svg', 0, 0, 112.626, 112.626),
    p('7cf49.png', 8.96, 8.96, 94.708, 94.708),
    p('bc5ae.svg', 17.92, 17.92, 76.79, 76.79),
    p('66697.svg', 23.04, 23.04, 66.374, 65.911),
    p('d9eec.svg', 49.35, 49.11, 13.76, 13.76),
  ],
}

/** Flor de ocho pétalos (54:430) */
const bloom: FlowerShape = {
  w: 113.997,
  h: 113.997,
  pieces: [
    p('a17fb.svg', 43.91, 0, 26.17, 43.912),
    p('75a44.svg', 0, 43.91, 43.912, 26.17, rot(26.17, 43.912, 'rotate(-90deg)')),
    p('c55f8.svg', 7.44, 57, 49.556, 49.556, rot(26.17, 43.912, 'rotate(-135deg)')),
    p('2925c.svg', 43.91, 70.08, 26.17, 43.912, rot(26.17, 43.912, 'rotate(180deg)')),
    p('dfc8a.svg', 56.99, 57, 49.556, 49.556, rot(26.17, 43.912, 'rotate(135deg)')),
    p('c8a6d.svg', 70.08, 43.91, 43.912, 26.17, rot(26.17, 43.912, 'rotate(90deg)')),
    p('8f81e.svg', 56.84, 7.28, 49.714, 49.714, rot(26.394, 43.912, 'rotate(45deg)')),
    p('602cf.svg', 7.4, 7.13, 49.556, 49.556, rot(26.17, 43.912, 'rotate(-45deg)')),
    p('e9dd1.svg', 0, 0, 113.997, 113.997),
    p('117d0.png', 38.25, 38.17, 37.257, 37.755),
  ],
}

/* ---------- Íconos de Work (versiones pequeñas exportadas aparte) ---------- */

const starIcon: FlowerShape = {
  w: 26,
  h: 26,
  pieces: [
    p('70e45.svg', 0, 0, 26, 26, { overflow: 3.03 }),
    p('c2bde.svg', 8.27, 8.41, 2.758, 2.889),
    p('fac41.svg', 14.7, 14.71, 2.758, 2.889, rot(2.758, 2.889, 'rotate(180deg)')),
    p('9d294.svg', 11.03, 6.83, 3.993, 3.993, rot(2.758, 2.889, 'rotate(45deg)')),
    p('c7118.svg', 11.03, 15.5, 3.993, 3.993, rot(2.758, 2.889, 'rotate(-135deg)')),
    p('efdd0.svg', 14.7, 8.41, 2.889, 2.758, rot(2.758, 2.889, 'rotate(90deg)')),
    p('2b0fc.svg', 8.14, 14.97, 2.889, 2.758, rot(2.758, 2.889, 'rotate(-90deg)')),
    p('e6ca3.svg', 14.97, 11.03, 3.993, 3.993, rot(2.758, 2.889, 'rotate(135deg)')),
    p('d0e6c.svg', 6.56, 11.03, 3.993, 3.993, rot(2.758, 2.889, 'rotate(-45deg)')),
    p('d79b5.png', 9.71, 9.98, 6.303, 6.303),
  ],
}

const cloverIcon: FlowerShape = {
  w: 28.942,
  h: 28.882,
  pieces: [
    p('a3fa3.svg', 0, 0, 14.372, 14.372, rot(10.847, 9.478, 'rotate(-45deg)')),
    p('9b934.svg', 0, 14.51, 14.372, 14.372, rot(10.847, 9.478, 'rotate(45deg) scaleY(-1)')),
    p('33ca7.svg', 14.57, 14.26, 14.372, 14.372, rot(10.847, 9.478, 'rotate(135deg)')),
    p('e2d27.svg', 14.57, 0, 14.372, 14.372, rot(10.847, 9.478, 'rotate(-135deg) scaleY(-1)')),
    p('761b6.svg', 3.35, 3.04, 22.449, 22.449, { overlay: true }),
    p('8b9bc.png', 11.33, 14.71, 6.361, 12.268),
    p('8b9bc.png', 11.33, 1.24, 6.361, 12.268, rot(6.361, 12.268, 'scaleY(-1)')),
    p('abcc0.png', 1.74, 10.97, 12.268, 6.361, rot(6.361, 12.268, 'rotate(-90deg) scaleY(-1)')),
    p('ca02d.png', 14.96, 10.97, 12.268, 6.361, rot(6.361, 12.268, 'rotate(-90deg)')),
  ],
}

const daisyIcon: FlowerShape = {
  w: 28.551,
  h: 28.759,
  pieces: [
    p('babbe.svg', 0, 0, 28.551, 28.759),
    p('8f3a9.svg', 1.92, 1.98, 24.695, 24.8),
    p('47861.png', 4.06, 4.17, 20.423, 20.423),
    p('a60ba.svg', 9.74, 10.42, 3.126, 3.23),
    p('9b01d.svg', 11.93, 8.55, 4.485, 4.492, rot(3.126, 3.23, 'rotate(42.11deg)')),
    p('0ed5b.svg', 11.93, 16.46, 4.48, 4.49, rot(3.126, 3.23, 'rotate(-138.7deg)')),
    p('e59cb.svg', 9.84, 16.05, 3.23, 3.126, rot(3.126, 3.23, 'rotate(-90deg)')),
    p('c1965.svg', 7.97, 12.5, 4.495, 4.495, rot(3.126, 3.23, 'rotate(-45deg)')),
    p('c440d.svg', 15.68, 15.84, 3.126, 3.23, rot(3.126, 3.23, 'rotate(180deg)')),
    p('09ce9.svg', 15.26, 10.21, 3.385, 3.286, rot(3.126, 3.23, 'rotate(87.09deg)')),
    p('21b7f.svg', 15.89, 12.5, 4.493, 4.487, rot(3.126, 3.23, 'rotate(132.5deg)')),
    p('2f32b.svg', 10.68, 11.05, 7.086, 7.086),
    p('84455.svg', 12.55, 12.92, 3.334, 3.334),
  ],
}

const medallionIcon: FlowerShape = {
  w: 25.877,
  h: 25.877,
  pieces: [
    p('b9e15.svg', 0, 0, 25.877, 25.877),
    p('57550.png', 2.06, 2.06, 21.76, 21.76),
    p('fbf15.svg', 4.12, 4.12, 17.643, 17.643),
    p('230c0.svg', 5.3, 5.29, 15.25, 15.144),
    p('8c494.svg', 11.34, 11.28, 3.162, 3.162),
  ],
}

const bloomIcon: FlowerShape = {
  w: 27.274,
  h: 27.274,
  pieces: [
    p('8b3ad.svg', 10.51, 0, 6.261, 10.506),
    p('7cdf4.svg', 0, 10.51, 10.506, 6.261, rot(6.261, 10.506, 'rotate(-90deg)')),
    p('0725f.svg', 1.78, 13.64, 11.857, 11.857, rot(6.261, 10.506, 'rotate(-135deg)')),
    p('dc3e1.svg', 10.51, 16.77, 6.261, 10.506, rot(6.261, 10.506, 'rotate(180deg)')),
    p('e0aee.svg', 13.64, 13.64, 11.857, 11.857, rot(6.261, 10.506, 'rotate(135deg)')),
    p('35e72.svg', 16.77, 10.51, 10.506, 6.261, rot(6.261, 10.506, 'rotate(90deg)')),
    p('70d64.svg', 13.6, 1.75, 11.894, 11.894, rot(6.315, 10.506, 'rotate(45deg)')),
    p('9347a.svg', 1.77, 1.71, 11.857, 11.857, rot(6.261, 10.506, 'rotate(-45deg)')),
    p('3277d.svg', 0, 0, 27.274, 27.274),
    p('7afd9.png', 9.15, 9.14, 8.914, 9.033),
  ],
}

export const flowers: Record<FlowerName, FlowerShape> = { star, clover, daisy, medallion, bloom }

export const flowerIcons: Record<FlowerName, FlowerShape> = {
  star: starIcon,
  clover: cloverIcon,
  daisy: daisyIcon,
  medallion: medallionIcon,
  bloom: bloomIcon,
}

export type { FlowerName }
