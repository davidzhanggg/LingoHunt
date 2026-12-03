import QRCode from 'qrcode'
import { z } from 'zod'
import { isPartnerDemoMode } from '@/lib/server/partner-demo-mode'
import {
  approvePartnerChallenge, createPartnerChallenge, createPartnerDemoChallenge, getPartnerApproval,
  simulatePartnerApproval, VerificationError,
} from '@/lib/server/partner-verification'

const token = z.string().length(32)
const bodySchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create'), missionId: z.string().max(80) }),
  z.object({ action: z.literal('simulate'), missionId: z.string().max(80), code: token }),
  z.object({ action: z.literal('approve'), code: token, staffCode: z.string().min(1).max(160) }),
  z.object({ action: z.literal('status'), code: token, learnerKey: token }),
])

export async function POST(request: Request) {
  const input = bodySchema.safeParse(await request.json().catch(() => null))
  if (!input.success) return Response.json({ error: 'Invalid verification request.' }, { status: 400 })

  try {
    const { data } = input
    if (data.action === 'create') {
      if (isPartnerDemoMode()) {
        const code = createPartnerDemoChallenge(data.missionId)
        const url = new URL('/partner/verify/demo', request.url)
        url.searchParams.set('mission', data.missionId)
        url.searchParams.set('code', code)
        const qr = await renderCode(url)
        return Response.json({ demo: true, code, qr }, { headers: { 'Cache-Control': 'no-store' } })
      }
      const challenge = await createPartnerChallenge(data.missionId)
      const url = new URL(`/partner/verify/${challenge.code}`, request.url)
      const qr = await renderCode(url)
      return Response.json({ demo: false, ...challenge, qr }, { headers: { 'Cache-Control': 'no-store' } })
    }
    if (data.action === 'simulate') {
      return Response.json(simulatePartnerApproval(data.missionId, data.code), { headers: { 'Cache-Control': 'no-store' } })
    }
    if (data.action === 'approve') {
      await approvePartnerChallenge(data.code, data.staffCode)
      return Response.json({ approved: true })
    }
    return Response.json(await getPartnerApproval(data.code, data.learnerKey), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    if (error instanceof VerificationError) return Response.json({ error: error.message }, { status: error.status })
    return Response.json({ error: 'QR verification is temporarily unavailable. Try again.' }, { status: 503 })
  }
}

function renderCode(url: URL) {
  return QRCode.toDataURL(url.toString(), { width: 328, margin: 4, errorCorrectionLevel: 'M' })
}
