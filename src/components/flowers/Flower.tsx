import type { CSSProperties } from 'react'
import type { FlowerShape } from './flowers'
import styles from './Flower.module.css'

interface Props {
  shape: FlowerShape
  className?: string
  style?: CSSProperties
}

const pct = (value: number, total: number) => `${(value / total) * 100}%`

const overflowStyle = (o: number): CSSProperties => ({
  top: `-${o}%`,
  left: `-${o}%`,
  width: `${100 + 2 * o}%`,
  height: `${100 + 2 * o}%`,
})

/** Renderiza una flor compuesta; su tamaño lo define el ancho que le dé el contenedor. */
export function Flower({ shape, className, style }: Props) {
  return (
    <div
      className={[styles.flower, className].filter(Boolean).join(' ')}
      style={{ aspectRatio: `${shape.w} / ${shape.h}`, ...style }}
      aria-hidden="true"
    >
      {shape.pieces.map((piece, i) => {
        const box: CSSProperties = {
          left: pct(piece.x, shape.w),
          top: pct(piece.y, shape.h),
          width: pct(piece.w, shape.w),
          height: pct(piece.h, shape.h),
        }

        const img = (
          <img
            src={piece.src}
            alt=""
            draggable={false}
            className={piece.overlay ? `${styles.img} ${styles.overlay}` : styles.img}
            style={piece.overflow ? overflowStyle(piece.overflow) : undefined}
          />
        )

        return (
          <span key={i} className={styles.piece} style={box}>
            {piece.inner ? (
              <span
                className={styles.inner}
                style={{
                  width: pct(piece.inner.w, piece.w),
                  height: pct(piece.inner.h, piece.h),
                  transform: piece.inner.transform,
                }}
              >
                {img}
              </span>
            ) : (
              img
            )}
          </span>
        )
      })}
    </div>
  )
}
