// AtoC English · емтиханға дайындық: мақсат, болжам, күнделікті жоспар (тек серверде)
import { supabaseAdmin } from '../supabaseAdmin'
import type { Student } from '../bilimTest'
import { CEFR, type Cefr } from '../cefr'
import { almatyDay } from '../vocabDaily'
import { vocabLevelEnabled } from '../vocabLevel'
import { vocabView } from '../vocabLevelServer'
import { atocxView, type AtocxView } from './server'
import { examPrepEnabled } from './groups'
import { EXAM_INFO, EXAM_SKILLS, estimate, idxToCefr, idxToScore, pace, scoreToIdx, type ExamId, type ExamSkill, type Inputs } from './exams'
import { LISTENING_ON, type DrillSkill } from './engine'
import { courseView, type CourseView } from './courseServer'

export type Goal = { exam: ExamId; target: number; exam_date: string | null }

function ok<T>(r: { data: any; error: any }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data as T
}

export async function getGoal(studentId: string): Promise<Goal | null> {
  return ok<Goal | null>(await supabaseAdmin.from('atocx_goals').select('exam, target, exam_date').eq('student_id', studentId).maybeSingle())
}

export async function saveGoal(me: Student, g: Goal) {
  const e = EXAM_INFO[g.exam]
  if (!e || !e.targets.includes(Number(g.target))) throw new Error('Мақсат дұрыс емес')
  const date = g.exam_date && /^\d{4}-\d{2}-\d{2}$/.test(g.exam_date) && g.exam_date >= almatyDay() ? g.exam_date : null
  ok(await supabaseAdmin.from('atocx_goals').upsert({ student_id: me.id, group_id: me.group_id, exam: g.exam, target: Number(g.target), exam_date: date, updated_at: new Date().toISOString() }, { onConflict: 'student_id' }))
}

/** Соңғы IELTS / TOEFL mock (Белес кабинетімен байланысқан CRM оқушысы бойынша) → дағдылардың CEFR индексі */
async function lastMock(btId: string): Promise<Inputs['mock']> {
  const [crm, det] = await Promise.all([crmMock(btId).catch(() => null), detMockLast(btId).catch(() => null)])
  if (crm && det) return crm.at >= det.at ? crm : det
  return crm ?? det
}

/** Кабинеттегі Duolingo mock-тың соңғы нәтижесі */
async function detMockLast(btId: string): Promise<Inputs['mock']> {
  const { data } = await supabaseAdmin.from('atocx_detmock').select('result, finished_at').eq('student_id', btId).not('finished_at', 'is', null).order('finished_at', { ascending: false }).limit(1)
  const r = data?.[0]?.result
  if (!r?.sections) return null
  const idx: Partial<Record<ExamSkill, number>> = {}
  for (const k of EXAM_SKILLS) if (typeof r.sections[k]?.idx === 'number') idx[k] = r.sections[k].idx
  return Object.keys(idx).length ? { at: data![0].finished_at, idx } : null
}

async function crmMock(btId: string): Promise<Inputs['mock']> {
  const st = await supabaseAdmin.from('students').select('id').eq('bt_student_id', btId)
  const ids = (st.data ?? []).map((x: any) => x.id)
  if (st.error || !ids.length) return null
  const { data } = await supabaseAdmin
    .from('ielts_attempts')
    .select('scores, submitted_at, ielts_tests!inner(exam)')
    .in('student_id', ids)
    .not('submitted_at', 'is', null)
    .order('submitted_at', { ascending: false })
    .limit(10)
  for (const a of (data ?? []) as any[]) {
    const exam = a.ielts_tests?.exam as string
    if (exam !== 'ielts' && exam !== 'toefl') continue
    const s = a.scores ?? {}
    const idx: Partial<Record<ExamSkill, number>> = {}
    for (const k of EXAM_SKILLS) {
      const b = s?.[k]?.band
      if (typeof b === 'number' && b > 0) idx[k] = scoreToIdx(exam, b)
    }
    if (Object.keys(idx).length) return { at: a.submitted_at, idx }
  }
  return null
}

