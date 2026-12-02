import { ArrowUpRight, MapPin, Store } from 'lucide-react'
import type { MissionPartner } from '@/lib/data'

export function PartnerVisitCard({ partner }: { partner: MissionPartner }) {
  const destination = encodeURIComponent(`${partner.name}, ${partner.address}`)

  return (
    <section aria-label="Partner location" className="rounded-3xl border border-real/25 bg-real-soft p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-real-ink">
          <Store className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-real-ink">LingoHunt partner</p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight">{partner.name}</h2>
          <p className="mt-1 text-sm leading-relaxed text-foreground/80">{partner.description}</p>
        </div>
      </div>
      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`}
        target="_blank"
        rel="noreferrer"
        className="mt-3 flex min-h-11 items-center gap-2 rounded-xl bg-card px-3 py-2 text-xs font-semibold text-real-ink outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/40"
        aria-label={`Get directions to ${partner.name} at ${partner.address}`}
      >
        <MapPin className="size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">{partner.address}</span>
        <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      </a>
      <p className="mt-3 text-xs text-real-ink">
        {partner.offer.redemptionInstructions ? 'Mission reward' : 'Sample mission reward'}{' · '}
        <strong>{partner.offer.headline}</strong>
      </p>
    </section>
  )
}
