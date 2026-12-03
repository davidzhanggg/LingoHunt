import 'server-only'

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { getMission } from '@/lib/data'
import { isPartnerDemoMode } from '@/lib/server/partner-demo-mode'

const TTL_SECONDS = 10 * 60
const TOKEN = /^[A-Za-z0-9_-]{32}$/

type Challenge = { missionId: string; learnerHash: string; expiresAt: number }
type Entry = { value: string; expiresAt: number }
const development = globalThis as typeof globalThis & { lingohuntPartnerVerification?: Map<string, Entry> }

export class VerificationError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

export function createPartnerDemoChallenge(missionId: string) {
  if (!getMission(missionId)?.partner) throw new VerificationError('Partner mission not found.', 404)
  return randomBytes(24).toString('base64url')
}

export function simulatePartnerApproval(missionId: string, code: string) {
  if (!isPartnerDemoMode()) throw new VerificationError('Simulated scans are only available in demo mode.', 403)
  if (!getMission(missionId)?.partner || !TOKEN.test(code)) {
    throw new VerificationError('Invalid demo verification request.', 400)
  }
  return { approved: true, missionId }
}

function key(code: string, suffix = 'challenge') {
  return `lingohunt:partner:${code}:${suffix}`
}

function digest(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

function matches(leftHash: string, right: string): boolean {
  return timingSafeEqual(Buffer.from(leftHash, 'hex'), Buffer.from(digest(right), 'hex'))
}

function staffCodeFor(missionId: string): string {
  let staffCode: unknown
  try {
    staffCode = JSON.parse(process.env.PARTNER_STAFF_CODES ?? '{}')?.[missionId]
  } catch {
    // Treat invalid deployment configuration as unavailable.
  }
  if (typeof staffCode !== 'string' || staffCode.length < 12) {
    throw new VerificationError('QR verification is not configured for this partner.', 503)
  }
  return staffCode
}

function localStore() {
  if (!process.env.UPSTASH_REDIS_REST_URL && !process.env.UPSTASH_REDIS_REST_TOKEN && process.env.NODE_ENV === 'development') {
    return development.lingohuntPartnerVerification ??= new Map()
  }
  return undefined
}

async function redis<T>(command: (string | number)[]): Promise<T> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new VerificationError('QR verification storage is not configured.', 503)

  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  })
  const body = await response.json()
  if (!response.ok || body.error) throw new VerificationError('QR verification is temporarily unavailable.', 503)
  return body.result as T
}

async function read(keyName: string): Promise<string | null> {
  const store = localStore()
  if (!store) return redis<string | null>(['GET', keyName])
  const entry = store.get(keyName)
  return entry && entry.expiresAt > Date.now() ? entry.value : null
}

async function writeOnce(keyName: string, value: string, seconds: number): Promise<void> {
  const store = localStore()
  if (!store) {
    await redis(['SET', keyName, value, 'EX', seconds, 'NX'])
    return
  }
  const now = Date.now()
  for (const [id, entry] of store) if (entry.expiresAt <= now) store.delete(id)
  if (!store.has(keyName)) store.set(keyName, { value, expiresAt: now + seconds * 1000 })
}

async function countAttempts(code: string, expiresAt: number) {
  const attemptKey = key(code, 'attempts')
  const store = localStore()
  if (store) {
    const previous = store.get(attemptKey)
    const count = Number(previous?.value ?? 0) + 1
    store.set(attemptKey, { value: String(count), expiresAt })
    return count
  }
  return redis<number>([
    'EVAL',
    "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end; return n",
    1, attemptKey, Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)),
  ])
}

export async function getPartnerChallenge(code: string): Promise<Challenge> {
  if (!TOKEN.test(code)) throw new VerificationError('This QR code is invalid or expired.', 410)
  const stored = await read(key(code))
  const challenge: Challenge | null = stored ? JSON.parse(stored) : null
  if (!challenge || challenge.expiresAt <= Date.now()) {
    throw new VerificationError('This QR code expired. Ask the learner to generate a new one.', 410)
  }
  return challenge
}

export async function createPartnerChallenge(missionId: string) {
  if (!getMission(missionId)?.partner) throw new VerificationError('Partner mission not found.', 404)
  staffCodeFor(missionId)
  const code = randomBytes(24).toString('base64url')
  const learnerKey = randomBytes(24).toString('base64url')
  const expiresAt = Date.now() + TTL_SECONDS * 1000
  await writeOnce(key(code), JSON.stringify({ missionId, learnerHash: digest(learnerKey), expiresAt }), TTL_SECONDS)
  return { code, learnerKey, expiresAt }
}

export async function approvePartnerChallenge(code: string, staffCode: string) {
  const challenge = await getPartnerChallenge(code)
  if (await countAttempts(code, challenge.expiresAt) > 5) {
    throw new VerificationError('Too many attempts. Ask the learner to generate a new QR code.', 429)
  }
  if (!matches(digest(staffCodeFor(challenge.missionId)), staffCode)) {
    throw new VerificationError('That staff code is incorrect for this location.', 403)
  }
  const secondsLeft = Math.ceil((challenge.expiresAt - Date.now()) / 1000)
  if (secondsLeft <= 0) throw new VerificationError('This QR code expired. Ask the learner to generate a new one.', 410)
  await writeOnce(key(code, 'approved'), 'yes', secondsLeft)
}

export async function getPartnerApproval(code: string, learnerKey: string) {
  const challenge = await getPartnerChallenge(code)
  if (!TOKEN.test(learnerKey) || !matches(challenge.learnerHash, learnerKey)) {
    throw new VerificationError('This QR code belongs to another session.', 403)
  }
  const approved = (await read(key(code, 'approved'))) === 'yes'
  return { approved, missionId: challenge.missionId }
}
