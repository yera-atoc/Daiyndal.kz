import { describe, expect, it } from 'vitest'
import { isRevealed, revealAtOf } from '../lib/bilimTest'

describe('revealAt', () => {
  const subs = [{ id: 'math', revealAt: '2026-12-28T19:00:00+05:00' }, { id: 'quant' }]
  it('reads revealAt from subject config', () => {
    expect(revealAtOf(subs)).toBe('2026-12-28T19:00:00+05:00')
    expect(revealAtOf([{ id: 'math' }])).toBeNull()
    expect(revealAtOf(null)).toBeNull()
  })
  it('hides results until reveal time', () => {
    const r = revealAtOf(subs)
    expect(isRevealed(true, r, Date.parse('2026-12-28T18:59:00+05:00'))).toBe(false)
    expect(isRevealed(true, r, Date.parse('2026-12-28T19:00:01+05:00'))).toBe(true)
    expect(isRevealed(false, r, Date.parse('2026-12-29T10:00:00+05:00'))).toBe(false)
    expect(isRevealed(true, null)).toBe(true)
  })
})
