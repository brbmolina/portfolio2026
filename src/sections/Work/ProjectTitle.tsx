import { useLayoutEffect, useRef, useState } from 'react'
import styles from './Work.module.css'

/**
 * Título de proyecto con cortes de línea fijos. Una copia invisible en negrita (la versión más
 * ancha) decide dónde se corta cada línea; el texto visible usa esos mismos cortes, así al pasar
 * a negrita en hover las líneas solo se ensanchan y nunca cambia la cantidad.
 */
export function ProjectTitle({ text }: { text: string }) {
  const measureRef = useRef<HTMLSpanElement>(null)
  const [lines, setLines] = useState<string[] | null>(null)

  useLayoutEffect(() => {
    const measurer = measureRef.current
    if (!measurer) return

    const measure = () => {
      const words = [...measurer.children] as HTMLElement[]
      const grouped: string[][] = []
      let lastTop: number | null = null
      for (const word of words) {
        if (word.offsetTop !== lastTop) grouped.push([])
        grouped[grouped.length - 1].push((word.textContent ?? '').trim())
        lastTop = word.offsetTop
      }
      const next = grouped.map((line) => line.join(' '))
      setLines((current) => (current?.join('\n') === next.join('\n') ? current : next))
    }

    measure()
    document.fonts?.ready.then(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(measurer)
    return () => observer.disconnect()
  }, [text])

  return (
    <span className={styles.titleText}>
      <span ref={measureRef} className={styles.titleMeasure} aria-hidden="true">
        {text.split(' ').map((word, i) => (
          <span key={i}>{word} </span>
        ))}
      </span>
      {lines
        ? lines.map((line, i) => (
            <span key={i} className={styles.titleLine}>
              {line}
            </span>
          ))
        : text}
    </span>
  )
}
