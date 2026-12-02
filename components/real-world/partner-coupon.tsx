import { Ticket } from 'lucide-react'
import type { MissionPartner } from '@/lib/data'

export function PartnerCoupon({ partner, saved = false }: { partner: MissionPartner; saved?: boolean }) {
  const { headline, redemptionInstructions } = partner.offer

  return (
    <section aria-label={`${partner.name} coupon`} className="w-full overflow-hidden rounded-[1.75rem] text-left shadow-md">
      <div className="relative isolate overflow-hidden bg-[#40182b] px-5 pb-5 pt-4.5 text-[#fff1d4]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-11 -top-15 -z-10 size-52 rounded-full border border-[#ffdd91]/25 ring-[18px] ring-[#ffdd91]/10" />
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ffdd91]">
            {saved ? 'Partner coupon' : 'Coupon unlocked'}
          </p>
          <Ticket className="size-5 text-[#ffdd91]" aria-hidden="true" />
        </div>
        <h2 className="mt-2 font-serif text-[clamp(2.75rem,13vw,4rem)] font-bold leading-none tracking-tight">
          {headline}
        </h2>
        <p className="mt-2 text-[15px] font-semibold">{partner.name}</p>
      </div>
      <div className="relative border-t border-dashed border-[#40182b]/45 bg-[#ffdd91] px-5 pb-4 pt-3 text-[#40182b]">
        <span aria-hidden="true" className="absolute -left-2.5 -top-2.5 size-5 rounded-full bg-background" />
        <span aria-hidden="true" className="absolute -right-2.5 -top-2.5 size-5 rounded-full bg-background" />
        <p className="text-xs font-semibold">{partner.address}</p>
        <p className="mt-1 text-xs leading-relaxed">
          {redemptionInstructions ?? 'Sample offer for the LingoHunt demo.'}
        </p>
      </div>
    </section>
  )
}
