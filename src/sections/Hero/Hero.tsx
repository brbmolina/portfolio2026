import { motion } from 'motion/react'
import { profile } from '@/content/profile'
import styles from './Hero.module.css'

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
})

export function Hero() {
  return (
    <section className={styles.hero}>
      <motion.p className={styles.role} {...fadeUp(0)}>
        {profile.role}
      </motion.p>
      <motion.h1 className={styles.name} {...fadeUp(0.1)}>
        {profile.name}
      </motion.h1>
      <motion.p className={styles.tagline} {...fadeUp(0.2)}>
        {profile.tagline}
      </motion.p>
      <motion.p className={styles.about} {...fadeUp(0.3)}>
        {profile.about}
      </motion.p>
    </section>
  )
}
