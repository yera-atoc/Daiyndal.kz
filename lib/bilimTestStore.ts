// Серверлік қабат: Білім тексеру деректері Supabase-те.
// BILIM_TEST_DEMO=1 болса (тек жергілікті превью үшін) — жадта сақталады.
import { RESUME_WAIT_MS, resumeStart, withDefaultMinutes } from './bilimTimer'
import {
  DEFAULT_SUBJECTS,
  SEED_STUDENTS,
  examIdFor,
  examTitle,
  isRevealed,
  revealAtOf,
  rowTotal,
  scoresForExam,
  type Exam,
  type Group,
  type ScoreRow,
  type Student,
  type Submission,
  monthKey,
} from './bilimTest'
import type { HistPoint } from './bilimTestForecast'

const DEMO = process.env.BILIM_TEST_DEMO === '1'

type Mem = { groups: Group[]; exams: Exam[]; subs: Submission[]; students: (Student & { pin_fails: number; locked_until: string | null })[] }
const g = globalThis as unknown as { __btMem2?: Mem }
const mem = (): Mem =>
  (g.__btMem2 ??= {
    groups: [{ id: 'nzm', name: 'НЗМ дайындық тобы', position: 0, subjects: DEFAULT_SUBJECTS }],
    exams: [],
    subs: [],
    students: SEED_STUDENTS.map((s) => ({ ...s, id: crypto.randomUUID(), group_id: 'nzm', pin: randomPin(), pin_fails: 0, locked_until: null })),
  })

async function db() {
  const { supabaseAdmin } = await import('./supabaseAdmin')
  return supabaseAdmin
}

function check<T>(r: { data: T; error: { message: string; code?: string } | null }): T {
  if (r.error) throw Object.assign(new Error(r.error.message), { code: r.error.code })
  return r.data
}

export function randomPin() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return String(a[0] % 10000).padStart(4, '0')
}

// ── Топтар ───────────────────────────────────────────────

export async function listGroups(): Promise<Group[]> {
  const rows = DEMO ? mem().groups : (check(await (await db()).from('bt_groups').select('id,name,position,subjects')) as Group[])
  return [...(rows ?? [])].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name))
}

export async function saveGroup(gr: Group): Promise<void> {
  if (DEMO) {
    mem().groups = mem().groups.filter((x) => x.id !== gr.id).concat(gr)
    return
  }
  check(await (await db()).from('bt_groups').upsert(gr))
}

export async function deleteGroup(id: string): Promise<void> {
  if (DEMO) {
    mem().groups = mem().groups.filter((x) => x.id !== id)
    return
  }
  check(await (await db()).from('bt_groups').delete().eq('id', id))
}

// ── Сынақтар ─────────────────────────────────────────────

function normExam(e: any): Exam {
  const reveal = revealAtOf(e.subjects)
  return withDefaultMinutes({
    ...e,
    group_id: e.group_id ?? 'nzm',
    month: e.month ?? e.id,
    answer_key: e.answer_key ?? {},
    questions: e.questions ?? {},
    open_subjects: e.open_subjects ?? [],
    // Кесте бойынша нәтиже: revealAt-қа дейін жарияланбаған болып саналады
    published: isRevealed(!!e.published, reveal),
    reveal_at: reveal,
    published_flag: !!e.published,
    practice: !!e.practice,
    shuffle: !!e.shuffle,
    standalone: !!e.standalone,
    opens_at: e.opens_at ?? null,
    closes_at: e.closes_at ?? null,
  })
}

// Айлық ресми сынақтар (әдепкі). 'only' — тек дайындық сынақтары, 'tests' — жеке ресми тесттер (standalone), 'all' — бәрі.
// full=false: сұрақ мәтіндерін (questions — ең ауыр баған) жүктемейді. Supabase egress-ті үнемдейді.
const LIGHT_COLS = 'id,group_id,month,title,subjects,open_subjects,answer_key,published,practice,shuffle,standalone,opens_at,closes_at'
export async function listExams(groupId?: string, practice: 'none' | 'only' | 'tests' | 'all' = 'none', full = false): Promise<Exam[]> {
  let rows: any[]
  if (DEMO) rows = mem().exams
  else {
    const sb = await db()
    const run = async (cols: string) => {
      let q = sb.from('bt_exams').select(cols)
      if (groupId) q = q.eq('group_id', groupId)
      return await q
    }
    let res: any = await run(full ? '*' : LIGHT_COLS)
    // Ескі базада бір баған (мысалы shuffle) жоқ болса — толық жүктеуге қайтамыз
    if (res.error && !full) res = await run('*')
    rows = check(res) ?? []
  }
  return rows
    .map(normExam)
    .filter((e) => !groupId || e.group_id === groupId)
    .filter((e) => practice === 'all' || (practice === 'only' ? e.practice : practice === 'tests' ? !e.practice && !!e.standalone : !e.practice && !e.standalone))
    .sort((a, b) => monthKey(a.month).localeCompare(monthKey(b.month)) || a.id.localeCompare(b.id))
}

