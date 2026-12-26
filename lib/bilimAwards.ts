// Мадақтама: айдың үздік 3 оқушысы (тең балл — тең орын) және ең көп өскен оқушы.
import { commonDelta, examMax, ranking, type Exam, type ScoreRow, type Submission } from './bilimTest'

export type SubjectScore = { id: string; name: string; score: number; max: number }
export type Award =
  | { kind: 'place'; name: string; place: number; total: number; max: number; subjects: SubjectScore[] }
  | { kind: 'score'; name: string; total: number; max: number; subjects: SubjectScore[] }
  | { kind: 'growth'; name: string; delta: number; total: number; max: number; prevTitle: string; subjects: SubjectScore[] }

export const HIGH_SCORE = 1000 // арнайы мадақтама табалдырығы

export function computeAwards(exam: Exam, subs: Submission[], names: string[], prev: { title: string; scores: Record<string, ScoreRow> } | null): Award[] {
  const allowed = new Set(names)
  const rk = ranking(exam, subs.filter((s) => allowed.has(s.student_name)))
  const max = examMax(exam)
  const total = (n: string) => Object.values(rk.scores[n] ?? {}).reduce<number>((a, v) => a + (typeof v === 'number' ? v : 0), 0)
  const subjectsOf = (n: string): SubjectScore[] =>
    exam.subjects.flatMap((sub) => {
      const v = rk.scores[n]?.[sub.id]
      return typeof v === 'number' ? [{ id: sub.id, name: sub.name, score: v, max: sub.max }] : []
    })
  const out: Award[] = Object.entries(rk.place)
    .filter(([, p]) => p <= 3)
    .map(([name, place]) => ({ kind: 'place' as const, name, place, total: total(name), max, subjects: subjectsOf(name) }))
    .sort((a, b) => a.place - b.place || a.name.localeCompare(b.name))
  // 1000+ балл жинағандарға арнайы мадақтама (топ-3 алғандарға бөлек берілмейді — оларда мадақтама бар)
  Object.keys(rk.place)
    .filter((n) => rk.place[n] > 3 && total(n) >= HIGH_SCORE)
    .sort((a, b) => total(b) - total(a) || a.localeCompare(b))
    .forEach((name) => out.push({ kind: 'score', name, total: total(name), max, subjects: subjectsOf(name) }))
  if (prev && rk.of >= 3) {
    let best: { name: string; delta: number } | null = null
    for (const name of Object.keys(rk.place)) {
      const d = commonDelta(rk.scores[name], prev.scores[name])
      if (d !== null && d > 0 && (!best || d > best.delta)) best = { name, delta: d }
    }
    if (best) out.push({ kind: 'growth', name: best.name, delta: best.delta, total: total(best.name), max, prevTitle: prev.title, subjects: subjectsOf(best.name) })
  }
  return out
}
