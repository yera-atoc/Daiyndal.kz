import { describe, expect, it } from 'vitest'
import { buildPlan, pickTemplate } from '@/lib/ktp'
import { swLevel } from '@/lib/ktp/speakWrite'

describe('Speak & Write КТП', () => {
  it('деңгей: A 3–5, B НЗМ және 6–8, C 9–11', () => {
    expect(swLevel(4, false)).toBe('A')
    expect(swLevel(5, false)).toBe('A')
    expect(swLevel(5, true)).toBe('B')
    expect(swLevel(8, false)).toBe('B')
    expect(swLevel(10, false)).toBe('C')
  })
  it('НЗМ ағылшын тобы — B, аптасына 3 сабақ: Say → Write → Film', () => {
    const t = pickTemplate('Ағылшын тілі', 'НЗМ-2 (6 сынып)')!
    expect(t.id).toBe('nzmeng')
    const p = buildPlan(t, 3, '2026-12-07')
    expect(p[0].topic).toContain('Unit 1 · My winter holidays — Say it')
    expect(p[2].topic).toContain('Film it')
  })
  it('математика тобына әсер жоқ', () => expect(pickTemplate('Математика', '5-сынып 1-топ')?.id).toBe('math5'))
})
