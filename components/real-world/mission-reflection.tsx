'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import { useEffect, useRef, useState } from 'react'
import { Bot, LoaderCircle, Mic, Square } from 'lucide-react'
import { cta } from '@/components/cta'
import type { useVoiceInput } from '@/components/practice/use-voice-input'
import { SavedMissionMedia } from '@/components/real-world/proof-upload'
import { MAX_REFLECTION_LENGTH, type MissionProof, type RealWorldFeedback } from '@/lib/mission-proof'

export function MissionReflectionInput({ value, onChange, voice, disabled }: {
  value: string
  onChange: (value: string) => void
  voice: ReturnType<typeof useVoiceInput>
  disabled: boolean
}) {
  const { t } = useInterfaceLanguage()
  const recording = voice.status === 'recording'

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-4">
      <label htmlFor="mission-reflection" className="block text-sm font-semibold">
        {t('What did you say, and what happened next?')}
      </label>
      <p id="mission-reflection-hint" className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {t('Add a short reflection to complete this mission. Dictation sends your clip to Gemini for transcription.')}
      </p>
      <textarea
        id="mission-reflection"
        aria-describedby="mission-reflection-hint"
        required
        disabled={disabled || voice.status !== 'idle'}
        value={value}
        maxLength={MAX_REFLECTION_LENGTH}
        rows={3}
        onChange={(event) => onChange(event.target.value)}
        className="mt-3 w-full resize-y rounded-xl border border-input bg-background p-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-60"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={disabled || (voice.status !== 'idle' && !recording)}
          onClick={() => recording ? voice.stop() : void voice.start()}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border px-3 text-xs font-semibold text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50"
        >
          {recording ? <Square className="size-4" aria-hidden="true" /> : <Mic className="size-4" aria-hidden="true" />}
          {recording ? t('Stop recording') : t('Dictate reflection')}
        </button>
        {voice.status !== 'idle' && (
          <span role="status" className="text-xs text-muted-foreground">
            {voice.status === 'requesting' ? t('Waiting for microphone access…') : recording ? t('Recording…') : t('Transcribing…')}
          </span>
        )}
      </div>
      {voice.error && <p role="alert" className="mt-2 text-xs text-foreground">{t(voice.error)}</p>}
    </section>
  )
}

export function SavedMissionProof({ missionId, proof }: { missionId: string; proof: MissionProof }) {
  return (
    <div className="w-full space-y-3">
      {proof.reflection && <MissionReflectionFeedback missionId={missionId} reflection={proof.reflection} />}
      {proof.mediaId !== undefined && <SavedMissionMedia key={proof.mediaId} mediaId={proof.mediaId} />}
    </div>
  )
}

export function MissionReflectionFeedback({ missionId, reflection }: { missionId: string; reflection: string }) {
  const { t } = useInterfaceLanguage()
  const [feedback, setFeedback] = useState<RealWorldFeedback | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  async function getFeedback() {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setError(null)
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'real-world', missionId, reflection }),
        signal: controller.signal,
      })
      const result = await response.json()
      if (controller.signal.aborted) return
      if (!response.ok) {
        setError(typeof result.error === 'string' ? result.error : 'Could not get feedback. Try again.')
        return
      }
      setFeedback(result)
    } catch {
      if (!controller.signal.aborted) setError('Could not get feedback. Try again.')
    } finally {
      if (!controller.signal.aborted) {
        request.current = null
        setPending(false)
      }
    }
  }

  return (
    <section className="w-full rounded-3xl border border-border/70 bg-card p-4 text-left">
      <h2 className="text-sm font-semibold">{t('Your reflection')}</h2>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed">{reflection}</p>
      {feedback ? (
        <div aria-live="polite" className="mt-3 space-y-2 rounded-2xl bg-secondary p-3 text-sm">
          <p><strong>{t('What went well')}</strong><br /><span lang="en">{feedback.strength}</span></p>
          <p><strong>{t('Next time')}</strong><br /><span lang="en">{feedback.improvement}</span></p>
          <p><strong>{t('Phrase to try')}</strong><br /><span lang="en">“{feedback.phraseToTry}”</span></p>
        </div>
      ) : (
        <>
          <p className="mt-3 text-xs text-muted-foreground">{t('Get feedback sends this reflection to Gemini.')}</p>
          <button type="button" onClick={getFeedback} disabled={pending} className={cta('outline', 'mt-2')}>
            {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Bot className="size-4" aria-hidden="true" />}
            {pending ? t('Getting feedback…') : error ? t('Retry feedback') : t('Get feedback')}
          </button>
          {error && <p role="alert" className="mt-2 text-xs text-foreground">{t(error)}</p>}
        </>
      )}
    </section>
  )
}
