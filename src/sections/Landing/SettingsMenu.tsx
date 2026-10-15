import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ColorPicker } from '@/components/colorPicker/ColorPicker'
import { FLOWER_BASE_COLOR, textColorFor, tintFor, tintToFilter } from '@/components/flowers/flowerTint'
import settingsIcon from '@/assets/figma/settings.svg'
import settingsActiveIcon from '@/assets/figma/settings-active.svg'
import styles from './SettingsMenu.module.css'

/**
 * Botón de ajustes de la Landing con su selector de color (frame Figma 84:852).
 * El color elegido pasa a ser el tono principal de las flores (--flower-filter) y el color de
 * hover de About me (--picked-text-color). Solo vive mientras la página está abierta.
 */
export function SettingsMenu() {
  const [open, setOpen] = useState(false)
  const [color, setColor] = useState(FLOWER_BASE_COLOR)
  const [position, setPosition] = useState({ top: 0, right: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [])

  // Recolorea todas las flores (Landing y Work): el color principal pasa a ser el elegido
  // y el resto de sus colores cambia en la misma relación
  useEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--flower-filter', tintToFilter(tintFor(color)))
    root.setProperty('--picked-text-color', textColorFor(color))
  }, [color])

  // El panel se abre bajo el botón, alineado a su borde derecho (16px abajo, 12px más a la derecha)
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const rect = buttonRef.current?.getBoundingClientRect()
      if (!rect) return
      const vw = document.documentElement.clientWidth
      setPosition({ top: rect.bottom + 16, right: Math.max(vw - rect.right - 12, 8) })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open])

  // Se cierra con Escape, al hacer clic fuera o al empezar a hacer scroll
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        buttonRef.current?.focus()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) close()
    }
    const startScroll = window.scrollY
    const onScroll = () => {
      if (Math.abs(window.scrollY - startScroll) > 10) close()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [open, close])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-label="Elegir color"
        aria-expanded={open}
        aria-controls="settings-color-picker"
        onClick={() => setOpen((current) => !current)}
      >
        <img src={open ? settingsActiveIcon : settingsIcon} alt="" />
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              id="settings-color-picker"
              role="dialog"
              aria-label="Selector de color"
              className={styles.panel}
              style={{ top: position.top, right: position.right }}
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <ColorPicker value={color} onChange={setColor} />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