export type PlanItem = {
  id: 'placement' | 'review' | 'vocab' | 'lesson' | 'drill' | 'skill' | 'det' | 'mock'
  icon: string
  title: string
  sub: string
  minutes: number
  done: boolean
  action: { type: 'ai'; kind: 'writing' | 'speaking' } | { type: 'detmock' } | { type: 'review' } | { type: 'vocab' } | { type: 'drill'; skill: DrillSkill; item: 'drill' | 'skill' | 'det' } | { type: 'link'; href: string; manual: true } | { type: 'placement' } | { type: 'lesson'; unit: string }
}

export type PrepView = {
  enabled: boolean
  goal: Goal | null
  exam?: { name: string; short: string; targets: number[]; min: number; max: number; step: number }
  estimate?: { overall: number | null; overallScore: number | null; cefr: Cefr | null; skills: Record<ExamSkill, { score: number | null; cefr: Cefr | null; source: string }>; known: number }
  target?: { score: number; cefr: Cefr; idx: number }
  pace?: ReturnType<typeof pace>
  plan: PlanItem[]
  streak: number
  course?: CourseView
}

const SKILL_TASK: Record<ExamSkill, (exam: ExamId) => { title: string; sub: string; href: string; minutes: number; icon: string }> = {
  reading: () => ({ icon: '📖', title: 'Reading: бір сабақ', sub: 'IELTS Reading курсы — тапсырма түрлерімен жұмыс', href: '/ielts?reading=1', minutes: 15 }),
  listening: (e) => ({ icon: '🎧', title: 'Listening: mock бөлімі', sub: `${e === 'toefl' ? 'TOEFL' : 'IELTS'} mock — Listening бөлімін тапсыр`, href: e === 'toefl' ? '/toefl' : '/ielts', minutes: 30 }),
  writing: (e) => ({ icon: '✍️', title: 'Writing: ИИ-жаттықтырушы', sub: 'Эссе не хат жаз — ИИ бірден бағалап, қатеңді түзейді', href: `${e === 'toefl' ? '/toefl' : '/ielts'}?ai=1`, minutes: 20 }),
  speaking: (e) => ({ icon: '🎙️', title: 'Speaking: ИИ-жаттықтырушы', sub: 'Сұраққа ауызша жауап бер — ИИ айтылым мен грамматиканы бағалайды', href: `${e === 'toefl' ? '/toefl' : '/ielts'}?ai=1`, minutes: 15 }),
}

async function planLog(studentId: string, day: string): Promise<string[]> {
  const r = ok<{ done: string[] } | null>(await supabaseAdmin.from('atocx_plan').select('done').eq('student_id', studentId).eq('day', day).maybeSingle())
  return r?.done ?? []
}

export const MANUAL_ITEMS = ['drill', 'skill', 'det', 'mock']
/** Жоспардың бір бөлігі орындалды (рейтинг пен «қатарынан» үшін) */
export async function markDone(me: Pick<Student, 'id'>, item: string) {
  const day = almatyDay()
  const done = await planLog(me.id, day)
  if (done.includes(item)) return
  ok(await supabaseAdmin.from('atocx_plan').upsert({ student_id: me.id, day, done: [...done, item] }, { onConflict: 'student_id,day' }))
}

async function planStreak(studentId: string, today: string): Promise<number> {
  const rows = ok<{ day: string; done: string[] }[]>(await supabaseAdmin.from('atocx_plan').select('day, done').eq('student_id', studentId).gte('day', almatyDay(Date.now() - 120 * 86400000)))
  const set = new Set(rows.filter((r) => r.done.length).map((r) => r.day))
  const step = (d: string, k: number) => new Date(Date.parse(d + 'T00:00:00Z') + k * 86400000).toISOString().slice(0, 10)
  let cur = set.has(today) ? today : step(today, -1)
  let n = 0
  while (set.has(cur)) {
    n++
    cur = step(cur, -1)
  }
  return n
}

