'use client'

import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import { useInterfaceLanguage } from '@/components/interface-language'

const LANGUAGE_FLAGS = {
  en: '/flags/us.png',
  es: '/flags/es.png',
}

export function InterfaceLanguageSelector() {
  const { language, setLanguage, t } = useInterfaceLanguage()

  return (
    <label className="relative inline-flex shrink-0 items-center rounded-full border border-border bg-card focus-within:ring-3 focus-within:ring-ring/40">
      <Image
        src={LANGUAGE_FLAGS[language]}
        alt=""
        width={16}
        height={16}
        loading="eager"
        className="pointer-events-none absolute left-3 size-4 rounded-full object-cover object-left"
      />
      <span className="sr-only">{t('App language')}</span>
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value === 'es' ? 'es' : 'en')}
        className="h-9 appearance-none rounded-full bg-transparent pl-9 pr-7 text-xs font-semibold outline-none"
      >
        <option value="en" lang="en">English</option>
        <option value="es" lang="es">Español</option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 size-3 text-muted-foreground" aria-hidden="true" />
    </label>
  )
}
