import { describe, expect, it } from 'vitest'
import { englishDaily, langDaily, scienceDaily } from '@/lib/nzmDailyParts'

const mk = (id: string, n: number, opens = '2026-12-01T00:00:00+05:00'): any => ({
  id, title: id, published: true, opens_at: opens,
  subjects: [{ id: 'science', name: 'Жаратылыстану', options: 4 }],
  questions: { science: Array.from({ length: n }, (_, i) => ({ text: `${id} q${i}`, options: ['a', 'b', 'c', 'd'] })) },
  answer_key: { science: Array.from({ length: n }, () => 'B') },
})

describe('НИШ күнделікті тесттер пән бойынша', () => {
  it('қазақ, орыс тілі — күніне 10, күн сайын басқа', () => {
    const a = langDaily('kz', '2026-12-26'), b = langDaily('kz', '2026-12-27')
    expect(a).toHaveLength(10)
    expect(langDaily('ru', '2026-12-26')).toHaveLength(10)
    expect(a.map((q) => q.id)).not.toEqual(b.map((q) => q.id))
  })
  it('жаратылыстану — 25, қайталанбайды, жаңа (2 күннен жас) сынақ кірмейді', () => {
    const exams = [mk('e1', 20), mk('e2', 20), mk('e3', 20), mk('new', 20, '2026-12-25T08:30:00+05:00')]
    const d1 = scienceDaily(exams, '2026-12-26'), d2 = scienceDaily(exams, '2026-12-27')
    expect(d1).toHaveLength(25)
    expect(d1.every((q) => !q.id.includes(':new:'))).toBe(true)
    expect(new Set([...d1, ...d2].map((q) => q.id)).size).toBe(50)
    expect(d1[0].answer).toBe('B')
  })
  it('ағылшын — мәтін + Reading Grammar', () => {
    expect(englishDaily('2026-12-26').length).toBeGreaterThan(6)
  })
})
