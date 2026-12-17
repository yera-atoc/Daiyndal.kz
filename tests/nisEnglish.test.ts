import { describe, expect, it, beforeAll } from 'vitest'
import { signNeToken, verifyNeToken, cleanSummary, corsHeaders } from '@/lib/nisEnglish'

beforeAll(() => { process.env.NIS_ENGLISH_SECRET = 'test-secret' })

describe('nisEnglish token', () => {
  it('signs and verifies', async () => {
    const t = await signNeToken({ sid: 's1', gid: 'nzm', n: 'Әлия' })
    const p = await verifyNeToken(t)
    expect(p?.sid).toBe('s1')
    expect(p?.n).toBe('Әлия')
  })
  it('rejects tampered and expired tokens', async () => {
    const t = await signNeToken({ sid: 's1', gid: 'nzm', n: 'A' })
    const [b, s] = t.split('.')
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(b, 'base64url').toString()), sid: 's2' })).toString('base64url')
    expect(await verifyNeToken(`${forged}.${s}`)).toBeNull()
    expect(await verifyNeToken(t, Date.now() + 200 * 86400_000)).toBeNull()
    expect(await verifyNeToken('garbage')).toBeNull()
  })
  it('cleans summary', () => {
    const s = cleanSummary({ lessons: [3, 1, 1, 999, 'x'], solved: 12.4, mocks: [{ v: '1', score: 260, d: '2026-12-21T10' }] })
    expect(s).toEqual({ lessons: [1, 3], solved: 12, mocks: [{ v: '1', score: 200, d: '2026-12-21' }] })
  })
  it('cors only for the site', () => {
    expect(corsHeaders('https://nis-english.vercel.app')['Access-Control-Allow-Origin']).toBe('https://nis-english.vercel.app')
    expect(corsHeaders('https://evil.example')['Access-Control-Allow-Origin']).toBeUndefined()
  })
})
