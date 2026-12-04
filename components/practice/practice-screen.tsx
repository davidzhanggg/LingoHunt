'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Bot, Footprints, Info, Mic, RotateCcw, Square } from 'lucide-react'
import { XpChip } from '@/components/badges'
import { cta } from '@/components/cta'
import { LockedNotice } from '@/components/locked-notice'
import { AccentSelector } from '@/components/practice/accent-selector'
import { ChatMessage, TypingIndicator, type ChatItem } from '@/components/practice/chat-message'
import { usePracticeAudio } from '@/components/practice/use-practice-audio'
import { useVoiceInput } from '@/components/practice/use-voice-input'
import { ScreenBody, ScreenFooter, ScreenHeader } from '@/components/screen'
import { ScreenSkeleton } from '@/components/skeleton'
import {
  DEFAULT_PRACTICE_MISSION_ID,
  getMission,
  getMissionLinks,
  getMissionScenario,
  resolveLine,
  type Mission,
  type MissionVenue,
} from '@/lib/data'
import { isUnlocked } from '@/lib/journey'
import { MAX_PRACTICE_HISTORY_MESSAGES, MAX_PRACTICE_REPLY_LENGTH, type PracticeFeedback } from '@/lib/practice-input'
import { completePractice, useJourney } from '@/lib/progress'

type Phase = 'intro' | 'chat' | 'summary'

export function PracticeScreen({ missionId, venue }: { missionId?: string; venue: MissionVenue }) {
  const { hydrated, xp, recommended } = useJourney()

  if (!hydrated) return <ScreenSkeleton />

  const mission =
    (missionId ? getMission(missionId) : undefined) ??
    recommended ??
    getMission(DEFAULT_PRACTICE_MISSION_ID)

  if (!mission) return null
  if (!isUnlocked(mission, xp)) return <LockedNotice mission={mission} xp={xp} />

  const activeVenue = mission.partner ? venue : 'local'
  return <PracticeSession key={`${mission.id}:${activeVenue}`} mission={mission} venue={activeVenue} />
}

