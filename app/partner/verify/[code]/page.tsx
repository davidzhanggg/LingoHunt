import type { Metadata } from 'next'
import { InterfaceText } from '@/components/interface-language'
import { StaffApproval } from '@/components/real-world/staff-approval'
import { ScreenBody, ScreenHeader } from '@/components/screen'
import { getMission } from '@/lib/data'
import { getPartnerChallenge, VerificationError } from '@/lib/server/partner-verification'

export const metadata: Metadata = { title: 'Confirm partner visit', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  let partnerName: string | undefined
  let error = 'This QR code is invalid or expired.'
  try {
    const challenge = await getPartnerChallenge(code)
    partnerName = getMission(challenge.missionId)?.partner?.name
  } catch (cause) {
    error = cause instanceof VerificationError ? cause.message : 'Verification is temporarily unavailable.'
  }

  return (
    <>
      <ScreenHeader title="Confirm partner visit" />
      <ScreenBody>
        {partnerName ? <StaffApproval code={code} partnerName={partnerName} /> : <p role="alert" className="text-sm"><InterfaceText>{error}</InterfaceText></p>}
      </ScreenBody>
    </>
  )
}