export async function prepView(me: Student, ax?: AtocxView): Promise<PrepView> {
  if (!examPrepEnabled(me.group_id)) return { enabled: false, goal: null, plan: [], streak: 0 }
  const today = almatyDay()
  const [goal, view, vocab, mock, done, ai] = await Promise.all([
    getGoal(me.id),
    ax ? Promise.resolve(ax) : atocxView(me),
    vocabLevelEnabled(me.group_id) ? vocabView(me).catch(() => null) : Promise.resolve(null),
    lastMock(me.id).catch(() => null),
    planLog(me.id, today),
    aiRecent(me.id),
  ])
  const v = vocab && vocab.enabled ? vocab : null
  if (v?.today.done && !done.includes('vocab')) {
    await markDone(me, 'vocab').catch(() => null)
    done.push('vocab')
  }
  const p = view.last
  const course = p ? await courseView(me.id, view).catch(() => null) : null
  const inp: Inputs = {
    placement: p ? { vocab: p.skills.vocab.level, grammar: p.skills.grammar.level, reading: p.skills.reading.level, sentence: p.skills.sentence.level, listening: p.skills.listening ? p.skills.listening.level : undefined, at: p.at } : null,
    vocab: v ? { level: v.level.level, progress: v.level.top ? 0.9 : v.level.passes / v.level.need } : null,
    mock,
    ai,
  }
  const est = estimate(inp)
  const exam = goal?.exam ?? 'ielts'
  const E = EXAM_INFO[exam]

  // ── Бүгінгі жоспар ──
  const plan: PlanItem[] = []
  if (!p) plan.push({ id: 'placement', icon: '🎯', title: view.open ? 'Деңгей тестін аяқта' : 'Деңгей тестін тапсыр', sub: 'Тест біткен соң сенің деңгейіңе 12 сабақтық бағдарлама ашылады', minutes: 30, done: false, action: { type: 'placement' } })
  if (view.srs.learning > 0) plan.push({ id: 'review', icon: '🔁', title: 'Қателермен жұмыс', sub: view.srs.due ? `${Math.min(15, view.srs.due)} сұрақ бүгін қайталанады` : 'Бүгінгі қайталау бітті', minutes: 5, done: view.srs.due === 0, action: { type: 'review' } })
  if (v) plan.push({ id: 'vocab', icon: '📚', title: `Daily Vocabulary ${v.today.level}`, sub: `${v.today.total} жаңа сөз`, minutes: 4, done: v.today.done, action: { type: 'vocab' } })
  if (p) {
    // Ең әлсіз «негіз» дағдысы: Grammar / Vocabulary / сөйлем құрау (күн сайын кезектесіп, ең әлсізі жиірек)
    // Бағдарламаның келесі сабағы (ереже + 25–30 жаттығу): күнделікті жоспардың негізі
    const cu = course?.current ? course.units.find((u) => u.key === course.current) : null
    if (cu) plan.push({ id: 'lesson', icon: '📘', title: `Сабақ ${course!.level} · ${cu.n}/12: ${cu.topic}`, sub: LISTENING_ON ? 'Ереже → Grammar → Vocabulary → Reading → Listening → үй тапсырмасы' : 'Ереже → Grammar → Vocabulary → Reading → үй тапсырмасы', minutes: 30, done: done.includes('lesson'), action: { type: 'lesson', unit: cu.key } })
    const base = (['grammar', 'vocab', 'sentence'] as const).slice().sort((a, b) => lvIdx(p.skills[a].level) - lvIdx(p.skills[b].level))
    const dayN = Math.round(Date.parse(today) / 86400000)
    const pick = base[[0, 1, 0, 2][dayN % 4]]
    const names = { grammar: 'Grammar', vocab: 'Vocabulary', sentence: 'Сөйлем құрау' }
    const lvl = p.skills[pick].level ?? 'A1'
    if (!cu) plan.push({ id: 'drill', icon: '🧩', title: `${names[pick]} жаттығуы, ${lvl}`, sub: 'Қатесі «Қателермен жұмысқа» түседі', minutes: 6, done: done.includes('drill'), action: { type: 'drill', skill: pick, item: 'drill' } })
    // Емтихан дағдысы: ең әлсізі; Listening/Speaking әлі тексерілмесе — соларға басымдық
    const ranked = EXAM_SKILLS.filter((x) => LISTENING_ON || x !== 'listening').sort((a, b) => (est.skills[a].idx ?? -1) - (est.skills[b].idx ?? -1))
    const sk = ranked[dayN % 2 === 0 ? 0 : 1]
    if (sk === 'writing' || sk === 'speaking') {
      const w = sk === 'writing'
      plan.push({ id: 'skill', icon: w ? '✍️' : '🎙️', title: w ? 'Writing: ИИ тексереді' : 'Speaking: ИИ тексереді', sub: w ? 'Бағаң, қателерің және жақсартылған нұсқа бірден шығады' : 'Сұраққа дауыстап жауап бер, ИИ бағалайды', minutes: w ? 20 : 10, done: done.includes('skill'), action: { type: 'ai', kind: sk } })
    } else if (sk === 'listening') {
      // Listening — кабинеттің ішінде: браузер сөз бен сөйлемді дауыстап оқиды
      plan.push({ id: 'skill', icon: '🎧', title: `Listening жаттығуы, ${p.overall}`, sub: 'Тыңда: сөздің аудармасын таңда, сөйлемді құрастыр', minutes: 8, done: done.includes('skill'), action: { type: 'drill', skill: 'listening', item: 'skill' } })
    } else {
      const t = SKILL_TASK[sk](exam)
      plan.push({ id: 'skill', icon: t.icon, title: t.title, sub: t.sub, minutes: t.minutes, done: done.includes('skill'), action: { type: 'link', href: t.href, manual: true } })
    }
    if (exam === 'det')
      plan.push({ id: 'det', icon: '🦉', title: 'Duolingo тапсырмалары', sub: 'Read and Select, Complete the Words', minutes: 6, done: done.includes('det'), action: { type: 'drill', skill: 'det', item: 'det' } })
    // Сенбі: толық mock (соңғы 21 күнде тапсырмаса)
    const sat = new Date(Date.parse(today)).getUTCDay() === 6
    const oldMock = !mock || Date.now() - Date.parse(mock.at) > 21 * 86400000
    if (sat && oldMock && exam === 'det')
      plan.push({ id: 'mock', icon: '🏁', title: 'Duolingo mock, толық тест', sub: 'Аптасына бір рет: Reading, Listening, Writing, Speaking — 10–160 балл', minutes: 30, done: done.includes('mock'), action: { type: 'detmock' } })
    if (sat && oldMock && exam !== 'det')
      plan.push({ id: 'mock', icon: '🏁', title: `${E.short} mock, толық тест`, sub: 'Аптасына бір рет, нақты емтихан форматында', minutes: 120, done: done.includes('mock'), action: { type: 'link', href: E.portal ?? '/ielts', manual: true } })
  }

  const skills = {} as NonNullable<PrepView['estimate']>['skills']
  for (const s of EXAM_SKILLS) {
    const x = est.skills[s]
    skills[s] = { score: x.idx === null ? null : idxToScore(exam, x.idx), cefr: x.idx === null ? null : idxToCefr(x.idx), source: x.source }
  }
  const targetIdx = goal ? scoreToIdx(exam, goal.target) : null
  return {
    enabled: true,
    goal,
    exam: { name: E.name, short: E.short, targets: E.targets, min: E.min, max: E.max, step: E.step },
    estimate: { overall: est.overall, overallScore: est.overall === null ? null : idxToScore(exam, est.overall), cefr: est.overall === null ? null : idxToCefr(est.overall), skills, known: est.known },
    ...(goal && targetIdx !== null ? { target: { score: goal.target, cefr: idxToCefr(targetIdx), idx: targetIdx }, pace: pace(est.overall, targetIdx, goal.exam_date, today) } : {}),
    plan,
    streak: await planStreak(me.id, today),
    ...(course ? { course } : {}),
  }
}

const lvIdx = (l: Cefr | null) => (l ? CEFR.indexOf(l) : -1)

/** Соңғы 60 күндегі ИИ-бағалар: әр дағдының соңғы 3 нәтижесінің орташасы */
async function aiRecent(studentId: string): Promise<Inputs['ai']> {
  const { data } = await supabaseAdmin.from('atocx_ai').select('kind, idx, created_at').eq('student_id', studentId).gte('created_at', new Date(Date.now() - 60 * 86400000).toISOString()).order('created_at', { ascending: false }).limit(30)
  const out: NonNullable<Inputs['ai']> = {}
  for (const k of ['writing', 'speaking'] as const) {
    const rows = (data ?? []).filter((r) => r.kind === k && r.idx !== null).slice(0, 3)
    if (rows.length) out[k] = { idx: rows.reduce((a, r) => a + Number(r.idx), 0) / rows.length, at: rows[0].created_at }
  }
  return Object.keys(out).length ? out : null
}
