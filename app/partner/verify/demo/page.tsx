import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { InterfaceText } from '@/components/interface-language'
import { ScreenBody, ScreenHeader } from '@/components/screen'
import { getMission } from '@/lib/data'
import { isPartnerDemoMode } from '@/lib/server/partner-demo-mode'

export const metadata: Metadata = { title: 'Demo partner scan', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

export default async function Page({ searchParams }: { searchParams: Promise<{ mission?: string | string[] }> }) {
  if (!isPartnerDemoMode()) notFound()
  const { mission } = await searchParams
  const partner = typeof mission === 'string' ? getMission(mission)?.partner : undefined
  if (!partner) notFound()

  return (
    <>
      <ScreenHeader title="Demo partner scan" />
      <ScreenBody>
        <section className="rounded-3xl border border-border/70 bg-card p-5">
          <h1 className="text-xl font-bold">{partner.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            <InterfaceText>You scanned a demo QR. Return to the learner’s screen and tap Simulate staff scan.</InterfaceText>
          </p>
        </section>
      </ScreenBody>
    </>
  )
}
