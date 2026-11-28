import * as React from 'react'
const h = React.createElement
;(globalThis as any).React = React
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import FullAnalysis from '@/components/bilim/FullAnalysis'
import type { Exam } from '@/lib/bilimTest'

const exam = {
  id: '2026-11', group_id: 'nzm', month: '2026-11', title: 'Қараша', published: true, open_subjects: [],
  subjects: [
    { id: 'math', name: 'Математика', short: 'Мат', max: 40, questions: 4, options: 4 },
    { id: 'kz', name: 'Қазақ тілі', short: 'Қаз', max: 20, questions: 2, options: 4 },
  ],
  answer_key: { math: ['A', 'B', 'C', 'D'], kz: ['A', 'B'] },
  questions: { math: [{ topic: 'Пайыз' }, { topic: 'Пайыз' }, { topic: 'Модуль' }, { topic: 'Модуль' }], kz: [{}, {}] },
} as unknown as Exam

describe('FullAnalysis', () => {
  it('барлық пәнді, қате нөмірін және әлсіз тақырыпты көрсетеді', () => {
    const html = renderToStaticMarkup(h(FullAnalysis, { exam, subs: [{ subject: 'math', answers: ['A', 'X', '', 'D'] }, { subject: 'kz', answers: ['A', 'B'] }] }))
    expect(html).toContain('Пәндер бойынша толық талдау')
    expect(html).toContain('Математика')
    expect(html).toContain('Қазақ тілі')
    expect(html).toContain('Қате:')
    expect(html).toContain('Бірінші кезекте қайталайтын тақырыптар')
    expect(html).toContain('Пайыз')
    expect(html).toContain('тақырып енгізілмеген')
  })
  it('тапсырылмаған болса ештеңе көрсетпейді', () => {
    expect(renderToStaticMarkup(h(FullAnalysis, { exam, subs: [] }))).toBe('')
  })
})
