import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { listExams, listGroups, listStudents, listSubmissions } from '@/lib/bilimTestStore'
import { topicStats } from '@/lib/bilimTest'
import { supabaseAdmin as sb } from '@/lib/supabaseAdmin'
import { plannerEnabled, mondayOf, dayKey, newId } from '@/lib/planner'
import { getPlan, isMissingTable, saveStudentPlan } from '@/lib/plannerServer'
import { QUESTS, questById } from '@/lib/quests'

export const dynamic = 'force-dynamic'

async function me() {
  const s = await currentStudent()
  if (!s) return null
  const g = (await listGroups().catch(() => [])).find((x) => x.id === s.group_id)
  return plannerEnabled(g?.name, s.group_id) ? s : null
}

// Алматы уақытымен бүгін: аптаның дүйсенбісі және күн нөмірі (0 — дүйсенбі)
function almatyToday() {
  const now = new Date(Date.now() + 5 * 3600e3)
  const local = new Date(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return { week: dayKey(mondayOf(local)), day: (local.getDay() + 6) % 7 }
}

// Соңғы жарияланған сынақ бойынша әлсіз пәндер мен тақырыптар
async function weakness(s: { full_name: string; group_id: string }) {
  const exams = (await listExams(s.group_id, 'tests', true)).filter((e) => e.published && !e.practice)
  for (const e of exams.reverse()) {
    const mine = (await listSubmissions(e.id)).filter((x) => x.student_name === s.full_name)
    if (!mine.length) continue
    const subjects: { name: string; pct: number }[] = []
    const topics: { subject: string; topic: string; pct: number; correct: number; total: number }[] = []
    for (const sub of mine) {
      const cfg = e.subjects.find((x) => x.id === sub.subject)
      if (!cfg) continue
      const st = topicStats(cfg, e.answer_key[cfg.id], sub.answers, e.questions?.[cfg.id])
      const c = st.reduce((a, x) => a + x.correct, 0)
      const t = st.reduce((a, x) => a + x.total, 0)
      if (t) subjects.push({ name: cfg.name, pct: Math.round((c / t) * 100) })
      for (const x of st) if (x.total >= 2) topics.push({ subject: cfg.name, topic: x.topic, pct: Math.round((x.correct / x.total) * 100), correct: x.correct, total: x.total })
    }
    return {
      exam: e.title,
      subjects: subjects.sort((a, b) => a.pct - b.pct),
      topics: topics.filter((x) => x.pct < 70).sort((a, b) => a.pct - b.pct || b.total - a.total).slice(0, 6),
    }
  }
  return null
}

export async function GET() {
  const s = await me()
  if (!s) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  try {
    const students = await listStudents(s.group_id)
    const ids = students.map((x) => x.id)
    const { data, error } = await sb.from('bt_quest_done').select('student_id, quest_id, points, done_at').in('student_id', ids)
    if (error) throw error
    const sum = new Map<string, number>()
    for (const r of data ?? []) sum.set(r.student_id, (sum.get(r.student_id) ?? 0) + (r.points ?? 0))
    const board = students
      .map((x) => ({ name: x.full_name, points: sum.get(x.id) ?? 0, me: x.id === s.id }))
      .filter((x) => x.points > 0 || x.me)
      .sort((a, b) => b.points - a.points)
    const done = Object.fromEntries((data ?? []).filter((r) => r.student_id === s.id).map((r) => [r.quest_id, r.done_at]))
    return NextResponse.json({
      quests: QUESTS.map(({ checks, ...q }) => ({ ...q, checks: checks.map((c) => ({ q: c.q, o: c.o })) })), // жауаптары жіберілмейді
      done,
      points: sum.get(s.id) ?? 0,
      board,
      weak: await weakness(s).catch(() => null),
    })
  } catch (e: any) {
    if (isMissingTable(e) || /bt_quest_done/.test(String(e?.message))) return NextResponse.json({ error: 'Квесттер әзірге қосылмаған — мұғалімге айтыңыз.', migration: true }, { status: 503 })
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// POST { id, answers: number[] } — тексеру; бәрі дұрыс болса ұпай + жоспарға тапсырма
export async function POST(req: NextRequest) {
  const s = await me()
  if (!s) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  const q = questById(String(b.id ?? ''))
  if (!q) return NextResponse.json({ error: 'Квест табылмады' }, { status: 404 })
  const ans: number[] = Array.isArray(b.answers) ? b.answers.map(Number) : []
  const correct = q.checks.map((c, i) => ans[i] === c.a)
  if (!correct.every(Boolean)) return NextResponse.json({ ok: false, correct })
  try {
    const { data: was } = await sb.from('bt_quest_done').select('quest_id').eq('student_id', s.id).eq('quest_id', q.id).maybeSingle()
    if (was) return NextResponse.json({ ok: true, correct, already: true })
    const { error } = await sb.from('bt_quest_done').insert({ student_id: s.id, quest_id: q.id, points: q.points, done_at: new Date().toISOString() })
    if (error) throw error
    // Практикалық тапсырма бүгінгі жоспарға түседі
    let task = false
    try {
      const { week, day } = almatyToday()
      const p = await getPlan(s.id, week)
      if (!p.data.days[day].t.some((t) => t.x === `🎯 ${q.task}`) && p.data.days[day].t.length < 20) {
        p.data.days[day].t.push({ id: newId(), x: `🎯 ${q.task}`, d: false })
        await saveStudentPlan(s.id, week, p.data)
        task = true
      }
    } catch {}
    return NextResponse.json({ ok: true, correct, points: q.points, task })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
