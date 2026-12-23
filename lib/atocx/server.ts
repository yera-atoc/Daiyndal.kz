// AtoC English: сервер жағы (Supabase). Тек service role — кестелерде RLS қосулы, саясат жоқ.
import { supabaseAdmin } from '../supabaseAdmin'
import type { Student } from '../bilimTest'
import { atocxEnabled } from './groups'
import { almatyDay } from '../vocabDaily'
import { PLACEMENT_VERSION, check, nextStep, placementBlock, placementResult, questionFor, srsAfter, BLOCK_SIZE, type Block, type Check, type PlacementResult, type Q, type Skill } from './engine'
import type { Cefr } from '../cefr'

export { atocxEnabled }
export const RETAKE_DAYS = 30

function ok<T>(r: { data: any; error: any }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data as T
}

type Attempt = { id: string; student_id: string; blocks: Block[]; result: PlacementResult | null; started_at: string; finished_at: string | null }

async function lastAttempts(studentId: string): Promise<Attempt[]> {
  return ok<Attempt[]>(await supabaseAdmin.from('atocx_attempts').select('id, student_id, blocks, result, started_at, finished_at').eq('student_id', studentId).order('started_at', { ascending: false }).limit(12))
}

/** Қатені қайталау кезегіне қосу (бүгіннен бастап) */
export async function addMistakes(me: Student, checks: { id: string; c: Check }[]) {
  const wrong = checks.filter((x) => !x.c.correct)
  if (!wrong.length) return
  const today = almatyDay()
  const ids = wrong.map((w) => w.id)
  const prev = ok<{ item_id: string; wrong: number }[]>(await supabaseAdmin.from('atocx_srs').select('item_id, wrong').eq('student_id', me.id).in('item_id', ids))
  const pw = new Map(prev.map((p) => [p.item_id, p.wrong]))
  ok(
    await supabaseAdmin.from('atocx_srs').upsert(
      wrong.map((w) => ({
        student_id: me.id,
        item_id: w.id,
        group_id: me.group_id,
        skill: w.c.skill,
        level: w.c.level,
        topic: w.c.topic,
        box: 0,
        due: today,
        mastered: false,
        wrong: (pw.get(w.id) ?? 0) + 1,
        last_at: new Date().toISOString(),
      })),
      { onConflict: 'student_id,item_id' }
    )
  )
}

export type SrsStats = { due: number; learning: number; mastered: number; weak: { skill: Skill; topic: string; level: Cefr; n: number }[] }

export async function srsStats(studentId: string): Promise<SrsStats> {
  const rows = ok<{ skill: Skill; topic: string; level: Cefr; due: string; mastered: boolean }[]>(
    await supabaseAdmin.from('atocx_srs').select('skill, topic, level, due, mastered').eq('student_id', studentId).limit(5000)
  )
  const today = almatyDay()
  const open = rows.filter((r) => !r.mastered)
  const by = new Map<string, { skill: Skill; topic: string; level: Cefr; n: number }>()
  for (const r of open) {
    const k = `${r.skill}|${r.topic}`
    const e = by.get(k) ?? { skill: r.skill, topic: r.topic, level: r.level, n: 0 }
    e.n++
    by.set(k, e)
  }
  return {
    due: open.filter((r) => r.due <= today).length,
    learning: open.length,
    mastered: rows.length - open.length,
    weak: Array.from(by.values()).sort((a, b) => b.n - a.n).slice(0, 6),
  }
}

export type AtocxView = {
  enabled: boolean
  last: (PlacementResult & { at: string }) | null
  history: { at: string; overall: Cefr; label: string }[]
  open: { attemptId: string; step: { skill: Skill; level: Cefr }; done: number } | null
  retakeAt: string | null
  /** Соңғы нәтиже ескі нұсқадағы тестпен алынған — қайта тапсыру ұсынылады */
  outdated: boolean
  srs: SrsStats
}

