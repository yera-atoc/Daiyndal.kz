import { logServerError } from '@/lib/serverLog'
import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/requireAdmin'
import { syncBtAddToCrm, syncBtDeleteToCrm, syncBtGroupToCrm, syncBtRenameToCrm } from '@/lib/crmSync'
import { GROUP_ID_RE, MONTH_RE, cleanName, gradeSubject, normAnswer, type Exam, type Group, type SubjectConfig } from '@/lib/bilimTest'
import {
  addStudent,
  deleteGroup,
  deleteStudent,
  deleteSubmission,
  getExam,
  clearExamResults, deleteExam,
  groupHistories,
  listExams,
  listGroups,
  listStudents,
  replaceSubmission,
  listSubmissions,
  listSubmissionsMany,
  finalizeExpiredDrafts,
  newExam,
  previousScores,
  renameStudent,
  resetPin,
  saveExam,
  saveGroup,
  setOpensAt,
} from '@/lib/bilimTestStore'
import { askLLM, friendlyError } from '@/lib/llm'
import { buildPrompt, parseReply, topicPool, type QIn } from '@/lib/topicSuggest'
import { buildWeekly, weeklyId } from '@/lib/weeklyTest'
import { buildCustomTest, customId } from '@/lib/customTest'
import { seasonView } from '@/lib/bilimSeasonServer'
import { seasonFor } from '@/lib/bilimSeason'
import { dayKey } from '@/lib/daily'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

const denied = () => NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })

