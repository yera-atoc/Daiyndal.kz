import { describe, expect, it } from 'vitest'
import { qTopic, topicStats } from '@/lib/bilimTest'
import { isNisExam } from '@/components/bilim/NisResultBlock'

describe('NIS талдауы: тақырып пен дағды', () => {
  it('topic болмаса — skill тақырып ретінде алынады', () => {
    expect(qTopic({ topic: 'Процент', skill: 'x' })).toBe('Процент')
    expect(qTopic({ skill: 'understand the main points' })).toBe('Мәтіннің негізгі ойын түсіну (understand the main points)')
    expect(qTopic({ skill: 'Recognise the attitude or opinion of the writer' })).toBe('Автордың көзқарасын, пікірін анықтау (Recognise the attitude or opinion of the writer)')
    expect(qTopic({ skill: 'Мәтін мазмұнын түсіну' })).toBe('Мәтін мазмұнын түсіну')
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

import { gradeSubject, manualScore, monthKey, monthName, isManualExam } from '@/lib/bilimTest'
describe('Сыртқы сынақ: тек балл', () => {
  it('«=318» түріндегі балл есептеледі, max-тан аспайды', () => {
    const s = { id: 'math', name: 'М', short: 'М', questions: 40, options: 4, max: 400, manual: true } as any
    expect(manualScore(['=318'])).toBe(318)
    expect(manualScore(['A'])).toBeNull()
    expect(gradeSubject(s, undefined, ['=318'])?.score).toBe(318)
    expect(gradeSubject(s, [], ['=999'])?.score).toBe(400)
    expect(isManualExam({ subjects: [s] })).toBe(true)
  })
  it('нақты күні бар сынақ айлық БТС-тардың арасына түседі', () => {
    expect(['2026-12', '2026-12-19', '2026-11'].sort((a, b) => monthKey(a).localeCompare(monthKey(b)))).toEqual(['2026-11', '2026-12-19', '2026-12'])
    expect(monthName('2026-12-19')).toBe('19.12')
    expect(monthName('2026-12')).not.toBe('2026-12')
  })
})
