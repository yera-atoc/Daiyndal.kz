import { describe, expect, it } from 'vitest'
import { DEFAULT_TOPICS, buildPrompt, parseReply, topicPool } from '@/lib/topicSuggest'

describe('topicSuggest', () => {
  it('бұрынғы тақырыптар жиілігі бойынша алда, әдепкілер қайталанбай қосылады', () => {
    const pool = topicPool('math', ['Пайыз', 'Пайыз', 'Масштаб', 'Жаңа тақырып'])
    expect(pool.slice(0, 3)).toEqual(['Пайыз', 'Масштаб', 'Жаңа тақырып'])
    expect(pool.filter((t) => t.toLowerCase() === 'пайыз')).toHaveLength(1)
    expect(pool).toContain('Модуль')
    expect(topicPool('unknown', [])).toEqual([])
    expect(Object.keys(DEFAULT_TOPICS).sort()).toEqual(['english', 'kazakh', 'math', 'quant', 'russian', 'science'])
  })
  it('сұрақ мәтінсіз болса белгі қояды, ұзын мәтін қысқарады', () => {
    const p = buildPrompt('Математика', ['Пайыз'], [{ text: '' }, { text: 'x'.repeat(900), options: ['1', '2'] }])
    expect(p).toContain('1. [мәтіні жоқ]')
    expect(p).toContain('[нұсқалар: 1 | 2]')
    expect(p.length).toBeLessThan(1500)
  })
  it('жауапты талдайды: канондық атау, тізімнен тыс жаңа тақырып, "-" және қате нөмір', () => {
    const out = parseReply('1|пайыз\n2: Модуль \n3 - -\n4) «Жаңа тақырып»\n99|Пайыз\nмағынасыз жол', 5, ['Пайыз', 'Модуль'])
    expect(out).toEqual(['Пайыз', 'Модуль', null, 'Жаңа тақырып', null])
  })
})
