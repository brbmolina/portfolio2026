import { useState } from 'react'
import type { PointerEvent } from 'react'
import type { ParamValues } from '../../types'
import type { schema } from './schema'
import styles from './DotField.module.css'

const WIDTH = 600
const HEIGHT = 360
const BASE_SIZE = 3

interface Props {
  params: ParamValues<typeof schema>
}

export function DotField({ params }: Props) {
  const { columns, radius, strength, shape, color } = params
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)

  const rows = Math.max(2, Math.round((columns * HEIGHT) / WIDTH))
  const gapX = WIDTH / columns
  const gapY = HEIGHT / rows

  function handleMove(e: PointerEvent<SVGSVGElement>) {
    // Convierte coordenadas de pantalla a coordenadas del viewBox
    const rect = e.currentTarget.getBoundingClientRect()
    setPointer({
      x: ((e.clientX - rect.left) * WIDTH) / rect.width,
      y: ((e.clientY - rect.top) * HEIGHT) / rect.height,
    })
  }

  const dots = Array.from({ length: rows * columns }, (_, i) => {
    const cx = gapX * ((i % columns) + 0.5)
    const cy = gapY * (Math.floor(i / columns) + 0.5)
    const distance = pointer ? Math.hypot(cx - pointer.x, cy - pointer.y) : Infinity
    const t = Math.max(0, 1 - distance / radius)
    const size = BASE_SIZE * (1 + t * (strength - 1))
    const opacity = 0.35 + 0.65 * t

    return shape === 'cuadrado' ? (
      <rect key={i} x={cx - size} y={cy - size} width={size * 2} height={size * 2} fill={color} opacity={opacity} />
    ) : (
      <circle key={i} cx={cx} cy={cy} r={size} fill={color} opacity={opacity} />
    )
  })

  return (
    <svg
      className={styles.field}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      onPointerMove={handleMove}
      onPointerLeave={() => setPointer(null)}
      role="img"
      aria-label="Campo de puntos que reacciona al cursor"
    >
      {dots}
    </svg>
  )
}
