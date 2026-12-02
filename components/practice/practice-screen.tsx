'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Bot, Footprints, Info, Mic, RotateCcw, Send, Square } from 'lucide-react'
import { XpChip } from '@/components/badges'
import { cta } from '@/components/cta'
import { LockedNotice } from '@/components/locked-notice'
import { AccentSelector } from '@/components/practice/accent-selector'
import { ChatMessage, TypingIndicator, type ChatItem } from '@/components/practice/chat-message'
import { useVoiceInput } from '@/components/practice/use-voice-input'
import { ScreenBody, ScreenFooter, ScreenHeader } from '@/components/screen'
import { ScreenSkeleton } from '@/components/skeleton'
import {
  DEFAULT_PRACTICE_MISSION_ID,
  getAccent,
  getMission,
  getMissionLinks,
  getMissionScenario,
  resolveLine,
  type Mission,
  type MissionVenue,
} from '@/lib/data'
import { hasCompletedRealWorldMission, isUnlocked } from '@/lib/journey'
import { MAX_PRACTICE_HISTORY_MESSAGES, MAX_PRACTICE_REPLY_LENGTH, type PracticeFeedback } from '@/lib/practice-input'
import { completePractice, useJourney } from '@/lib/progress'

type Phase = 'intro' | 'chat' | 'summary'

const subscribeNever = () => () => {}

function useSpeechSupported() {
  return useSyncExternalStore(
    subscribeNever,
    () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function',
    () => false,
  )
}

