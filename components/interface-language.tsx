'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { spanish } from '@/lib/i18n/es'

export type InterfaceLanguage = 'en' | 'es'
type Values = Record<string, string | number>

function translate(language: InterfaceLanguage, message: string, values?: Values) {
  const template = language === 'es' && Object.hasOwn(spanish, message) ? spanish[message] : message
  return values ? template.replace(/\{(\w+)\}/g, (placeholder, key: string) => String(values[key] ?? placeholder)) : template
}

const LanguageContext = createContext({
  language: 'en' as InterfaceLanguage,
  setLanguage: (_language: InterfaceLanguage) => {},
  t: (message: string, values?: Values) => translate('en', message, values),
})

const STORAGE_KEY = 'lingohunt.interface-language'

export function InterfaceLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<InterfaceLanguage>('en')

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === 'es') setLanguage('es')
    } catch {
      // The language can still be changed for the current session.
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const value = useMemo(() => ({
    language,
    setLanguage(nextLanguage: InterfaceLanguage) {
      setLanguage(nextLanguage)
      try {
        window.localStorage.setItem(STORAGE_KEY, nextLanguage)
      } catch {
        // The selection remains in memory when storage is unavailable.
      }
    },
    t: (message: string, values?: Values) => translate(language, message, values),
  }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useInterfaceLanguage() {
  return useContext(LanguageContext)
}

export function InterfaceText({ children }: { children: string }) {
  const { t } = useInterfaceLanguage()
  return t(children)
}
