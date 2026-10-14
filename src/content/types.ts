export interface Profile {
  name: string
  role: string
  tagline: string
  about: string
  email: string
  links: { label: string; url: string }[]
  skills: string[]
}

export interface Project {
  slug: string
  title: string
  summary: string
  description: string
  year: number
  tags: string[]
  links?: { demo?: string; repo?: string }
}
