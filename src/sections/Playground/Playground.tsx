import { useState } from 'react'
import { Section } from '@/components/ui/Section'
import { widgets } from '@/features/playground/registry'
import { WidgetStage } from '@/features/playground/WidgetStage'
import styles from './Playground.module.css'

export function Playground() {
  const [activeId, setActiveId] = useState(widgets[0].id)
  const active = widgets.find((w) => w.id === activeId) ?? widgets[0]

  return (
    <Section
      id="playground"
      title="Playground"
      intro="Experimentos interactivos: arrastra, mueve el cursor y juega con los parámetros."
    >
      <div role="tablist" className={styles.tabs}>
        {widgets.map((widget) => (
          <button
            key={widget.id}
            role="tab"
            aria-selected={widget.id === active.id}
            className={styles.tab}
            onClick={() => setActiveId(widget.id)}
          >
            {widget.title}
          </button>
        ))}
      </div>
      {/* key: reinicia los parámetros al cambiar de widget */}
      <WidgetStage key={active.id} widget={active} />
    </Section>
  )
}
