import { Fragment, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { Project, TextSpan } from '@/content/types'
import { useModal } from '@/components/modal/useModal'
import { useLanguage } from '@/i18n/language'
import { projectText } from '@/content/projects'
import closeIcon from '@/assets/figma/close-round.svg'
import lock from '@/assets/figma/lock.svg'
import { ProjectVideo } from './ProjectVideo'
import styles from './ProjectModal.module.css'

interface Props {
  project: Project | null
  onClose: () => void
}

/** Panel de detalle de un proyecto que sube desde abajo (frame Figma 58:454) */
export function ProjectModal({ project, onClose }: Props) {
  const closeRef = useModal(project !== null, onClose)
  const { lang, t } = useLanguage()
  const text = project && projectText(project, lang)

  // Portal al body para quedar sobre todas las capas
  return createPortal(
    <AnimatePresence>
      {project && text && (
        <motion.div
          className={styles.backdrop}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className={styles.sheet}
            onClick={(event) => event.stopPropagation()}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className={styles.header}>
              <div>
                <h2 id="project-modal-title" className={styles.title}>
                  {text.title}
                </h2>
                <p className={styles.company}>{text.company}</p>
                <p className={styles.period}>{text.period}</p>
              </div>
              <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
                <img src={closeIcon} alt={t.close} />
              </button>
            </header>

            <div className={project.cover ? styles.hero : `${styles.hero} ${styles.heroLocked}`}>
              {project.cover ? (
                <img src={project.cover} alt={t.projectView(text.title)} className={styles.cover} />
              ) : (
                <img src={lock} alt={t.confidential} className={styles.lock} />
              )}
            </div>

            {/* Contenido del caso: texto, imágenes y videos en el orden de su index.md */}
            {text.blocks.length > 0 ? (
              text.blocks.map((block, i) =>
                block.type === 'image' ? (
                  <img key={i} src={block.src} alt={block.alt} className={styles.image} loading="lazy" />
                ) : block.type === 'video' ? (
                  <ProjectVideo key={i} src={block.src} alt={block.alt} />
                ) : (
                  <p key={i} className={styles.text}>
                    <Spans spans={block.spans} />
                  </p>
                ),
              )
            ) : (
              // Aún sin contenido: se reserva el espacio
              <div className={styles.placeholder} />
            )}
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** Texto con **negrita**, *cursiva* y enlaces */
function Spans({ spans }: { spans: TextSpan[] }) {
  return spans.map((span, i) => {
    let node: ReactNode = span.text
    if (span.bold) node = <strong>{node}</strong>
    if (span.italic) node = <em>{node}</em>
    if (span.href) {
      node = (
        <a href={span.href} target="_blank" rel="noreferrer" className={styles.link}>
          {node}
        </a>
      )
    }
    return <Fragment key={i}>{node}</Fragment>
  })
}
