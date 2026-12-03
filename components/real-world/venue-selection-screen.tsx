'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import Link from 'next/link'
import { ArrowRight, MapPin, Store } from 'lucide-react'
import { LockedNotice } from '@/components/locked-notice'
import { ScreenBody, ScreenHeader } from '@/components/screen'
import { ScreenSkeleton } from '@/components/skeleton'
import { getMission, getMissionLinks } from '@/lib/data'
import { hasCompletedRealWorldMission, isUnlocked } from '@/lib/journey'
import { useJourney } from '@/lib/progress'

export function VenueSelectionScreen({ missionId }: { missionId: string }) {
  const { t } = useInterfaceLanguage()
  const { progress, hydrated, xp } = useJourney()
  const mission = getMission(missionId)
  if (!mission?.partner) return null
  if (!hydrated) return <ScreenSkeleton />
  if (!isUnlocked(mission, xp)) return <LockedNotice mission={mission} xp={xp} />

  const { partner } = mission
  const localCompleted = hasCompletedRealWorldMission(mission, progress, 'local')
  const partnerCompleted = hasCompletedRealWorldMission(mission, progress, 'partner')
  const rewardLabel = partner.offer.redemptionInstructions ? 'Mission reward' : 'Sample reward'
  const options = [
    {
      venue: 'local',
      title: mission.context === 'Restaurant' ? 'Any local restaurant' : 'Any local café or bakery',
      detail: localCompleted ? 'View your completed mission.' : 'Have the conversation somewhere near you and add a short reflection.',
      location: undefined,
      icon: MapPin,
    },
    {
      venue: 'partner',
      title: partner.name,
      detail: partnerCompleted ? 'View your partner coupon.' : `${t(rewardLabel)} · ${t(partner.offer.headline)}`,
      location: partner.neighborhood,
      icon: Store,
    },
  ] as const

  return (
    <>
      <ScreenHeader title="Real-world mission" subtitle={mission.title} backHref={getMissionLinks(missionId).details} />
      <ScreenBody className="space-y-4">
        <h1 className="text-balance text-[26px] font-bold leading-[1.1] tracking-tight">
          {t('Where will you do this mission?')}
        </h1>
        <ul className="space-y-3">
          {options.map(({ venue, title, detail, location, icon: Icon }) => (
            <li key={venue}>
              <Link
                href={getMissionLinks(missionId, venue).complete}
                className="flex items-center gap-3 rounded-3xl border border-border/70 bg-card p-4 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-real-soft text-real-ink">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{t(title)}</span>
                  {location && <span className="block text-xs text-muted-foreground">{t(location)}</span>}
                  <span className="mt-1 block text-xs leading-relaxed text-foreground/80">{t(detail)}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-real-ink" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </ScreenBody>
    </>
  )
}
