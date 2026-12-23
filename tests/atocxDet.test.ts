import { describe, expect, it } from 'vitest'
import { buildDetMock, detResult, sectionIdx } from '../lib/atocx/detMock'
import { check, questionFor } from '../lib/atocx/engine'

describe('Duolingo mock', () => {
  it('builds 14 checkable items around the level', () => {
    const { items, questions } = buildDetMock('B1')
    expect(items).toHaveLength(14)
    expect(new Set(items.map((i) => i.level))).toEqual(new Set(['A2', 'B1', 'B2']))
    expect(items.filter((i) => i.section === 'listening')).toHaveLength(6)
    for (const q of questions) expect(check(q.id, '')).not.toBeNull()
    expect(buildDetMock('C2').items.every((i) => ['B2', 'C1', 'C2'].includes(i.level))).toBe(true)
    expect(buildDetMock('A1').items.every((i) => ['A1', 'A2', 'B1'].includes(i.level))).toBe(true)
  })
  it('listen and type forgives one small slip', () => {
    const q = questionFor('lt:B1:0')!
    const right = check(q.id, '')!.right
    expect(check(q.id, right.toUpperCase())!.correct).toBe(true)
    const words = right.replace(/[.!?]$/, '').split(' ')
    if (words.length >= 10) {
      words[3] = words[3] + 'x'
      expect(check(q.id, words.join(' '))!.correct).toBe(true)
    }
    expect(check(q.id, 'hello world')!.correct).toBe(false)
  })
  it('section ability and DET score', () => {
    const all = (c: boolean) => [{ level: 'A2' as const, correct: c }, { level: 'B1' as const, correct: c }, { level: 'B2' as const, correct: c }]
    expect(sectionIdx(all(true))).toBeCloseTo(4)
    expect(sectionIdx(all(false))).toBe(1)
    const half = sectionIdx([{ level: 'A2', correct: true }, { level: 'B1', correct: true }, { level: 'B2', correct: false }])!
    expect(half).toBeGreaterThan(1.5)
    expect(half).toBeLessThan(3)
    const r = detResult({ reading: 3, listening: 3, writing: null, speaking: null })
    expect(r.overall).toBe(100)
    expect(r.sections.writing.score).toBeNull()
  })
})
