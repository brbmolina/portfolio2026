import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import styles from './ProjectModal.module.css'

/**
 * Video del caso: se reproduce solo, en bucle y sin sonido mientras está a la vista, como un GIF.
 * Con "reducir movimiento" activado no arranca solo y muestra los controles.
 */
export function ProjectVideo({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const video = ref.current
    if (!video || reduceMotion) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.25 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [reduceMotion])

  return (
    <video
      ref={ref}
      src={src}
      aria-label={alt}
      className={styles.image}
      muted
      loop
      playsInline
      preload="metadata"
      controls={Boolean(reduceMotion)}
    />
  )
}
