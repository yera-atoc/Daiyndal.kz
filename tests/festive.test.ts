import { describe, expect, it } from 'vitest'
import { TIPS, WISHES, daysToNewYear, isFestive, pickFestive } from '@/lib/festive'

describe('мереке', () => {
  it('кезең: 20.12–10.01', () => {
    expect(isFestive('2026-12-19')).toBe(false)
    expect(isFestive('2026-12-23')).toBe(true)
    expect(isFestive('2027-01-10')).toBe(true)
    expect(isFestive('2027-01-11')).toBe(false)
  })
  it('Жаңа жылға дейінгі күн', () => {
    expect(daysToNewYear('2026-12-23')).toBe(9)
    expect(daysToNewYear('2027-01-01')).toBe(0)
    expect(daysToNewYear('2027-01-02')).toBe(-1)
  })
  it('тілек пен кеңес тұрақты, күн сайын жаңарады, ауысып тұрады', () => {
    const a = pickFestive('2026-12-23', 'Алия')
    expect(pickFestive('2026-12-23', 'Алия')).toEqual(a)
    expect(pickFestive('2026-12-24', 'Алия').wish).not.toBe(a.wish)
    expect(pickFestive('2026-12-23', 'Алия', 1).tip).not.toEqual(a.tip)
    expect(WISHES.every((w) => w.length > 10)).toBe(true)
    expect(TIPS.every((t) => t.icon && t.text.length > 10)).toBe(true)
  })
})
