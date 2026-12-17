import { expect, test } from 'vitest'
import { buildCrossword } from '@/lib/crosswordGen'
import { CROSSWORDS } from '@/lib/crosswords'

test.each(CROSSWORDS.map((p) => [p.id, p] as const))('%s: барлық сөз торға сыйды, қиылысулар дұрыс', (_, p) => {
  const t0 = Date.now()
  const L = buildCrossword(p.words.map((w) => w.word))
  const ms = Date.now() - t0
  expect(L.missing).toEqual([])
  expect(L.placed).toHaveLength(p.words.length)
  const grid = new Map<string, string>()
  for (const w of L.placed)
    for (let i = 0; i < w.word.length; i++) {
      const k = `${w.row + (w.dir === 'down' ? i : 0)},${w.col + (w.dir === 'across' ? i : 0)}`
      if (grid.has(k)) expect(grid.get(k)).toBe(w.word[i])
      grid.set(k, w.word[i])
    }
  console.log(p.id, `${L.rows}×${L.cols}`, `${ms}ms`)
  expect(L.rows * L.cols).toBeLessThan(p.words.length * 30)
})
