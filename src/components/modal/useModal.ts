import { useEffect, useRef } from 'react'

/**
 * Comportamiento común de los modales: bloquea el scroll de la página, cierra con Escape,
 * pone el foco en el botón de cerrar y lo devuelve al elemento que abrió el modal.
 */
export function useModal(open: boolean, onClose: () => void) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // Sin scroll: el modal aún está entrando animado y el navegador intentaría seguir el foco
    closeRef.current?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus({ preventScroll: true })
    }
  }, [open, onClose])

  return closeRef
}
