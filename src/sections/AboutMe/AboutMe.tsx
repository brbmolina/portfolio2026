import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { profile } from '@/content/profile'
import { useModal } from '@/components/modal/useModal'
import { useLanguage } from '@/i18n/language'
import photo from '@/assets/figma/about-photo.png'
import closeIcon from '@/assets/figma/close-about.svg'
import styles from './AboutMe.module.css'

interface Props {
  open: boolean
  onClose: () => void
}

/** Modal "About me" / "Sobre mí" que se abre desde el menú de la home */
export function AboutMe({ open, onClose }: Props) {
  const closeRef = useModal(open, onClose)
  const { lang, t } = useLanguage()

  // Portal al body para quedar sobre todas las capas
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.backdrop}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-me-title"
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className={styles.header}>
              <h2 id="about-me-title" className={styles.title}>
                {t.aboutMe}
              </h2>
              <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
                <img src={closeIcon} alt={t.close} />
              </button>
            </header>

            <div className={styles.content}>
              <img src={photo} alt={t.photoOf(profile.name)} className={styles.photo} />
              <div className={styles.bio}>
                {profile.about[lang].map((block) => (
                  <p key={block}>{withItalics(block)}</p>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** Pone en cursiva el texto entre asteriscos: *así* */
function withItalics(text: string) {
  return text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))
}
