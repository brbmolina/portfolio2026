import { createContext, useContext } from 'react'
import { strings, type Strings } from './strings'

export const LANGUAGES = ['es', 'en'] as const
export type Lang = (typeof LANGUAGES)[number]

/** Un valor en cada idioma, ej. { es: 'Arte', en: 'Art' } */
export type Localized<T> = Record<Lang, T>

const STORAGE_KEY = 'lang'

/** Idioma inicial: el que eligió el visitante antes o, si no, el de su navegador (español o inglés) */
export function initialLanguage(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'es' || saved === 'en') return saved
  } catch {
    // localStorage bloqueado (modo privado estricto): se usa el navegador
  }
  return navigator.languages.some((code) => code.toLowerCase().startsWith('es')) ? 'es' : 'en'
}

export function saveLanguage(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // sin localStorage la elección dura solo esta visita
  }
}

interface LanguageContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  /** Textos de la interfaz en el idioma actual */
  t: Strings
}

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: strings.en,
})

export const useLanguage = () => useContext(LanguageContext)
