// НИШ (НЗМ) топтарына күнделікті сұрақтар қоры: қазақ тілі (20), орыс тілі (20), ағылшын тілі — НИШ форматындағы мәтін (6 сұрақ).
// Қор 15 күнге жазылған (2026-12-22 … 2027-01-05), содан кейін басынан қайталанады.
import { dayIndex } from '../daily'
import type { DailyQ } from '../examDaily'
import { EN_DAYS } from './en'
import { KZ_1 } from './kz1'
import { KZ_2 } from './kz2'
import { KZ_3 } from './kz3'
import { RU_1 } from './ru1'
import { RU_2 } from './ru2'
import { RU_3 } from './ru3'
import type { Row } from './types'
import { RG_DAYS, rgDay } from './rg'

export const BANK_START = '2026-12-22'
export const BANK_DAYS = 15
export const BANK_LANG_IDS = ['kz', 'ru', 'en'] as const

export const KZ_DAYS: Row[][] = [...KZ_1, ...KZ_2, ...KZ_3]
export const RU_DAYS: Row[][] = [...RU_1, ...RU_2, ...RU_3]
export const EN_DAYS_COUNT = EN_DAYS.length

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function rng(seed: number) {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Дұрыс жауап жолдың басында тұрады — әрпі қатысты (A–D) тұрақты түрде араластырылады */
export function toQuestion(row: Row, id: string, section: string, topic: string, passage?: string): DailyQ {
  const [text, right, w1, w2, w3, why] = row
  const opts = [right, w1, w2, w3]
  const r = rng(hash(id))
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[opts[i], opts[j]] = [opts[j], opts[i]]
  }
  const answer = 'ABCD'[opts.indexOf(right)]
  return { id, section, text, options: opts, answer, topic, explain: `Дұрыс жауап: ${answer} — ${right}\n${why}`, passage }
}

/** Күннің реттік нөмірі (0…14) немесе қор басталмаған болса -1 */
export function bankDay(day: string): number {
  const d = dayIndex(day) - dayIndex(BANK_START)
  return d < 0 ? -1 : d % BANK_DAYS
}

/** Reading Grammar: күніне 2 мәтін × 6 сұрақ (грамматика мәтін ішінде). Тақырыбы түсіндірмеде ғана — сұрақта жасырын. */
export function readingGrammarDaily(day: string): DailyQ[] {
  const g = rgDay(day)
  if (g < 0) return []
  return RG_DAYS[g].flatMap((t, ti) =>
    t.rows.map((row, i) => {
      const r: Row = [row[0], row[1], row[2], row[3], row[4], `${row[5]}\nГрамматика: ${t.focus}`]
      return toQuestion(r, `rg:${g}:${ti}:${i}`, 'Reading Grammar', `Reading Grammar · ${ti + 1}-мәтін · ${t.title}`, `${t.title}\n\n${t.passage}`)
    }),
  )
}

export function nzmBankDaily(day: string): DailyQ[] {
  const d = bankDay(day)
  if (d < 0) return []
  const en = EN_DAYS[d]
  const out: DailyQ[] = []
  en.rows.forEach((row, i) => out.push(toQuestion(row, `en:${d}:${i}`, 'Ағылшын тілі · мәтін', `НИШ формат · ${en.title}`, `${en.title}\n\n${en.passage}`)))
  out.push(...readingGrammarDaily(day))
  KZ_DAYS[d].forEach((row, i) => out.push(toQuestion(row, `kz:${d}:${i}`, 'Қазақ тілі', `Қазақ тілі · ${d + 1}-күн`)))
  RU_DAYS[d].forEach((row, i) => out.push(toQuestion(row, `ru:${d}:${i}`, 'Орыс тілі', `Русский язык · ${d + 1}-й день`)))
  return out
}
