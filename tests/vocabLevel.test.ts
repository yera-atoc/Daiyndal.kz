import { describe, expect, it } from 'vitest'
import { dayStreak, isLevelVocabId, leagueOf, leaguePoints, levelState, lvdayId, parseLvday, parseVpick, sidOf, vpickId } from '../lib/vocabLevel'
import { dailyLevelExam, pickExam } from '../lib/vocabLevelExam'
import { cefrOfTopic } from '../lib/cefr'

describe('vocabLevel', () => {
  it('ids', () => {
    const sid = sidOf('8ab95f34-1111-2222-3333-444455556666')
    expect(sid).toBe('8ab95f34')
    const d = lvdayId('preielts1', 'B1', '2026-12-23', sid)
    expect(parseLvday(d)).toEqual({ level: 'B1', day: '2026-12-23', sid })
    const p = vpickId('eng9', 'C1', 12, 30, sid, 'abc12')
    expect(parseVpick(p)).toEqual({ level: 'C1', topic: 12, count: 30, sid })
    expect(isLevelVocabId(d) && isLevelVocabId(p)).toBe(true)
    expect(isLevelVocabId('preielts810_vocab-day-2026-12-23')).toBe(false)
    expect(leagueOf('nzm')).toBe('4-6')
    expect(leagueOf('preielts810')).toBe('8-11')
    expect(leagueOf('phys1')).toBeNull()
  })
  it('promotion: 7 passes of 85%', () => {
    const days = Array.from({ length: 8 }, (_, i) => ({ level: 'A2' as const, day: `2026-12-${String(10 + i).padStart(2, '0')}`, correct: i === 3 ? 10 : 18, total: 20 }))
    const s = levelState('A2', true, days)
    expect(s.level).toBe('B1')
    expect(s.passes).toBe(0)
    expect(levelState('A2', false, days.slice(0, 5)).passes).toBe(4)
  })
  it('points: picks halved and capped', () => {
    const m = leaguePoints([
      { student: 'A', kind: 'day', level: 'B1', day: '2026-12-23', correct: 18, total: 20 },
      ...Array.from({ length: 5 }, () => ({ student: 'A', kind: 'pick' as const, level: 'C2' as const, day: '2026-12-23', correct: 50, total: 50 })),
    ])
    expect(m.get('A')!.points).toBe(54 + 100)
    expect(m.get('A')!.days).toBe(1)
  })
  it('streak', () => {
    expect(dayStreak(['2026-12-21', '2026-12-22'], '2026-12-23')).toBe(2)
    expect(dayStreak(['2026-12-21', '2026-12-22', '2026-12-23'], '2026-12-23')).toBe(3)
    expect(dayStreak(['2026-12-20'], '2026-12-23')).toBe(0)
  })
  it('daily exam: 20 words, correct answer under key, distinct options', () => {
    const e = dailyLevelExam('eng9', 'abcd1234', 'Test Name', 'B2', '2026-12-23')
    const q = e.questions.english
    expect(q).toHaveLength(20)
    expect(e.subjects[0].only).toEqual(['Test Name'])
    expect(parseLvday(e.id)?.level).toBe('B2')
    q.forEach((x, i) => {
      expect(new Set(x.options).size).toBe(4)
      expect(cefrOfTopic(x.topic)).toBe('B2')
      expect('ABCD'.indexOf(e.answer_key.english[i])).toBeGreaterThanOrEqual(0)
    })
    // Келесі күні — басқа сөздер
    const e2 = dailyLevelExam('eng9', 'abcd1234', 'Test Name', 'B2', '2026-12-24')
    const w1 = new Set(q.map((x) => x.text))
    expect(e2.questions.english.filter((x) => w1.has(x.text)).length).toBe(0)
  })
  it('pick exam by topic', () => {
    const e = pickExam('eng11', 'abcd1234', 'X', 'A1', 3, 50, 1767000000000)
    expect(e.questions.english).toHaveLength(50)
    expect(new Set(e.questions.english.map((q) => q.text)).size).toBe(50)
    expect(parseVpick(e.id)).toMatchObject({ level: 'A1', topic: 3, count: 50 })
    const all = pickExam('eng11', 'abcd1234', 'X', 'C2', 0, 40, 1767000000001)
    expect(new Set(all.questions.english.map((q) => q.topic)).size).toBeGreaterThan(10)
  })
})
