'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Bot, Check, CircleCheck, Info, LoaderCircle } from 'lucide-react'
import { XpChip } from '@/components/badges'
import { cta } from '@/components/cta'
import { LockedNotice } from '@/components/locked-notice'
import { PartnerVisitCard } from '@/components/missions/partner-visit-card'
import { useVoiceInput } from '@/components/practice/use-voice-input'
import { Celebration } from '@/components/real-world/celebration'
import { MissionReflectionInput, SavedMissionProof } from '@/components/real-world/mission-reflection'
import { PartnerCheckIn } from '@/components/real-world/partner-check-in'
import { PartnerCoupon } from '@/components/real-world/partner-coupon'
import { ProofUpload } from '@/components/real-world/proof-upload'
import { ScreenBody, ScreenFooter, ScreenHeader } from '@/components/screen'
import { ScreenSkeleton } from '@/components/skeleton'
import { getMission, getMissionLinks, getMissionScenario, type Mission, type MissionVenue } from '@/lib/data'
import { hasCompletedRealWorldMission, isUnlocked } from '@/lib/journey'
import { deleteMissionMedia, MAX_REFLECTION_LENGTH, missionProofKey, saveMissionMedia, type MissionProof } from '@/lib/mission-proof'
import { completeMission, useJourney, type ActivityResult } from '@/lib/progress'
import { cn } from '@/lib/utils'

type Phase = 'checklist' | 'saving' | 'done'

