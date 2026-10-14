import type { Param, ParamSchema, ParamValue } from './types'
import styles from './ControlPanel.module.css'

interface Props {
  schema: ParamSchema
  values: Record<string, ParamValue>
  onChange: (key: string, value: ParamValue) => void
  onReset: () => void
}

export function ControlPanel({ schema, values, onChange, onReset }: Props) {
  return (
    <form className={styles.panel} onSubmit={(e) => e.preventDefault()}>
      {Object.entries(schema).map(([key, param]) => (
        <Control
          key={key}
          id={`param-${key}`}
          param={param}
          value={values[key]}
          onChange={(value) => onChange(key, value)}
        />
      ))}
      <button type="button" className={styles.reset} onClick={onReset}>
        Restablecer
      </button>
    </form>
  )
}

interface ControlProps {
  id: string
  param: Param
  value: ParamValue
  onChange: (value: ParamValue) => void
}

function Control({ id, param, value, onChange }: ControlProps) {
  switch (param.kind) {
    case 'range':
      return (
        <label className={styles.row} htmlFor={id}>
          <span className={styles.label}>
            {param.label}
            <output htmlFor={id}>{String(value)}</output>
          </span>
          <input
            id={id}
            type="range"
            min={param.min}
            max={param.max}
            step={param.step ?? 1}
            value={Number(value)}
            onChange={(e) => onChange(e.target.valueAsNumber)}
          />
        </label>
      )
    case 'toggle':
      return (
        <label className={`${styles.row} ${styles.inline}`} htmlFor={id}>
          <input
            id={id}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span className={styles.label}>{param.label}</span>
        </label>
      )
    case 'color':
      return (
        <label className={`${styles.row} ${styles.inline}`} htmlFor={id}>
          <input id={id} type="color" value={String(value)} onChange={(e) => onChange(e.target.value)} />
          <span className={styles.label}>{param.label}</span>
        </label>
      )
    case 'select':
      return (
        <label className={styles.row} htmlFor={id}>
          <span className={styles.label}>{param.label}</span>
          <select id={id} value={String(value)} onChange={(e) => onChange(e.target.value)}>
            {param.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      )
  }
}
