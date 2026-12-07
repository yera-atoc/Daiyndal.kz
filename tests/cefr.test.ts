import { describe, expect, it } from 'vitest'
import { cefrResult, isLevelTestId } from '@/lib/cefr'

const st = (a: [string, number, number][]) => a.map(([topic, correct, total]) => ({ topic, correct, total }))
describe('cefrResult', () => {
  it('екі деңгей де өтсе — жоғарғысы +', () => {
    const r = cefrResult(st([['A1 деңгейі', 28, 30], ['A2 деңгейі', 22, 30]]))!
    expect(r.level).toBe('A2'); expect(r.label).toBe('A2+'); expect(r.top).toBe(true)
  })
  it('жоғарғысы өтпесе — төменгісі', () => {
    const r = cefrResult(st([['B1 деңгейі', 25, 30], ['B2 деңгейі', 12, 30]]))!
    expect(r.label).toBe('B1'); expect(r.note).toMatch(/B2/)
  })
  it('төменгісі де өтпесе — бір саты төмен', () => {
    expect(cefrResult(st([['C1 деңгейі', 10, 30], ['C2 деңгейі', 3, 30]]))!.label).toBe('B2')
    expect(cefrResult(st([['A1 деңгейі', 10, 30], ['A2 деңгейі', 3, 30]]))!.label).toBe('A1-ден төмен')
  })
  it('деңгейсіз тақырыптар — null', () => {
    expect(cefrResult(st([['B1–B2 сөздері', 10, 30]]))).toBeNull()
    expect(isLevelTestId('nzm_vocab-level-3')).toBe(true)
    expect(isLevelTestId('nzm_vocab-b1b2-100')).toBe(false)
  })
})
