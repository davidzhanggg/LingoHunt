'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import { useEffect, useState } from 'react'
import { QrCode } from 'lucide-react'
import { cta } from '@/components/cta'

type Challenge = { code: string; qr: string } & (
  | { demo: true }
  | { demo: false; learnerKey: string; expiresAt: number }
)

export function PartnerCheckIn({ missionId, partnerName, checklistComplete, verified, onVerified }: {
  missionId: string
  partnerName: string
  checklistComplete: boolean
  verified: boolean
  onVerified: (code: string) => void
}) {
  const { t } = useInterfaceLanguage()
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!challenge || challenge.demo || verified || !checklistComplete) return
    const controller = new AbortController()
    let timer: number | undefined

    async function poll() {
      if (!challenge || challenge.demo || controller.signal.aborted) return
      if (Date.now() >= challenge.expiresAt) {
        setChallenge(null)
        setError('This QR code expired. Generate a new code for staff.')
        return
      }
      try {
        const response = await fetch('/api/partner-verification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'status', code: challenge.code, learnerKey: challenge.learnerKey }),
          signal: controller.signal,
        })
        const result = await response.json()
        if (controller.signal.aborted) return
        if (response.ok && result.approved && result.missionId === missionId) {
          setError(null)
          onVerified(challenge.code)
          return
        }
        if (response.status === 410 || response.status === 403) {
          setChallenge(null)
          setError(result.error)
          return
        }
        setError(response.ok ? null : 'Could not check approval yet. Retrying…')
      } catch {
        if (controller.signal.aborted) return
        setError('Could not check approval yet. Retrying…')
      }
      timer = window.setTimeout(poll, 2500)
    }

    timer = window.setTimeout(poll, 2500)
    return () => {
      controller.abort()
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [challenge, checklistComplete, missionId, onVerified, verified])

  async function submit(action: 'create' | 'simulate') {
    if (!checklistComplete || pending || verified) return
    if (action === 'simulate' && !challenge?.demo) return
    setPending(true)
    setError(null)
    try {
      const response = await fetch('/api/partner-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, missionId, code: action === 'simulate' ? challenge?.code : undefined }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(typeof result.error === 'string' ? result.error : 'Could not verify this visit. Try again.')
        return
      }
      if (action === 'simulate') {
        if (challenge && result.approved && result.missionId === missionId) onVerified(challenge.code)
      } else {
        setChallenge(result)
      }
    } catch {
      setError('Could not verify this visit. Try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="rounded-3xl border border-real/30 bg-real-soft p-4">
      <div className="flex items-start gap-3">
        <QrCode className="mt-0.5 size-5 shrink-0 text-real-ink" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-semibold">{t('Verify your visit')}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {challenge?.demo
              ? t('This demo lets you simulate the staff scan.')
              : t('Show your QR code to staff at {partner} to confirm your visit.', { partner: partnerName })}
          </p>
        </div>
      </div>
      {verified ? (
        <p role="status" className="mt-3 rounded-xl bg-card p-3 text-sm font-semibold text-real-ink">
          {challenge?.demo ? t('Demo visit confirmed.') : t('Visit verified.')} {t('You can complete the mission and unlock your coupon.')}
        </p>
      ) : challenge && checklistComplete ? (
        <div className="mt-3 flex flex-col items-center rounded-2xl bg-white p-3 text-center text-slate-900">
          <img src={challenge.qr} alt={t('QR code for {partner} staff to verify your visit', { partner: partnerName })} width={240} height={240} className="h-auto w-full max-w-60" />
          {challenge.demo ? (
            <>
              <p className="text-sm font-semibold">{t('Demo QR')}</p>
              <button type="button" onClick={() => submit('simulate')} disabled={pending} className={cta('real', 'mt-3')}>
                {pending ? t('Confirming…') : t('Simulate staff scan')}
              </button>
            </>
          ) : <p role="status" className="text-sm font-medium">{t('Waiting for staff confirmation')}</p>}
        </div>
      ) : (
        <button type="button" onClick={() => submit('create')} disabled={!checklistComplete || pending} className={cta('outline', 'mt-3 bg-card')}>
          {pending ? t('Generating QR…') : t('Generate QR code')}
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-foreground">{t(error)}</p>}
    </section>
  )
}
