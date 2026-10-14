import { Hero } from '@/sections/Hero/Hero'
import { Projects } from '@/sections/Projects/Projects'
import { Playground } from '@/sections/Playground/Playground'
import { Contact } from '@/sections/Contact/Contact'

export function HomePage() {
  return (
    <>
      <Hero />
      <Projects />
      <Playground />
      <Contact />
    </>
  )
}