export const maxDuration = 60

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return denied()
  try {
    const groups = await listGroups()
    const gid = req.nextUrl.searchParams.get('group') || groups[0]?.id
    const group = groups.find((g) => g.id === gid) ?? null
    if (!group) return NextResponse.json({ groups, group: null, students: [], exams: [], exam: null, submissions: [], previous: null })
    const [students, monthly, tests, drills] = await Promise.all([listStudents(group.id), listExams(group.id), listExams(group.id, 'tests'), listExams(group.id, 'only')])
    const exams = [...monthly, ...tests, ...drills]
    // Топтың апталық қорытындысы: соңғы 7 күн және оның алдындағы 7 күн (пайызбен)
    if (req.nextUrl.searchParams.get('weekly')) {
      const now = Date.now(), DAY = 86400000
      const recent = exams.filter((e) => { const d = /(\d{4}-\d{2}-\d{2})$/.exec(e.id)?.[1] ?? (e as any).created_at; return !d || Date.parse(d) > now - 15 * DAY })
      const subsBy = await listSubmissionsMany(recent.map((e) => e.id))
      const names = new Set(students.map((s) => s.full_name))
      const acc: Record<string, { cur: number[]; prev: number[] }> = {}
      for (const e of recent) {
        for (const sub of subsBy.get(e.id) ?? []) {
          if (!names.has(sub.student_name)) continue
          const cfg = e.subjects.find((x) => x.id === sub.subject)
          if (!cfg || !(e.answer_key[cfg.id] ?? []).some(Boolean)) continue
          const g = gradeSubject(cfg, e.answer_key[cfg.id] ?? [], sub.answers)
          if (!g) continue
          const age = now - Date.parse(sub.submitted_at)
          const a = (acc[sub.student_name] ??= { cur: [], prev: [] })
          if (age <= 7 * DAY) a.cur.push(g.score / cfg.max)
          else if (age <= 14 * DAY) a.prev.push(g.score / cfg.max)
        }
      }
      const avg = (x: number[]) => (x.length ? Math.round((x.reduce((p, c) => p + c, 0) / x.length) * 100) : null)
      const weekly = students.map((s) => { const a = acc[s.full_name] ?? { cur: [], prev: [] }; return { name: s.full_name, tests: a.cur.length, avg: avg(a.cur), prev: avg(a.prev) } })
      return NextResponse.json({ weekly })
    }
    // НЗМ дайындық нұсқалары (…_prep-<пән>-v<N>): оқушы × нұсқа жиынтық кестесі
    if (req.nextUrl.searchParams.get('prep')) {
      const prep = exams.filter((e) => /_prep-[a-z]+-v\d+$/.test(e.id))
      const subsBy = await listSubmissionsMany(prep.map((e) => e.id))
      const cells: { name: string; exam: string; score: number; max: number; correct: number; questions: number; at: string | null }[] = []
      for (const e of prep) {
        for (const sub of subsBy.get(e.id) ?? []) {
          const cfg = e.subjects.find((x) => x.id === sub.subject)
          if (!cfg) continue
          const g = gradeSubject(cfg, e.answer_key[cfg.id] ?? [], sub.answers)
          if (!g) continue
          cells.push({ name: sub.student_name, exam: e.id, score: g.score, max: cfg.max, correct: g.correct, questions: cfg.questions, at: sub.submitted_at ?? null })
        }
      }
      const sol = await supabaseAdmin.from('bt_solutions').select('exam_id').in('exam_id', prep.map((e) => e.id)).eq('data->>v', '2')
      const total = prep.reduce((p, e) => p + e.subjects.reduce((q, s) => q + s.questions, 0), 0)
      return NextResponse.json({ group: { name: group.name }, prep: { exams: prep.map((e) => ({ id: e.id, title: e.title })), students: students.map((s) => s.full_name), cells, solutions: { ready: sol.error ? null : sol.data.length, total } } })
    }
    // Бір оқушының барлық сынақтағы нәтижесі (профильдегі «Барлық нәтижелер»)
    const who = req.nextUrl.searchParams.get('studentAll')
    if (who) {
      const subs = await listSubmissionsMany(exams.map((e) => e.id), who)
      const rows = exams.flatMap((e) =>
        e.subjects.flatMap((cfg) => {
          const sub = (subs.get(e.id) ?? []).find((x) => x.subject === cfg.id)
          if (!sub) return []
          const g = gradeSubject(cfg, e.answer_key[cfg.id] ?? [], sub.answers)
          if (!g) return []
          return [{ examId: e.id, title: e.title, month: e.month, standalone: !!e.standalone, practice: !!e.practice, subject: cfg.name, score: g.score, max: cfg.max, correct: g.correct, questions: cfg.questions, at: sub.submitted_at ?? null }]
        })
      )
      return NextResponse.json({ studentAll: rows })
    }
    const eid = req.nextUrl.searchParams.get('exam')
    // Әдепкі — соңғы айлық сынақ; жеке тесттер тізімде «★» белгісімен
    const pick = exams.find((e) => e.id === eid) ?? monthly[monthly.length - 1] ?? tests[tests.length - 1] ?? null
    // Таңдалған сынақ қана сұрақтарымен толық жүктеледі (редактор үшін)
    const exam = pick ? await getExam(pick.id) : null
    // «Тапсыру» басылмай уақыты біткен пәндер — сақталған жауаптардан тапсырылады
    if (exam && !exam.practice && exam.subjects.some((x) => x.minutes)) await finalizeExpiredDrafts({ exam_ids: [exam.id] }, (_e, sid) => exam.subjects.find((x) => x.id === sid)?.minutes).catch(() => 0)
    return NextResponse.json({
      groups,
      group,
      students,
      exams: exams.map((e) => ({ id: e.id, title: e.title, month: e.month, standalone: !!e.standalone, practice: !!e.practice, created_at: (e as any).created_at ?? null, subjects: e.subjects.map((x) => x.name) })),
      exam,
      submissions: exam ? await listSubmissions(exam.id) : [],
      previous: exam ? await previousScores(exam) : null,
      histories: exam ? await groupHistories(exam) : {},
      season: seasonFor(group.id, group.name) || monthly.length ? await seasonView(group.id, 'admin') : null,
      contacts: await groupContacts(students),
    })
  } catch (e: any) {
    await logServerError('bilim-test/admin', e)
    return bad(e.message, 500)
  }
}

// Тапсырмағандарға WhatsApp хабары үшін: CRM-дегі ата-ана / оқушы телефоны (bt_student_id арқылы)
async function groupContacts(students: { id: string; full_name: string }[]): Promise<Record<string, { phone: string; parent?: string }>> {
  if (!students.length) return {}
  try {
    const { data } = await supabaseAdmin.from('students').select('bt_student_id, phone, parent_phone, parent_name').in('bt_student_id', students.map((s) => s.id))
    const out: Record<string, { phone: string; parent?: string }> = {}
    for (const r of (data ?? []) as any[]) {
      const st = students.find((s) => s.id === r.bt_student_id)
      const phone = String(r.parent_phone || r.phone || '').trim()
      if (st && phone) out[st.full_name] = { phone, ...(r.parent_phone && r.parent_name ? { parent: String(r.parent_name) } : {}) }
    }
    return out
  } catch {
    return {}
  }
}

