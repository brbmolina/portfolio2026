import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, type MotionValue } from 'motion/react'
import { Flower } from '@/components/flowers/Flower'
import { flowers, type FlowerName } from '@/components/flowers/flowers'
import styles from './FlyingFlowers.module.css'

// Posición de cada flor en el frame de 1512 × 825 de la Landing
const placements: { name: FlowerName; x: number; y: number }[] = [
  { name: 'clover', x: 351.87, y: 134.71 },
  { name: 'bloom', x: 1017.25, y: 136.45 },
  { name: 'star', x: 201.02, y: 458.63 },
  { name: 'medallion', x: 1131.24, y: 503.81 },
  { name: 'daisy', x: 594.52, y: 633.93 },
]

// Diagonal del frame de Figma 81:228 (coordenadas del frame de 1512 × 825). Es el punto de
// control de la curva que recorre cada flor: la trayectoria se inclina hacia ella sin detenerse
const diagonal: Record<FlowerName, { x: number; y: number }> = {
  star: { x: 172.39, y: 718.24 },
  clover: { x: 204.51, y: 657.16 },
  daisy: { x: 258.14, y: 604.07 },
  medallion: { x: 291.62, y: 534.2 },
  bloom: { x: 335.97, y: 475.19 },
}

/** Scroll (px) antes de que las flores empiecen a moverse */
const START_AFTER = 20
/** Scroll extra (fracción del viewport), después de que el header de Work pasa por sobre la
 * diagonal, en que las flores terminan de llegar a su proyecto */
const ARRIVE_AFTER_HEADER = 0.25
/** Inercia con que las flores siguen al scroll (ms); más alto = más suave pero más lento */
const SMOOTHING_MS = 110

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1)
const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Curva de Bézier cuadrática: de a hacia b, inclinándose hacia el punto de control */
const bezier = (a: number, control: number, b: number, t: number) =>
  lerp(lerp(a, control, t), lerp(control, b, t), t)

interface FlightRefs {
  outer: HTMLDivElement | null
  scale: HTMLDivElement | null
  dragX: MotionValue<number>
  dragY: MotionValue<number>
}

/**
 * Flores de la Landing: stickers arrastrables que, al hacer scroll, se encogen y viajan
 * hasta posarse sobre el ícono de su proyecto en Work ([data-flower-slot]).
 */
