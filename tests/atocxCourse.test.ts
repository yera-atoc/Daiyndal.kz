import { describe, expect, it } from 'vitest'
import { CEFR } from '@/lib/cefr'
import { COURSE, COURSE_GRAMMAR, levelTopics, parseUnit } from '@/lib/atocx/course'
import { check, lessonSet, questionFor } from '@/lib/atocx/engine'
import { buildCourse } from '@/lib/atocx/course/progress'

describe('AtoC бағдарламасы', () => {
  it('A1–B2: әр деңгейде 12 сабақ, тақырыптар grammarBank ретімен', () => {
    for (const l of ['A1', 'A2', 'B1', 'B2'] as const) {
      const u = COURSE[l]!
      expect(u).toHaveLength(12)
      expect(u.map((x) => x.topic)).toEqual(levelTopics(l))
    }
  })
  it('мазмұн дұрыс құрылған', () => {
    for (const l of CEFR)
      for (const u of COURSE[l] ?? []) {
        expect(u.g.length).toBeGreaterThanOrEqual(8)
        for (const [q, o, a] of u.g) {
          expect(q.includes('___')).toBe(true)
          expect(new Set(o).size).toBe(4)
          expect(a >= 0 && a < 4).toBe(true)
        }
        for (const q of [...u.read.q, ...u.listen.q]) {
          expect(q).toHaveLength(5)
          expect(new Set(q.slice(1)).size).toBe(4)
        }
        expect(u.rule.length).toBeGreaterThan(40)
        expect(u.ex.length).toBeGreaterThanOrEqual(3)
      }
    expect(new Set(COURSE_GRAMMAR.map((g) => g.id)).size).toBe(COURSE_GRAMMAR.length)
  })
  it('әр сабақтың барлық сұрағы тексеріледі (дұрыс жауап → correct)', () => {
    for (const l of CEFR)
      for (let n = 1; n <= 12; n++) {
        const qs = lessonSet(l, n)
        expect(qs.length).toBeGreaterThanOrEqual(15)
        for (const q of qs) {
          expect(questionFor(q.id)).not.toBeNull()
          if (q.kind !== 'mc') continue
          const c = check(q.id, '___')!
          expect(c).not.toBeNull()
          expect(check(q.id, c.option!)!.correct).toBe(true)
        }
      }
  })
  it('прогресс: келесі сабақ және келесі деңгей', () => {
    expect(parseUnit('B1-3')).toEqual({ level: 'B1', n: 3 })
    expect(parseUnit('B1-13')).toBeNull()
    const c = buildCourse('A2', new Set(['A2-1', 'A2-2']))
    expect(c.level).toBe('A2')
    expect(c.current).toBe('A2-3')
    const all = new Set(Array.from({ length: 12 }, (_, i) => `A2-${i + 1}`))
    const c2 = buildCourse('A2', all)
    expect(c2.level).toBe('B1')
    expect(c2.current).toBe('B1-1')
  })
})

import { WRITING_TASKS, findWritingTopic, writingTasksFor } from '@/lib/atocx/writingTasks'
describe('AtoC Writing деңгей бойынша', () => {
  it('әр деңгейде 2 тапсырма түрі, 12 тақырып, id бірегей', () => {
    for (const l of CEFR) {
      const b = writingTasksFor(l)
      expect(b).toHaveLength(2)
      expect(b.flatMap((x) => x.topics)).toHaveLength(12)
    }
    const ids = WRITING_TASKS.flatMap((b) => b.topics.map((t) => t.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(findWritingTopic('b1_email', 'b1_email-3')?.topic?.text).toMatch(/hotel/)
  })
})
