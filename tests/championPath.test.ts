import { describe, expect, it } from 'vitest'
import { buildPath } from '@/components/bilim/ChampionPath'

const mk = (month: string, name: string, kind: 'exam' | 'legacy' | 'none') => ({ month, name, title: name, examId: null, kind, shown: kind !== 'none', published: true, open: false, max: 1400, of: 10, subjects: [] })

describe('Чемпион жолы', () => {
  it('айлар ретімен, апталықтар өз айының артында, өзгеріс пайызбен', () => {
    const season: any = {
      months: [mk('2026-09', 'Қыркүйек', 'legacy'), mk('2026-11', 'Қараша', 'exam'), mk('2027-03', 'Наурыз', 'none')],
      rows: [{ id: 'a', name: 'A', me: true, cells: { '2026-09': { total: 700, max: 1400, place: 3, scores: {} }, '2026-11': { total: 840, max: 1400, place: 2, scores: {} } } }],
    }
    const steps = buildPath(season, [
      { examId: 'nzm_w-2026-11-20', title: 'Апталық тест №1 · 20.11.2026', score: 900, max: 1400, place: 1, of: 9 },
      { examId: 'nzm_vocab-1', title: 'Сөздік', score: 5, max: 10, place: 1, of: 9 },
    ])
    expect(steps.map((s) => s.key)).toEqual(['2026-09', '2026-11', 'nzm_w-2026-11-20', '2027-03'])
    expect(steps[1]).toMatchObject({ delta: 10, state: 'done' })
    expect(steps[3]).toMatchObject({ state: 'soon', total: null })
    expect(steps[2]).toMatchObject({ kind: 'week', name: 'Апталық тест №1 · 20.11' })
  })
})

import { targetOf } from '@/lib/levelUp'
import { NIS_GRANT_2026 } from '@/lib/nisGrant'
describe('мақсат мектебі', () => {
  it('мұғалім белгілеген мектеп (goal) ең жақын шектің орнына', () => {
    const i = NIS_GRANT_2026.findIndex((s) => s.name === 'Қостанай') + 1
    expect(i).toBe(20)
    expect(targetOf(560, i)).toEqual({ name: 'Қостанай', min: 897, gap: 337 })
    expect(targetOf(560).name).not.toBe('')
  })
})
