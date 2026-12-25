// «BELES Journal»: күн сайын бір мақала. Өткен күндердің мақалаларын да оқып, сұрақтарына жауап беруге болады.
import { dayIndex } from '../daily'
import { toQuestion } from '../nzmBank'
import type { DailyQ } from '../examDaily'
import { ARTICLES, READING_START, type Article } from './articles'

/** Күннің мақаласының нөмірі (қор біткенде басынан) немесе -1 */
export function articleIndex(day: string): number {
  const d = dayIndex(day) - dayIndex(READING_START)
  return d < 0 ? -1 : d % ARTICLES.length
}
export function articleFor(day: string): Article | null {
  const i = articleIndex(day)
  return i < 0 ? null : ARTICLES[i]
}
/** Бүгінге дейінгі соңғы n күн (жаңасы бірінші) */
export function readingDays(today: string, n = ARTICLES.length): string[] {
  const out: string[] = []
  const t = Date.parse(`${today}T00:00:00Z`)
  for (let k = 0; k < n; k++) {
    const d = new Date(t - k * 86400e3).toISOString().slice(0, 10)
    if (articleIndex(d) < 0) break
    out.push(d)
  }
  return out
}
export function articleQuestions(day: string): DailyQ[] {
  const i = articleIndex(day)
  if (i < 0) return []
  const a = ARTICLES[i]
  return a.q.map((row, k) => toQuestion(row, `read:${i}:${k}`, 'Мақала', a.title))
}