export function RealWorldScreen({ missionId, venue }: { missionId: string; venue: MissionVenue }) {
  const { t } = useInterfaceLanguage()
  const { progress, hydrated, xp } = useJourney()
  const mission = getMission(missionId)

  const [phase, setPhase] = useState<Phase>('checklist')
  const [checked, setChecked] = useState<number[]>([])
  const [reflection, setReflection] = useState('')
  const [attachment, setAttachment] = useState<File | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<ActivityResult | null>(null)
  const [verificationCode, setVerificationCode] = useState<string>()
  const voice = useVoiceInput((text) => setReflection(text.slice(0, MAX_REFLECTION_LENGTH)))
  const active = useRef(false)
  const savingProof = useRef(false)

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  if (!mission) return null
  if (!hydrated) return <ScreenSkeleton />
  const scenario = getMissionScenario(mission, venue)
  const { partner, objectives } = scenario
  const activeVenue = partner ? 'partner' : 'local'
  const links = getMissionLinks(mission.id, activeVenue)
  const savedProof = progress.missionProofs[missionProofKey(mission.id, activeVenue)]

  if (phase === 'done' && outcome) return <Celebration mission={mission} venue={activeVenue} outcome={outcome} proof={savedProof} />
  if (!isUnlocked(mission, xp)) return <LockedNotice mission={mission} xp={xp} />
  if (hasCompletedRealWorldMission(mission, progress, activeVenue)) {
    return <AlreadyCompleted mission={mission} venue={activeVenue} proof={savedProof} />
  }

  const total = objectives.length
  const allChecked = checked.length === total
  const saving = phase === 'saving'
  const hasReflection = reflection.trim().length > 0
  const canComplete = allChecked && (partner ? Boolean(verificationCode) : hasReflection && voice.status === 'idle')
  const practiced = progress.practiced.includes(mission.id)
  const id = mission.id

  function toggle(index: number) {
    setChecked((previous) =>
      previous.includes(index) ? previous.filter((item) => item !== index) : [...previous, index],
    )
  }

  async function confirm() {
    if (!canComplete || phase !== 'checklist' || savingProof.current) return
    savingProof.current = true
    setPhase('saving')
    setSaveError(null)
    try {
      const mediaId = attachment ? await saveMissionMedia(attachment) : undefined
      if (!active.current) {
        if (mediaId !== undefined) void deleteMissionMedia(mediaId).catch(() => {})
        return
      }
      const proof = { reflection: partner ? undefined : reflection.trim(), mediaId }
      setOutcome(completeMission(id, activeVenue, proof, verificationCode))
      setPhase('done')
    } catch {
      if (active.current) {
        setSaveError('Could not save the attachment. Try again or remove it and complete the mission.')
        setPhase('checklist')
      }
    } finally {
      savingProof.current = false
    }
  }

  return (
    <>
      <ScreenHeader
        title="Real-world mission"
        subtitle={`${t(mission.context)} · ${t(mission.difficulty)}`}
        backHref={mission.partner ? links.realWorld : links.details}
        action={!progress.completed.includes(mission.id) && <XpChip>+{mission.xp} XP</XpChip>}
      />

      <ScreenBody className="space-y-4">
        <div>
          <h1 className="text-balance text-[26px] font-bold leading-[1.1] tracking-tight">
            {t(scenario.title)}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {partner
              ? t(partner.visitInstructions)
              : t('Head to {place}, put your phone away and have the conversation. Then come back and tick off what you did.', { place: t(scenario.place) })}
          </p>
        </div>

        {partner && <PartnerVisitCard partner={partner} />}

        <section className="rounded-3xl border border-border/70 bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">{t('Mission checklist')}</h2>
            <span aria-live="polite" className="text-xs font-semibold text-real-ink">
              {t('{checked} of {total} done', { checked: checked.length, total })}
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {objectives.map((objective, index) => {
              const isChecked = checked.includes(index)
              return (
                <li key={objective}>
                  <label
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40',
                      isChecked ? 'border-real/40 bg-real-soft' : 'border-border hover:bg-muted/50',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={isChecked}
                      disabled={saving}
                      onChange={() => toggle(index)}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200',
                        isChecked ? 'border-real bg-real text-real-foreground' : 'border-input',
                      )}
                    >
                      {isChecked && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className="text-sm font-medium leading-snug">{t(objective)}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        </section>

        {!partner && <MissionReflectionInput value={reflection} onChange={setReflection} voice={voice} disabled={saving} />}
        <ProofUpload disabled={saving} onFileChange={(file) => {
          setAttachment(file)
          setSaveError(null)
        }} />

        {partner && (
          <PartnerCheckIn
            missionId={mission.id}
            partnerName={partner.name}
            checklistComplete={allChecked}
            verified={Boolean(verificationCode)}
            onVerified={setVerificationCode}
          />
        )}

        <p className="flex gap-2 rounded-2xl bg-accent p-3.5 text-xs leading-relaxed text-accent-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-xp" aria-hidden="true" />
          <span>
            {partner
              ? t('Staff verify your visit. Optional attachments are saved on this device.')
              : t('Your reflection and optional attachment are saved on this device. Completion is self-reported.')}
          </span>
        </p>

        {!practiced && (
          <Link
            href={links.practice}
            className="flex items-center justify-center gap-2 rounded-2xl py-2 text-xs font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <Bot className="size-4" aria-hidden="true" />
            {t('Not ready yet? Practice with AI first')}
          </Link>
        )}
      </ScreenBody>

      <ScreenFooter>
        <button
          type="button"
          onClick={confirm}
          disabled={!canComplete || saving}
          aria-busy={saving}
          className={cta('real')}
        >
          {saving ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              {t('Saving your mission…')}
            </>
          ) : (
            t('Complete Mission')
          )}
        </button>
        {!allChecked && (
          <p className="text-center text-xs text-muted-foreground">
            {t('Tick all {total} checklist items to confirm.', { total })}
          </p>
        )}
        {allChecked && !partner && !hasReflection && (
          <p className="text-center text-xs text-muted-foreground">{t('Add your reflection to complete the mission.')}</p>
        )}
        {allChecked && partner && !verificationCode && (
          <p className="text-center text-xs text-muted-foreground">{t('Get staff confirmation to complete the mission.')}</p>
        )}
        {saveError && <p role="alert" className="text-center text-xs text-foreground">{t(saveError)}</p>}
      </ScreenFooter>
    </>
  )
}

function AlreadyCompleted({ mission, venue, proof }: { mission: Mission; venue: MissionVenue; proof?: MissionProof }) {
  const { t } = useInterfaceLanguage()
  const scenario = getMissionScenario(mission, venue)
  const { partner } = scenario
  const links = getMissionLinks(mission.id, venue)

  return (
    <>
      <ScreenHeader
        title="Real-world mission"
        subtitle={scenario.title}
        backHref={mission.partner ? links.realWorld : links.details}
      />
      <ScreenBody className={cn('flex flex-col items-center text-center', !partner && !proof && 'justify-center')}>
        <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
          <CircleCheck className="size-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight">{t('Mission completed.')}</h1>
        <p className="mt-2 max-w-[28ch] text-pretty text-sm leading-relaxed text-muted-foreground">
          {t('You already earned {xp} XP for {mission}. Missions award XP once.', { xp: mission.xp, mission: t(mission.title) })}
        </p>
        {partner && <div className="mt-5 w-full"><PartnerCoupon partner={partner} /></div>}
        {proof && <div className="mt-5 w-full"><SavedMissionProof missionId={mission.id} proof={proof} /></div>}
      </ScreenBody>
      <ScreenFooter>
        <Link href={partner ? '/coupons' : '/roadmap'} className={cta('primary')}>
          {partner ? t('View my coupons') : t('See your roadmap')}
        </Link>
        <Link href={links.practice} className={cta('outline')}>
          {t('Practice with AI again')}
        </Link>
      </ScreenFooter>
    </>
  )
}
