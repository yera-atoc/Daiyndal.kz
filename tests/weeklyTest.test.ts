import { describe, expect, it } from 'vitest'
import fs from 'fs'
import { buildWeekly, isWeeklyId, weeklyId, weeklyTitle, WEEKLY_SUBJECTS } from '../lib/weeklyTest'

const keys = Object.fromEntries(WEEKLY_SUBJECTS.map((s) => [s.id, Array.from({ length: s.questions }, (_, i) => 'ABCD'[i % 4])]))

describe('апталық тест', () => {
  it('таймерлер мен сұрақ саны', () => {
    const m = Object.fromEntries(WEEKLY_SUBJECTS.map((s) => [s.id, [s.questions, s.minutes]]))
    expect(m).toEqual({ math: [40, 60], quant: [60, 30], science: [20, 30], kazakh: [20, 40], russian: [20, 40], english: [20, 40] })
  })
  it('id және атау', () => {
    expect(weeklyId('nzm', '2026-12-05')).toBe('nzm_w-2026-12-05')
    expect(isWeeklyId('nzm_w-2026-12-05')).toBe(true)
    expect(isWeeklyId('2026-11')).toBe(false)
    expect(isWeeklyId('nzm_t-abc')).toBe(false)
    expect(weeklyTitle(1, '2026-12-05')).toBe('Апталық тест №1 · 05.12.2026')
  })
  it('exam жасалады: standalone, жабық емес, ашылу уақыты', () => {
    const e = buildWeekly('nzm', { date: '2026-12-05', no: 1, keys })
    expect(e.standalone).toBe(true)
    expect(e.published).toBe(false)
    expect(e.open_subjects).toHaveLength(6)
    expect(e.opens_at).toBe('2026-12-05T08:00:00+05:00')
    expect(e.subjects.find((s) => s.id === 'math')?.minutes).toBe(60)
  })
  it('қате кілт', () => {
    expect(() => buildWeekly('nzm', { date: '2026-12-05', no: 1, keys: { ...keys, math: keys.math.slice(1) } })).toThrow(/Математика/)
    expect(() => buildWeekly('nzm', { date: '2026-12-05', no: 1, keys: { ...keys, english: [...keys.english.slice(1), 'E'] } })).toThrow(/Ағылшын/)
    expect(() => buildWeekly('nzm', { date: 'bad', no: 1, keys })).toThrow()
  })
  it('нақты JSON дұрыс', () => {
    const p = '/tmp/apta_nzm_1.json'
    if (!fs.existsSync(p)) return
    const e = buildWeekly('nzm', JSON.parse(fs.readFileSync(p, 'utf8')))
    expect(e.answer_key.math).toHaveLength(40)
    expect(e.questions.math?.[0]?.topic).toBe('Модуль')
  })
})
