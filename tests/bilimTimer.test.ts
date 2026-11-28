import { describe, expect, it } from 'vitest'
import { NZM_MINUTES, TIMER_GRACE_SEC, timeExpired, withDefaultMinutes } from '@/lib/bilimTimer'
import type { SubjectConfig } from '@/lib/bilimTest'

const sub = (id: string, minutes?: number): SubjectConfig => ({ id, name: id, short: id, max: 100, questions: 10, options: 4, ...(minutes ? { minutes } : {}) })
const ids = ['math', 'quant', 'science', 'english', 'kazakh', 'russian']
const exam = (over: Record<string, unknown> = {}) => ({ group_id: 'nzm', practice: false, standalone: false, subjects: ids.map((i) => sub(i)), ...over })

describe('НЗМ БТС таймері', () => {
  it('әдепкі минуттар: математика 60, сандық 30, жаратылыстану 30, тілдер 40', () => {
    const m = Object.fromEntries(withDefaultMinutes(exam()).subjects.map((s) => [s.id, s.minutes]))
    expect(m).toEqual({ math: 60, quant: 30, science: 30, english: 40, kazakh: 40, russian: 40 })
    expect(NZM_MINUTES.math).toBe(60)
  })
  it('мұғалім қойған минут өзгермейді', () => {
    const e = withDefaultMinutes(exam({ subjects: [sub('math', 75), sub('quant')] }))
    expect(e.subjects.map((s) => s.minutes)).toEqual([75, 30])
  })
  it('дайындық, жеке тест және басқа топқа таймер қойылмайды', () => {
    for (const o of [{ practice: true }, { standalone: true }, { group_id: 'g5' }]) {
      expect(withDefaultMinutes(exam(o)).subjects.every((s) => !s.minutes)).toBe(true)
    }
  })
  it('уақыт біткен соң (қормен) жауап қабылданбайды', () => {
    const t0 = '2026-11-29T10:00:00.000Z'
    const at = (sec: number) => Date.parse(t0) + sec * 1000
    expect(timeExpired(null, 60, at(99999))).toBe(false)
    expect(timeExpired(t0, 30, at(30 * 60))).toBe(false)
    expect(timeExpired(t0, 30, at(30 * 60 + TIMER_GRACE_SEC))).toBe(false)
    expect(timeExpired(t0, 30, at(30 * 60 + TIMER_GRACE_SEC + 1))).toBe(true)
  })
})