const SUBJ_ID_RE = /^[a-z0-9_-]{1,24}$/

function cleanSubjects(list: any): SubjectConfig[] {
  const seen = new Set<string>()
  return (Array.isArray(list) ? list : [])
    .map((s: any) => ({
      id: String(s?.id ?? ''),
      name: String(s?.name ?? '').trim().slice(0, 40),
      short: String(s?.short || s?.name || '').trim().slice(0, 20),
      max: Math.min(10000, Math.max(1, Math.round(Number(s?.max) || 0))),
      questions: Math.min(150, Math.max(1, Math.round(Number(s?.questions) || 0))),
      options: Math.min(5, Math.max(2, Math.round(Number(s?.options) || 4))),
      // минут, секундқа дейінгі дәлдікпен (6 мин 7 сек = 367/60)
      ...(Number(s?.minutes) > 0 ? { minutes: Math.min(300, Math.round(Number(s.minutes) * 60) / 60) } : {}),
      ...(Number(s?.multiFrom) >= 2 ? { multiFrom: Math.round(Number(s.multiFrom)) } : {}),
      ...(Number(s?.penalty) > 0 ? { penalty: Math.min(100, Number(s.penalty)) } : {}),
    }))
    .filter((s) => SUBJ_ID_RE.test(s.id) && s.name && !seen.has(s.id) && seen.add(s.id))
}

function cleanUrl(v: any) {
  const u = String(v ?? '').trim()
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]{20,400000}$/.test(u)) return u
  return /^https:\/\/[^\s"'<>]{4,600}$/.test(u) ? u : ''
}

