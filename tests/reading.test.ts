import { describe, expect, it } from 'vitest'
import { ARTICLES, wordCount } from '@/lib/reading/articles'
import { articleFor, articleQuestions, readingDays } from '@/lib/reading/daily'

describe('BELES Journal', () => {
  it('мақалалар дұрыс құрылған', () => {
    expect(ARTICLES.length).toBe(15)
    for (const a of ARTICLES) {
      expect(a.q).toHaveLength(3)
      for (const q of a.q) expect(new Set(q.slice(1, 5)).size).toBe(4)
      expect(wordCount(a)).toBeGreaterThan(100)
      expect(a.words.length).toBeGreaterThanOrEqual(2)
    }
    // тілдер кезектеседі: kz → ru → en
    expect(ARTICLES.map((a) => a.lang).join('')).toBe('kzruen'.repeat(5))
  })
  it('күн бойынша мақала және мұрағат', () => {
    expect(articleFor('2026-12-25')).toBeNull()
    expect(articleFor('2026-12-26')!.title).toMatch(/интеллект/i)
    expect(articleFor('2027-01-10')!.title).toBe(ARTICLES[0].title)
    expect(readingDays('2026-12-28')).toEqual(['2026-12-28', '2026-12-27', '2026-12-26'])
    const qs = articleQuestions('2026-12-27')
    expect(qs).toHaveLength(3)
    expect(qs.every((q) => /^[A-D]$/.test(q.answer))).toBe(true)
  })
})
