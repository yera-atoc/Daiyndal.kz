import { describe, expect, it } from 'vitest'
import { blockPassed, ctestKey, drillSet, isCognate, check, nextStep, placementBlock, placementResult, questionFor, srsAfter, normSentence, type Block } from '../lib/atocx/engine'
import { GRAMMAR_BANK } from '../lib/atocx/grammarBank'
import { READING_BANK } from '../lib/atocx/readingBank'

const CE = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const

describe('atocx banks', () => {
  it('grammar: 40 per level, answers valid, options distinct', () => {
    for (const l of CE) expect(GRAMMAR_BANK.filter((g) => g.level === l)).toHaveLength(40)
    for (const g of GRAMMAR_BANK) {
      expect(new Set(g.options).size).toBe(4)
      expect(g.q).toContain('___')
      expect(g.a).toBeGreaterThanOrEqual(0)
    }
    expect(new Set(GRAMMAR_BANK.map((g) => g.id)).size).toBe(GRAMMAR_BANK.length)
  })
  it('reading: four texts per level, 3 questions each', () => {
    for (const l of CE) expect(READING_BANK.filter((r) => r.level === l).map((r) => r.q.length)).toEqual([3, 3, 3, 3])
    expect(new Set(READING_BANK.map((r) => r.id)).size).toBe(24)
  })
})

describe('atocx engine', () => {
  it('every block question can be checked; right answer is accepted', () => {
    for (const sk of ['vocab', 'grammar', 'reading', 'listening', 'sentence'] as const)
      for (const l of CE) {
        const qs = placementBlock(sk, l)
        expect(qs.length).toBeGreaterThan(0)
        for (const q of qs) {
          const c = check(q.id, '')!
          expect(c.correct).toBe(false)
          const answer = q.kind === 'mc' ? c.option! : c.right
          if (q.kind === 'mc') expect(q.options).toContain(c.option)
          else if (q.kind === 'build') expect(normSentence(q.tiles.join(' ')).split(' ').sort()).toEqual(normSentence(c.right).split(' ').sort())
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
    const all = [b('vocab', 'A1', 6, 6), b('vocab', 'A2', 5, 6), b('vocab', 'B1', 1, 6), b('grammar', 'A1', 4, 4), b('grammar', 'A2', 1, 4), b('reading', 'A1', 3, 3), b('reading', 'A2', 2, 3), b('reading', 'B1', 0, 3), b('listening', 'A1', 6, 6), b('listening', 'A2', 1, 6), b('sentence', 'A1', 0, 3)]
    expect(nextStep(all)).toBeNull()
    const r = placementResult(all)
    expect(r.skills.vocab.level).toBe('A2')
    expect(r.skills.grammar.level).toBe('A1')
    expect(r.skills.sentence.level).toBeNull()
    // Listening уақытша өшірулі — нәтижеге кірмейді
    expect(r.skills.listening).toBeUndefined()
    expect(r.overall).toBe('A1') // (1+0+0-1)/4 = 0 → A1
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

describe('atocx v2 accuracy', () => {
  it('guessing correction', () => {
    expect(blockPassed({ skill: 'vocab', correct: 6, total: 8 })).toBe(true)
    expect(blockPassed({ skill: 'vocab', correct: 5, total: 8 })).toBe(false)
    expect(blockPassed({ skill: 'reading', correct: 5, total: 6 })).toBe(true)
    expect(blockPassed({ skill: 'reading', correct: 4, total: 6 })).toBe(false)
    expect(blockPassed({ skill: 'sentence', correct: 2, total: 3 })).toBe(true)
  })
  it('cognates are detected', () => {
    expect(isCognate(['spa', 'спа', 'спа'])).toBe(true)
    expect(isCognate(['computer', 'компьютер', 'компьютер'])).toBe(true)
    expect(isCognate(['boots', 'етік', 'ботинки, сапоги'])).toBe(false)
  })
  it('vocab block: half reverse, no cognates', () => {
    const qs = placementBlock('vocab', 'B1')
    expect(qs).toHaveLength(8)
    expect(qs.filter((q) => q.id.startsWith('vr:'))).toHaveLength(4)
  })
  it('listening and det drills are checkable', () => {
    const ls = drillSet('listening', 'A2')
    expect(ls).toHaveLength(8)
    for (const q of ls) {
      expect(q.say || q.audio).toBeTruthy()
      const c = check(q.id, '')!
      expect(c.skill).toBe('listening')
      expect(check(q.id, q.kind === 'mc' ? c.option! : c.right)!.correct).toBe(true)
    }
    const det = drillSet('det', 'B1')
    expect(det.length).toBeGreaterThanOrEqual(4)
    for (const q of det) {
      const c = check(q.id, '')!
      if (q.kind === 'select') {
        expect(q.words.length).toBeGreaterThanOrEqual(10)
        expect(check(q.id, c.option!)!.correct).toBe(true)
        expect(check(q.id, q.words.join(','))!.correct).toBe(false)
      } else if (q.kind === 'ctest') {
        const key = ctestKey(q.id)
        expect(key.split('|')).toHaveLength(q.parts.filter((p) => typeof p !== 'string').length)
        expect(check(q.id, key)!.correct).toBe(true)
        expect(check(q.id, key.toUpperCase())!.correct).toBe(true)
        expect(q.parts.some((p) => typeof p === 'string' && /^['-]/.test(p))).toBe(false)
      }
    }
  })
})

describe('listening bank', () => {
  it('two items per level, 3 questions, distinct options', async () => {
    const { LISTENING_BANK } = await import('../lib/atocx/listeningBank')
    for (const l of CE) expect(LISTENING_BANK.filter((x) => x.level === l)).toHaveLength(2)
    for (const x of LISTENING_BANK) for (const q of x.q) expect(new Set(q.slice(1)).size).toBe(4)
    expect(placementBlock('listening', 'B2')).toHaveLength(6)
  })
})
