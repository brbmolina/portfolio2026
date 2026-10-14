import { profile } from '@/content/profile'
import styles from './Layout.module.css'

export function Footer() {
  return (
    <footer className={styles.footer}>
      © {new Date().getFullYear()} {profile.name}
    </footer>
  )
}
