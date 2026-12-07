// Апталық статистика (тек серверде): әр Білім тексеру тобы бойынша соңғы айлық сынақ, өзгеріс,
// әлсіз тақырыптар, соңғы 7 күндегі белсенділік, қатысу/үй жұмысы және «төмендеп бара жатқандар».
import { commonDelta, examMax, ranking, rowTotal, topicStats, type Exam, type Submission } from './bilimTest'
import { listExams, listGroups, listStudents, listSubmissions } from './bilimTestStore'
import { supabaseAdmin } from './supabaseAdmin'
import { flagStudent, type StatStudent } from './weeklyStatsCore'

export type { StatStudent } from './weeklyStatsCore'

export type StatGroup = {
  id: string
  name: string
  exam: { title: string; month: string; max: number } | null
  prevTitle: string | null
  avg: number | null // соңғы сынақтағы орташа %
  avgDelta: number | null // алдыңғы сынақпен салыстырғанда, % пункт
  weak: { topic: string; pct: number; total: number }[] // топтың әлсіз тақырыптары
  active7: number // соңғы 7 күнде кемі бір жұмыс тапсырғандар
  students: StatStudent[]
}

const DAY = 86400_000

function groupTopics(exam: Exam, subs: Submission[], only?: string) {
  const agg = new Map<string, { correct: number; total: number }>()
  for (const s of subs) {
    if (only && s.student_name !== only) continue
    const cfg = exam.subjects.find((x) => x.id === s.subject)
    if (!cfg) continue
    for (const t of topicStats(cfg, exam.answer_key[s.subject], s.answers, exam.questions?.[s.subject])) {
      const e = agg.get(t.topic) ?? { correct: 0, total: 0 }
      e.correct += t.correct
      e.total += t.total
      agg.set(t.topic, e)
    }
  }
  return Array.from(agg, ([topic, v]) => ({ topic, pct: Math.round((v.correct / v.total) * 100), total: v.total }))
    .filter((t) => t.total >= (only ? 2 : 4) && t.pct < 70)
    .sort((a, b) => a.pct - b.pct)
}

/** Журналдан: оқушының соңғы 30 күндегі қатысуы мен үй жұмысы (CRM арқылы байланысқан болса) */
async function journalRates(btIds: string[]) {
  const out = new Map<string, { att: number | null; hw: number | null }>()
  if (!btIds.length) return out
  const { data: crm } = await supabaseAdmin.from('students').select('id, bt_student_id').in('bt_student_id', btIds)
  const crmToBt = new Map((crm ?? []).map((s: any) => [s.id as string, s.bt_student_id as string]))
  const ids = Array.from(crmToBt.keys())
  if (!ids.length) return out
  const since = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10)
  const [att, hw] = await Promise.all([
    supabaseAdmin.from('class_attendance').select('student_id, status').in('student_id', ids).gte('date', since),
    supabaseAdmin.from('class_homework').select('student_id, mark').in('student_id', ids).gte('date', since),
  ])
  const acc = new Map<string, { a: number; an: number; h: number; hn: number }>()
  const get = (bt: string) => acc.get(bt) ?? { a: 0, an: 0, h: 0, hn: 0 }
  for (const r of att.data ?? []) {
    const bt = crmToBt.get(r.student_id)
    if (!bt) continue
    const e = get(bt)
    e.an++
    if (r.status === 'present' || r.status === 'late') e.a++
    acc.set(bt, e)
  }
  for (const r of hw.data ?? []) {
    const bt = crmToBt.get(r.student_id)
    if (!bt || !r.mark) continue
    const e = get(bt)
    e.hn++
    e.h += r.mark === 'done' ? 1 : r.mark === 'partial' ? 0.5 : 0
    acc.set(bt, e)
  }
  acc.forEach((e, bt) => out.set(bt, { att: e.an ? Math.round((e.a / e.an) * 100) : null, hw: e.hn ? Math.round((e.h / e.hn) * 100) : null }))
  return out
}