export async function getExam(id: string, full = true): Promise<Exam | null> {
  if (DEMO) {
    const e = mem().exams.find((x) => x.id === id)
    return e ? normExam(e) : null
  }
  const sb = await db()
  let res: any = await sb.from('bt_exams').select(full ? '*' : LIGHT_COLS).eq('id', id).maybeSingle()
  if (res.error && !full) res = await sb.from('bt_exams').select('*').eq('id', id).maybeSingle()
  const data = check(res)
  return data ? normExam(data) : null
}

// Бір пәннің сұрақтары ғана (суреттер бар сұрақтар ауыр — бүкіл сынақты жүктемейміз)
export async function getExamSubject(id: string, subject: string): Promise<Exam | null> {
  if (DEMO || !/^[a-z0-9_]+$/.test(subject)) return getExam(id)
  const sb = await db()
  let res: any = await sb.from('bt_exams').select(`${LIGHT_COLS},qs:questions->${subject}`).eq('id', id).maybeSingle()
  if (res.error) return getExam(id)
  const data = check(res) as any
  if (!data) return null
  const { qs, ...rest } = data
  return normExam({ ...rest, questions: { [subject]: qs ?? [] } })
}

export async function saveExam(e: Exam): Promise<void> {
  const row = {
    id: e.id,
    group_id: e.group_id,
    month: e.month,
    title: e.title,
    subjects: e.subjects,
    open_subjects: e.open_subjects,
    answer_key: e.answer_key,
    questions: e.questions,
    // revealAt-қа дейін есептелген мән өзгермесе — базадағы шын мәнді сақтаймыз (жариялау жоспары жоғалмасын)
    published: e.published_flag !== undefined && e.published === isRevealed(e.published_flag, e.reveal_at) ? e.published_flag : e.published,
    ...(e.practice ? { practice: true } : {}),
    // shuffle бағаны SQL арқылы қосылады; жоқ болса да сақтау бұзылмасын — тек true кезде жіберіледі
    ...(e.shuffle ? { shuffle: true } : {}),
    ...(e.standalone ? { standalone: true } : {}),
  }
  if (DEMO) {
    mem().exams = mem().exams.filter((x) => x.id !== e.id).concat(row)
    return
  }
  check(await (await db()).from('bt_exams').upsert(row))
}

// Ашылу уақытын жазады. Бағана жоқ ескі базада қате болса — false қайтарады (сынақ сақталған күйде қалады).
export async function setOpensAt(id: string, iso: string | null): Promise<boolean> {
  if (DEMO) {
    const e = mem().exams.find((x) => x.id === id)
    if (e) (e as any).opens_at = iso
    return !!e
  }
  const r: any = await (await db()).from('bt_exams').update({ opens_at: iso }).eq('id', id)
  return !r.error
}

export function newExam(group: Group, month: string): Exam {
  return {
    id: examIdFor(group.id, month),
    group_id: group.id,
    month,
    title: examTitle(month),
    subjects: group.subjects.length ? group.subjects : DEFAULT_SUBJECTS,
    open_subjects: [],
    answer_key: {},
    questions: {},
    published: false,
  }
}

// ── Жауап парақтары ──────────────────────────────────────

export async function listSubmissions(examId: string): Promise<Submission[]> {
  if (DEMO) return mem().subs.filter((s) => s.exam_id === examId)
  return (check(await (await db()).from('bt_submissions').select('*').eq('exam_id', examId).order('submitted_at')) ??
    []) as Submission[]
}