export async function atocxView(me: Student, groupName?: string | null): Promise<AtocxView> {
  if (!atocxEnabled(me.group_id, groupName)) return { enabled: false, last: null, history: [], open: null, retakeAt: null, outdated: false, srs: { due: 0, learning: 0, mastered: 0, weak: [] } }
  const [att, srs] = await Promise.all([lastAttempts(me.id), srsStats(me.id)])
  const done = att.filter((a) => a.finished_at && a.result)
  const last = done[0] ? { ...done[0].result!, at: done[0].finished_at! } : null
  const openA = att.find((a) => !a.finished_at && Date.now() - Date.parse(a.started_at) < 2 * 86400000)
  const step = openA ? nextStep(openA.blocks) : null
  // Тест жаңартылса (жаңа нұсқа) — бірден қайта тапсыруға болады
  const retakeAt = last && last.v === PLACEMENT_VERSION ? new Date(Date.parse(last.at) + RETAKE_DAYS * 86400000).toISOString() : null
  return {
    enabled: true,
    last,
    history: done.map((a) => ({ at: a.finished_at!, overall: a.result!.overall, label: a.result!.label })).reverse(),
    open: openA && step ? { attemptId: openA.id, step, done: openA.blocks.length } : null,
    retakeAt: retakeAt && Date.parse(retakeAt) > Date.now() ? retakeAt : null,
    outdated: !!last && last.v !== PLACEMENT_VERSION,
    srs,
  }
}

export class AtocxError extends Error {
  constructor(message: string, public status = 400) {
    super(message)
  }
}

/** Тестті бастау (ашық тест болса — соны жалғастырамыз) */
export async function startPlacement(me: Student): Promise<{ attemptId: string; step: { skill: Skill; level: Cefr }; questions: Q[]; done: number }> {
  const view = await atocxView(me)
  if (view.open) return { attemptId: view.open.attemptId, step: view.open.step, questions: placementBlock(view.open.step.skill, view.open.step.level), done: view.open.done }
  if (view.retakeAt) throw new AtocxError(`Келесі деңгей тесті ${view.retakeAt.slice(0, 10)} күні ашылады`, 403)
  const row = ok<{ id: string }>(await supabaseAdmin.from('atocx_attempts').insert({ student_id: me.id, group_id: me.group_id, name: me.full_name }).select('id').single())
  return { attemptId: row.id, step: { skill: 'vocab', level: 'A1' }, questions: placementBlock('vocab', 'A1'), done: 0 }
}

/** Бір блоктың жауаптары: тексеріп, қателерді кезекке қосып, келесі блокты береміз */
export async function submitBlock(me: Student, attemptId: string, answers: { id: string; answer: string }[]) {
  const a = ok<Attempt | null>(await supabaseAdmin.from('atocx_attempts').select('id, student_id, blocks, result, started_at, finished_at').eq('id', attemptId).maybeSingle())
  if (!a || a.student_id !== me.id || a.finished_at) throw new AtocxError('Тест табылмады', 404)
  const step = nextStep(a.blocks)
  if (!step) throw new AtocxError('Тест аяқталған', 409)
  const ids = new Set<string>()
  const checks: { id: string; c: Check }[] = []
  for (const x of Array.isArray(answers) ? answers : []) {
    const id = String(x?.id ?? '')
    if (ids.has(id)) continue
    const c = check(id, String(x?.answer ?? ''))
    if (!c || c.skill !== step.skill || c.level !== step.level) throw new AtocxError('Жауап парағы дұрыс емес')
    ids.add(id)
    checks.push({ id, c })
  }
  const need = step.skill === 'reading' ? placementBlock('reading', step.level).length : BLOCK_SIZE[step.skill]
  if (checks.length !== need) throw new AtocxError('Барлық сұраққа жауап бер')
  const block: Block = { skill: step.skill, level: step.level, correct: checks.filter((x) => x.c.correct).length, total: checks.length, wrong: checks.filter((x) => !x.c.correct).map((x) => x.id), at: new Date().toISOString() }
  const blocks = [...a.blocks, block]
  await addMistakes(me, checks)
  const next = nextStep(blocks)
  if (next) {
    ok(await supabaseAdmin.from('atocx_attempts').update({ blocks }).eq('id', a.id))
    return { done: false as const, step: next, questions: placementBlock(next.skill, next.level), blocks: blocks.length }
  }
  // Әлсіз тақырыптар: тесттегі қателер
  const weak = blocks.flatMap((b) => b.wrong.map((id) => check(id, '')!)).filter(Boolean).map((c) => ({ skill: c.skill, topic: c.topic, level: c.level }))
  const uniq = weak.filter((w, i) => weak.findIndex((x) => x.skill === w.skill && x.topic === w.topic) === i)
  const result = placementResult(blocks, uniq as { skill: Skill; topic: string; level: Cefr }[])
  ok(await supabaseAdmin.from('atocx_attempts').update({ blocks, result, finished_at: new Date().toISOString() }).eq('id', a.id))
  return { done: true as const, result }
}

