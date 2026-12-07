import { describe, expect, it } from 'vitest'
import { nextDayOfMonth } from '@/lib/payments'
import { leadOverdue } from '@/lib/leadsShared'

describe('nextDayOfMonth', () => {
  it('осы айдағы күн әлі келмесе — осы ай', () => expect(nextDayOfMonth(10, '2026-12-07')).toBe('2026-12-10'))
  it('күн өтіп кетсе — келесі ай', () => expect(nextDayOfMonth(5, '2026-12-07')).toBe('2027-01-05'))
  it('бүгінгі күн — келесі ай', () => expect(nextDayOfMonth(7, '2026-12-07')).toBe('2027-01-07'))
  it('28-ден үлкені 28 болады', () => expect(nextDayOfMonth(31, '2026-02-01')).toBe('2026-02-28'))
})

describe('leadOverdue', () => {
  const now = new Date('2026-12-07T12:00:00Z').getTime()
  it('24 сағаттан асқан жаңа өтінім', () => expect(leadOverdue('2026-12-06T10:00:00Z', 'new', now)).toBe(true))
  it('жаңа, бірақ 24 сағат толмаған', () => expect(leadOverdue('2026-12-07T01:00:00Z', 'new', now)).toBe(false))
  it('хабарласқан өтінім кешікпейді', () => expect(leadOverdue('2026-11-01T10:00:00Z', 'called', now)).toBe(false))
})
