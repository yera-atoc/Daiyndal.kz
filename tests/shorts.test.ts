import { describe, expect, it } from 'vitest'
import { SHORTS, shortsAllowed, splitHl } from '@/lib/shorts'
describe('shorts', () => {
  it('тек НЗМ-6 тобындағы Шыңғыс', () => {
    expect(shortsAllowed('Баймұхамбет Шыңғыс', 'НЗМ дайындық тобы - 6 сынып', 'g1')).toBe(true)
    expect(shortsAllowed('Шынгыс Ахмет', 'НЗМ-6 сынып 2 топ', 'g2')).toBe(true)
    expect(shortsAllowed('Әлихан', 'НЗМ дайындық тобы - 6 сынып', 'g1')).toBe(false)
    expect(shortsAllowed('Шыңғыс', '5 сынып - 4 English', 'g3')).toBe(false)
  })
  it('6 пән, сұрақ жауаптары дұрыс индексте', () => {
    expect(SHORTS).toHaveLength(6)
    for (const s of SHORTS) for (const c of s.cards) if (c.k === 'quiz') expect(c.a).toBeLessThan(c.o.length)
    expect(splitHl('a [[b]] c')).toEqual([{ t: 'a ', hl: false }, { t: 'b', hl: true }, { t: ' c', hl: false }])
  })
})
