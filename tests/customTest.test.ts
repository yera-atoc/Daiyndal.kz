import { describe, it, expect } from 'vitest'
import { buildCustomTest } from '@/lib/customTest'

const subj = [{ id: 'math', name: 'Математика', short: 'Мат', max: 40, questions: 4, options: 4, minutes: 10 }]
describe('buildCustomTest', () => {
  it('builds a standalone exam with opens_at in Almaty time', () => {
    const e = buildCustomTest('nzm', { id: 'bts-2026-12', title: 'Желтоқсан БТС', date: '2026-12-25', opens: '08:30', subjects: subj, keys: { math: ['a', 'B', 'C', 'D'] }, topics: { math: ['x', '', 'y', 'z'] } })
    expect(e.id).toBe('nzm_bts-2026-12')
    expect(e.standalone).toBe(true)
    expect(e.opens_at).toBe('2026-12-25T08:30:00+05:00')
    expect(e.answer_key.math).toEqual(['A', 'B', 'C', 'D'])
    expect(e.questions.math[1]).toEqual({})
  })
  it('rejects wrong key length and bad letters', () => {
    expect(() => buildCustomTest('nzm', { id: 'bts-1', title: 't', date: '2026-12-25', subjects: subj, keys: { math: ['A'] } })).toThrow()
    expect(() => buildCustomTest('nzm', { id: 'bts-1', title: 't', date: '2026-12-25', subjects: subj, keys: { math: ['A', 'B', 'C', 'Z'] } })).toThrow()
  })
})
