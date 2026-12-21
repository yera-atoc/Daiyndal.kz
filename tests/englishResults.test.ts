import { describe, expect, it } from 'vitest'
import { buildEnglish, isEnglishExam } from '@/lib/englishResults'

const cfg = { id: 'english', name: 'V', short: 'V', max: 4, questions: 4, options: 4 } as any
const exam = (id: string, at: string) => ({
  id, title: id, created_at: at, subjects: [cfg], answer_key: { english: ['A', 'B', 'C', 'D'] },
  questions: { english: [{ text: 'a', topic: 'A2 деңгейі' }, { text: 'b', topic: 'A2 деңгейі' }, { text: 'c', topic: 'B1 деңгейі' }, { text: 'd', topic: 'B1 деңгейі' }] },
}) as any

describe('Ағылшын тілі нәтижелері', () => {
  it('тест бойынша % және жиынтық CEFR деңгейі', () => {
    const v = buildEnglish([exam('t1', '2026-12-01'), exam('t2', '2026-12-10')], [
      { exam_id: 't1', student_name: 'Ali', subject: 'english', answers: ['A', 'B', 'C', 'D'], submitted_at: '' },
      { exam_id: 't2', student_name: 'Ali', subject: 'english', answers: ['A', 'B', 'C', 'A'], submitted_at: '' },
      { exam_id: 't1', student_name: 'Dana', subject: 'english', answers: ['A', 'B', 'A', 'A'], submitted_at: '' },
    ], ['Ali', 'Dana', 'Erlan'])
    expect(v.exams.map((e) => e.id)).toEqual(['t2', 't1'])
    const ali = v.students.find((s) => s.name === 'Ali')!
    expect(ali.cells.t1.pct).toBe(100)
    expect(ali.cells.t2.pct).toBe(75)
    expect(ali.level).toBe('B1')
    expect(v.students.find((s) => s.name === 'Dana')!.level).toBe('A2')
    expect(v.students[v.students.length - 1]).toMatchObject({ name: 'Erlan', done: 0 })
    expect(isEnglishExam({ subjects: [cfg, { ...cfg, id: 'math' }] })).toBe(false)
  })
})
