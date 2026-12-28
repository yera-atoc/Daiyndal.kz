import { describe, expect, it } from 'vitest'
import { forStudent, liveSubjects } from '../lib/bilimTest'

describe('extraUntil', () => {
  const e = { id: 'x', open_subjects: ['math'], opens_at: '2026-01-01T08:00:00+05:00', closes_at: '2026-01-01T18:00:00+05:00', subjects: [{ id: 'math', extraUntil: { 'Оқушы А': '2026-01-01T19:00:00+05:00' } }] }
  const at = Date.parse('2026-01-01T18:30:00+05:00')
  it('extends only the named student', () => {
    expect(liveSubjects(forStudent(e, 'Оқушы А'), at)).toEqual(['math'])
    expect(liveSubjects(forStudent(e, 'Оқушы Б'), at)).toEqual([])
    expect(liveSubjects(forStudent(e, 'Оқушы А'), at + 31 * 60_000)).toEqual([])
  })
  it('never shortens', () => {
    expect(forStudent({ ...e, closes_at: '2026-01-01T20:00:00+05:00' }, 'Оқушы А').closes_at).toBe('2026-01-01T20:00:00+05:00')
  })
})
