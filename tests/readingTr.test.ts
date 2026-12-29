import { describe, expect, it } from 'vitest'
import { isReadingTr, isReadingTrId, trForResult, trFull, trJudge, trParts } from '../lib/readingTr'
import { collectMistakes } from '../lib/bilimMistakes'

const q = { text: 'She opened the old door slowly.', passage: 'TR', options: ['Ол', 'ескі', 'есікті', 'баяу', 'ашты', '+', 'терезені', 'жапты'] }
describe('Reading Translation', () => {
  it('бөліктерді дұрыс пен артыққа бөледі, толық аударма құрады', () => {
    expect(trParts(q.options)).toEqual({ right: ['Ол', 'ескі', 'есікті', 'баяу', 'ашты'], extra: ['терезені', 'жапты'] })
    expect(trFull(q)).toBe('Ол ескі есікті баяу ашты.')
    expect(isReadingTr([q])).toBe(true)
    expect(isReadingTrId('nzm_nyrt-3')).toBe(true)
  })
  it('бір бөліктің орын ауыстыруын қабылдайды, артық сөзді не етістіктің жылжуын қабылдамайды', () => {
    const r = trParts(q.options).right
    expect(trJudge(r, r)).toBe(true)
    expect(trJudge(['Ол', 'баяу', 'ескі', 'есікті', 'ашты'], r)).toBe(true)
    expect(trJudge(['ашты', 'Ол', 'ескі', 'есікті', 'баяу'], r)).toBe(false)
    expect(trJudge(['Ол', 'ескі', 'терезені', 'баяу', 'ашты'], r)).toBe(false)
    expect(trJudge(['Ол', 'ескі', 'есікті', 'ашты'], r)).toBe(false)
  })
  it('орысша: етістіктің орны еркін, артық сөз қабылданбайды', () => {
    const r = ['Она', 'медленно', 'открыла', 'старую', 'дверь']
    expect(trJudge(['Она', 'открыла', 'старую', 'дверь', 'медленно'], r, 'ru')).toBe(true)
    expect(trJudge(['Она', 'медленно', 'закрыла', 'старую', 'дверь'], r, 'ru')).toBe(false)
  })
  it('нәтижеде толық аударма көрінеді, «Қатемен жұмысқа» кірмейді', () => {
    const exam: any = { subjects: [{ id: 't1', name: 'T', short: 'T', max: 1, questions: 1, options: 4 }], answer_key: { t1: ['A'] }, questions: { t1: [q] } }
    expect(trForResult(exam).questions.t1[0].options![0]).toBe('Ол ескі есікті баяу ашты.')
    expect(collectMistakes(exam, [{ subject: 't1', answers: ['B'] } as any])).toEqual([])
  })
})
