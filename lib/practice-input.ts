import type { Rating } from '@/lib/data'

export const MAX_PRACTICE_REPLY_LENGTH = 1000
export const MAX_PRACTICE_HISTORY_MESSAGES = 20
export const MAX_PRACTICE_AI_TEXT_LENGTH = 4000
export const MAX_VOICE_RECORDING_MS = 20_000
export const MAX_VOICE_UPLOAD_BYTES = 2 * 1024 * 1024
export const VOICE_MIME_TYPES = ['audio/webm', 'audio/mp4'] as const

export type PracticeFeedback = {
  rating: Rating
  comment: string
  speakingTip: string
}
