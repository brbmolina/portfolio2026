import { Link, useParams } from 'react-router'
import { projects } from '@/content/projects'
import { NotFoundPage } from './NotFoundPage'
import styles from './Page.module.css'

export function ProjectPage() {
  const { slug } = useParams()
  const project = projects.find((p) => p.slug === slug)

  if (!project) return <NotFoundPage />

  return (
    <article className={styles.page}>
      <Link to="/#proyectos" className={styles.back}>
        ← Volver a proyectos
      </Link>
      <p className={styles.meta}>
        {project.year} · {project.tags.join(' · ')}
      </p>
      <h1>{project.title}</h1>
      <p className={styles.lead}>{project.summary}</p>
      <p>{project.description}</p>
      {project.links && (
        <div className={styles.links}>
          {project.links.demo && (
            <a href={project.links.demo} target="_blank" rel="noreferrer">
              Ver demo ↗
            </a>
          )}
          {project.links.repo && (
            <a href={project.links.repo} target="_blank" rel="noreferrer">
              Código ↗
            </a>
          )}
        </div>
      )}
    </article>
  )
}
