import { describe, expect, it } from 'vitest'
import { qTopic, topicStats } from '@/lib/bilimTest'
import { isNisExam } from '@/components/bilim/NisResultBlock'

describe('NIS талдауы: тақырып пен дағды', () => {
  it('topic болмаса — skill тақырып ретінде алынады', () => {
    expect(qTopic({ topic: 'Процент', skill: 'x' })).toBe('Процент')
    expect(qTopic({ skill: 'understand the main points' })).toBe('understand the main points')
    expect(qTopic(undefined)).toBe('')
    const s = { id: 'english', name: 'Ағылшын', questions: 3, options: 4, max: 30 } as any
    const st = topicStats(s, ['A', 'B', 'C'], ['A', 'C', ''], [{ skill: 'S1' }, { skill: 'S1' }, { skill: 'S2' }])
    expect(st).toEqual([
      { topic: 'S1', correct: 1, total: 2, wrong: [2] },
      { topic: 'S2', correct: 0, total: 1, wrong: [3] },
    ])
  })
  it('НЗМ сынағы: математика + сандық сипаттама + жаратылыстану', () => {
    expect(isNisExam({ subjects: [{ id: 'math' }, { id: 'quant' }, { id: 'science' }] as any })).toBe(true)
    expect(isNisExam({ subjects: [{ id: 'english' }] as any })).toBe(false)
  })
})
