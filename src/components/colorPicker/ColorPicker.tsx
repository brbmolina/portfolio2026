import { useEffect, useState, type KeyboardEvent, type PointerEvent } from 'react'
import hueTrack from '@/assets/figma/hue-track.png'
import { clamp, hexToRgb, hsvToRgb, rgbToHex, rgbToHsv, type Hsv, type Rgb } from './color'
import styles from './ColorPicker.module.css'

interface Props {
  /** Color en hexadecimal, ej. "#E89623" */
  value: string
  onChange: (hex: string) => void
}

/** Selector de color (frame Figma 84:1030): área de saturación/brillo, barra de tono y campos Hex/RGB */
export function ColorPicker({ value, onChange }: Props) {
  // Se guarda en HSV para no perder el tono cuando el color llega a gris, blanco o negro
  const [hsv, setHsv] = useState<Hsv>(() => rgbToHsv(hexToRgb(value) ?? { r: 0, g: 0, b: 0 }))
  const rgb = hsvToRgb(hsv)
  const hex = rgbToHex(rgb)

  // Si el color cambia desde afuera, se sincroniza
  useEffect(() => {
    if (value.toUpperCase() !== hex) {
      const next = hexToRgb(value)
      if (next) setHsv(rgbToHsv(next))
    }
  }, [value])

  const update = (next: Hsv) => {
    setHsv(next)
    onChange(rgbToHex(hsvToRgb(next)))
  }

  // Un color sin saturación (gris) no tiene tono: se conserva el anterior
  const fromRgb = (next: Rgb) => {
    const converted = rgbToHsv(next)
    update(converted.s ? converted : { ...converted, h: hsv.h })
  }

  return (
    <div className={styles.picker}>
      <SaturationArea hsv={hsv} color={hex} onChange={update} />
      <HueSlider hsv={hsv} color={hex} onChange={update} />

      <div className={styles.fields}>
        <Field
          label="Hex"
          wide
          value={hex}
          parse={(text) => hexToRgb(text)}
          onCommit={fromRgb}
        />
        {(['r', 'g', 'b'] as const).map((channel) => (
          <Field
            key={channel}
            label={channel.toUpperCase()}
            value={String(rgb[channel])}
            inputMode="numeric"
            parse={(text) => {
              const n = Number(text)
              return text.trim() !== '' && Number.isInteger(n) ? { ...rgb, [channel]: clamp(n, 0, 255) } : null
            }}
            onCommit={fromRgb}
          />
        ))}
      </div>
    </div>
  )
}

/** Arrastre con captura del puntero; entrega la posición relativa (0–1) dentro del elemento */
function usePointerDrag(onMove: (x: number, y: number) => void) {
  const handle = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    onMove(clamp((event.clientX - rect.left) / rect.width, 0, 1), clamp((event.clientY - rect.top) / rect.height, 0, 1))
  }
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      handle(event)
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) handle(event)
    },
  }
}

interface ControlProps {
  hsv: Hsv
  color: string
  onChange: (hsv: Hsv) => void
}

function SaturationArea({ hsv, color, onChange }: ControlProps) {
  const drag = usePointerDrag((x, y) => onChange({ ...hsv, s: x, v: 1 - y }))

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 0.1 : 0.01
    const moves: Record<string, Partial<Hsv>> = {
      ArrowLeft: { s: hsv.s - step },
      ArrowRight: { s: hsv.s + step },
      ArrowUp: { v: hsv.v + step },
      ArrowDown: { v: hsv.v - step },
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    const next = { ...hsv, ...move }
    onChange({ ...next, s: clamp(next.s, 0, 1), v: clamp(next.v, 0, 1) })
  }

  return (
    <div
      className={styles.area}
      style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
      role="slider"
      tabIndex={0}
      aria-label="Saturación y brillo"
      aria-valuetext={`Saturación ${Math.round(hsv.s * 100)}%, brillo ${Math.round(hsv.v * 100)}%`}
      onKeyDown={onKeyDown}
      {...drag}
    >
      <span
        className={styles.thumb}
        style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, ['--thumb-color' as string]: color }}
      />
    </div>
  )
}

function HueSlider({ hsv, color, onChange }: ControlProps) {
  const drag = usePointerDrag((x) => onChange({ ...hsv, h: x * 359.9 }))

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 10 : 1
    const delta = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step }[event.key]
    if (delta === undefined) return
    event.preventDefault()
    onChange({ ...hsv, h: clamp(hsv.h + delta, 0, 359.9) })
  }

  return (
    <div
      className={styles.hue}
      role="slider"
      tabIndex={0}
      aria-label="Tono"
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round(hsv.h)}
      onKeyDown={onKeyDown}
      {...drag}
    >
      <img src={hueTrack} alt="" className={styles.hueTrack} draggable={false} />
      <span className={styles.thumb} style={{ left: `${(hsv.h / 360) * 100}%`, top: '50%', ['--thumb-color' as string]: color }} />
    </div>
  )
}

interface FieldProps {
  label: string
  value: string
  wide?: boolean
  inputMode?: 'numeric'
  parse: (text: string) => Rgb | null
  onCommit: (rgb: Rgb) => void
}

/** Campo editable: se aplica al presionar Enter o salir del campo; si no es válido, vuelve al valor actual */
function Field({ label, value, wide, inputMode, parse, onCommit }: FieldProps) {
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    if (draft === null) return
    const parsed = parse(draft)
    if (parsed) onCommit(parsed)
    setDraft(null)
  }

  return (
    <label className={wide ? `${styles.field} ${styles.fieldWide}` : styles.field}>
      <span className={styles.label}>{label}</span>
      <input
        className={styles.input}
        value={draft ?? value}
        inputMode={inputMode}
        spellCheck={false}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit()
          if (event.key === 'Escape' && draft !== null) {
            event.stopPropagation()
            setDraft(null)
          }
        }}
      />
    </label>
  )
}
