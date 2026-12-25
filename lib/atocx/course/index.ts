// AtoC English · Бағдарлама: деңгей бойынша 12 сабақ (A1–B2 толық; C1–C2 — сұрақтар банкінен).
import { CEFR, type Cefr } from '../../cefr'
import type { GItem } from '../grammarBank'
import { GRAMMAR_BANK } from '../grammarBank'
import type { Unit } from './types'
import { A1 } from './a1'
import { A2 } from './a2'
import { B1 } from './b1'
import { B2 } from './b2'

export type { Unit } from './types'
export const COURSE: Partial<Record<Cefr, Unit[]>> = { A1, A2, B1, B2 }
export const UNITS_PER_LEVEL = 12

/** Деңгейдің тақырыптары (grammarBank-тағы рет бойынша) */
export function levelTopics(level: Cefr): string[] {
  const out: string[] = []
  for (const g of GRAMMAR_BANK) if (g.level === level && !out.includes(g.topic)) out.push(g.topic)
  return out.slice(0, UNITS_PER_LEVEL)
}

export const unitKey = (level: Cefr, n: number) => `${level}-${n}`
export function parseUnit(key: string): { level: Cefr; n: number } | null {
  const m = /^([ABC][12])-(\d{1,2})$/.exec(key)
  if (!m || !CEFR.includes(m[1] as Cefr)) return null
  const n = +m[2]
  return n >= 1 && n <= UNITS_PER_LEVEL ? { level: m[1] as Cefr, n } : null
}

export function unitData(level: Cefr, n: number): Unit | null {
  return COURSE[level]?.[n - 1] ?? null
}

/** Сабақтардағы жаңа Grammar сұрақтары: id `b1-u3-2` */
export const COURSE_GRAMMAR: GItem[] = CEFR.flatMap((level) =>
  (COURSE[level] ?? []).flatMap((u, i) =>
    u.g.map(([q, options, a, why], k) => ({ id: `${level.toLowerCase()}-u${i + 1}-${k + 1}`, level, topic: u.topic, q, options, a, why })),
  ),
)
