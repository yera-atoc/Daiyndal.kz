import { describe, it, expect } from 'vitest'
import { computeAwards } from '@/lib/bilimAwards'
import type { Exam, Submission } from '@/lib/bilimTest'

describe('computeAwards subjects', () => {
  it('returns [] for no submissions', () => {
    const exam = { id: 'x', group_id: 'g', month: '2026-12', title: 't', subjects: [{ id: 'math', name: 'Мат', short: 'М', max: 10, questions: 1, options: 4 }], open_subjects: ['math'], answer_key: { math: ['A'] }, questions: {}, published: true } as unknown as Exam
    expect(computeAwards(exam, [] as Submission[], [], null)).toEqual([])
  })
})
