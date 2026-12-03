import { z } from 'zod'
import { ACCENTS, getAccent, type AccentId, type VoiceProfile } from '@/lib/data'
import { MAX_PRACTICE_AI_TEXT_LENGTH } from '@/lib/practice-input'

const VOICES: Record<VoiceProfile, Record<AccentId, string>> = {
  feminine: {
    american: 'en-US-JennyNeural',
    british: 'en-GB-SoniaNeural',
    australian: 'en-AU-NatashaNeural',
    singaporean: 'en-SG-LunaNeural',
  },
  masculine: {
    american: 'en-US-KaiNeural',
    british: 'en-GB-RyanNeural',
    australian: 'en-AU-WilliamNeural',
    singaporean: 'en-SG-WayneNeural',
  },
}

const speechRequest = z.object({
  text: z.string().trim().min(1).max(MAX_PRACTICE_AI_TEXT_LENGTH)
    .regex(/^[\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]+$/u),
  accent: z.enum(ACCENTS.map(({ id }) => id)),
  voiceProfile: z.enum(['feminine', 'masculine']).default('feminine'),
})

const xmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

export async function POST(request: Request) {
  const input = speechRequest.safeParse(await request.json().catch(() => null))
  if (!input.success) return Response.json({ error: 'Invalid text, accent, or voice profile for speech.' }, { status: 400 })

  const key = process.env.AZURE_SPEECH_KEY?.trim()
  const region = process.env.AZURE_SPEECH_REGION?.trim().toLowerCase()
  if (!key || !region || !/^[a-z0-9]+$/.test(region)) {
    return Response.json({ error: 'Practice audio is unavailable on this deployment.' }, { status: 503 })
  }

  const { text, accent, voiceProfile } = input.data
  const { lang } = getAccent(accent)
  const voice = VOICES[voiceProfile][accent]
  const escapedText = text.replace(/[&<>"']/g, (character) => xmlEntities[character])
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}"><voice name="${voice}">${escapedText}</voice></speak>`

  try {
    const audio = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      },
      body: ssml,
      cache: 'no-store',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(15_000)]),
    })
    if (audio.ok && audio.body) {
      return new Response(audio.body, {
        headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' },
      })
    }
    await audio.body?.cancel()
    if (audio.status === 429) {
      return Response.json({ error: 'Practice audio is at its request limit. Try again in a moment.' }, { status: 429 })
    }
    console.warn('Azure Speech returned HTTP', audio.status)
  } catch (error) {
    if (!request.signal.aborted) console.warn('Could not reach Azure Speech', error instanceof Error ? error.name : '')
  }
  return Response.json({ error: 'Could not load practice audio. Try Listen again.' }, { status: 502 })
}
