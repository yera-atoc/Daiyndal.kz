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

import { reportMessage } from '@/lib/parentMessages'
describe('reportMessage', () => {
  it('сілтеме, нәтиже және төлем күні бар', () => {
    const m = reportMessage('Әли', 'Айгүл', 'https://x/r/abc', { title: 'БТ', month: '2026-11', score: 80, max: 100, place: 2, of: 10, subjects: [] }, { deadline: '2026-12-10', amount: 36000, kind: 'ok', days: 3 })
    expect(m).toContain('Сәлеметсіз бе, Айгүл!')
    expect(m).toContain('https://x/r/abc')
    expect(m).toContain('80/100')
    expect(m).toContain('10 желтоқсан')
  })
  it('нәтижесіз де жұмыс істейді', () => expect(reportMessage('Әли', null, 'u', null, { deadline: null, amount: null, kind: 'none', days: null })).not.toContain('сынақ:'))
})

import { presetsFor } from '@/lib/quizPresets'
describe('presetsFor', () => {
  const ids = (n: string, s: string) => presetsFor({ name: n, subject: s }).map((p) => p.id)
  it('математикаға тест жоқ', () => expect(ids('4-сынып 1-топ', 'Математика ҰБТ')).toEqual([]))
  it('НЗМ-1 6-сынып — тек 6-блоктар', () => expect(ids('НЗМ-1 (6 сынып)', 'Ағылшын тілі').filter((x) => x.startsWith('ktp-'))).toEqual(['ktp-6-1', 'ktp-6-2', 'ktp-6-3']))
  it('Adults — A-блоктар', () => expect(ids('Adults-English', 'Ағылшын тілі').filter((x) => x.startsWith('ktp-')).length).toBe(6))
  it('5-сынып', () => expect(ids('5-сынып (2-ауысым) · Ағылшын тілі', 'Ағылшын тілі')).toContain('ktp-5-2'))
})