/** Бірнеше сынақтың тапсырмалары бір-екі сұраумен (N+1 сұраудың орнына). studentName берілсе — тек сол оқушынікі. */
export async function listSubmissionsMany(examIds: string[], studentName?: string): Promise<Map<string, Submission[]>> {
  const out = new Map<string, Submission[]>(examIds.map((id) => [id, []]))
  if (!examIds.length) return out
  let rows: Submission[]
  if (DEMO) rows = mem().subs.filter((s) => out.has(s.exam_id) && (!studentName || s.student_name === studentName))
  else {
    const sb = await db()
    const PAGE = 1000
    const chunks: string[][] = []
    for (let i = 0; i < examIds.length; i += 20) chunks.push(examIds.slice(i, i + 20))
    const parts = await Promise.all(
      chunks.map(async (ids) => {
        const acc: Submission[] = []
        for (let from = 0; ; from += PAGE) {
          let q = sb.from('bt_submissions').select('*').in('exam_id', ids)
          if (studentName) q = q.eq('student_name', studentName)
          const got = (check(await q.order('submitted_at').order('id').range(from, from + PAGE - 1)) ?? []) as Submission[]
          acc.push(...got)
          if (got.length < PAGE) break
        }
        return acc
      })
    )
    rows = parts.flat()
  }
  for (const r of rows) out.get(r.exam_id)?.push(r)
  return out
}

// 'duplicate' — бұл пәнді оқушы бұрын тапсырған
export async function addSubmission(s: Omit<Submission, 'id' | 'submitted_at'>): Promise<'ok' | 'duplicate'> {
  if (DEMO) {
    const m = mem()
    if (m.subs.some((x) => x.exam_id === s.exam_id && x.student_name === s.student_name && x.subject === s.subject))
      return 'duplicate'
    m.subs.push({ ...s, id: crypto.randomUUID(), submitted_at: new Date().toISOString() })
    return 'ok'
  }
  const sb = await db()
  let { error } = await sb.from('bt_submissions').insert(s)
  // times бағаны әлі қосылмаса — уақытсыз сақтаймыз (жауап жоғалмасын)
  if (error && s.times !== undefined && /times/.test(error.message)) {
    const { times: _t, ...rest } = s
    ;({ error } = await sb.from('bt_submissions').insert(rest))
  }
  if (error) {
    if (error.code === '23505') return 'duplicate'
    throw new Error(error.message)
  }
  return 'ok'
}

// Дайындық сынағы: бұрынғы жауабын өшіріп, жаңасын жазады (қайта тапсыру)
export async function replaceSubmission(s: Omit<Submission, 'id' | 'submitted_at'>): Promise<void> {
  if (DEMO) {
    const m = mem()
    m.subs = m.subs.filter((x) => !(x.exam_id === s.exam_id && x.student_name === s.student_name && x.subject === s.subject))
    m.subs.push({ ...s, id: crypto.randomUUID(), submitted_at: new Date().toISOString() })
    return
  }
  const sb = await db()
  check(await sb.from('bt_submissions').delete().eq('exam_id', s.exam_id).eq('student_name', s.student_name).eq('subject', s.subject))
  check(await sb.from('bt_submissions').insert(s))
}

/** Сынақтың барлық жауап парағын (және таймерлерін) өшіреді; қанша парақ өшкенін қайтарады.
 * Таймер де өшеді: әйтпесе оқушы қайта тапсырғанда ескі бастау уақыты бойынша «уақыт бітті» деп қабылданбайды. */
export async function clearExamResults(examId: string): Promise<number> {
  if (DEMO) {
    const n = mem().subs.filter((s) => s.exam_id === examId).length
    mem().subs = mem().subs.filter((s) => s.exam_id !== examId)
    return n
  }
  const sb = await db()
  const rows = check(await sb.from('bt_submissions').delete().eq('exam_id', examId).select('id')) ?? []
  await sb.from('bt_timers').delete().eq('exam_id', examId) // кесте жоқ болса — үнсіз өтеді
  return (rows as unknown[]).length
}

export async function deleteExam(id: string): Promise<void> {
  await clearExamResults(id)
  if (DEMO) {
    mem().exams = mem().exams.filter((x) => x.id !== id)
    return
  }
  const sb = await db()
  check(await sb.from('bt_exams').delete().eq('id', id))
}

export async function deleteSubmission(id: string): Promise<void> {
  if (DEMO) {
    mem().subs = mem().subs.filter((s) => s.id !== id)
    return
  }
  const sb = await db()
  const row = check(await sb.from('bt_submissions').delete().eq('id', id).select('exam_id,student_name,subject').maybeSingle()) as any
  // Таймер де тазаланады: әйтпесе қайта ашылған пән оқушыға «0 мин 00 с» болып шығады
  if (row) await sb.from('bt_timers').delete().eq('exam_id', row.exam_id).eq('student_name', row.student_name).eq('subject', row.subject)
}

// ── Оқушылар ─────────────────────────────────────────────

