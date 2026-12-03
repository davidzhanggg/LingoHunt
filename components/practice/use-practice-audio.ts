'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { AccentId, VoiceProfile } from '@/lib/data'

type Playback = { controller: AbortController; audio?: HTMLAudioElement }
type AudioStatus = { messageId: number; loading?: true; error?: string }

export function usePracticeAudio(accent: AccentId, voiceProfile: VoiceProfile) {
  const selection = useRef({ accent, voiceProfile })
  const clips = useRef(new Map<string, string>())
  const active = useRef<Playback | null>(null)
  const [status, setStatus] = useState<AudioStatus | null>(null)

  const cancel = useCallback(() => {
    active.current?.controller.abort()
    active.current?.audio?.pause()
    active.current = null
  }, [])

  useEffect(() => {
    selection.current = { accent, voiceProfile }
    setStatus(null)
    return cancel
  }, [accent, voiceProfile, cancel])

  useEffect(() => {
    const cache = clips.current
    return () => {
      cache.forEach((url) => URL.revokeObjectURL(url))
      cache.clear()
    }
  }, [])

  function stop() {
    cancel()
    setStatus(null)
  }

  async function play(messageId: number, text: string, autoplay = false) {
    stop()
    const controller = new AbortController()
    const playback: Playback = { controller }
    active.current = playback

    const requested = selection.current
    const cache = clips.current
    const clipKey = JSON.stringify([requested.accent, requested.voiceProfile, text])
    let url = cache.get(clipKey)

    try {
      if (!url) {
        setStatus({ messageId, loading: true })
        const response = await fetch('/api/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, ...requested }),
          signal: controller.signal,
        })
        if (!response.ok) {
          const result = await response.json().catch(() => null)
          if (!controller.signal.aborted) {
            setStatus({
              messageId,
              error: typeof result?.error === 'string' ? result.error : 'Could not load practice audio. Try Listen again.',
            })
          }
          return
        }

        const blob = await response.blob()
        if (controller.signal.aborted) return
        url = URL.createObjectURL(blob)
        cache.set(clipKey, url)
      }

      // Keep cached playback synchronous with the tap so it also works after autoplay is blocked.
      const audio = new Audio(url)
      playback.audio = audio
      await audio.play()
      if (!controller.signal.aborted) setStatus(null)
    } catch (error) {
      if (controller.signal.aborted) return
      const blocked = error instanceof DOMException && error.name === 'NotAllowedError'
      if (!blocked && url) {
        URL.revokeObjectURL(url)
        cache.delete(clipKey)
      }
      setStatus({
        messageId,
        error: blocked
          ? (autoplay ? 'Tap Listen to play this reply.' : 'Tap Listen again to play the loaded audio.')
          : 'Could not play practice audio. Try Listen again.',
      })
    }
  }

  return { play, stop, status }
}
