import { describe, expect, it } from 'vitest'
import { estimate, idxToCefr, idxToScore, pace, scoreToIdx } from '../lib/atocx/exams'
import { drillSet, check } from '../lib/atocx/engine'

describe('exam scales ↔ CEFR', () => {
  it('official anchors', () => {
    expect(idxToCefr(scoreToIdx('toefl', 4))).toBe('B2')
    expect(idxToCefr(scoreToIdx('toefl', 5.5))).toBe('C1')
    expect(idxToCefr(scoreToIdx('toefl', 6))).toBe('C2')
    expect(idxToCefr(scoreToIdx('det', 60))).toBe('B1')
    expect(idxToCefr(scoreToIdx('det', 95))).toBe('B1')
    expect(idxToCefr(scoreToIdx('det', 100))).toBe('B2')
    expect(idxToCefr(scoreToIdx('det', 130))).toBe('C1')
    expect(idxToCefr(scoreToIdx('ielts', 5.5))).toBe('B2')
    expect(idxToCefr(scoreToIdx('ielts', 6.5))).toBe('B2')
    expect(idxToCefr(scoreToIdx('ielts', 7))).toBe('C1')
  })
  it('round trip stays on the scale', () => {
    expect(idxToScore('ielts', scoreToIdx('ielts', 6.5))).toBe(6.5)
    expect(idxToScore('toefl', scoreToIdx('toefl', 4.5))).toBe(4.5)
    expect(idxToScore('det', scoreToIdx('det', 115))).toBe(115)
    expect(idxToScore('det', 99)).toBe(160)
  })
})

describe('estimate and pace', () => {
  it('placement-only: reading and writing known, others below', () => {
    const e = estimate({ placement: { vocab: 'B1', grammar: 'A2', reading: 'B1', sentence: 'A2', at: '2026-12-23' }, vocab: null, mock: null })
    expect(e.known).toBe(2)
    expect(e.skills.listening.source).toBe('none')
    expect(e.skills.reading.idx).toBeCloseTo(2.5)
    expect(e.overall).toBeGreaterThan(1.5)
    expect(e.overall).toBeLessThan(2.5)
  })
  it('newer mock overrides placement', () => {
    const e = estimate({ placement: { vocab: 'B1', grammar: 'A2', reading: 'B1', sentence: 'A2', at: '2026-12-01' }, mock: { at: '2026-12-20', idx: { reading: 3.2, listening: 2.8 } } })
    expect(e.skills.reading).toEqual({ idx: 3.2, source: 'mock' })
    expect(e.skills.listening.source).toBe('mock')
    expect(e.skills.writing.source).toBe('placement')
  })
  it('pace', () => {
    const p = pace(2.5, 3.5, '2027-06-21', '2026-12-23')
    expect(p.weeks).toBe(26)
    expect(p.minutesPerDay).toBe(60)
    expect(pace(3.6, 3.5, null, '2026-12-23').ready).toBe(true)
  })
})

describe('drill', () => {
  it('sizes and checkable', () => {
    for (const sk of ['vocab', 'grammar', 'sentence'] as const) {
      const qs = drillSet(sk, 'B1')
      expect(qs.length).toBe(sk === 'vocab' ? 10 : sk === 'grammar' ? 8 : 5)
      for (const q of qs) expect(check(q.id, '')).not.toBeNull()
    }
    expect(drillSet('grammar', 'C2')).toHaveLength(8)
  })
})
