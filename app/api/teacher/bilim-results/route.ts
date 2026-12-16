import { NextRequest, NextResponse } from 'next/server'
import { currentTeacherId } from '@/lib/requireTeacher'
import { isAdmin } from '@/lib/requireAdmin'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { listExams, listGroups, listStudents, listSubmissionsMany } from '@/lib/bilimTestStore'
import { gradeSubject, monthName } from '@/lib/bilimTest'
import { examCat, CATS } from '@/lib/examKind'
import { subjectMatches } from '@/lib/subjectMatch'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'

// Мұғалімге: өз пәні бойынша Білім тексеру нәтижелері (айлық БТС, апталық, пән тесттері) — топ × оқушы × сынақ.
// Тек оқу (ештеңе өзгертпейді). Әкімші барлық топты көреді.
export async function GET(req: NextRequest) {
  try {
    const [teacherId, admin] = await Promise.all([currentTeacherId(), isAdmin()])
    if (!teacherId && !admin) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
    let subject: string | null = null
    if (teacherId) {
      const { data } = await supabaseAdmin.from('teachers').select('subject').eq('id', teacherId).maybeSingle()
      subject = data?.subject ?? null
    }
    const own = (name: string) => (teacherId ? subjectMatches(subject, name) : true)
    const groups = (await listGroups()).filter((g) => g.subjects.some((s) => own(s.name)))
    const gid = req.nextUrl.searchParams.get('group') ?? groups[0]?.id
    const group = groups.find((g) => g.id === gid)
    const base = { subject, groups: groups.map((g) => ({ id: g.id, name: g.name })) }
    if (!group) return NextResponse.json({ ...base, group: null })

    const subjIds = new Set(group.subjects.filter((s) => own(s.name)).map((s) => s.id))
    const [students, exams] = await Promise.all([listStudents(group.id), listExams(group.id, 'all')])
    const mine = exams.filter((e) => examCat(e) !== 'daily' && e.subjects.some((s) => subjIds.has(s.id)))
    const subs = await listSubmissionsMany(mine.map((e) => e.id))
    const names = new Set(students.map((s) => s.full_name))

    type Col = { id: string; title: string; cat: string; date: string; max: number; questions: number }
    const cols: Col[] = []
    const cells: Record<string, Record<string, { score: number | null; correct: number | null }>> = {}
    for (const e of mine) {
      const cfgs = e.subjects.filter((s) => subjIds.has(s.id))
      const max = cfgs.reduce((p, s) => p + s.max, 0)
      const questions = cfgs.reduce((p, s) => p + s.questions, 0)
      const at: Record<string, { score: number | null; correct: number | null }> = {}
      let last = ''
      for (const sub of subs.get(e.id) ?? []) {
        if (!names.has(sub.student_name)) continue
        const cfg = cfgs.find((s) => s.id === sub.subject)
        if (!cfg) continue
        const g = gradeSubject(cfg, e.answer_key[cfg.id] ?? [], sub.answers)
        const o = at[sub.student_name] ?? { score: null, correct: null }
        if (g) at[sub.student_name] = { score: (o.score ?? 0) + g.score, correct: (o.correct ?? 0) + g.correct }
        else at[sub.student_name] = o
        if ((sub.submitted_at ?? '') > last) last = sub.submitted_at ?? ''
      }
      cells[e.id] = at
      const cat = examCat(e)
      cols.push({ id: e.id, title: cat === 'month' && !e.standalone ? `${monthName(e.month)} БТС` : e.title, cat: CATS.find((c) => c.id === cat)?.label ?? '', date: last || `${e.month}-01`, max, questions })
    }
    // Сайтқа дейінгі айлардың баллдары
    for (const st of students) {
      for (const [month, row] of Object.entries(st.legacy_scores ?? {})) {
        for (const sid of Array.from(subjIds)) {
          const v = (row as any)?.[sid]
          if (typeof v !== 'number') continue
          const id = `legacy-${month}`
          if (!cols.some((c) => c.id === id)) {
            const max = group.subjects.filter((s) => subjIds.has(s.id)).reduce((p, s) => p + s.max, 0)
            cols.push({ id, title: `${monthName(month)} БТС`, cat: 'Айлық', date: `${month}-01`, max, questions: 0 })
          }
          ;(cells[id] ??= {})[st.full_name] = { score: ((cells[id][st.full_name]?.score ?? 0) as number) + v, correct: null }
        }
      }
    }
    cols.sort((a, b) => b.date.localeCompare(a.date))
    return NextResponse.json({ ...base, group: { id: group.id, name: group.name }, students: students.map((s) => s.full_name), exams: cols, cells }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    await logServerError('teacher/bilim-results', e)
    return NextResponse.json({ error: e.message || 'Қате' }, { status: 500 })
  }
}
