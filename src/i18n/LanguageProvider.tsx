import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { initialLanguage, LanguageContext, saveLanguage, type Lang } from './language'
import { strings } from './strings'

/** Guarda el idioma elegido y mantiene al día el lang, el título y la descripción de la página */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLanguage)
  const t = strings[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.pageTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.pageDescription)
  }, [lang, t])

  const value = useMemo(
    () => ({
      lang,
      t,
      setLang: (next: Lang) => {
        setLangState(next)
        saveLanguage(next)
      },
    }),
    [lang, t],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
