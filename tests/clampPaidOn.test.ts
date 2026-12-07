import { describe, expect, it } from 'vitest'
import { clampPaidOn, nextDeadlineAfter } from '@/lib/payments'

describe('clampPaidOn', () => {
  const today = '2026-12-07'
  it('өткен күнді қабылдайды', () => expect(clampPaidOn('2026-11-20', today)).toBe('2026-11-20'))
  it('болашақ күн — бүгін', () => expect(clampPaidOn('2026-12-10', today)).toBe(today))
  it('120 күннен ескі — бүгін', () => expect(clampPaidOn('2026-07-01', today)).toBe(today))
  it('қате формат — бүгін', () => expect(clampPaidOn('20.11.2026', today)).toBe(today))
  it('кешіккен төлем келесі күнді бір айға жылжытады', () => expect(nextDeadlineAfter('2026-11-10', '2026-11-20')).toBe('2026-12-10'))
})
