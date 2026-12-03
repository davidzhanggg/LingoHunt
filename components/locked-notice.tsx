'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import Link from 'next/link'
import { Lock } from 'lucide-react'
import { cta } from '@/components/cta'
import { ScreenBody, ScreenFooter, ScreenHeader } from '@/components/screen'
import { getLevel, type Mission } from '@/lib/data'

export function LockedNotice({ mission, xp }: { mission: Mission; xp: number }) {
  const { t } = useInterfaceLanguage()
  const level = getLevel(mission.levelId)

  return (
    <>
      <ScreenHeader title={mission.title} subtitle={t('Locked mission')} backHref="/missions" />
      <ScreenBody className="flex flex-col items-center justify-center text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Lock className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight">{t('Locked for now.')}</h1>
        <p className="mt-2 max-w-[28ch] text-pretty text-sm leading-relaxed text-muted-foreground">
          {t('Reach Level {level} · {name} at {required} XP to unlock this mission. You need {remaining} more XP.', {
            level: level.id,
            name: t(level.name),
            required: level.xpRequired,
            remaining: Math.max(0, level.xpRequired - xp),
          })}
        </p>
      </ScreenBody>
      <ScreenFooter>
        <Link href="/roadmap" className={cta('primary')}>
          {t('See your roadmap')}
        </Link>
        <Link href="/missions" className={cta('outline')}>
          {t('Back to missions')}
        </Link>
      </ScreenFooter>
    </>
  )
}