export async function weeklyStats(): Promise<{ groups: StatGroup[]; journalEmpty: boolean }> {
  const groups = await listGroups()
  const now = Date.now()
  const out: StatGroup[] = []
  let journalSeen = false
  for (const g of groups) {
    const [students, monthly, all] = await Promise.all([listStudents(g.id), listExams(g.id, 'none', true), listExams(g.id, 'all')])
    if (!students.length) continue
    const pub = monthly.filter((e) => e.published)
    const exam = pub[pub.length - 1] ?? null
    const prev = pub[pub.length - 2] ?? null
    const [subs, prevSubs] = await Promise.all([exam ? listSubmissions(exam.id) : [], prev ? listSubmissions(prev.id) : []])
    const rk = exam ? ranking(exam, subs) : null
    const prk = prev ? ranking(prev, prevSubs) : null
    const max = exam ? examMax(exam) : 0

    // Соңғы 14 күндегі барлық жұмыстар (дайындық, күнделікті сөздік, тесттер)
    const examIds = all.map((e) => e.id)
    const recent = new Map<string, { d7: number; d14: number }>()
    if (examIds.length) {
      const { data } = await supabaseAdmin
        .from('bt_submissions')
        .select('student_name, submitted_at')
        .in('exam_id', examIds)
        .gte('submitted_at', new Date(now - 14 * DAY).toISOString())
      for (const r of data ?? []) {
        const e = recent.get(r.student_name) ?? { d7: 0, d14: 0 }
        e.d14++
        if (Date.parse(r.submitted_at) > now - 7 * DAY) e.d7++
        recent.set(r.student_name, e)
      }
    }
    const jr = await journalRates(students.map((s) => s.id))
    if (jr.size) journalSeen = true

    const rows: StatStudent[] = students.map((s) => {
      const total = rk ? rowTotal(rk.scores[s.full_name]) : null
      const pct = total != null && max ? Math.round((total / max) * 100) : null
      const d = rk && prk ? commonDelta(rk.scores[s.full_name], prk.scores[s.full_name]) : null
      const r = recent.get(s.full_name) ?? { d7: 0, d14: 0 }
      const j = jr.get(s.id) ?? { att: null, hw: null }
      const base: Omit<StatStudent, 'flags'> = {
        id: s.id,
        name: s.full_name,
        total,
        max,
        pct,
        delta: d,
        deltaPct: d != null && max ? Math.round((d / max) * 100) : null,
        place: rk?.place[s.full_name] ?? null,
        of: rk?.of ?? 0,
        week: r.d7,
        prevWeek: r.d14 - r.d7,
        att: j.att,
        hw: j.hw,
        weak: exam && total != null ? groupTopics(exam, subs, s.full_name).slice(0, 3).map((t) => t.topic) : [],
      }
      return { ...base, flags: flagStudent(base) }
    })
    const scored = rows.filter((r) => r.pct != null)
    const prevAvg = prev && prk ? (() => {
      const pm = examMax(prev)
      const v = Object.values(prk.scores).map(rowTotal).filter((x): x is number => x != null)
      return v.length && pm ? (v.reduce((a, b) => a + b, 0) / v.length / pm) * 100 : null
    })() : null
    const avg = scored.length ? Math.round(scored.reduce((a, r) => a + r.pct!, 0) / scored.length) : null
    out.push({
      id: g.id,
      name: g.name,
      exam: exam ? { title: exam.title, month: exam.month, max } : null,
      prevTitle: prev?.title ?? null,
      avg,
      avgDelta: avg != null && prevAvg != null ? Math.round(avg - prevAvg) : null,
      weak: exam ? groupTopics(exam, subs).slice(0, 6) : [],
      active7: rows.filter((r) => r.week > 0).length,
      students: rows.sort((a, b) => b.flags.length - a.flags.length || (a.pct ?? 101) - (b.pct ?? 101)),
    })
  }
  return { groups: out, journalEmpty: !journalSeen }
}
