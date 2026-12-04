'use client'

import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import { INTERFACE_LANGUAGES, isInterfaceLanguage, useInterfaceLanguage } from '@/components/interface-language'

export function InterfaceLanguageSelector() {
  const { language, setLanguage, t } = useInterfaceLanguage()

  return (
    <label className="relative inline-flex shrink-0 items-center rounded-full border border-border bg-card focus-within:ring-3 focus-within:ring-ring/40">
      <Image
        src={INTERFACE_LANGUAGES[language].flag}
        alt=""
        width={16}
        height={16}
        loading="eager"
        className="pointer-events-none absolute left-3 size-4 rounded-full object-cover object-left"
      />
      <span className="sr-only">{t('App language')}</span>
      <select
        value={language}
        onChange={(event) => {
          const selected = event.target.value
          if (isInterfaceLanguage(selected)) setLanguage(selected)
        }}
        className="h-9 appearance-none rounded-full bg-transparent pl-9 pr-7 text-xs font-semibold outline-none"
      >
        {Object.entries(INTERFACE_LANGUAGES).map(([code, { label }]) => (
          <option key={code} value={code} lang={code}>{label}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 size-3 text-muted-foreground" aria-hidden="true" />
    </label>
  )
}
