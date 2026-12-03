'use client'

import { useInterfaceLanguage } from '@/components/interface-language'
import { Lightbulb, Volume2 } from 'lucide-react'
import type { PracticeFeedback } from '@/lib/practice-input'
import { cn } from '@/lib/utils'

export type ChatItem = {
  id: number
  kind: 'ai' | 'user'
  text: string
  feedback?: PracticeFeedback | null
}

const RATINGS: Record<PracticeFeedback['rating'], { label: string; className: string }> = {
  great: { label: 'Strong reply', className: 'bg-secondary text-secondary-foreground' },
  good: { label: 'Good start', className: 'bg-xp-soft text-xp' },
  basic: { label: 'Keep building', className: 'bg-real-soft text-real-ink' },
}

function FeedbackCard({ feedback }: { feedback: PracticeFeedback | null }) {
  const { t } = useInterfaceLanguage()
  const rating = feedback ? RATINGS[feedback.rating] : null

  return (
    <div className="w-full rounded-2xl border border-dashed border-input p-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t('Feedback')}
        </p>
        {rating && (
          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', rating.className)}>
            {t(rating.label)}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[13px] leading-relaxed">
        {feedback ? <span lang="en">{feedback.comment}</span> : t('Feedback was unavailable for this reply.')}
      </p>
      {feedback && (
        <p className="mt-1.5 flex gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-xp" aria-hidden="true" />
          <span><span className="font-semibold text-foreground">{t('Speaking tip:')}</span> <span lang="en">{feedback.speakingTip}</span></span>
        </p>
      )}
    </div>
  )
}

export function ChatMessage({
  item,
  personaName,
  onListen,
  audioLoading,
  audioError,
}: {
  item: ChatItem
  personaName: string
  onListen?: () => void
  audioLoading?: boolean
  audioError?: string
}) {
  const { t } = useInterfaceLanguage()
  const isUser = item.kind === 'user'

  return (
    <div
      className={cn(
        'flex flex-col duration-300 animate-in fade-in slide-in-from-bottom-1',
        isUser ? 'items-end' : 'items-start',
      )}
    >
      <div
        className={cn(
          'max-w-[85%] rounded-3xl px-4 py-3',
          isUser
            ? 'rounded-br-lg bg-accent text-accent-foreground'
            : 'rounded-bl-lg border border-border/70 bg-card',
        )}
      >
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {isUser ? t('You') : personaName}
        </p>
        <p lang="en" className="mt-0.5 text-sm font-medium leading-relaxed">{item.text}</p>
      </div>
      {!isUser && onListen && (
        <button
          type="button"
          onClick={onListen}
          disabled={audioLoading}
          className="ml-1 mt-1 inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold text-primary outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-60"
        >
          <Volume2 className="size-3.5" aria-hidden="true" />
          {audioLoading ? t('Loading audio…') : t('Listen')}
        </button>
      )}
      {audioError && <p role="status" className="ml-3 text-xs text-muted-foreground">{t(audioError)}</p>}
      {isUser && item.feedback !== undefined && (
        <div className="mt-3 w-full"><FeedbackCard feedback={item.feedback} /></div>
      )}
    </div>
  )
}

export function TypingIndicator({ personaName }: { personaName: string }) {
  const { t } = useInterfaceLanguage()
  return (
    <div
      role="status"
      aria-label={t('{name} is typing', { name: personaName })}
      className="flex w-fit items-center gap-1.5 rounded-3xl rounded-bl-lg border border-border/70 bg-card px-4 py-4 duration-200 animate-in fade-in"
    >
      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:120ms]" />
      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:240ms]" />
    </div>
  )
}
