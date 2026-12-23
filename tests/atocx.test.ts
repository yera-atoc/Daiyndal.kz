import { describe, expect, it } from 'vitest'
import { check, nextStep, placementBlock, placementResult, questionFor, srsAfter, normSentence, type Block } from '../lib/atocx/engine'
import { GRAMMAR_BANK } from '../lib/atocx/grammarBank'
import { READING_BANK } from '../lib/atocx/readingBank'

const CE = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const

describe('atocx banks', () => {
  it('grammar: 12 per level, answers valid, options distinct', () => {
    for (const l of CE) expect(GRAMMAR_BANK.filter((g) => g.level === l)).toHaveLength(12)
    for (const g of GRAMMAR_BANK) {
      expect(new Set(g.options).size).toBe(4)
      expect(g.q).toContain('___')
      expect(g.a).toBeGreaterThanOrEqual(0)
    }
    expect(new Set(GRAMMAR_BANK.map((g) => g.id)).size).toBe(GRAMMAR_BANK.length)
  })
  it('reading: one text per level, 3 questions', () => {
    for (const l of CE) expect(READING_BANK.filter((r) => r.level === l).map((r) => r.q.length)).toEqual([3])
  })
})

describe('atocx engine', () => {
  it('every block question can be checked; right answer is accepted', () => {
    for (const sk of ['vocab', 'grammar', 'reading', 'sentence'] as const)
      for (const l of CE) {
        const qs = placementBlock(sk, l)
        expect(qs.length).toBeGreaterThan(0)
        for (const q of qs) {
          const c = check(q.id, '')!
          expect(c.correct).toBe(false)
          const answer = q.kind === 'mc' ? c.option! : c.right
          if (q.kind === 'mc') expect(q.options).toContain(c.option)
          else expect(normSentence(q.tiles.join(' ')).split(' ').sort()).toEqual(normSentence(c.right).split(' ').sort())
          expect(check(q.id, answer)!.correct).toBe(true)
          expect(questionFor(q.id)).not.toBeNull()
        }
      }
  })
  it('adaptive: stops a skill after a failed block', () => {
    const b = (skill: any, level: any, correct: number, total: number): Block => ({ skill, level, correct, total, wrong: [], at: '' })
    expect(nextStep([])).toEqual({ skill: 'vocab', level: 'A1' })
    expect(nextStep([b('vocab', 'A1', 6, 6)])).toEqual({ skill: 'vocab', level: 'A2' })
    expect(nextStep([b('vocab', 'A1', 6, 6), b('vocab', 'A2', 2, 6)])).toEqual({ skill: 'grammar', level: 'A1' })
    const all = [b('vocab', 'A1', 6, 6), b('vocab', 'A2', 5, 6), b('vocab', 'B1', 1, 6), b('grammar', 'A1', 4, 4), b('grammar', 'A2', 1, 4), b('reading', 'A1', 3, 3), b('reading', 'A2', 2, 3), b('reading', 'B1', 0, 3), b('sentence', 'A1', 0, 3)]
    expect(nextStep(all)).toBeNull()
    const r = placementResult(all)
    expect(r.skills.vocab.level).toBe('A2')
    expect(r.skills.grammar.level).toBe('A1')
    expect(r.skills.sentence.level).toBeNull()
    expect(r.overall).toBe('A1') // (1+0+1-1)/4 = 0.25 → A1
  })
  it('srs: wrong → tomorrow, 3 correct in a row → mastered', () => {
    let s = srsAfter(null, false, '2026-12-23')
    expect(s).toEqual({ box: 0, due: '2026-12-24', mastered: false })
    s = srsAfter(s, true, '2026-12-24')
    expect(s.due).toBe('2026-12-27')
    s = srsAfter(s, true, '2026-12-27')
    expect(s.due).toBe('2027-01-03')
    s = srsAfter(s, true, '2027-01-03')
    expect(s.mastered).toBe(true)
  })
})
