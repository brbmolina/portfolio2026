import type { AnyWidget } from './types'
import { useParamState } from './useParamState'
import { ControlPanel } from './ControlPanel'
import styles from './WidgetStage.module.css'

export function WidgetStage({ widget }: { widget: AnyWidget }) {
  const { values, set, reset } = useParamState(widget.schema)
  const { Component } = widget

  return (
    <div className={styles.stage}>
      <div className={styles.canvas}>
        <Component params={values} />
      </div>
      <aside className={styles.sidebar}>
        <p className={styles.description}>{widget.description}</p>
        <ControlPanel schema={widget.schema} values={values} onChange={set} onReset={reset} />
      </aside>
    </div>
  )
}
