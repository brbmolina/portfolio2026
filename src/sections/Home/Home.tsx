import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { CARD_COLORS, CATEGORIES, type CategoryId } from '@/content/categories'
import type { Project } from '@/content/types'
import { AboutMe } from '@/sections/AboutMe/AboutMe'
import { ProjectModal } from '@/sections/ProjectModal/ProjectModal'
import logo from '@/assets/figma/logo-barbs.svg'
import lock from '@/assets/figma/lock.svg'
import styles from './Home.module.css'

const linkedin = profile.links.find((link) => link.label === 'LinkedIn')

/** Home: presentación, pestañas por categoría y grilla de proyectos (frame Figma 116:373) */
export function Home() {
  const [category, setCategory] = useState<CategoryId>('product-design')
  const [aboutOpen, setAboutOpen] = useState(false)
  const [openProject, setOpenProject] = useState<Project | null>(null)
  const closeAbout = useCallback(() => setAboutOpen(false), [])
  const closeProject = useCallback(() => setOpenProject(null), [])

  const visible = projects.filter((project) => project.categories.includes(category))

  return (
    <div className={styles.home}>
      <header className={styles.header}>
        <h1 className={styles.logo}>
          <img src={logo} alt={`barbs — ${profile.name}`} />
        </h1>
        <nav className={styles.nav}>
          <button type="button" className={styles.navLink} onClick={() => setAboutOpen(true)}>
            About me
          </button>
          {linkedin && (
            <a href={linkedin.url} target="_blank" rel="noreferrer" className={styles.navLink}>
              LinkedIn
            </a>
          )}
          {/* CV: el destino se define más adelante */}
          <button type="button" className={styles.navLink}>
            CV
          </button>
        </nav>
      </header>

      <div className={styles.intro}>
        {profile.intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className={styles.tabs} role="group" aria-label="Categorías de proyectos">
        {CATEGORIES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={styles.tab}
            aria-pressed={category === id}
            onClick={() => setCategory(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* El reacomodo animado solo corre al cambiar de pestaña, no ante otros cambios de tamaño */}
      <motion.ul className={styles.grid} layout layoutDependency={category}>
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project, i) => (
            <motion.li
              key={project.slug}
              layout
              layoutDependency={category}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProjectCard
                project={project}
                color={project.color ?? CARD_COLORS[i % CARD_COLORS.length]}
                onOpen={() => setOpenProject(project)}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {visible.length === 0 && <p className={styles.empty}>Pronto habrá proyectos en esta categoría.</p>}

      <AboutMe open={aboutOpen} onClose={closeAbout} />
      <ProjectModal project={openProject} onClose={closeProject} />
    </div>
  )
}

interface CardProps {
  project: Project
  color: string
  onOpen: () => void
}

/** Tarjeta de proyecto: la imagen llena la tarjeta; el título aparece al hacer hover */
function ProjectCard({ project, color, onOpen }: CardProps) {
  return (
    <button
      type="button"
      className={styles.card}
      style={{ backgroundColor: color }}
      aria-label={`${project.title} — ${project.company}, ${project.period}`}
      onClick={onOpen}
    >
      {project.cover ? (
        <img src={project.cover} alt="" className={styles.cover} />
      ) : (
        <img src={lock} alt="" className={styles.lock} />
      )}

      {/* Al hacer hover: franja oscura difuminada con el título y la empresa (frame Figma 116:412) */}
      <span className={styles.caption} aria-hidden="true">
        <span className={styles.captionTitle}>{project.title}</span>
        <span className={styles.captionCompany}>{project.company}</span>
      </span>
    </button>
  )
}
