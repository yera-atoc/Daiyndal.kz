import { describe, expect, it } from 'vitest'
import { parseCompare } from '@/lib/compareRows'

describe('сандық сипаттама кестесі', () => {
  it('шарт + A/B қатарлары', () => {
    expect(parseCompare('n – тақ натурал сан\n\nA қатары: n² санын 2-ге бөлгендегі қалдық\nB қатары: 1')).toEqual({ cond: 'n – тақ натурал сан', a: 'n² санын 2-ге бөлгендегі қалдық', b: '1' })
    expect(parseCompare('A қатары: ЕҮОБ(45; 75)\nB қатары: ЕКОЕ(3; 5)')).toEqual({ cond: '', a: 'ЕҮОБ(45; 75)', b: 'ЕКОЕ(3; 5)' })
  })
  it('қарапайым сұрақ кесте болмайды', () => {
    expect(parseCompare('Есептеңіз: 2 + 2')).toBeNull()
    expect(parseCompare('A қатары: 1\nмәтін')).toBeNull()
  })
})
