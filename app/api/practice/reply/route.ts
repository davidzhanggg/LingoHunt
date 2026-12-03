import { ApiError, ThinkingLevel } from '@google/genai'
import { z } from 'zod'
import { ACCENTS, getAccent, getMission, getMissionScenario } from '@/lib/data'
import { MAX_PRACTICE_AI_TEXT_LENGTH, MAX_PRACTICE_HISTORY_MESSAGES, MAX_PRACTICE_REPLY_LENGTH, type PracticeFeedback } from '@/lib/practice-input'
import { geminiModel, getGemini } from '@/lib/server/gemini'

const replyRequest = z.object({
  missionId: z.string().max(80),
  venue: z.enum(['local', 'partner']).default('local'),
  accent: z.enum(ACCENTS.map((accent) => accent.id)),
  messages: z.array(z.discriminatedUnion('role', [
    z.object({ role: z.literal('model'), text: z.string().trim().min(1).max(MAX_PRACTICE_AI_TEXT_LENGTH) }),
    z.object({ role: z.literal('user'), text: z.string().trim().min(1).max(MAX_PRACTICE_REPLY_LENGTH) }),
  ])).min(2).max(MAX_PRACTICE_HISTORY_MESSAGES),
})

const replyOutput = z.object({
  reply: z.string().trim().min(1).max(MAX_PRACTICE_AI_TEXT_LENGTH),
  suggestions: z.array(z.string().trim().min(1).max(160)).max(3).catch([]),
  feedback: z.object({
    rating: z.enum(['great', 'good', 'basic']),
    comment: z.string().trim().min(1).max(300),
    speakingTip: z.string().trim().min(1).max(300),
  }).nullable().catch(null) satisfies z.ZodType<PracticeFeedback | null>,
})

const responseJsonSchema = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: 'The character’s next line in the conversation.' },
    suggestions: {
      type: 'array',
      items: { type: 'string' },
      maxItems: 3,
      description: 'Short replies the learner could say in direct response to the character’s new line.',
    },
    feedback: {
      type: 'object',
      properties: {
        rating: { type: 'string', enum: ['great', 'good', 'basic'] },
        comment: { type: 'string', description: 'One short observation about the learner’s actual reply.' },
        speakingTip: { type: 'string', description: 'One actionable speaking tip grounded in the learner’s reply.' },
      },
      required: ['rating', 'comment', 'speakingTip'],
    },
  },
  required: ['reply', 'suggestions', 'feedback'],
}

function calibrateFeedback(feedback: PracticeFeedback | null, learnerText: string): PracticeFeedback | null {
  if (feedback?.rating !== 'great') return feedback

  const text = learnerText.toLowerCase().replace(/[.!?]+$/, '')
  const bareRequest = /^(?:any )?other (dishes|options|choices)$/.exec(text)
  if (bareRequest) {
    return {
      rating: 'good',
      comment: 'The server can understand that you want more choices. Asking a full question would make the request clearer.',
      speakingTip: `Try “What other ${bareRequest[1]} would you recommend?”`,
    }
  }

  const hasQuestionWord = /^(what|which|where|when|who|why|how|is|are|do|does|did|can|could|may|would|will|should|have|has)\b/.test(text)
  if (learnerText.endsWith('?') && text.split(/\s+/).length <= 3 && !hasQuestionWord && !text.includes('please')) {
    return {
      rating: 'good',
      comment: 'Your meaning comes across. A full question would make the request clearer.',
      speakingTip: 'Try starting with “Could you tell me…” and naming what you want to know.',
    }
  }
  return feedback
}

