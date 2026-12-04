'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import Link from 'next/link'
import { Ticket } from 'lucide-react'
import { cta } from '@/components/cta'
import { PartnerCoupon } from '@/components/real-world/partner-coupon'
import { ScreenBody, ScreenHeader } from '@/components/screen'
import { ScreenSkeleton } from '@/components/skeleton'
import { getEarnedCoupons } from '@/lib/journey'
import { useJourney } from '@/lib/progress'

export function CouponsScreen() {
  const { t } = useInterfaceLanguage()
  const { progress, hydrated } = useJourney()
  if (!hydrated) return <ScreenSkeleton />

  const coupons = getEarnedCoupons(progress)

  return (
    <>
      <ScreenHeader title="My coupons" backHref="/" />
      <ScreenBody className="space-y-4">
        {coupons.length > 0 ? (
          <ul
            className="isolate [&>li+li]:-mt-5 [&>li:has(details[open])+li]:mt-3"
            aria-label={t('Saved partner coupons')}
          >
            {coupons.map(({ missionId, partner }) => (
              <li key={missionId} className="relative">
                <PartnerCoupon partner={partner} saved />
              </li>
            ))}
          </ul>
        ) : (
          <section className="rounded-3xl border border-dashed border-border p-5 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-real-soft text-real-ink">
              <Ticket className="size-6" aria-hidden="true" />
            </span>
            <h1 className="mt-3 text-lg font-bold">{t('No coupons yet')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t('Complete a mission at a LingoHunt partner to unlock a coupon.')}</p>
            <Link href="/missions" className={cta('outline', 'mt-4')}>{t('Explore missions')}</Link>
          </section>
        )}
      </ScreenBody>
    </>
  )
}
