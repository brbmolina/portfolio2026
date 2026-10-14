import { Section } from '@/components/ui/Section'
import { profile } from '@/content/profile'
import styles from './Contact.module.css'

export function Contact() {
  return (
    <Section id="contacto" title="Contacto" intro="¿Tienes un proyecto en mente? Escríbeme.">
      <a className={styles.email} href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
      <ul className={styles.links}>
        {profile.links.map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noreferrer">
              {link.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}
