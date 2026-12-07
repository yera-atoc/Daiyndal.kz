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

import { officeApiAllowed } from '@/lib/adminRoles'
describe('кеңсе әкімшісі', () => {
  it('төлем бетіне және төлем жазуға рұқсат', () => {
    expect(officeApiAllowed('/api/admin/today', 'GET')).toBe(true)
    expect(officeApiAllowed('/api/admin/today', 'POST')).toBe(true)
    expect(officeApiAllowed('/api/students/x/payments', 'POST')).toBe(true)
  })
  it('оқушы құпия сөздері мен басқа әкімші API жабық', () => {
    expect(officeApiAllowed('/api/students/x/credentials', 'GET')).toBe(false)
    expect(officeApiAllowed('/api/teachers', 'GET')).toBe(false)
    expect(officeApiAllowed('/api/admin/import/payments', 'POST')).toBe(false)
  })
})

describe('кеңсе әкімшісі — журнал мен өтінімдер', () => {
  it('журналды белгілей алады, КТП-ны өзгерте алмайды', () => {
    expect(officeApiAllowed('/api/lesson', 'POST')).toBe(true)
    expect(officeApiAllowed('/api/lesson/grid', 'GET')).toBe(true)
    expect(officeApiAllowed('/api/lesson/plan', 'POST')).toBe(false)
  })
  it('өтінімдерді көреді', () => expect(officeApiAllowed('/api/admin/leads', 'PATCH')).toBe(true))
})
