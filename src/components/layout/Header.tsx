import { Link } from 'react-router'
import { profile } from '@/content/profile'
import styles from './Layout.module.css'

const navLinks = [
  { to: '/#proyectos', label: 'Proyectos' },
  { to: '/#playground', label: 'Playground' },
  { to: '/#contacto', label: 'Contacto' },
]

export function Header() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        {profile.name}
      </Link>
      <nav className={styles.nav}>
        {navLinks.map((link) => (
          <Link key={link.to} to={link.to}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
