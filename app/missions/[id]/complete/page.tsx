import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RealWorldScreen } from '@/components/real-world/real-world-screen'
import { VenueSelectionScreen } from '@/components/real-world/venue-selection-screen'
import { getMission } from '@/lib/data'

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ venue?: string | string[] }> }

export const metadata: Metadata = { title: 'Real-world mission' }

export default async function Page({ params, searchParams }: Props) {
  const [{ id }, { venue }] = await Promise.all([params, searchParams])
  const mission = getMission(id)
  if (!mission) notFound()
  if (mission.partner && venue !== 'local' && venue !== 'partner') {
    return <VenueSelectionScreen missionId={id} />
  }
  const selectedVenue = mission.partner && venue === 'partner' ? 'partner' : 'local'
  return <RealWorldScreen key={`${id}:${selectedVenue}`} missionId={id} venue={selectedVenue} />
}
