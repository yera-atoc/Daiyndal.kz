import { describe, expect, it } from 'vitest'
import { MATH_FORMULAS } from '@/lib/mathFormulas'

describe('67 формула', () => {
  it('1–67 нөмірі бір реттен, жақшалары жұп', () => {
    const items = MATH_FORMULAS.flatMap((s) => s.items)
    expect(items.map((f) => f.n).sort((a, b) => a - b)).toEqual(Array.from({ length: 70 }, (_, i) => i + 1))
    for (const f of items) {
      for (const l of [...f.lines, ...(f.small ?? [])]) {
        expect((l.match(/\[\[/g) ?? []).length, `${f.n}: ${l}`).toBe((l.match(/\]\]/g) ?? []).length)
        expect((l.match(/[_^]\{/g) ?? []).length, `${f.n}: ${l}`).toBe((l.match(/\}/g) ?? []).length)
      }
    }
  })
})
