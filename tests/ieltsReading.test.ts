import { describe, expect, it } from 'vitest'
import { IELTS_READING, checkText, ieltsReadingFor } from '@/lib/ieltsReading'
import { lessonsFor } from '@/lib/lessons'

describe('IELTS Reading курсы', () => {
  it('12 сабақ, жауаптар дұрыс индексте', () => {
    expect(IELTS_READING).toHaveLength(12)
    expect(new Set(IELTS_READING.map((l) => l.id)).size).toBe(12)
    for (const l of IELTS_READING)
      for (const it of l.practice.items) {
        if ('o' in it) expect(it.a).toBeLessThan(it.o.length)
        else expect(it.text.length).toBeGreaterThan(0)
      }
  })
  it('жазбаша жауап: бас әріп, мақала, нүкте есепке алынбайды', () => {
    expect(checkText(' Gull Island ', ['gull island'])).toBe(true)
    expect(checkText('the machines', ['machines'])).toBe(true)
    expect(checkText('machine', ['machines'])).toBe(false)
    expect(checkText('', ['x'])).toBe(false)
  })
  it('Pre-IELTS топтарына көрінеді', () => {
    expect(ieltsReadingFor('Pre-IELTS 8-10')).toBe(true)
    expect(lessonsFor('Pre-IELTS 9–10 сынып · 1-топ').some((l) => l.id === 'ielts-reading')).toBe(true)
    expect(lessonsFor('5 сынып математика').some((l) => l.id === 'ielts-reading')).toBe(false)
  })
})
