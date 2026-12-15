import { describe, expect, it } from 'vitest'
import { MATH_NOTES, QUANT_NOTES, QUANT_TOPIC_BY_N, noteFor, prepKind } from '@/lib/prepTopics'

describe('НЗМ дайындық бөлімдері', () => {
  it('id бойынша бөлім', () => {
    expect(prepKind('nzm_prep-math-v1')).toBe('math')
    expect(prepKind('nzm_prep-quant-v5')).toBe('quant')
    expect(prepKind('nzm_prep-science-v2')).toBe('science')
    expect(prepKind('nzm_2026-11')).toBeNull()
  })
  it('сандық сипаттаманың әр сұрағына түсіндірме бар', () => {
    expect(QUANT_TOPIC_BY_N).toHaveLength(61)
    for (const t of QUANT_TOPIC_BY_N.slice(1)) expect(QUANT_NOTES[t], t).toBeTruthy()
    expect(noteFor('math', 'Модуль')).toBe(MATH_NOTES['Модуль'])
    expect(noteFor('math', 'жоқ')).toBeNull()
  })
})
