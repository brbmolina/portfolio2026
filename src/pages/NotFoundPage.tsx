import { Link } from 'react-router'
import styles from './Page.module.css'

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <h1>404</h1>
      <p className={styles.lead}>Esta página no existe.</p>
      <Link to="/" className={styles.back}>
        ← Ir al inicio
      </Link>
    </div>
  )
}
