import { describe, expect, it } from 'vitest'
import { SHORTS, englishShorts, shortsAllowed, shortsFor, splitHl } from '@/lib/shorts'
describe('shorts', () => {
  it('НЗМ топтарының бәріне — 6 пән', () => {
    expect(shortsAllowed('Баймұхамбет Шыңғыс', 'НЗМ дайындық тобы - 6 сынып', 'g1')).toBe(true)
    expect(shortsFor('Әлихан', 'НЗМ-6 сынып 2 топ', 'g2')).toHaveLength(6)
    expect(shortsAllowed('Шыңғыс', '5 сынып - 4 English', 'g3')).toBe(false)
    expect(SHORTS.every((s) => s.cards.length >= 20)).toBe(true)
  })
  it('ағылшын оқитындарға — деңгейіне сай бір English Reading', () => {
    expect(shortsFor('Әлихан', 'НЗМ дайындық тобы - 5 сынып', 'g1')).toHaveLength(6)
    expect(shortsFor('Әлихан', 'НИШ 4 сынып', 'g1')).toHaveLength(6)
    expect(englishShorts('4 сынып English', 'x')?.id).toBe('en-a2')
    expect(englishShorts('2 сынып ағылшын', 'x')?.id).toBe('en-a1')
    expect(englishShorts('IELTS 10 сынып', 'x')?.id).toBe('en-b2')
    expect(englishShorts('8 сынып English', 'x')?.id).toBe('english')
    expect(englishShorts('Starter A1', 'x')?.id).toBe('en-a1')
    expect(englishShorts('5 сынып математика', 'x')).toBeNull()
  })
  it('сұрақ жауаптары дұрыс индексте', () => {
    expect(SHORTS).toHaveLength(6)
    const all = [...SHORTS, ...['2 сынып English', '4 сынып English', 'IELTS'].map((n) => englishShorts(n, 'x')!)]
    for (const s of all) for (const c of s.cards) if (c.k === 'quiz') expect(c.a).toBeLessThan(c.o.length)
    expect(splitHl('a [[b]] c')).toEqual([{ t: 'a ', hl: false }, { t: 'b', hl: true }, { t: ' c', hl: false }])
  })
})
