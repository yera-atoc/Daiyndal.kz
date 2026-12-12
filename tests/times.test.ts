import { describe, expect, it } from 'vitest'
import { timesToCanonical, toCanonical } from '@/lib/bilimShuffle'
import { level, mmss } from '@/components/bilim/NisReport'

describe('әр сұраққа уақыт', () => {
  it('жеке рет → негізгі рет (жауаппен бірдей)', () => {
    const v = { order: [2, 0, 1], opts: [[0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3]] }
    expect(timesToCanonical([10, 20, 30], v)).toEqual([20, 30, 10])
    expect(toCanonical(['A', 'B', 'C'], v)).toEqual(['B', 'C', 'A'])
  })
  it('NIS деңгейлері мен уақыт пішімі', () => {
    expect(level(95).name).toBe('Жақсы деңгей')
    expect(level(70).name).toBe('Жеткілікті деңгей')
    expect(level(50).name).toBe('Орташа деңгей')
    expect(level(49).name).toBe('Назар аудару қажет')
    expect(mmss(93)).toBe('1:33')
    expect(mmss(7)).toBe('0:07')
  })
})