function PracticeSession({ mission, venue }: { mission: Mission; venue: MissionVenue }) {
  const { t } = useInterfaceLanguage()
  const { progress } = useJourney()
  const accent = progress.accent
  const scenario = getMissionScenario(mission, venue)
  const { persona } = scenario
  const audio = usePracticeAudio(accent, persona.voiceProfile)
  const links = getMissionLinks(mission.id, venue)

  const [phase, setPhase] = useState<Phase>('intro')
  const [items, setItems] = useState<ChatItem[]>([])
  const [pendingReply, setPendingReply] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [xpGained, setXpGained] = useState(0)
  const [failedReply, setFailedReply] = useState<{ text: string; error: string } | null>(null)

  const replyRequest = useRef<AbortController | null>(null)
  const finished = useRef(false)
  const nextId = useRef(0)
  const endRef = useRef<HTMLDivElement>(null)
  const voice = useVoiceInput((text) => void reply(text))
  const voiceBusy = voice.status !== 'idle'
  const recording = voice.status === 'recording'
  const replying = Boolean(pendingReply)
  const unsentReply = pendingReply || failedReply?.text
  const error = failedReply?.error ?? voice.error

  useEffect(() => () => {
    replyRequest.current?.abort()
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [items.length, unsentReply, phase])

  function push(item: Omit<ChatItem, 'id'>) {
    const id = ++nextId.current
    setItems((previous) => [...previous, { ...item, id }])
    return id
  }

  function start() {
    push({ kind: 'ai', text: resolveLine(scenario.openingLine, accent) })
    setSuggestions(scenario.openingReplies)
    setPhase('chat')
  }

  async function reply(text: string) {
    const clean = text.trim().slice(0, MAX_PRACTICE_REPLY_LENGTH)
    if (!clean || replyRequest.current || phase !== 'chat') return

    const controller = new AbortController()
    replyRequest.current = controller
    const messages = items.map((item) => ({ role: item.kind === 'ai' ? 'model' : 'user', text: item.text }))
    messages.push({ role: 'user', text: clean })

    setFailedReply(null)
    setPendingReply(clean)

    let replyText: string
    let nextSuggestions: string[]
    let feedback: PracticeFeedback | null
    try {
      const response = await fetch('/api/practice/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId: mission.id, venue, accent, messages: messages.slice(-MAX_PRACTICE_HISTORY_MESSAGES) }),
        signal: controller.signal,
      })
      const result = await response.json()
      if (controller.signal.aborted) return
      if (!response.ok || typeof result.reply !== 'string' || !result.reply.trim()) {
        setFailedReply({
          text: clean,
          error: typeof result.error === 'string' ? result.error : 'The practice server did not return a reply. Try again.',
        })
        return
      }
      replyText = result.reply
      nextSuggestions = Array.isArray(result.suggestions)
        ? result.suggestions.filter((suggestion: unknown) => typeof suggestion === 'string')
        : []
      feedback = result.feedback ?? null
    } catch {
      if (!controller.signal.aborted) {
        setFailedReply({ text: clean, error: 'Could not get a response from the practice server. Try again.' })
      }
      return
    } finally {
      if (!controller.signal.aborted) {
        replyRequest.current = null
        setPendingReply('')
      }
    }

    push({ kind: 'user', text: clean, feedback })
    const replyId = push({ kind: 'ai', text: replyText })
    setSuggestions(nextSuggestions)
    void audio.play(replyId, replyText, true)
  }

  const replyCount = items.filter(({ kind }) => kind === 'user').length

  function finishPractice() {
    if (phase !== 'chat' || !replyCount || replyRequest.current || voiceBusy || finished.current) return
    finished.current = true
    audio.stop()
    setFailedReply(null)
    setXpGained(completePractice(mission.id).xpGained)
    setPhase('summary')
  }

  function restart() {
    audio.stop()
    setItems([])
    setSuggestions([])
    setFailedReply(null)
    voice.clearError()
    finished.current = false
    setPhase('intro')
  }

  const completed = progress.completed.includes(mission.id)
  const assessments = items.flatMap(({ feedback }) => feedback ? [feedback] : [])
  const strongReplies = assessments.filter(({ rating }) => rating === 'great').length

  return (
    <>
      <ScreenHeader
        title={scenario.title}
        subtitle={
          phase === 'chat'
            ? t('Turn {turn} · {name}', { turn: replyCount + 1, name: persona.name })
            : t('AI practice · {name}, {role}', { name: persona.name, role: t(persona.role) })
        }
        backHref={links.details}
        action={
          phase === 'chat' ? (
            <button
              type="button"
              onClick={finishPractice}
              disabled={!replyCount || replying || voiceBusy}
              className="flex min-h-9 shrink-0 items-center rounded-full bg-secondary px-3 text-xs font-semibold text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50"
            >
              {t('Finish practice')}
            </button>
          ) : (
            <Link
              href="/missions"
              className="flex h-8 shrink-0 items-center rounded-full bg-secondary px-3 text-xs font-semibold text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              {t('Change')}
            </Link>
          )
        }
      />

      <AccentSelector value={accent} />

      <ScreenBody className="space-y-3">
        {phase === 'intro' ? (
          <>
            <div className="flex flex-col items-center pt-3 text-center">
              <span
                aria-hidden="true"
                className="flex size-20 items-center justify-center rounded-full bg-secondary text-3xl font-bold text-primary"
              >
                {persona.name.charAt(0)}
              </span>
              <h1 className="mt-4 text-2xl font-bold tracking-tight">
                {t('{name} · AI {role}', { name: persona.name, role: t(persona.role) })}
              </h1>
              <p className="mt-1.5 max-w-[30ch] text-pretty text-sm leading-relaxed text-muted-foreground">
                {t(scenario.summary)}
              </p>
            </div>

            <section className="rounded-3xl border border-border/70 bg-card p-4">
              <h2 className="text-sm font-semibold">{t('In this conversation')}</h2>
              <ol className="mt-3 space-y-2.5">
                {scenario.practiceGoals.map((goal, index) => (
                  <li key={goal} className="flex items-center gap-3 text-sm leading-snug">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-bold text-secondary-foreground">
                      {index + 1}
                    </span>
                    {t(goal)}
                  </li>
                ))}
              </ol>
            </section>

            <p className="flex gap-2 rounded-2xl bg-accent p-3.5 text-xs leading-relaxed text-accent-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-xp" aria-hidden="true" />
              <span>
                {t('Record your reply in English. Gemini transcribes it, and LingoHunt sends the transcript automatically. Tap Finish practice when you’re ready to stop.')}
              </span>
            </p>
          </>
        ) : (
          <>
            <div aria-live="polite" className="space-y-3">
              {items.map((item) => (
                <ChatMessage
                  key={item.id}
                  item={item}
                  personaName={persona.name}
                  onListen={
                    !voiceBusy && item.kind === 'ai'
                      ? () => void audio.play(item.id, item.text)
                      : undefined
                  }
                  audioLoading={audio.status?.messageId === item.id && audio.status.loading}
                  audioError={audio.status?.messageId === item.id ? audio.status.error : undefined}
                />
              ))}
              {unsentReply && (
                <ChatMessage item={{ id: -1, kind: 'user', text: unsentReply }} personaName={persona.name} />
              )}
            </div>
            {replying && <TypingIndicator personaName={persona.name} />}

            {phase === 'summary' && (
              <section className="rounded-3xl bg-secondary p-5 duration-500 animate-in fade-in zoom-in-95">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary-foreground">
                    {t('Practice complete')}
                  </p>
                  <XpChip solid={xpGained > 0} className={xpGained > 0 ? undefined : 'bg-card'}>
                    {xpGained > 0 ? `+${xpGained} XP` : t('XP already earned')}
                  </XpChip>
                </div>
                {assessments.length > 0 && (
                  <p className="mt-3 text-sm font-medium text-secondary-foreground">
                    <span className="text-2xl font-bold text-primary">{t('{strong} of {total}', { strong: strongReplies, total: assessments.length })}</span>{' '}
                    {assessments.length === 1 ? t('assessed reply was strong') : t('assessed replies were strong')}
                  </p>
                )}
                <h2 className="mt-4 text-sm font-semibold">{t('Phrases to take with you')}</h2>
                <ul className="mt-2 space-y-2">
                  {scenario.phrases.map(({ text, note }) => (
                    <li key={text} className="rounded-2xl bg-card px-3.5 py-2.5">
                      <p lang="en" className="text-[13px] font-semibold leading-snug">“{text}”</p>
                      <p className="mt-1 text-xs text-muted-foreground">{t(note)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div ref={endRef} />
          </>
        )}
      </ScreenBody>

      <ScreenFooter>
        {phase === 'intro' && (
          <button type="button" onClick={start} className={cta('primary')}>
            <Bot className="size-4" aria-hidden="true" />
            {t('Start conversation')}
          </button>
        )}

        {phase === 'chat' && (
          <>
            {suggestions.length > 0 && (
              <div className="rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5">
                <p id="practice-suggestions" className="text-xs font-semibold text-muted-foreground">{t('Suggested replies')}</p>
                <ul aria-labelledby="practice-suggestions" lang="en" className="mt-1 space-y-1 text-[13px] leading-snug">
                  {suggestions.map((suggestion, index) => (
                    <li key={`${index}:${suggestion}`}>“{suggestion}”</li>
                  ))}
                </ul>
              </div>
            )}
            <button
              type="button"
              disabled={replying || (voiceBusy && !recording)}
              onClick={() => {
                if (recording) {
                  voice.stop()
                  return
                }
                setFailedReply(null)
                audio.stop()
                void voice.start()
              }}
              className={cta(recording ? 'real' : 'primary')}
            >
              {recording ? <Square className="size-4" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}
              {recording ? t('Stop recording') : t('Record reply')}
            </button>
            {failedReply && (
              <button
                type="button"
                onClick={() => void reply(failedReply.text)}
                disabled={voiceBusy || replying}
                className={cta('outline')}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                {t('Retry reply')}
              </button>
            )}
            {voiceBusy && (
              <p role="status" className="text-xs text-muted-foreground">
                {voice.status === 'requesting' && t('Waiting for microphone access…')}
                {voice.status === 'recording' && t('Recording. Tap stop when you’re done.')}
                {voice.status === 'transcribing' && t('Transcribing your reply…')}
              </p>
            )}
            {error && (
              <p role="alert" className="text-xs text-foreground">{t(error)}</p>
            )}
          </>
        )}

        {phase === 'summary' && (
          <>
            {completed && !mission.partner ? (
              <Link href="/roadmap" className={cta('primary')}>
                {t('See your roadmap')}
              </Link>
            ) : (
              <Link href={links.realWorld} className={cta('real')}>
                <Footprints className="size-4" aria-hidden="true" />
                {t('Try the real-world mission')}
              </Link>
            )}
            <button type="button" onClick={restart} className={cta('outline')}>
              <RotateCcw className="size-4" aria-hidden="true" />
              {t('Practice again')}
            </button>
          </>
        )}
      </ScreenFooter>
    </>
  )
}