type StudentRow = Student & { pin_fails: number; locked_until: string | null }

async function studentRows(groupId?: string): Promise<StudentRow[]> {
  let rows: StudentRow[]
  if (DEMO) rows = mem().students
  else {
    let q = (await db()).from('bt_students').select('*')
    if (groupId) q = q.eq('group_id', groupId)
    rows = (check(await q) ?? []) as StudentRow[]
  }
  rows = rows.filter((s) => !groupId || s.group_id === groupId)
  // PIN-і жоқ оқушыға бірден код беру
  for (const s of rows) {
    if (!s.pin) {
      s.pin = randomPin()
      if (!DEMO) check(await (await db()).from('bt_students').update({ pin: s.pin }).eq('id', s.id))
    }
  }
  return [...rows].sort((a, b) => a.position - b.position || a.full_name.localeCompare(b.full_name))
}

const strip = ({ pin_fails, locked_until, ...s }: StudentRow): Student => s

export async function listStudents(groupId: string): Promise<Student[]> {
  return (await studentRows(groupId)).map(strip)
}

export async function getStudent(id: string): Promise<Student | null> {
  const s = (await studentRows()).find((x) => x.id === id)
  return s ? strip(s) : null
}

// 'duplicate' — бұл аты-жөні топта бар
export async function addStudent(groupId: string, full_name: string): Promise<'ok' | 'duplicate'> {
  const all = await studentRows(groupId)
  if (all.some((s) => s.full_name === full_name)) return 'duplicate'
  const row = { group_id: groupId, full_name, position: Math.max(0, ...all.map((s) => s.position)) + 1, legacy_scores: {}, pin: randomPin() }
  if (DEMO) {
    mem().students.push({ ...row, id: crypto.randomUUID(), pin_fails: 0, locked_until: null })
    return 'ok'
  }
  const { error } = await (await db()).from('bt_students').insert(row)
  if (error) {
    if (error.code === '23505') return 'duplicate'
    throw new Error(error.message)
  }
  return 'ok'
}

// Атын өзгерту: топтағы сынақтардың жауап парақтары да жаңа атқа көшеді
export async function renameStudent(id: string, full_name: string): Promise<'ok' | 'duplicate' | 'missing'> {
  const st = (await studentRows()).find((s) => s.id === id)
  if (!st) return 'missing'
  if (st.full_name === full_name) return 'ok'
  const peers = await studentRows(st.group_id)
  if (peers.some((s) => s.full_name === full_name)) return 'duplicate'
  const examIds = (await listExams(st.group_id, 'all')).map((e) => e.id)
  if (DEMO) {
    for (const x of mem().subs) if (x.student_name === st.full_name && examIds.includes(x.exam_id)) x.student_name = full_name
    mem().students.find((s) => s.id === id)!.full_name = full_name
    return 'ok'
  }
  const sb = await db()
  const { error } = await sb.from('bt_students').update({ full_name }).eq('id', id)
  if (error) {
    if (error.code === '23505') return 'duplicate'
    throw new Error(error.message)
  }
  if (examIds.length)
    check(await sb.from('bt_submissions').update({ student_name: full_name }).eq('student_name', st.full_name).in('exam_id', examIds))
  return 'ok'
}

// Тізімнен шығару. Осы топтағы жауап парақтары да өшеді.
export async function deleteStudent(id: string): Promise<void> {
  const st = (await studentRows()).find((s) => s.id === id)
  if (!st) return
  const examIds = (await listExams(st.group_id, 'all')).map((e) => e.id)
  if (DEMO) {
    mem().students = mem().students.filter((s) => s.id !== id)
    mem().subs = mem().subs.filter((x) => !(x.student_name === st.full_name && examIds.includes(x.exam_id)))
    return
  }
  const sb = await db()
  if (examIds.length)
    check(await sb.from('bt_submissions').delete().eq('student_name', st.full_name).in('exam_id', examIds))
  check(await sb.from('bt_students').delete().eq('id', id))
}

// pin берілсе — әкімші өзі қойған PIN (4 сан), берілмесе — кездейсоқ
export async function resetPin(id: string, pin?: string): Promise<void> {
  if (pin !== undefined && !/^\d{4}$/.test(pin)) throw new Error('PIN — 4 сан')
  const patch = { pin: pin ?? randomPin(), pin_fails: 0, locked_until: null }
  if (DEMO) {
    Object.assign(mem().students.find((s) => s.id === id) ?? {}, patch)
    return
  }
  check(await (await db()).from('bt_students').update(patch).eq('id', id))
}

