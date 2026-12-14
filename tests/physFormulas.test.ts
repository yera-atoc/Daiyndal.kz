import { describe, expect, it } from 'vitest'
import { formulasAllowed, PHYS_TOPICS } from '@/lib/physFormulas'

describe('Физика · Формулалар', () => {
  it('тек физика топтарына', () => {
    expect(formulasAllowed('phys6', 'ҰБТ: Физика · 6-топ')).toBe(true)
    expect(formulasAllowed('x1', 'ҰБТ: Физика · 7-топ')).toBe(true)
    expect(formulasAllowed('nzm', 'НЗМ дайындық тобы - 6 сынып')).toBe(false)
  })
  it('әр тақырыпта формулалар мен 2 мысал', () => {
    expect(PHYS_TOPICS.length).toBeGreaterThanOrEqual(15)
    for (const t of PHYS_TOPICS) {
      expect(t.formulas.length).toBeGreaterThanOrEqual(3)
      expect(t.examples).toHaveLength(2)
    }
    expect(new Set(PHYS_TOPICS.map((t) => t.id)).size).toBe(PHYS_TOPICS.length)
  })
})
