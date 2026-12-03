import 'server-only'

export function isPartnerDemoMode(): boolean {
  const mode = process.env.PARTNER_VERIFICATION_MODE
  return mode === 'demo' || (!mode && process.env.NODE_ENV === 'development' && !process.env.PARTNER_STAFF_CODES)
}
