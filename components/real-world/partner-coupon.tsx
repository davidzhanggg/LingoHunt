'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import { ChevronDown, Ticket } from 'lucide-react'
import type { MissionPartner } from '@/lib/data'
import { cn } from '@/lib/utils'

const themes = {
  plum: '[--coupon-ink:#40182b] [--coupon-paper:#fff1d4] [--coupon-accent:#ffdd91]',
  jade: '[--coupon-ink:#18463b] [--coupon-paper:#ecfaeb] [--coupon-accent:#c5e8b0]',
}

const front = 'relative isolate overflow-hidden bg-(--coupon-ink) text-(--coupon-paper)'

export function PartnerCoupon({ partner, saved = false }: { partner: MissionPartner; saved?: boolean }) {
  const { t } = useInterfaceLanguage()
  const { headline, redemptionInstructions, theme = 'plum' } = partner.offer
  const card = cn('w-full overflow-hidden rounded-[1.75rem] text-left shadow-md', themes[theme])
  const decoration = (
    <span aria-hidden="true" className="pointer-events-none absolute -right-11 -top-15 -z-10 size-52 rounded-full border border-(--coupon-accent)/25 ring-[18px] ring-(--coupon-accent)/10" />
  )
  const details = (
    <div className="relative border-t border-dashed border-(--coupon-ink)/45 bg-(--coupon-accent) px-5 pb-4 pt-3 text-(--coupon-ink)">
      <span aria-hidden="true" className="absolute -left-2.5 -top-2.5 size-5 rounded-full bg-background" />
      <span aria-hidden="true" className="absolute -right-2.5 -top-2.5 size-5 rounded-full bg-background" />
      <p className="text-xs font-semibold">{partner.address}</p>
      <p className="mt-1 text-xs leading-relaxed">
        {t(redemptionInstructions ?? 'Sample offer for the LingoHunt demo.')}
      </p>
    </div>
  )

  if (saved) {
    return (
      <details name="saved-partner-coupons" className={cn('group', card)}>
        <summary className={cn(
          front,
          'flex cursor-pointer list-none items-start gap-3 px-4 pb-9 pt-4 group-open:pb-4 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--coupon-accent) [&::-webkit-details-marker]:hidden',
        )}>
          {decoration}
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--coupon-accent)/15 text-(--coupon-accent)">
            <Ticket className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold leading-snug">{partner.name}</span>
            <span className="mt-0.5 block font-serif text-2xl font-bold leading-tight text-(--coupon-accent)">{t(headline)}</span>
          </span>
          <ChevronDown className="mt-2.5 size-4 shrink-0 text-(--coupon-accent) group-open:rotate-180 motion-safe:transition-transform" aria-hidden="true" />
        </summary>
        {details}
      </details>
    )
  }

  return (
    <section aria-label={t('{partner} coupon', { partner: partner.name })} className={card}>
      <div className={cn(front, 'px-5 pb-5 pt-4.5')}>
        {decoration}
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--coupon-accent)">
            {t('Coupon unlocked')}
          </p>
          <Ticket className="size-5 text-(--coupon-accent)" aria-hidden="true" />
        </div>
        <h2 className="mt-2 font-serif text-[clamp(2.75rem,13vw,4rem)] font-bold leading-none tracking-tight">
          {t(headline)}
        </h2>
        <p className="mt-2 text-[15px] font-semibold">{partner.name}</p>
      </div>
      {details}
    </section>
  )
}