function cleanExam(e: any, existing: Exam): Exam {
  const subjects = cleanSubjects(e?.subjects)
  const answer_key: Exam['answer_key'] = {}
  const questions: Exam['questions'] = {}
  for (const s of subjects) {
    const k = e?.answer_key?.[s.id]
    if (Array.isArray(k)) answer_key[s.id] = Array.from({ length: s.questions }, (_, i) => normAnswer(s, i, k[i]))
    const q = e?.questions?.[s.id]
    if (Array.isArray(q)) {
      questions[s.id] = Array.from({ length: s.questions }, (_, i) => {
        const x = q[i] ?? {}
        const out: Record<string, any> = {}
        const text = String(x.text ?? '').slice(0, 4000)
        const topic = String(x.topic ?? '').trim().slice(0, 120)
        const image = cleanUrl(x.image)
        const passage = String(x.passage ?? '').slice(0, 8000)
        if (text.trim()) out.text = text
        if (passage.trim()) out.passage = passage
        if (topic) out.topic = topic
        if (image) out.image = image
        // Жауап нұсқаларының мәтіні (сақтағанда өшіп кетпесін)
        if (Array.isArray(x.options) && x.options.length) out.options = x.options.slice(0, Math.max(s.options, s.multiFrom ? 6 : 0)).map((o: any) => String(o ?? '').slice(0, 1000))
        return out
      })
    }
  }
  return {
    ...existing, // id, топ, ай өзгермейді
    title: String(e?.title || existing.title).slice(0, 60),
    subjects,
    open_subjects: (Array.isArray(e?.open_subjects) ? e.open_subjects : []).filter((x: any) => subjects.some((s) => s.id === x)),
    answer_key,
    questions,
    published: !!e?.published,
    shuffle: !!e?.shuffle,
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return denied()
  try {
    const b = await req.json().catch(() => null)
    const action = b?.action

    // ── Топтар
    if (action === 'create-group' || action === 'update-group') {
      const groups = await listGroups()
      const name = String(b.group?.name ?? '').trim().slice(0, 60)
      if (name.length < 2) return bad('Топтың атын жазыңыз')
      const subjects = cleanSubjects(b.group?.subjects)
      if (!subjects.length) return bad('Кемінде бір пән қосыңыз')
      let id = String(b.group?.id ?? '')
      if (action === 'create-group') {
        id = `g${Date.now().toString(36)}`
      } else if (!groups.some((g) => g.id === id)) return bad('Топ табылмады', 404)
      if (!GROUP_ID_RE.test(id)) return bad('Топ id дұрыс емес')
      const old = groups.find((g) => g.id === id)
      const group: Group = { id, name, subjects, position: old?.position ?? Math.max(0, ...groups.map((g) => g.position)) + 1 }
      await saveGroup(group)
      await syncBtGroupToCrm(id, name)
      return NextResponse.json({ ok: true, id })
    }
    if (action === 'delete-group') {
      const id = String(b.id)
      if (id === 'nzm') return bad('НЗМ тобын өшіруге болмайды')
      if ((await listStudents(id)).length || (await listExams(id, 'all')).length)
        return bad('Алдымен топтағы оқушылар мен сынақтарды өшіріңіз')
      await deleteGroup(id)
      return NextResponse.json({ ok: true })
    }

    // ── Сынақтар
    if (action === 'create') {
      const group = (await listGroups()).find((g) => g.id === String(b.group))
      const month = String(b.month)
      if (!group) return bad('Топ табылмады', 404)
      if (!MONTH_RE.test(month)) return bad('Ай дұрыс емес')
      const exam = newExam(group, month)
      if (await getExam(exam.id)) return bad('Бұл айдың сынағы бар', 409)
      await saveExam(exam)
      return NextResponse.json({ ok: true, id: exam.id })
    }
    // Сынақты басқа топқа көшіру (сұрақтар, кілт, пәндер). Нәтижелер көшірілмейді, жарияланбаған болып қалады.
    if (action === 'copy-exam') {
      const src = await getExam(String(b.exam ?? ''))
      const to = (await listGroups()).find((g) => g.id === String(b.to_group))
      if (!src) return bad('Сынақ табылмады', 404)
      if (!to) return bad('Топ табылмады', 404)
      if (to.id === src.group_id) return bad('Бұл сынақ сол топта тұр')
      const blank = newExam(to, src.month)
      if (await getExam(blank.id)) return bad(`«${to.name}» тобында бұл айдың сынағы бар`, 409)
      await saveExam({ ...src, id: blank.id, group_id: to.id, published: false })
      return NextResponse.json({ ok: true, id: blank.id })
    }
    if (action === 'save') {
      const existing = await getExam(String(b.exam?.id ?? ''))
      if (!existing) return bad('Сынақ табылмады', 404)
      const exam = cleanExam(b.exam, existing)
      if (!exam.subjects.length) return bad('Кемінде бір пән керек')
      await saveExam(exam)
      return NextResponse.json({ ok: true })
    }
    // Әкімші оқушының жауап парағын түзетеді немесе қағаздан қолмен енгізеді
    if (action === 'set-submission') {
      const exam = await getExam(String(b.exam ?? ''))
      const cfg = exam?.subjects.find((s) => s.id === String(b.subject ?? ''))
      if (!exam || !cfg) return bad('Сынақ табылмады', 404)
      const st = (await listStudents(exam.group_id)).find((s) => s.full_name === String(b.student ?? ''))
      if (!st) return bad('Оқушы табылмады', 404)
      const answers = Array.isArray(b.answers) ? b.answers.map((a: unknown, i: number) => normAnswer(cfg, i, a)) : null
      if (!answers || answers.length !== cfg.questions) return bad('Жауап парағы дұрыс емес')
      await replaceSubmission({ exam_id: exam.id, student_name: st.full_name, subject: cfg.id, answers })
      return NextResponse.json({ ok: true })
    }
    // Сынақтың барлық нәтижесін өшіру (қайтарылмайды): тек b.confirm === true болғанда
    // ── НЗМ апталық тест: кілті бар JSON-нан 6 пәнді (таймерімен) жасайды немесе кілтін жаңартады
    // Сократ әдісімен түсіндірмелерді алдын ала дайындау: бір шақыруда ~45 сек ішінде келесі дайын еместерді жасайды
    if (action === 'gen-solutions') {
      const { makeSolution } = await import('@/lib/solutionServer')
      const gid = String(b.group ?? '')
      const prep = (await listExams(gid, 'only')).filter((e) => /_prep-[a-z]+-v\d+$/.test(e.id)).sort((x, y) => x.id.localeCompare(y.id))
      const have = await supabaseAdmin.from('bt_solutions').select('exam_id, subject, n').in('exam_id', prep.map((e) => e.id)).eq('data->>v', '2')
      if (have.error) return bad('bt_solutions кестесі жоқ: алдымен SQL-ді іске қосыңыз', 400)
      const done = new Set((have.data ?? []).map((r: any) => `${r.exam_id}|${r.subject}|${r.n}`))
      const todo: [string, string, number][] = []
      for (const e of prep) for (const s of e.subjects) for (let n = 1; n <= s.questions; n++) if (!done.has(`${e.id}|${s.id}|${n}`)) todo.push([e.id, s.id, n])
      const t0 = Date.now()
      let made = 0, failed = 0
      const full = new Map<string, any>()
      while (todo.length && Date.now() - t0 < 42000) {
        const [eid, sid, n] = todo.shift()!
        if (!full.has(eid)) full.set(eid, await getExam(eid))
        const ex = full.get(eid)
        const sol = ex ? await makeSolution(ex, sid, n, Math.max(5000, 50000 - (Date.now() - t0))) : null
        sol ? made++ : failed++
        if (failed >= 3 && !made) break // ИИ жауап бермей тұр — тоқтаймыз
      }
      return NextResponse.json({ made, failed, left: todo.length, ready: done.size + made })
    }
    if (action === 'import-weekly') {
      const group = (await listGroups()).find((g) => g.id === String(b.group ?? ''))
      if (!group) return bad('Топ табылмады', 404)
      let ex
      try {
        ex = buildWeekly(group.id, { date: String(b.date ?? ''), no: Number(b.no), keys: b.keys, topics: b.topics, opens: b.opens === 'now' ? undefined : b.opens })
      } catch (e: any) {
        return bad(e.message)
      }
      const old = await getExam(ex.id)
      // opens: 'now' — қазір ашу (сынап көру үшін), 'HH:MM' — сол күні сол уақытта ашу, жоқ болса — жаңа сынақта 08:00, барында өзгертпейді
      const explicit = b.opens === 'now' || /^\d{2}:\d{2}$/.test(String(b.opens ?? ''))
      if (old) ex = { ...ex, published: old.published, open_subjects: explicit ? ex.open_subjects : old.open_subjects, questions: { ...old.questions, ...ex.questions } }
      const opens_at = ex.opens_at
      await saveExam(ex)
      // Ашылу уақыты (кері санақ): бағана болмаса — пәндер жабық қалады, әкімші өзі ашады
      let scheduled = false
      if (b.opens === 'now') await setOpensAt(ex.id, null)
      else if (!old || explicit) {
        if (opens_at && Date.parse(opens_at) > Date.now()) {
          scheduled = await setOpensAt(ex.id, opens_at)
          if (!scheduled) await saveExam({ ...ex, open_subjects: [] })
        } else await setOpensAt(ex.id, null)
      }
      return NextResponse.json({ ok: true, id: ex.id, title: ex.title, updated: !!old, scheduled, opens_at: scheduled ? opens_at : null, now: b.opens === 'now' })
    }
    // Апталық тесттің сұрақтары: PDF-тен қиылған суреттер (әр сұрақ — бір сурет), бір пәнге бір сұраныс
    if (action === 'import-weekly-questions') {
      const exam = await getExam(weeklyId(String(b.group ?? ''), String(b.date ?? '')))
      if (!exam) return bad('Алдымен кілті бар апталық тестті жүктеңіз', 404)
      const cfg = exam.subjects.find((s) => s.id === String(b.subject ?? ''))
      if (!cfg) return bad('Пән табылмады', 404)
      const prev = exam.questions[cfg.id] ?? []
      const txt = (v: any, n: number) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, n)
      if (Array.isArray(b.questions)) {
        const qs: any[] = b.questions
        if (qs.length !== cfg.questions) return bad(`${cfg.name}: ${cfg.questions} сұрақ керек`)
        const out: any[] = []
        for (let i = 0; i < qs.length; i++) {
          const q = qs[i] ?? {}
          const o: any = { ...(prev[i] ?? {}) }
          delete o.text; delete o.image; delete o.passage; delete o.options
          if (q.text) o.text = txt(q.text, 1500)
          if (q.passage) o.passage = txt(q.passage, 6000)
          if (q.topic) o.topic = txt(q.topic, 80)
          if (q.image) {
            const u = cleanUrl(q.image)
            if (!u) return bad(`${cfg.name}: ${i + 1}-сурет жарамсыз`)
            o.image = u
          }
          if (Array.isArray(q.options)) {
            if (q.options.length < 4 || q.options.length > 6) return bad(`${cfg.name}: ${i + 1}-сұрақ нұсқалары жарамсыз`)
            o.options = Object.fromEntries(q.options.map((t: any, k: number) => [String.fromCharCode(65 + k), txt(t, 400)]))
          }
          if (!o.text && !o.image) return bad(`${cfg.name}: ${i + 1}-сұрақ бос`)
          out.push(o)
        }
        exam.questions[cfg.id] = out
        await saveExam(exam)
        return NextResponse.json({ ok: true, subject: cfg.name, count: out.length })
      }
      const imgs: unknown = b.images
      if (!Array.isArray(imgs) || imgs.length !== cfg.questions) return bad(`${cfg.name}: ${cfg.questions} сурет керек`)
      const clean = imgs.map((u) => cleanUrl(u))
      const miss = clean.findIndex((u) => !u)
      if (miss >= 0) return bad(`${cfg.name}: ${miss + 1}-сурет жарамсыз`)
      exam.questions[cfg.id] = clean.map((image, i) => ({ ...(prev[i] ?? {}), image }))
      await saveExam(exam)
      return NextResponse.json({ ok: true, subject: cfg.name, count: clean.length })
    }
    // Жеке ресми тест (БТС т.б.): пәндер, кілт, таймер, ашылу уақыты. Сұрақ суреттері кейін пәнге бөлек жүктеледі.
    if (action === 'import-test') {
      const group = (await listGroups()).find((g) => g.id === String(b.group ?? ''))
      if (!group) return bad('Топ табылмады', 404)
      let ex
      try {
        ex = buildCustomTest(group.id, { id: String(b.id ?? ''), title: String(b.title ?? ''), date: String(b.date ?? ''), opens: b.opens, subjects: b.subjects, keys: b.keys, topics: b.topics })
      } catch (e: any) {
        return bad(e.message)
      }
      const old = await getExam(ex.id)
      if (old) ex = { ...ex, published: old.published, questions: Object.fromEntries(Object.entries(ex.questions).map(([k, v]) => [k, v.map((q, i) => ({ ...(old.questions[k]?.[i] ?? {}), ...q }))])) as Exam['questions'] }
      const opens_at = ex.opens_at
      await saveExam(ex)
      let scheduled = false
      if (opens_at && Date.parse(opens_at) > Date.now()) {
        scheduled = await setOpensAt(ex.id, opens_at)
        if (!scheduled) await saveExam({ ...ex, open_subjects: [] })
      } else await setOpensAt(ex.id, null)
      return NextResponse.json({ ok: true, id: ex.id, title: ex.title, updated: !!old, scheduled, opens_at: scheduled ? opens_at : null })
    }
    if (action === 'import-test-questions') {
      const exam = await getExam(customId(String(b.group ?? ''), String(b.id ?? '')))
      if (!exam) return bad('Алдымен тестті (кілтімен) жүктеңіз', 404)
      const cfg = exam.subjects.find((s) => s.id === String(b.subject ?? ''))
      if (!cfg) return bad('Пән табылмады', 404)
      const qs: any[] = Array.isArray(b.questions) ? b.questions : []
      if (qs.length !== cfg.questions) return bad(`${cfg.name}: ${cfg.questions} сұрақ керек`)
      const prev = exam.questions[cfg.id] ?? []
      const out: any[] = []
      for (let i = 0; i < qs.length; i++) {
        const o: any = { ...(prev[i] ?? {}) }
        delete o.image
        const u = cleanUrl(qs[i]?.image)
        if (!u) return bad(`${cfg.name}: ${i + 1}-сурет жарамсыз`)
        o.image = u
        if (qs[i]?.topic) o.topic = String(qs[i].topic).slice(0, 120)
        out.push(o)
      }
      exam.questions[cfg.id] = out
      await saveExam(exam)
      return NextResponse.json({ ok: true, subject: cfg.name, count: out.length })
    }
    if (action === 'delete-weekly') {
      if (b.confirm !== true) return bad('Растау керек')
      const id = weeklyId(String(b.group ?? ''), String(b.date ?? ''))
      if (!(await getExam(id))) return bad('Апталық тест табылмады', 404)
      await deleteExam(id)
      return NextResponse.json({ ok: true })
    }
    if (action === 'clear-exam-results') {
      if (b.confirm !== true) return bad('Растау керек')
      const exam = await getExam(String(b.exam ?? ''))
      if (!exam) return bad('Сынақ табылмады', 404)
      const removed = await clearExamResults(exam.id)
      return NextResponse.json({ ok: true, removed })
    }
    if (action === 'delete-submission') {
      await deleteSubmission(String(b.id))
      return NextResponse.json({ ok: true })
    }

    // ── Оқушылар
    if (action === 'add-student' || action === 'rename-student') {
      const name = cleanName(b.name)
      if (name.length < 3) return bad('Аты-жөнін толық жазыңыз')
      const res = action === 'add-student' ? await addStudent(String(b.group), name) : await renameStudent(String(b.id), name)
      if (res === 'duplicate') return bad('Бұл аты-жөні топта бар', 409)
      if (res === 'missing') return bad('Оқушы табылмады', 404)
      if (action === 'add-student') await syncBtAddToCrm(String(b.group), name)
      else await syncBtRenameToCrm(String(b.id), name)
      return NextResponse.json({ ok: true })
    }
    if (action === 'delete-student') {
      await deleteStudent(String(b.id))
      await syncBtDeleteToCrm(String(b.id))
      return NextResponse.json({ ok: true })
    }
    // «Күннің сұрақтары»: оқушының бүгінгі жауабын өшіру — қайта тапсыра алады
    if (action === 'reset-daily') {
      const { data, error } = await supabaseAdmin.from('bt_daily_answers').delete().eq('student_id', String(b.id)).eq('day', dayKey()).select('student_id')
      if (error) throw new Error(error.message)
      return NextResponse.json({ ok: true, removed: data?.length ?? 0 })
    }
    if (action === 'reset-pin') {
      const custom = b.pin == null || b.pin === '' ? undefined : String(b.pin).trim()
      if (custom !== undefined && !/^\d{4}$/.test(custom)) return bad('PIN — 4 сан болуы керек')
      await resetPin(String(b.id), custom)
      return NextResponse.json({ ok: true })
    }

    // ── Сұрақ суретін жүктеу: браузер файлды тікелей Supabase Storage-ке салады
    // ИИ: сұрақ мәтіндері бойынша тақырып ұсыну (сақтамайды — редакторда көрінеді, әкімші «Сақтау» басады)
    if (action === 'suggest-topics') {
      const sid = String(b.subject ?? '')
      const qs: QIn[] = Array.isArray(b.questions) ? b.questions.slice(0, 150).map((q: any) => ({ text: String(q?.text ?? ''), passage: String(q?.passage ?? ''), options: Array.isArray(q?.options) ? q.options.map(String) : [] })) : []
      if (!SUBJ_ID_RE.test(sid) || !qs.length) return bad('Пән немесе сұрақтар жоқ')
      const groupId = String(b.group ?? '')
      const used = (await listExams(groupId, 'all', true)).filter((e) => e.id !== String(b.exam ?? '')).flatMap((e) => (e.questions?.[sid] ?? []).map((q) => q?.topic ?? '').filter(Boolean))
      const pool = topicPool(sid, used)
      try {
        const reply = await askLLM({ system: ['Сен НЗМ іріктеу тестінің сұрақтарын тақырыпқа бөлетін мұғалім-көмекшісің. Қазақ, орыс немесе ағылшын тілінде жауап бер, тек сұралған пішімде.'], messages: [{ role: 'user', content: buildPrompt(String(b.name ?? sid), pool, qs) }], maxTokens: 2500 })
        return NextResponse.json({ topics: parseReply(reply, qs.length, pool) })
      } catch (e: any) {
        return bad(friendlyError(e), 502)
      }
    }

    if (action === 'upload-url') {
      const { supabaseAdmin } = await import('@/lib/supabaseAdmin')
      const safe = String(b.fileName ?? 'image').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-80)
      const path = `bilim-test/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safe}`
      const { data, error } = await supabaseAdmin.storage.from('materials').createSignedUploadUrl(path)
      if (error) return bad(error.message, 500)
      const { data: pub } = supabaseAdmin.storage.from('materials').getPublicUrl(path)
      return NextResponse.json({ path: data.path, token: data.token, publicUrl: pub.publicUrl })
    }

    return bad('Белгісіз әрекет')
  } catch (e: any) {
    await logServerError('bilim-test/admin', e)
    return bad(e.message, 500)
  }
}
