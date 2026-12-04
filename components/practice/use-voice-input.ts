'use client'

import { useEffect, useRef, useState } from 'react'
import { MAX_VOICE_RECORDING_MS, MAX_VOICE_UPLOAD_BYTES, VOICE_MIME_TYPES } from '@/lib/practice-input'

type VoiceStatus = 'idle' | 'requesting' | 'recording' | 'transcribing'

export function useVoiceInput(onTranscript: (text: string) => void) {
  const [status, setStatus] = useState<VoiceStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const active = useRef<AbortController | null>(null)
  const stopCapture = useRef<(() => void) | null>(null)
  const transcriptHandler = useRef(onTranscript)

  useEffect(() => {
    transcriptHandler.current = onTranscript
  }, [onTranscript])

  useEffect(() => () => {
    active.current?.abort()
    active.current = null
    stopCapture.current?.()
  }, [])

  function finish(controller: AbortController, message: string | null = null) {
    if (active.current !== controller) return
    active.current = null
    stopCapture.current = null
    setStatus('idle')
    setError(message)
  }

  async function start() {
    if (active.current) return
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Voice input needs a supported browser on HTTPS or localhost.')
      return
    }

    const mimeType = VOICE_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type))
    if (!mimeType) {
      setError('This browser cannot record in a supported format.')
      return
    }

    const controller = new AbortController()
    active.current = controller
    setStatus('requesting')
    let stream: MediaStream | undefined

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const tracks = stream.getTracks()
      if (controller.signal.aborted) {
        tracks.forEach((track) => track.stop())
        return
      }

      const recorder = new MediaRecorder(stream, { mimeType })
      const chunks: Blob[] = []
      let timer: number | undefined
      let recordingFailed = false

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data)
      }
      recorder.onerror = () => {
        recordingFailed = true
        window.clearTimeout(timer)
        tracks.forEach((track) => track.stop())
        finish(controller, 'Could not record your reply. Try again.')
      }
      recorder.onstop = async () => {
        window.clearTimeout(timer)
        tracks.forEach((track) => track.stop())
        if (controller.signal.aborted || recordingFailed) return
        stopCapture.current = null

        const audio = new Blob(chunks, { type: mimeType })
        if (!audio.size || audio.size > MAX_VOICE_UPLOAD_BYTES) {
          finish(controller, 'Could not use that recording. Try recording a short reply again.')
          return
        }

        setStatus('transcribing')
        const form = new FormData()
        form.append('audio', audio, mimeType === 'audio/webm' ? 'reply.webm' : 'reply.mp4')

        try {
          const response = await fetch('/api/transcribe', {
            method: 'POST',
            body: form,
            signal: controller.signal,
          })
          const result = await response.json()
          if (controller.signal.aborted) return
          if (!response.ok || typeof result.text !== 'string' || !result.text.trim()) {
            const message = typeof result.error === 'string' ? result.error : 'No transcript received. Try again.'
            finish(controller, message)
            return
          }
          finish(controller)
          transcriptHandler.current(result.text)
        } catch {
          finish(controller, 'Could not transcribe your reply. Try again.')
        }
      }

      stopCapture.current = () => {
        window.clearTimeout(timer)
        if (recorder.state !== 'inactive') recorder.stop()
        tracks.forEach((track) => track.stop())
      }
      recorder.start()
      timer = window.setTimeout(() => stopCapture.current?.(), MAX_VOICE_RECORDING_MS)
      setStatus('recording')
    } catch (cause) {
      stream?.getTracks().forEach((track) => track.stop())
      const denied = cause instanceof DOMException && cause.name === 'NotAllowedError'
      finish(controller, denied
        ? 'Microphone access was blocked. Allow access in your browser to continue.'
        : 'Could not start the microphone. Try again.')
    }
  }

  function stop() {
    if (status !== 'recording' || !stopCapture.current) return
    setStatus('transcribing')
    stopCapture.current()
  }

  return { status, error, start, stop, clearError: () => setError(null) }
}
