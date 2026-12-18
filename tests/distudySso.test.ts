import { describe, it, expect } from 'vitest'
import { signDistudyToken, verifyDistudyToken } from '@/lib/distudySso'

describe('DiStudy SSO токені', () => {
  process.env.BILIM_TEST_SECRET = 'test-secret'
  it('қолтаңба дұрыс болса тексеріледі және пакет (ent) қайтарылады', async () => {
    const t = await signDistudyToken({ sid: 'abc', name: 'Оқушы', grade: 6, ent: ['nat'] })
    expect(await verifyDistudyToken(t!)).toEqual({ sid: 'abc', name: 'Оқушы', ent: ['nat'] })
  })
  it('өзгертілген немесе жалған токен қабылданбайды', async () => {
    const t = (await signDistudyToken({ sid: 'abc', name: 'A', grade: 6, ent: [] }))!
    const [b, s] = t.split('.')
    const forged = Buffer.from(JSON.stringify({ v: 1, sid: 'abc', n: 'A', e: ['nat'], exp: 9999999999 })).toString('base64url')
    expect(await verifyDistudyToken(`${forged}.${s}`)).toBeNull()
    expect(await verifyDistudyToken(`${b}.00`)).toBeNull()
    expect(await verifyDistudyToken('')).toBeNull()
  })
})
