import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RealWorldScreen } from '@/components/real-world/real-world-screen'
import { getMission, parseMissionVenue } from '@/lib/data'

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ venue?: string | string[] }> }

export const metadata: Metadata = { title: 'Real-world mission' }

export default async function Page({ params, searchParams }: Props) {
  const [{ id }, { venue }] = await Promise.all([params, searchParams])
  if (!getMission(id)) notFound()
  const selectedVenue = parseMissionVenue(venue)
  return <RealWorldScreen key={`${id}:${selectedVenue}`} missionId={id} venue={selectedVenue} />
}
