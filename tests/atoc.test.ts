import { describe, expect, it } from 'vitest'
import { isAtocGroup } from '@/lib/atoc'

describe('isAtocGroup', () => {
  it('7–10-сынып ағылшын топтары', () => {
    expect(isAtocGroup('preielts1', 'Pre-IELTS 9–10 сынып · 1-топ')).toBe(true)
    expect(isAtocGroup('preielts810', 'Pre-IELTS 8-10')).toBe(true)
    expect(isAtocGroup('eng9', 'English - 9 class')).toBe(true)
    expect(isAtocGroup('x', 'English - 7 class')).toBe(true)
  })
  it('басқа топтар емес', () => {
    expect(isAtocGroup('eng11', '11-English Group')).toBe(false)
    expect(isAtocGroup('nzm', 'НЗМ дайындық тобы - 6 сынып')).toBe(false)
    expect(isAtocGroup('eng4', '4 class - English')).toBe(false)
    expect(isAtocGroup('a1a2', 'English A1–A2')).toBe(false)
  })
})

import { signNeToken, verifyNeToken } from '@/lib/nisEnglish'
describe('AtoC токені', () => {
  it('nis-english токені AtoC-қа жарамайды және керісінше', async () => {
    process.env.NIS_ENGLISH_SECRET = 'test-secret'
    const t = await signNeToken({ sid: '1', gid: 'eng9', n: 'A' }, Date.now(), 'atoc')
    expect((await verifyNeToken(t, Date.now(), 'atoc'))?.sid).toBe('1')
    expect(await verifyNeToken(t)).toBeNull()
    const ne = await signNeToken({ sid: '1', gid: 'nzm', n: 'A' })
    expect(await verifyNeToken(ne, Date.now(), 'atoc')).toBeNull()
  })
})