function speak(text: string, lang: string) {
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  const voice = synth
    .getVoices()
    .find((candidate) => candidate.lang.replace('_', '-').toLowerCase() === lang.toLowerCase())
  if (voice) utterance.voice = voice
  synth.speak(utterance)
}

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
  const { progress } = useJourney()
  const accent = progress.accent
  const speechSupported = useSpeechSupported()
  const scenario = getMissionScenario(mission, venue)
  const { persona } = scenario
  const links = getMissionLinks(mission.id, venue)

  const [phase, setPhase] = useState<Phase>('intro')
  const [items, setItems] = useState<ChatItem[]>([])
  const [pendingReply, setPendingReply] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [xpGained, setXpGained] = useState(0)
  const [draft, setDraft] = useState('')
  const [draftSpoken, setDraftSpoken] = useState(false)
  const [replyError, setReplyError] = useState<string | null>(null)

  const replyRequest = useRef<AbortController | null>(null)
  const finished = useRef(false)
  const nextId = useRef(0)
  const endRef = useRef<HTMLDivElement>(null)
  const voice = useVoiceInput((text) => {
    setDraft(text.slice(0, MAX_PRACTICE_REPLY_LENGTH))
    setDraftSpoken(true)
    setReplyError(null)
  })
  const voiceBusy = voice.status !== 'idle'
  const typing = Boolean(pendingReply)

  useEffect(() => () => {
    replyRequest.current?.abort()
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [items.length, typing, phase])

  function push(item: Omit<ChatItem, 'id'>) {
    const id = ++nextId.current
    setItems((previous) => [...previous, { ...item, id }])
  }

  function start() {
    push({ kind: 'ai', text: resolveLine(scenario.openingLine, accent) })
    setSuggestions(scenario.openingReplies)
    setPhase('chat')
  }

  async function reply(text: string, spoken = false) {
    const clean = text.trim()
    if (!clean || replyRequest.current || voiceBusy || phase !== 'chat') return

    const controller = new AbortController()
    replyRequest.current = controller
    const messages = items.map((item) => ({ role: item.kind === 'ai' ? 'model' : 'user', text: item.text }))
    messages.push({ role: 'user', text: clean })

    voice.clearError()
    setReplyError(null)
    setDraftSpoken(spoken)
    setDraft(clean)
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
        setReplyError(typeof result.error === 'string' ? result.error : 'The practice server did not return a reply. Try again.')
        return
      }
      replyText = result.reply
      nextSuggestions = Array.isArray(result.suggestions)
        ? result.suggestions.filter((suggestion: unknown) => typeof suggestion === 'string')
        : []
      feedback = result.feedback ?? null
    } catch {
      if (!controller.signal.aborted) setReplyError('Could not get a response from the practice server. Try again.')
      return
    } finally {
      if (!controller.signal.aborted) {
        replyRequest.current = null
        setPendingReply('')
      }
    }

    push({ kind: 'user', text: clean, feedback })
    push({ kind: 'ai', text: replyText })
    setSuggestions(nextSuggestions)
    setDraft('')
    setDraftSpoken(false)
    if (spoken && speechSupported) speak(replyText, getAccent(accent).lang)
  }

  const replyCount = items.filter(({ kind }) => kind === 'user').length

  function finishPractice() {
    if (phase !== 'chat' || !replyCount || replyRequest.current || voiceBusy || finished.current) return
    finished.current = true
    if (speechSupported) window.speechSynthesis.cancel()
    setXpGained(completePractice(mission.id).xpGained)
    setPhase('summary')
  }

  function restart() {
    if (speechSupported) window.speechSynthesis.cancel()
    setItems([])
    setSuggestions([])
    setDraft('')
    setDraftSpoken(false)
    setReplyError(null)
    finished.current = false
    setPhase('intro')
  }

  const completed = hasCompletedRealWorldMission(mission, progress, venue)
  const assessments = items.flatMap(({ feedback }) => feedback ? [feedback] : [])
  const strongReplies = assessments.filter(({ rating }) => rating === 'great').length

  return (
    <>
      <ScreenHeader
        title={scenario.title}
        subtitle={
          phase === 'chat'
            ? `Turn ${replyCount + 1} · ${persona.name}`
            : `AI practice · ${persona.name}, ${persona.role}`
        }
        backHref={links.details}
        action={
          phase === 'chat' ? (
            <button
              type="button"
              onClick={finishPractice}
              disabled={!replyCount || typing || voiceBusy}
              className="flex min-h-9 shrink-0 items-center rounded-full bg-secondary px-3 text-xs font-semibold text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50"
            >
              Finish practice
            </button>
          ) : (
            <Link
              href="/missions"
              className="flex h-8 shrink-0 items-center rounded-full bg-secondary px-3 text-xs font-semibold text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              Change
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
                {persona.name} · AI {persona.role}
              </h1>
              <p className="mt-1.5 max-w-[30ch] text-pretty text-sm leading-relaxed text-muted-foreground">
                {scenario.summary}
              </p>
            </div>

            <section className="rounded-3xl border border-border/70 bg-card p-4">
              <h2 className="text-sm font-semibold">In this conversation</h2>
              <ol className="mt-3 space-y-2.5">
                {scenario.practiceGoals.map((goal, index) => (
                  <li key={goal} className="flex items-center gap-3 text-sm leading-snug">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-bold text-secondary-foreground">
                      {index + 1}
                    </span>
                    {goal}
                  </li>
                ))}
              </ol>
            </section>

            <p className="flex gap-2 rounded-2xl bg-accent p-3.5 text-xs leading-relaxed text-accent-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-xp" aria-hidden="true" />
              <span>
                Speak or type your replies. Voice clips go to Gemini for transcription, and you can
                review the transcript before you send it. When you’ve covered your goals or want to stop, tap Finish practice.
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
                    speechSupported && !voiceBusy && item.kind === 'ai'
                      ? () => speak(item.text, getAccent(accent).lang)
                      : undefined
                  }
                />
              ))}
              {pendingReply && (
                <ChatMessage item={{ id: -1, kind: 'user', text: pendingReply }} personaName={persona.name} />
              )}
            </div>
            {typing && <TypingIndicator personaName={persona.name} />}

            {phase === 'summary' && (
              <section className="rounded-3xl bg-secondary p-5 duration-500 animate-in fade-in zoom-in-95">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary-foreground">
                    Practice complete
                  </p>
                  <XpChip solid={xpGained > 0} className={xpGained > 0 ? undefined : 'bg-card'}>
                    {xpGained > 0 ? `+${xpGained} XP` : 'XP already earned'}
                  </XpChip>
                </div>
                {assessments.length > 0 && (
                  <p className="mt-3 text-sm font-medium text-secondary-foreground">
                    <span className="text-2xl font-bold text-primary">{strongReplies} of {assessments.length}</span>{' '}
                    assessed {assessments.length === 1 ? 'reply was' : 'replies were'} strong
                  </p>
                )}
                <h2 className="mt-4 text-sm font-semibold">Phrases to take with you</h2>
                <ul className="mt-2 space-y-2">
                  {scenario.phrases.map(({ text, note }) => (
                    <li key={text} className="rounded-2xl bg-card px-3.5 py-2.5">
                      <p className="text-[13px] font-semibold leading-snug">“{text}”</p>
                      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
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
            Start conversation
          </button>
        )}

        {phase === 'chat' && (
          <>
            {suggestions.length > 0 && (
              <div role="group" aria-label="Suggested replies" className="space-y-1.5">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={typing || voiceBusy}
                    onClick={() => reply(suggestion)}
                    className="w-full rounded-2xl border border-border bg-card px-3.5 py-2.5 text-left text-[13px] font-medium leading-snug outline-none transition-all hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            <form
              className="flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                reply(draft, draftSpoken)
              }}
            >
              <label htmlFor="practice-reply" className="sr-only">
                Type your own reply
              </label>
              <input
                id="practice-reply"
                value={draft}
                maxLength={MAX_PRACTICE_REPLY_LENGTH}
                disabled={typing || voiceBusy}
                onChange={(event) => {
                  setDraft(event.target.value)
                  setReplyError(null)
                  voice.clearError()
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
                }}
                placeholder="Or type your own reply"
                autoComplete="off"
                enterKeyHint="send"
                className="h-12 min-w-0 flex-1 rounded-2xl border border-input bg-card px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30"
              />
              <button
                type="button"
                aria-label={voice.status === 'recording' ? 'Stop recording' : 'Record reply'}
                disabled={typing || (voiceBusy && voice.status !== 'recording')}
                onClick={() => {
                  if (voice.status === 'recording') {
                    voice.stop()
                  } else {
                    setReplyError(null)
                    if (speechSupported) window.speechSynthesis.cancel()
                    voice.start()
                  }
                }}
                className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-40"
              >
                {voice.status === 'recording'
                  ? <Square className="size-4" aria-hidden="true" />
                  : <Mic className="size-5" aria-hidden="true" />}
              </button>
              <button
                type="submit"
                aria-label={replyError ? 'Retry reply' : 'Send reply'}
                disabled={typing || voiceBusy || !draft.trim()}
                className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground outline-none transition-all focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
              >
                {replyError
                  ? <RotateCcw className="size-4" aria-hidden="true" />
                  : <Send className="size-4" aria-hidden="true" />}
              </button>
            </form>
            {voiceBusy && (
              <p role="status" className="text-xs text-muted-foreground">
                {voice.status === 'requesting' && 'Waiting for microphone access…'}
                {voice.status === 'recording' && 'Recording. Tap stop when you’re done.'}
                {voice.status === 'transcribing' && 'Transcribing your reply…'}
              </p>
            )}
            {(replyError || voice.error) && (
              <p role="alert" className="text-xs text-foreground">{replyError || voice.error}</p>
            )}
          </>
        )}

        {phase === 'summary' && (
          <>
            {completed && !scenario.partner ? (
              <Link href="/roadmap" className={cta('primary')}>
                See your roadmap
              </Link>
            ) : (
              <Link href={links.complete} className={cta('real')}>
                <Footprints className="size-4" aria-hidden="true" />
                {completed ? 'View partner coupon' : 'Start Real-World Mission'}
              </Link>
            )}
            <button type="button" onClick={restart} className={cta('outline')}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Practice again
            </button>
          </>
        )}
      </ScreenFooter>
    </>
  )
}
