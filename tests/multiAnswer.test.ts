import { describe, expect, it } from 'vitest'
import { gradeSubject, multiPoints, normAnswer, type SubjectConfig } from '../lib/bilimTest'

const bio: SubjectConfig = { id: 'bio', name: 'Биология', short: 'Биология', max: 50, questions: 40, options: 4, minutes: 70, multiFrom: 31 }
const key = [...Array(30).fill('A'), 'BCE', 'ADF', 'CDE', 'ABF', 'BDE', 'ACF', 'BEF', 'ACD', 'BD', 'BCF']

describe('көп жауапты сұрақ', () => {
  it('multiPoints', () => {
    expect(multiPoints('BCE', 'BCE')).toBe(2)
    expect(multiPoints('BCE', 'BC')).toBe(1) // біреуі жетіспейді
    expect(multiPoints('BCE', 'BCEF')).toBe(1) // бір артық
    expect(multiPoints('BCE', 'BCF')).toBe(0) // бір қате + бір жетіспейді
    expect(multiPoints('BD', 'B')).toBe(1)
  })
  it('normAnswer реттейді, қайталамайды, A–F ғана', () => {
    expect(normAnswer(bio, 30, 'ecb')).toBe('')
    expect(normAnswer(bio, 30, 'ECB'.toUpperCase())).toBe('BCE')
    expect(normAnswer(bio, 30, 'BBCZ')).toBe('BC')
    expect(normAnswer(bio, 0, 'E')).toBe('') // бір жауапта E жоқ (4 нұсқа)
    expect(normAnswer(bio, 0, 'D')).toBe('D')
  })
  it('толық дұрыс = 50, бос = 0', () => {
    expect(gradeSubject(bio, key, key)?.score).toBe(50)
    expect(gradeSubject(bio, key, Array(40).fill(''))?.score).toBe(0)
  })
  it('жартылай ұпай және max=50 масштабы', () => {
    const a = [...key]
    a[30] = 'BC' // 31: 1 ұпай (2 орнына)
    a[0] = 'B' // 1: қате
    const g = gradeSubject(bio, key, a)!
    expect(g.score).toBe(48)
    expect(g.partial).toEqual([31])
    expect(g.wrong).toEqual([1, 31])
    expect(g.correct).toBe(38)
  })
  it('көп жауапсыз пән бұрынғыдай', () => {
    const s: SubjectConfig = { id: 'm', name: 'M', short: 'M', max: 40, questions: 4, options: 4 }
    expect(gradeSubject(s, ['A', 'B', 'C', 'D'], ['A', 'B', 'D', ''])?.score).toBe(20)
  })
})
