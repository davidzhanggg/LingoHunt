import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MissionDetailsScreen } from '@/components/missions/mission-details-screen'
import { getMission, parseMissionVenue } from '@/lib/data'

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ venue?: string | string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  return { title: getMission(id)?.title ?? 'Mission' }
}

export default async function Page({ params, searchParams }: Props) {
  const [{ id }, { venue }] = await Promise.all([params, searchParams])
  if (!getMission(id)) notFound()
  return <MissionDetailsScreen missionId={id} venue={parseMissionVenue(venue)} />
}
