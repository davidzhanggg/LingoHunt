'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import { useState } from 'react'
import { cta } from '@/components/cta'

export function StaffApproval({ code, partnerName }: { code: string; partnerName: string }) {
  const { t } = useInterfaceLanguage()
  const [staffCode, setStaffCode] = useState('')
  const [pending, setPending] = useState(false)
  const [approved, setApproved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5">
      <h1 className="text-xl font-bold">{partnerName}</h1>
      {approved ? (
        <p className="mt-3 text-sm font-semibold text-primary" role="status">{t('Visit approved. The learner can now complete their mission.')}</p>
      ) : (
        <form className="mt-4 space-y-3" onSubmit={async (event) => {
          event.preventDefault()
          if (pending || !staffCode) return
          setPending(true)
          setError(null)
          try {
            const response = await fetch('/api/partner-verification', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'approve', code, staffCode }),
            })
            const result = await response.json()
            if (response.ok && result.approved) {
              setApproved(true)
              setStaffCode('')
            } else {
              setError(typeof result.error === 'string' ? result.error : 'Could not confirm this visit.')
            }
          } catch {
            setError('Could not confirm this visit. Try again.')
          } finally {
            setPending(false)
          }
        }}>
          <label htmlFor="staff-code" className="block text-sm font-medium">{t('Staff code')}</label>
          <input
            id="staff-code" type="password" autoComplete="off" maxLength={160}
            required value={staffCode} onChange={(event) => setStaffCode(event.target.value)}
            className="w-full rounded-xl border border-input bg-background p-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          />
          <button type="submit" disabled={pending || !staffCode} className={cta('primary')}>
            {pending ? t('Confirming…') : t('Confirm visit')}
          </button>
          {error && <p role="alert" className="text-sm text-foreground">{t(error)}</p>}
        </form>
      )}
    </section>
  )
}
