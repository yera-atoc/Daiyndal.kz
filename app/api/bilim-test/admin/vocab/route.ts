import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/requireAdmin'
import { supabaseAdmin as sb } from '@/lib/supabaseAdmin'
import { gradeSubject, type SubjectConfig } from '@/lib/bilimTest'
import { listGroups, listStudents } from '@/lib/bilimTestStore'
import { almatyDay, dailyVocabKind, isDailyVocabId, dailyVocabDay } from '@/lib/vocabDaily'
import { eveningVocabEnabled, isEveningVocabId } from '@/lib/eveningVocab'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'

type ExRow = { id: string; group_id: string; subjects: SubjectConfig[]; answer_key: Record<string, string[]> }
type SubRow = { exam_id: string; student_name: string; subject: string; answers: string[]; submitted_at: string }
export type VocabCell = { pct: number; correct: number; total: number; at: string }

const dayOf = (id: string) => (isDailyVocabId(id) ? dailyVocabDay(id) : id.slice(-10))

/** Берілген күндердің күнделікті сөздік сынақтары (бір топтікі не барлығы) */
async function dailyExams(days: string[], groupId: string | undefined, evening: boolean): Promise<ExRow[]> {
  const pat = evening ? '*_evening-vocab-' : '*_vocab-day*-'
  let q = sb.from('bt_exams').select('id, group_id, subjects, answer_key').or(days.map((d) => `id.like.${pat}${d}${evening ? '' : '*'}`).join(','))
  if (groupId) q = q.eq('group_id', groupId)
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return ((data ?? []) as ExRow[]).filter((e) => (evening ? isEveningVocabId(e.id) : isDailyVocabId(e.id)))
}

async function subsOf(ids: string[]): Promise<SubRow[]> {
  const out: SubRow[] = []
  for (let i = 0; i < ids.length; i += 50) {
    const { data, error } = await sb.from('bt_submissions').select('exam_id, student_name, subject, answers, submitted_at').in('exam_id', ids.slice(i, i + 50))
    if (error) throw new Error(error.message)
    out.push(...((data ?? []) as SubRow[]))
  }
  return out
}

function grade(e: ExRow, s: SubRow): VocabCell | null {
  const cfg = (e.subjects ?? []).find((x) => x.id === s.subject) ?? e.subjects?.[0]
  if (!cfg) return null
  const g = gradeSubject(cfg, e.answer_key?.[cfg.id], s.answers ?? [])
  if (!g) return null
  const total = (e.answer_key?.[cfg.id] ?? []).filter(Boolean).length || cfg.questions
  return { pct: Math.round((g.correct / total) * 100), correct: g.correct, total, at: s.submitted_at }
}

// Күнделікті сөздік нәтижелері: барлық топтар бойынша бүгінгі шолу + таңдалған топтың соңғы N күні (оқушы × күн)
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  try {
    const n = Math.min(31, Math.max(1, Number(req.nextUrl.searchParams.get('days')) || 14))
    const today = almatyDay()
    const days = Array.from({ length: n }, (_, i) => almatyDay(Date.now() - i * 86400000))
    // kind=evening — кешкі «Evening English Vocabulary» (19:00–22:00), әйтпесе күндізгі 100 сөз
    const evening = req.nextUrl.searchParams.get('kind') === 'evening'
    const groups = (await listGroups()).filter((g) => (evening ? eveningVocabEnabled(g.name) : dailyVocabKind(g.name)))

    // 1) Бүгін: әр топта қанша оқушы тапсырды, орташа %
    const todayEx = await dailyExams([today], undefined, evening)
    const todaySubs = await subsOf(todayEx.map((e) => e.id))
    const overview = await Promise.all(
      groups.map(async (g) => {
        const names = new Set((await listStudents(g.id)).map((s) => s.full_name))
        const best = new Map<string, number>()
        for (const e of todayEx.filter((x) => x.group_id === g.id))
          for (const s of todaySubs.filter((x) => x.exam_id === e.id && names.has(x.student_name))) {
            const c = grade(e, s)
            if (c) best.set(s.student_name, Math.max(best.get(s.student_name) ?? 0, c.pct))
          }
        const vals = Array.from(best.values())
        return { id: g.id, name: g.name, total: names.size, done: vals.length, avg: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null }
      })
    )

    // 2) Таңдалған топ: оқушы × күн
    const gid = req.nextUrl.searchParams.get('group') || groups[0]?.id
    const group = groups.find((g) => g.id === gid) ?? null
    let students: string[] = []
    const cells: Record<string, Record<string, VocabCell>> = {}
    if (group) {
      students = (await listStudents(group.id)).map((s) => s.full_name)
      const ex = await dailyExams(days, group.id, evening)
      const byId = new Map(ex.map((e) => [e.id, e]))
      for (const s of await subsOf(ex.map((e) => e.id))) {
        const e = byId.get(s.exam_id)!
        const c = grade(e, s)
        if (!c) continue
        const d = dayOf(e.id)
        const row = (cells[s.student_name] ??= {})
        if (!row[d] || row[d].pct < c.pct) row[d] = c
      }
      // Топтан шығып кеткен, бірақ тапсырған оқушылар да көрінсін
      for (const name of Object.keys(cells)) if (!students.includes(name)) students.push(name)
    }
    return NextResponse.json({ evening, today, days, overview, group: group && { id: group.id, name: group.name }, students, cells })
  } catch (e: any) {
    await logServerError('bilim-test/admin/vocab', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
