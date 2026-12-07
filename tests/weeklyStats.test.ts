import { describe, expect, it } from 'vitest'
import { flagStudent } from '@/lib/weeklyStatsCore'

const base = { id: 'x', name: 'A', total: 70, max: 100, pct: 70, delta: 0, deltaPct: 0, place: 3, of: 10, week: 2, prevWeek: 2, att: null, hw: null, weak: [] }
describe('flagStudent', () => {
  it('қалыпты оқушыда белгі жоқ', () => expect(flagStudent(base)).toEqual([]))
  it('балл 10%-дан көп түссе', () => expect(flagStudent({ ...base, delta: -15, deltaPct: -15 })).toContain('Балл 15%-ға түсті'))
  it('белсенділігі тоқтаса', () => expect(flagStudent({ ...base, week: 0, prevWeek: 3 })).toContain('Осы аптада ештеңе тапсырмады'))
  it('сынақты тапсырмаса', () => expect(flagStudent({ ...base, total: null, pct: null, delta: null, deltaPct: null })).toContain('Айлық сынақты тапсырмады'))
  it('журнал: қатысу мен ҮЖ', () => expect(flagStudent({ ...base, att: 60, hw: 30 })).toEqual(['Қатысу 60%', 'Үй жұмысы 30%']))
})
