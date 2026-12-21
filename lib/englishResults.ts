// Ағылшын тілі (сөздік тесттер) нәтижелері: оқушы × тест және жиынтық CEFR деңгейі. Таза функция.
import { gradeSubject, topicStats, type Question, type SubjectConfig } from './bilimTest'
import { cefrResult, type CefrRow } from './cefr'

export type EnExam = { id: string; title: string; created_at: string; subjects: SubjectConfig[]; answer_key: Record<string, string[]>; questions: Record<string, Question[]> | null }
export type EnSub = { exam_id: string; student_name: string; subject: string; answers: string[]; submitted_at: string }
export type EnCell = { pct: number; correct: number; total: number }
export type EnRow = { name: string; level: string | null; label: string; rows: { level: string; pct: number }[]; avg: number | null; done: number; cells: Record<string, EnCell> }
export type EnView = { exams: { id: string; title: string; max: number; date: string; done: number; avg: number | null }[]; students: EnRow[] }

/** Тек ағылшын тілі пәні бар тест (айлық БТС емес) */
export const isEnglishExam = (e: { subjects: SubjectConfig[] }) => e.subjects.length > 0 && e.subjects.every((s) => s.id === 'english')

export function buildEnglish(exams: EnExam[], subs: EnSub[], roster: string[]): EnView {
  const sorted = [...exams].sort((a, b) => b.created_at.localeCompare(a.created_at))
  const cells: Record<string, Record<string, EnCell>> = {}
  const topics: Record<string, { topic: string; correct: number; total: number }[]> = {}
  for (const s of subs) {
    const e = exams.find((x) => x.id === s.exam_id)
    const cfg = e?.subjects.find((x) => x.id === s.subject)
    if (!e || !cfg) continue
    const key = e.answer_key?.[cfg.id]
    const g = gradeSubject(cfg, key, s.answers ?? [])
    if (!g) continue
    const total = (key ?? []).filter(Boolean).length || cfg.questions
    ;(cells[s.student_name] ??= {})[e.id] = { pct: Math.round((g.correct / total) * 100), correct: g.correct, total }
    ;(topics[s.student_name] ??= []).push(...topicStats(cfg, key, s.answers, e.questions?.[cfg.id]))
  }
  const names = Array.from(new Set([...roster, ...Object.keys(cells)]))
  const students: EnRow[] = names.map((name) => {
    const c = cells[name] ?? {}
    const vals = Object.values(c)
    const cr = cefrResult(topics[name] ?? [])
    const corr = vals.reduce((a, v) => a + v.correct, 0)
    const tot = vals.reduce((a, v) => a + v.total, 0)
    return {
      name,
      level: cr?.level ?? null,
      label: cr ? cr.label : '—',
      rows: (cr?.rows ?? []).map((r: CefrRow) => ({ level: r.level, pct: Math.round(r.pct * 100) })),
      avg: tot ? Math.round((corr / tot) * 100) : null,
      done: vals.length,
      cells: c,
    }
  })
  const ORDER = ['C2', 'C1', 'B2', 'B1', 'A2', 'A1']
  const rank = (r: EnRow) => (r.level ? ORDER.indexOf(r.level) - (r.label.endsWith('+') ? 0.5 : 0) : r.done ? 7 : 9)
  students.sort((a, b) => rank(a) - rank(b) || (b.avg ?? -1) - (a.avg ?? -1) || a.name.localeCompare(b.name))
  return {
    exams: sorted.map((e) => {
      const done = students.filter((s) => s.cells[e.id])
      const corr = done.reduce((a, s) => a + s.cells[e.id].correct, 0)
      const tot = done.reduce((a, s) => a + s.cells[e.id].total, 0)
      return { id: e.id, title: e.title, max: e.subjects.reduce((a, s) => a + s.max, 0), date: e.created_at.slice(0, 10), done: done.length, avg: tot ? Math.round((corr / tot) * 100) : null }
    }),
    students,
  }
}
