import { Link } from 'react-router'
import { Section } from '@/components/ui/Section'
import { projects } from '@/content/projects'
import styles from './Projects.module.css'

export function Projects() {
  return (
    <Section id="proyectos" title="Proyectos" intro="Una selección de trabajos recientes.">
      <ul className={styles.grid}>
        {projects.map((project) => (
          <li key={project.slug}>
            <Link to={`/proyectos/${project.slug}`} className={styles.card}>
              <span className={styles.year}>{project.year}</span>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <ul className={styles.tags}>
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}
