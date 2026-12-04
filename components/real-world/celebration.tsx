'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { Award, Check, Flame } from 'lucide-react'
import { cta } from '@/components/cta'
import { ProgressBar } from '@/components/progress-bar'
import { SavedMissionProof } from '@/components/real-world/mission-reflection'
import { PartnerCoupon } from '@/components/real-world/partner-coupon'
import { ScreenBody, ScreenFooter, ScreenHeader } from '@/components/screen'
import { getMissionScenario, type Mission, type MissionVenue } from '@/lib/data'
import { getLevelInfo } from '@/lib/journey'
import type { MissionProof } from '@/lib/mission-proof'
import type { ActivityResult } from '@/lib/progress'
import { cn } from '@/lib/utils'

const CONFETTI_COLORS = ['bg-primary', 'bg-real', 'bg-xp']

const CONFETTI = Array.from({ length: 30 }, (_, index) => ({
  left: (index * 37 + 11) % 100,
  delay: (index % 6) * 0.08,
  duration: 1.7 + (index % 5) * 0.25,
  drift: ((index % 9) - 4) * 16,
  spin: 360 + (index % 4) * 180,
  color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
}))

function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {CONFETTI.map((piece, index) => (
        <span
          key={index}
          className={cn('confetti-piece', piece.color)}
          style={
            {
              left: `${piece.left}%`,
              '--delay': `${piece.delay}s`,
              '--dur': `${piece.duration}s`,
              '--drift': `${piece.drift}px`,
              '--spin': `${piece.spin}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

export function Celebration({ mission, venue, outcome, proof }: {
  mission: Mission; venue: MissionVenue; outcome: ActivityResult; proof?: MissionProof
}) {
  const { t } = useInterfaceLanguage()
  const before = getLevelInfo(outcome.xpBefore)
  const after = getLevelInfo(outcome.xpAfter)
  const leveledUp = after.current.id > before.current.id
  const { title, partner } = getMissionScenario(mission, venue)

  return (
    <>
      <Confetti />
      <ScreenHeader title="Mission complete" subtitle={title} />

      <ScreenBody className="space-y-4">
        <div role="status" className="flex flex-col items-center pt-2 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary duration-500 animate-in zoom-in-50">
            <Check className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-[28px] font-bold leading-tight tracking-tight">{t('You did it.')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {partner
              ? t('You completed your visit at {partner}.', { partner: partner.name })
              : t('{mission} is done, out in the real world.', { mission: t(mission.title) })}
          </p>
        </div>

        {partner && <PartnerCoupon partner={partner} />}

        {outcome.xpGained > 0 && (
          <div className="rounded-3xl bg-xp-soft p-6 text-center duration-500 animate-in fade-in zoom-in-95">
            <p className="text-5xl font-bold tracking-tight text-xp">+{outcome.xpGained}</p>
            <p className="mt-1 text-sm font-semibold text-xp">{t('XP earned')}</p>
          </div>
        )}

        {proof && <SavedMissionProof missionId={mission.id} proof={proof} />}

        <section aria-label={t('Level progress')} className="rounded-3xl border border-border/70 bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">
              {t('Level {level} · {name}', { level: after.current.id, name: t(after.current.name) })}
            </p>
            <p className="text-sm font-semibold text-xp">{outcome.xpAfter} XP</p>
          </div>
          <ProgressBar
            value={after.percent}
            from={leveledUp ? 0 : before.percent}
            label={t('Level progress')}
            className="mt-3"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            {after.next
              ? `${t('{xp} XP to Level {level}', { xp: after.toNext, level: after.next.id })} · ${t(after.next.name)}`
              : t('Top level reached')}
          </p>
        </section>

        {leveledUp && (
          <section className="flex items-center gap-3 rounded-3xl bg-secondary p-4 duration-500 animate-in fade-in slide-in-from-bottom-2">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Award className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{t('Level up! Level {level} unlocked', { level: after.current.id })}</p>
              <p className="text-xs text-secondary-foreground">
                {t('New badge: {badge}', { badge: t(after.current.badge) })}
              </p>
            </div>
          </section>
        )}

        <div className="flex items-center gap-3 rounded-3xl bg-real-soft p-4">
          <Flame className="size-5 shrink-0 text-real" aria-hidden="true" />
          <p className="text-sm font-semibold text-real-ink">
          {t('{days}-day streak', { days: outcome.streak })}{outcome.streakIncreased ? t(' · extended today') : ''}
          </p>
        </div>
      </ScreenBody>

      <ScreenFooter>
        <Link href={partner ? '/coupons' : '/roadmap'} className={cta('primary')}>
          {partner ? t('View my coupons') : t('See Updated Roadmap')}
        </Link>
        <Link href={partner ? '/roadmap' : '/'} className={cta('outline')}>
          {partner ? t('See Updated Roadmap') : t('Back to Home')}
        </Link>
      </ScreenFooter>
    </>
  )
}
