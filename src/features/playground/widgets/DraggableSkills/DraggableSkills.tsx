import { useRef } from 'react'
import { motion } from 'motion/react'
import { profile } from '@/content/profile'
import type { ParamValues } from '../../types'
import type { schema } from './schema'
import styles from './DraggableSkills.module.css'

interface Props {
  params: ParamValues<typeof schema>
}

export function DraggableSkills({ params }: Props) {
  const areaRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={areaRef} className={styles.area}>
      {profile.skills.map((skill, i) => (
        <motion.div
          key={skill}
          className={styles.chip}
          style={{ background: params.accent, rotate: ((i % 5) - 2) * 3 }}
          drag
          dragConstraints={areaRef}
          dragElastic={0.2}
          dragSnapToOrigin={params.snapBack}
          dragTransition={{ bounceStiffness: params.stiffness, bounceDamping: params.damping }}
          whileHover={{ scale: 1.05 }}
          whileDrag={{ scale: 1.12, zIndex: 1 }}
        >
          {skill}
        </motion.div>
      ))}
    </div>
  )
}