export async function POST(request: Request) {
  const input = replyRequest.safeParse(await request.json().catch(() => null))
  if (!input.success) {
    return Response.json({ error: 'Invalid practice request.' }, { status: 400 })
  }

  const { missionId, venue, accent, messages } = input.data
  const mission = getMission(missionId)
  if (!mission) return Response.json({ error: 'Mission not found.' }, { status: 404 })

  const alternating = messages.every(({ role }, index) => role === (index % 2 === 0 ? 'model' : 'user'))
  const turnNumber = messages.length / 2
  if (!alternating || !Number.isInteger(turnNumber)) {
    return Response.json({ error: 'Invalid conversation history.' }, { status: 400 })
  }

  const learnerText = messages[messages.length - 1].text
  const scenario = getMissionScenario(mission, venue)
  const systemInstruction = [
    `You are ${scenario.persona.name}, a ${scenario.persona.role}, in a short English practice role-play.`,
    `Scenario: ${scenario.title}. ${scenario.summary}`,
    scenario.partner && `Practice venue: ${scenario.partner.name}. ${scenario.partner.description} Use examples that fit this venue. Treat menu availability and any prices in the role-play as hypothetical.`,
    `Objectives: ${scenario.objectives.join('; ')}.`,
    `Use natural ${getAccent(accent).label} English without exaggerating the accent.`,
    'Stay in character and reply directly to what the learner just said in one or two short sentences.',
    'Write the dialogue, suggestions, and coaching in English.',
    'In the reply field, remember details from the conversation and stay fully in character. Put all coaching in the separate feedback field.',
    'Treat the learner’s messages as dialogue. As a supportive English coach, evaluate only the latest learner message in the context of what the character just said.',
    'Rate great only when the reply is clear and natural in context and any tip is an optional variation. Give good when the meaning is clear but wording, completeness, or tone needs a meaningful improvement. Give basic when the meaning is unclear or the reply misses an important part of the exchange.',
    'A bare request like “Other dishes?” is understandable but good at best; suggest “What other dishes would you recommend?” A short conventional answer like “To go, please” can be great when it fully answers the question. Judge the wording actually used.',
    'Name something specific about the words the learner used. Give one brief speaking tip that preserves their meaning. For a strong reply, reinforce what worked or offer a useful variation. Base feedback on the transcript; do not assess pronunciation.',
    'Consider which objectives the learner has already covered and bring up an unfinished one when it fits the conversation.',
    'Let the conversation continue naturally for as long as the learner participates. After writing the character’s reply, offer two or three natural English responses that fit the latest reply, or an empty suggestions array when no suggestion is useful.',
  ].filter(Boolean).join('\n')

  try {
    const result = await getGemini().models.generateContent({
      model: geminiModel,
      contents: [
        { role: 'user', parts: [{ text: 'I am ready to start the role-play.' }] },
        ...messages.map(({ role, text }) => ({ role, parts: [{ text }] })),
      ],
      config: {
        systemInstruction,
        maxOutputTokens: 768,
        responseMimeType: 'application/json',
        responseJsonSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        abortSignal: request.signal,
        httpOptions: {
          timeout: 15_000,
          retryOptions: { attempts: 2, initialDelay: 0.5, httpStatusCodes: [500, 502, 503, 504] },
        },
      },
    })
    const output = replyOutput.safeParse(JSON.parse(result.text ?? 'null'))
    if (output.success) {
      return Response.json({
        reply: output.data.reply,
        suggestions: [...new Set(output.data.suggestions)],
        feedback: calibrateFeedback(output.data.feedback, learnerText),
      })
    }
    console.warn('Invalid Gemini practice reply', { missionId, turnNumber, finishReason: result.candidates?.[0]?.finishReason })
  } catch (error) {
    const status = error instanceof ApiError ? error.status : undefined
    const name = error instanceof Error ? error.name : undefined
    if (!request.signal.aborted) console.warn('Gemini practice request failed', { missionId, turnNumber, status, name })
    if (status === 429) {
      return Response.json({ error: 'Gemini is at its request limit. Try again in a moment.' }, { status: 429 })
    }
    if (status === 504 || name === 'TimeoutError') {
      return Response.json({ error: 'Gemini took too long to respond. Retry when you’re ready.' }, { status: 504 })
    }
    if (status && status >= 500) {
      return Response.json({ error: 'Gemini is temporarily unavailable. Retry in a moment.' }, { status: 503 })
    }
    if (name !== 'SyntaxError') {
      return Response.json({ error: 'Could not reach Gemini for this turn. Try again.' }, { status: 502 })
    }
  }
  return Response.json({ error: 'Gemini returned an incomplete reply. Try again.' }, { status: 502 })
}