// PIN тексеру: 5 рет қате енгізсе — 10 минутқа бұғатталады
export async function checkPin(id: string, pin: string): Promise<'ok' | 'wrong' | 'locked' | 'missing'> {
  const st = (await studentRows()).find((s) => s.id === id)
  if (!st) return 'missing'
  if (st.locked_until && new Date(st.locked_until) > new Date()) return 'locked'
  const ok = st.pin === pin
  const fails = ok ? 0 : (st.pin_fails ?? 0) + 1
  const patch = { pin_fails: fails >= 5 ? 0 : fails, locked_until: fails >= 5 ? new Date(Date.now() + 10 * 60e3).toISOString() : null }
  if (DEMO) Object.assign(mem().students.find((s) => s.id === id)!, patch)
  else check(await (await db()).from('bt_students').update(patch).eq('id', id))
  return ok ? 'ok' : fails >= 5 ? 'locked' : 'wrong'
}

// ── Алдыңғы ай ───────────────────────────────────────────

// Осы топтағы алдыңғы айдың баллдары (сайтқа дейінгі Excel нәтижесі немесе сайттағы сынақ)
export async function previousScores(
  exam: Exam
): Promise<{ id: string; month: string; title: string; scores: Record<string, ScoreRow> } | null> {
  if (exam.standalone || exam.practice) return null // жеке тест пен дайындық нұсқасы айлық сынақпен салыстырылмайды
  const [exams, students] = await Promise.all([listExams(exam.group_id), listStudents(exam.group_id)])
  const legacy = students.flatMap((s) => Object.keys(s.legacy_scores ?? {}))
  const months = Array.from(new Set([...legacy, ...exams.map((e) => e.month)]))
    .filter((m) => monthKey(m) < monthKey(exam.month))
    .sort((a, b) => monthKey(a).localeCompare(monthKey(b)))
  const prev = months[months.length - 1]
  if (!prev) return null
  const dbExam = exams.find((e) => e.month === prev)
  if (dbExam) {
    return { id: dbExam.id, month: prev, title: dbExam.title, scores: scoresForExam(dbExam, await listSubmissions(dbExam.id)) }
  }
  const scores: Record<string, ScoreRow> = {}
  for (const s of students) if (s.legacy_scores?.[prev]) scores[s.full_name] = s.legacy_scores[prev]
  return { id: prev, month: prev, title: examTitle(prev), scores }
}

// ── Тарих: әр оқушының айлар бойынша нәтижесі (график пен болжам үшін) ──

export async function groupHistories(exam: Exam): Promise<Record<string, HistPoint[]>> {
  if (exam.standalone || exam.practice) return {}
  const [exams, students] = await Promise.all([listExams(exam.group_id), listStudents(exam.group_id)])
  const maxOf = (row: ScoreRow, subjects: Exam['subjects']) =>
    subjects.filter((s) => s.id in row).reduce((a, s) => a + s.max, 0)
  const out: Record<string, HistPoint[]> = {}
  for (const st of students) out[st.full_name] = []

  // Сайтқа дейінгі (Excel) айлар
  for (const st of students) {
    for (const [month, row] of Object.entries(st.legacy_scores ?? {})) {
      if (monthKey(month) > monthKey(exam.month) || exams.some((e) => e.month === month)) continue
      out[st.full_name].push({ month, title: examTitle(month), scores: row, total: rowTotal(row), max: maxOf(row, exam.subjects) })
    }
  }
  // Сайттағы сынақтар
  for (const e of exams.filter((x) => monthKey(x.month) <= monthKey(exam.month))) {
    const scores = scoresForExam(e, await listSubmissions(e.id))
    for (const [name, row] of Object.entries(scores)) {
      if (!out[name]) continue
      out[name].push({ month: e.month, title: e.title, scores: row, total: rowTotal(row), max: maxOf(row, e.subjects) })
    }
  }
  for (const k of Object.keys(out)) out[k].sort((a, b) => monthKey(a.month).localeCompare(monthKey(b.month)))
  return out
}

/** Уақыт шегі бар пән: оқушының бастаған уақыты (алғаш ашқанда жазылады, кейін өзгермейді). Кесте жоқ болса — null. */
export async function timerPeek(exam_id: string, student_name: string, subject: string): Promise<string | null> {
  if (DEMO) return null
  const { data } = await (await db()).from('bt_timers').select('started_at').eq('exam_id', exam_id).eq('student_name', student_name).eq('subject', subject).maybeSingle()
  return (data as any)?.started_at ?? null
}