export function FlyingFlowers() {
  const layerRef = useRef<HTMLDivElement>(null)
  const flights = useRef<Partial<Record<FlowerName, FlightRefs>>>({})
  const [atTop, setAtTop] = useState(true)
  // Orden de apilado: la última flor que se toma queda encima de las demás
  const [stack, setStack] = useState<FlowerName[]>(placements.map((p) => p.name))
  const [dragging, setDragging] = useState<FlowerName | null>(null)

  const bringToFront = (name: FlowerName) =>
    setStack((current) => [...current.filter((n) => n !== name), name])

  useEffect(() => {
    let frame = 0
    let lastTime = 0
    // Scroll suavizado: las flores lo persiguen con inercia en vez de copiar cada salto de la rueda
    let smoothScroll = window.scrollY
    // Una vez posadas, las flores quedan como íconos fijos de la página hasta que se vuelve a subir
    let docked = false

    const update = (time: number) => {
      frame = 0
      const scroll = window.scrollY
      const dt = lastTime ? Math.min(time - lastTime, 64) : 16
      lastTime = time
      smoothScroll += (scroll - smoothScroll) * (1 - Math.exp(-dt / SMOOTHING_MS))
      if (Math.abs(scroll - smoothScroll) < 0.5) smoothScroll = scroll

      const vw = document.documentElement.clientWidth
      const vh = window.innerHeight
      const u = Math.max(Math.min(vw / 1512, vh / 825), 0.4)

      // El viaje termina un poco después de que el header de Work pasa por sobre la diagonal
      const header = document.querySelector<HTMLElement>('[data-flower-trigger]')
      const diagonalTop = (Math.min(...Object.values(diagonal).map((d) => d.y)) / 825) * vh
      const headerPasses = header ? header.getBoundingClientRect().bottom + scroll - diagonalTop : vh
      const arriveAt = Math.max(headerPasses + vh * ARRIVE_AFTER_HEADER, START_AFTER + 1)

      const progress = clamp01((smoothScroll - START_AFTER) / (arriveAt - START_AFTER))
      const realProgress = clamp01((scroll - START_AFTER) / (arriveAt - START_AFTER))
      if (!docked && progress >= 1) docked = true
      else if (docked && realProgress < 1) docked = false
      const travel = easeInOut(progress)
      const shrink = easeOut(clamp01(progress * 2))

      setAtTop(scroll < START_AFTER)

      for (const { name, x, y } of placements) {
        const flight = flights.current[name]
        const slot = document.querySelector<HTMLElement>(`[data-flower-slot="${name}"]`)
        if (!flight?.outer || !flight.scale || !slot) continue

        // Al posarse, se muestra el ícono real del proyecto y se oculta la flor viajera
        flight.outer.style.visibility = docked ? 'hidden' : 'visible'
        slot.dataset.docked = String(docked)
        if (docked) continue

        const icon = slot.getBoundingClientRect()
        // Posición del ícono según el scroll suavizado, para que el destino no salte con la rueda;
        // la inercia se apaga al final del viaje para que la flor coincida exacto con su ícono.
        // Si queda fuera de pantalla, la flor apunta al borde: sale con calma y se posa ya sin verse
        const offscreen = 80
        const lag = (scroll - smoothScroll) * (1 - travel)
        const iconTop = Math.min(Math.max(icon.top + lag, -offscreen), vh + offscreen)
        const dragX = flight.dragX.get()
        const dragY = flight.dragY.get()
        const startW = flowers[name].w * u

        // Una sola curva continua: Landing → (hacia la diagonal) → ícono de su proyecto.
        // Al llegar coincide con el ícono y desde ahí se desplaza junto con la página
        const left = bezier((x / 1512) * vw + dragX, (diagonal[name].x / 1512) * vw, icon.left, travel)
        const top = bezier((y / 825) * vh + dragY, (diagonal[name].y / 825) * vh, iconTop, travel)
        const width = lerp(startW, icon.width, Math.max(shrink, travel))

        flight.outer.style.transform = `translate3d(${left - dragX}px, ${top - dragY}px, 0)`
        flight.scale.style.transform = `scale(${width / startW})`
      }

      // Sigue animando mientras el scroll suavizado no alcance al real
      if (smoothScroll !== scroll) schedule()
      else lastTime = 0
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update(performance.now())
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    document.fonts?.ready.then(schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <div ref={layerRef} className={styles.layer} aria-hidden="true">
      {placements.map(({ name }, i) => (
        <FlyingFlower
          key={name}
          name={name}
          index={i}
          zIndex={1 + stack.indexOf(name)}
          interactive={atTop}
          dragging={dragging === name}
          constraints={layerRef}
          register={(refs) => (flights.current[name] = refs)}
          onGrab={() => bringToFront(name)}
          onDragStart={() => setDragging(name)}
          onDragEnd={() => setDragging(null)}
        />
      ))}
    </div>
  )
}

interface FlyingFlowerProps {
  name: FlowerName
  index: number
  zIndex: number
  interactive: boolean
  dragging: boolean
  constraints: React.RefObject<HTMLDivElement | null>
  register: (refs: FlightRefs) => void
  onGrab: () => void
  onDragStart: () => void
  onDragEnd: () => void
}

function FlyingFlower({
  name,
  index,
  zIndex,
  interactive,
  dragging,
  constraints,
  register,
  onGrab,
  onDragStart,
  onDragEnd,
}: FlyingFlowerProps) {
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)
  const outerRef = useRef<HTMLDivElement>(null)
  const scaleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    register({ outer: outerRef.current, scale: scaleRef.current, dragX, dragY })
  }, [register, dragX, dragY])

  return (
    // Capa 1: posición calculada por el scroll
    <div ref={outerRef} className={styles.flight} style={{ zIndex }}>
      {/* Capa 2: sticker arrastrable mientras la Landing está arriba del todo */}
      <motion.div
        className={styles.sticker}
        data-interactive={interactive || undefined}
        style={{ x: dragX, y: dragY, width: `calc(${flowers[name].w} * var(--u))` }}
        drag={interactive}
        dragConstraints={constraints}
        dragMomentum={false}
        dragElastic={0.15}
        onPointerDown={onGrab}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        whileHover={interactive ? { scale: 1.05 } : undefined}
        whileDrag={{ scale: 1.12, rotate: -4 }}
      >
        {/* Capa 3: tamaño calculado por el scroll */}
        <div ref={scaleRef} className={styles.scale}>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 + index * 0.08 }}
          >
            {/* Balanceo en reposo; cada flor con su propio ritmo para que no vayan sincronizadas */}
            <div
              className={styles.sway}
              data-paused={dragging || undefined}
              style={{ animationDuration: `${5 + index * 0.7}s`, animationDelay: `-${index * 1.3}s` }}
            >
              <Flower shape={flowers[name]} />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
