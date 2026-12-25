// AtoC English · Бағдарлама прогресі (таза функциялар — клиентте де, тестте де)
import { CEFR, type Cefr } from '../../cefr'
import { COURSE, UNITS_PER_LEVEL, levelTopics, unitKey } from './index'

export const LESSON_PASS = 0.7

export type CourseUnit = { key: string; n: number; topic: string; done: boolean; full: boolean }
export type CourseView = { start: Cefr; level: Cefr; units: CourseUnit[]; current: string | null; doneTotal: number }

/** Бағдарламаның бастау деңгейі: деңгей тестінің жалпы нәтижесі (A1-ден төмен → A1) */
export function startLevel(v: { last: { overall: Cefr; label: string } | null }): Cefr {
  const l = v.last
  if (!l || l.label === 'A1-ден төмен') return 'A1'
  return l.overall
}

export function buildCourse(start: Cefr, done: Set<string>): CourseView {
  let level = start
  for (let i = CEFR.indexOf(start); i < CEFR.length; i++) {
    level = CEFR[i]
    const all = Array.from({ length: UNITS_PER_LEVEL }, (_, k) => done.has(unitKey(level, k + 1))).every(Boolean)
    if (!all) break
  }
  const topics = levelTopics(level)
  const units = topics.map((topic, k) => ({ key: unitKey(level, k + 1), n: k + 1, topic, done: done.has(unitKey(level, k + 1)), full: !!COURSE[level]?.[k] }))
  return { start, level, units, current: units.find((u) => !u.done)?.key ?? null, doneTotal: done.size }
}

