import { describe, expect, it } from 'vitest'
import { resultOpenFor } from '../lib/bilimTest'

describe('resultOpenFor', () => {
  const ids = ['math', 'quant', 'science']
  const e: any = {
    id: 'x-1', published: true, reveal_at: '2027-01-02T19:00:00+05:00', opens_at: '2027-01-02T08:00:00+05:00', closes_at: '2027-01-02T21:00:00+05:00',
    open_subjects: ids, subjects: ids.map((id, i) => ({ id, ...(i ? {} : { extraUntil: { 'Оқушы Б': '2027-01-02T23:00:00+05:00' } }) })),
  }
  const at = (t: string) => Date.parse(`2027-01-02T${t}:00+05:00`)
  it('opens only for finished students while the test is live', () => {
    expect(resultOpenFor(e, 'Оқушы А', ids, at('19:05'))).toBe(true)
    expect(resultOpenFor(e, 'Оқушы А', ['math', 'quant'], at('19:05'))).toBe(false)
  })
  it('opens for everyone after closing plus grace, later for a student with extra time', () => {
    expect(resultOpenFor(e, 'Оқушы А', ['math'], at('21:10'))).toBe(false)
    expect(resultOpenFor(e, 'Оқушы А', ['math'], at('21:26'))).toBe(true)
    expect(resultOpenFor(e, 'Оқушы Б', ['math'], at('22:00'))).toBe(false)
    expect(resultOpenFor(e, 'Оқушы Б', ids, at('22:00'))).toBe(true)
  })
  it('keeps unpublished closed and leaves exams without a reveal time unchanged', () => {
    expect(resultOpenFor({ ...e, published: false }, 'Оқушы А', ids, at('19:05'))).toBe(false)
    expect(resultOpenFor({ ...e, reveal_at: null }, 'Оқушы А', [], at('19:05'))).toBe(true)
  })
})
