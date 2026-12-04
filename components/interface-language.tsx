'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { spanish } from '@/lib/i18n/es'
import { simplifiedChinese } from '@/lib/i18n/zh-hans'

export const INTERFACE_LANGUAGES = {
  en: { label: 'English', flag: '/flags/us.png' },
  es: { label: 'Español', flag: '/flags/es.png' },
  'zh-Hans': { label: '简体中文', flag: '/flags/cn.png' },
} as const

export type InterfaceLanguage = keyof typeof INTERFACE_LANGUAGES
type Values = Record<string, string | number>

const dictionaries: Partial<Record<InterfaceLanguage, Readonly<Record<string, string>>>> = {
  es: spanish,
  'zh-Hans': simplifiedChinese,
}

export function isInterfaceLanguage(value: string | null): value is InterfaceLanguage {
  return value !== null && Object.hasOwn(INTERFACE_LANGUAGES, value)
}

function translate(language: InterfaceLanguage, message: string, values?: Values) {
  const dictionary = dictionaries[language]
  const template = dictionary && Object.hasOwn(dictionary, message) ? dictionary[message] : message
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
      const savedLanguage = window.localStorage.getItem(STORAGE_KEY)
      if (isInterfaceLanguage(savedLanguage)) setLanguage(savedLanguage)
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
