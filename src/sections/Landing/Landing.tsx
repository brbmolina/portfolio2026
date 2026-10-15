import { motion, useScroll, useTransform } from 'motion/react'
import { profile } from '@/content/profile'
import { SettingsMenu } from './SettingsMenu'
import styles from './Landing.module.css'

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay },
})

/** Fracción del viewport scrolleado en que el texto termina de desaparecer */
const FADE_OUT_BY = 0.35

export function Landing() {
  const { scrollY } = useScroll()
  // El texto queda fijo detrás de Work y se desvanece rápido al principio,
  // para que casi no se vea cuando Work llega
  const opacity = useTransform(scrollY, (y) => {
    const progress = Math.min(y / (window.innerHeight * FADE_OUT_BY), 1)
    return (1 - progress) ** 2
  })

  return (
    <section id="inicio" className={styles.landing}>
      <div className={styles.settings}>
        <SettingsMenu />
      </div>

      <motion.div className={styles.text} style={{ opacity }}>
        <motion.h1 className={styles.greeting} {...fadeUp(0)}>
          {profile.greeting}
        </motion.h1>
        <motion.p className={styles.role} {...fadeUp(0.1)}>
          {profile.role}
        </motion.p>
        <motion.p className={styles.location} {...fadeUp(0.2)}>
          {profile.location}
        </motion.p>
      </motion.div>
    </section>
  )
}
