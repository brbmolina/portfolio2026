import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { useLanguage } from '@/i18n/language'
import styles from './ProjectModal.module.css'

/**
 * Video del caso: se reproduce solo, en bucle y sin sonido mientras está a la vista, como un GIF.
 * Tiene dos controles propios: play/pausa y reiniciar. Si el visitante lo pausa, no vuelve a
 * arrancar solo; con "reducir movimiento" activado tampoco arranca solo.
 */
export function ProjectVideo({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduceMotion = useReducedMotion()
  const { t } = useLanguage()
  const [playing, setPlaying] = useState(false)
  // Pausa elegida por el visitante: tiene prioridad sobre la reproducción automática
  const pausedByUser = useRef(false)

  useEffect(() => {
    const video = ref.current
    if (!video || reduceMotion) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !pausedByUser.current) video.play().catch(() => {})
        else if (!entry.isIntersecting) video.pause()
      },
      { threshold: 0.25 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [reduceMotion])

  const togglePlay = () => {
    const video = ref.current
    if (!video) return
    if (video.paused) {
      pausedByUser.current = false
      video.play().catch(() => {})
    } else {
      pausedByUser.current = true
      video.pause()
    }
  }

  const restart = () => {
    const video = ref.current
    if (!video) return
    pausedByUser.current = false
    video.currentTime = 0
    video.play().catch(() => {})
  }

  return (
    <div className={styles.video}>
      <video
        ref={ref}
        src={src}
        aria-label={alt}
        className={styles.image}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      <div className={styles.videoControls}>
        <button
          type="button"
          className={styles.videoButton}
          aria-label={playing ? t.pauseVideo : t.playVideo}
          onClick={togglePlay}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button type="button" className={styles.videoButton} aria-label={t.restartVideo} onClick={restart}>
          <RestartIcon />
        </button>
      </div>
    </div>
  )
}

const iconProps = {
  width: 14,
  height: 14,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.25,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

function PlayIcon() {
  return (
    <svg {...iconProps}>
      <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg {...iconProps}>
      <path d="M8 5v14M16 5v14" />
    </svg>
  )
}

function RestartIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  )
}