/** Бүгінгі қайталау: мерзімі келген қателер (ең көбі 15) */
export async function reviewQueue(me: Student): Promise<Q[]> {
  const rows = ok<{ item_id: string }[]>(
    await supabaseAdmin.from('atocx_srs').select('item_id').eq('student_id', me.id).eq('mastered', false).lte('due', almatyDay()).order('due').limit(15)
  )
  return rows.map((r) => questionFor(r.item_id)).filter((q): q is Q => !!q)
}

export async function reviewAnswer(me: Student, id: string, answer: string) {
  const row = ok<{ box: number; due: string; mastered: boolean; seen: number; wrong: number } | null>(
    await supabaseAdmin.from('atocx_srs').select('box, due, mastered, seen, wrong').eq('student_id', me.id).eq('item_id', id).maybeSingle()
  )
  const c = check(id, answer)
  if (!row || !c) throw new AtocxError('Сұрақ табылмады', 404)
  const s = srsAfter(row, c.correct, almatyDay())
  ok(
    await supabaseAdmin
      .from('atocx_srs')
      .update({ box: s.box, due: s.due, mastered: s.mastered, seen: row.seen + 1, wrong: row.wrong + (c.correct ? 0 : 1), last_at: new Date().toISOString() })
      .eq('student_id', me.id)
      .eq('item_id', id)
  )
  return { ...c, mastered: s.mastered, box: s.box }
}

/** Мұғалімге: топ оқушыларының деңгейі, әлсіз тақырыптары, белсенділігі */
export async function groupReport(groupId: string) {
  const { EXAM_INFO, idxToScore } = await import('./exams')
  const goals = ok<{ student_id: string; exam: 'ielts' | 'toefl' | 'det'; target: number; exam_date: string | null }[]>(await supabaseAdmin.from('atocx_goals').select('student_id, exam, target, exam_date').eq('group_id', groupId))
  const plans = ok<{ student_id: string; day: string }[]>(await supabaseAdmin.from('atocx_plan').select('student_id, day').gte('day', almatyDay(Date.now() - 6 * 86400000)))
  const [students, att, srs] = await Promise.all([
    ok<{ id: string; full_name: string }[]>(await supabaseAdmin.from('bt_students').select('id, full_name').eq('group_id', groupId).order('position')),
    ok<Attempt[]>(await supabaseAdmin.from('atocx_attempts').select('id, student_id, blocks, result, started_at, finished_at').eq('group_id', groupId).order('started_at', { ascending: false }).limit(2000)),
    ok<{ student_id: string; skill: Skill; topic: string; level: Cefr; due: string; mastered: boolean; last_at: string | null }[]>(
      await supabaseAdmin.from('atocx_srs').select('student_id, skill, topic, level, due, mastered, last_at').eq('group_id', groupId).limit(20000)
    ),
  ])
  const today = almatyDay()
  return students.map((s) => {
    const mine = att.filter((a) => a.student_id === String(s.id))
    const done = mine.filter((a) => a.finished_at && a.result)
    const rows = srs.filter((r) => r.student_id === String(s.id))
    const open = rows.filter((r) => !r.mastered)
    const by = new Map<string, number>()
    for (const r of open) by.set(`${r.skill}|${r.level}|${r.topic}`, (by.get(`${r.skill}|${r.level}|${r.topic}`) ?? 0) + 1)
    const lastAct = [...rows.map((r) => r.last_at ?? ''), ...mine.map((a) => a.finished_at ?? a.started_at)].sort().pop() || null
    return {
      id: s.id,
      name: s.full_name,
      result: done[0]?.result ?? null,
      at: done[0]?.finished_at ?? null,
      first: done.length > 1 ? done[done.length - 1].result!.overall : null,
      inProgress: !!mine.find((a) => !a.finished_at),
      due: open.filter((r) => r.due <= today).length,
      learning: open.length,
      mastered: rows.length - open.length,
      weak: Array.from(by.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([k, n]) => {
          const [skill, level, topic] = k.split('|')
          return { skill, level, topic, n }
        }),
      lastActive: lastAct,
      goal: (() => {
        const g = goals.find((x) => x.student_id === String(s.id))
        if (!g) return null
        const r = done[0]?.result
        const CE = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
        const est = r ? idxToScore(g.exam, CE.indexOf(r.overall) + (r.label === 'A1-ден төмен' ? 0.3 : 0.5)) : null
        return { exam: EXAM_INFO[g.exam].short, target: Number(g.target), date: g.exam_date, est }
      })(),
      planDays7: plans.filter((x) => x.student_id === String(s.id)).length,
    }
  })
}