export async function timerStart(exam_id: string, student_name: string, subject: string): Promise<string | null> {
  if (DEMO) return new Date().toISOString()
  const sb = await db()
  const ins = await sb.from('bt_timers').upsert({ exam_id, student_name, subject }, { onConflict: 'exam_id,student_name,subject', ignoreDuplicates: true })
  if (ins.error) return null
  const { data } = await sb.from('bt_timers').select('started_at').eq('exam_id', exam_id).eq('student_name', student_name).eq('subject', subject).maybeSingle()
  return (data as any)?.started_at ?? null
}

// ——— Уақыт шегі бар пән: жауаптардың серверлік көшірмесі (оқушы бетті жауып кетсе де жоғалмасын)
export type TimerRow = { started_at: string; draft: { answers?: string[]; times?: number[]; resumeMin?: number } | null }
export async function timerRow(exam_id: string, student_name: string, subject: string): Promise<TimerRow | null> {
  if (DEMO) return null
  const { data } = await (await db()).from('bt_timers').select('started_at,draft').eq('exam_id', exam_id).eq('student_name', student_name).eq('subject', subject).maybeSingle()
  return (data as any) ?? null
}
/** Мұғалім жалғастыруға рұқсат берген пән (draft.resumeMin): уақыт оқушы ашқан сәттен жүреді, бұрынғы жауаптары сақталады */
export async function timerResume(exam_id: string, student_name: string, subject: string, row: TimerRow, minutes: number): Promise<string | null> {
  const { resumeMin, ...draft } = row.draft ?? {}
  const started_at = new Date(resumeStart(Number(resumeMin), minutes)).toISOString()
  const { error } = await (await db()).from('bt_timers').update({ started_at, draft }).eq('exam_id', exam_id).eq('student_name', student_name).eq('subject', subject)
  return error ? null : started_at
}

/** Оқушының ағымдағы жауаптары (негізгі ретпен) bt_timers.draft-қа жазылады. Баған жоқ болса — үнсіз false. */
export async function timerSaveDraft(exam_id: string, student_name: string, subject: string, draft: { answers: string[]; times?: number[] }): Promise<boolean> {
  if (DEMO) return false
  const { error } = await (await db()).from('bt_timers').update({ draft, draft_at: new Date().toISOString() }).eq('exam_id', exam_id).eq('student_name', student_name).eq('subject', subject)
  return !error
}

/**
 * Уақыты біткен, бірақ «Тапсыру» басылмаған пәндер: сақталған жауаптардан тапсыру жасалады.
 * minutesOf — сол сынақ пәнінің уақыты (минут). Бұрын тапсырылған болса — өзгертілмейді.
 */
export async function finalizeExpiredDrafts(
  filter: { exam_ids?: string[]; student_name?: string },
  minutesOf: (exam_id: string, subject: string) => number | null | undefined,
  now = Date.now()
): Promise<number> {
  if (DEMO) return 0
  if (filter.exam_ids && !filter.exam_ids.length) return 0
  const sb = await db()
  let q = sb.from('bt_timers').select('exam_id,student_name,subject,started_at,draft').not('draft', 'is', null)
  if (filter.exam_ids) q = q.in('exam_id', filter.exam_ids)
  if (filter.student_name) q = q.eq('student_name', filter.student_name)
  const { data, error } = await q
  if (error || !data) return 0 // draft бағаны әлі жоқ
  let n = 0
  for (const t of data as any[]) {
    const min = minutesOf(t.exam_id, t.subject)
    if (!min || !t.started_at || now <= Date.parse(t.started_at) + min * 60000 + 90_000) continue
    const d = t.draft as { answers?: string[]; times?: number[]; resumeMin?: number }
    // Жалғастыруға ашылған, бірақ оқушы әлі кірмеген: бірден жаппаймыз (кірмей қойса, бұрынғы жауаптары 6 сағаттан кейін тапсырылады)
    if (d?.resumeMin && now <= Date.parse(t.started_at) + RESUME_WAIT_MS) continue
    if (!Array.isArray(d?.answers)) continue
    const res = await addSubmission({ exam_id: t.exam_id, student_name: t.student_name, subject: t.subject, answers: d.answers, ...(Array.isArray(d.times) ? { times: d.times } : {}) }).catch(() => null)
    if (res === 'ok') n++
    await sb.from('bt_timers').update({ draft: null }).eq('exam_id', t.exam_id).eq('student_name', t.student_name).eq('subject', t.subject)
  }
  return n
}
