import { useCallback, useState } from 'react'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import type { Project } from '@/content/types'
import { Flower } from '@/components/flowers/Flower'
import { flowerIcons } from '@/components/flowers/flowers'
import { AboutMe } from '@/sections/AboutMe/AboutMe'
import { ProjectModal } from '@/sections/ProjectModal/ProjectModal'
import { ProjectTitle } from './ProjectTitle'
import divider from '@/assets/figma/divider.svg'
import lock from '@/assets/figma/lock.svg'
import styles from './Work.module.css'

const linkedin = profile.links.find((link) => link.label === 'LinkedIn')

export function Work() {
  const [aboutOpen, setAboutOpen] = useState(false)
  const closeAbout = useCallback(() => setAboutOpen(false), [])
  const [openProject, setOpenProject] = useState<Project | null>(null)
  const closeProject = useCallback(() => setOpenProject(null), [])

  return (
    <section id="work" className={styles.work}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <a href="#inicio" className={styles.brand}>
            {profile.greeting}
          </a>
          <nav className={styles.nav}>
            <button type="button" className={styles.navButton} onClick={() => setAboutOpen(true)}>
              About me
            </button>
            <a href={`mailto:${profile.email}`}>Email</a>
            {linkedin && (
              <a href={linkedin.url} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            )}
          </nav>
        </header>
        {/* Marca dónde termina el header en el flujo (el header es sticky y no sirve para medir):
            al pasar por sobre las flores de la Landing, estas vuelan a sus proyectos */}
        <div data-flower-trigger aria-hidden="true" />

        <ul className={styles.list}>
          {projects.map((project) => (
            <li key={project.slug}>
              <ProjectRow project={project} onOpen={() => setOpenProject(project)} />
            </li>
          ))}
        </ul>
      </div>

      <AboutMe open={aboutOpen} onClose={closeAbout} />
      <ProjectModal project={openProject} onClose={closeProject} />
    </section>
  )
}

function ProjectRow({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <div className={styles.row}>
      <div className={styles.info}>
        {/* Destino de la flor que viaja desde la Landing; se muestra cuando la flor se posa */}
        <span className={styles.icon} data-flower-slot={project.icon}>
          <Flower shape={flowerIcons[project.icon]} />
        </span>
        <div>
          <h2 className={styles.title}>
            {/* El botón se extiende sobre toda la fila: cualquier parte abre el proyecto */}
            <button type="button" className={styles.open} onClick={onOpen}>
              <ProjectTitle text={project.title} />
            </button>
          </h2>
          <img src={divider} alt="" className={styles.divider} />
          <p className={styles.company}>{project.company}</p>
          <p className={styles.period}>{project.period}</p>
        </div>
      </div>

      <div className={project.cover ? styles.card : `${styles.card} ${styles.cardLocked}`}>
        {project.cover ? (
          <img src={project.cover} alt={`Vista del proyecto ${project.title}`} className={styles.cover} />
        ) : (
          <img src={lock} alt="Proyecto confidencial" className={styles.lock} />
        )}
      </div>
    </div>
  )
}
