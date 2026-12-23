import { describe, expect, it } from 'vitest'
import { forStudent, resultSummary } from '../lib/bilimTestResults'
import type { Exam } from '../lib/bilimTest'

const exam = {
  id: 'g_2026-12', group_id: 'g', month: '2026-12', title: 'Желтоқсан 2026', published: true, open_subjects: [],
  subjects: [
    { id: 'reading1', name: 'A1', short: 'A1', max: 2, questions: 2, options: 4, only: ['Ali'] },
    { id: 'reading2', name: 'A2', short: 'A2', max: 2, questions: 2, options: 4, only: ['Bek'] },
  ],
  answer_key: { reading1: ['A', 'B'], reading2: ['C', 'D'] },
  questions: {},
} as unknown as Exam

describe('personal subjects in a monthly exam', () => {
  it('summary counts only own subject', () => {
    const r = resultSummary(exam, [{ id: '1', exam_id: exam.id, student_name: 'Ali', subject: 'reading1', answers: ['A', 'C'], submitted_at: '' } as any], 1, 2)
    expect(r.subjects).toBe(1)
    expect(r.max).toBe(2)
    expect(r.correct).toBe(1)
  })
  it('exam without only is unchanged', () => {
    const e = { ...exam, subjects: exam.subjects.map((s) => ({ ...s, only: undefined })) } as Exam
    expect(forStudent(e, 'Ali')).toBe(e)
    expect(forStudent(exam, 'Bek').subjects.map((s) => s.id)).toEqual(['reading2'])
  })
})
