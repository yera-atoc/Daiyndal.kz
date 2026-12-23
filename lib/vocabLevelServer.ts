// «Vocabulary» бөлімінің сервер жағы: оқушының деңгейі, бүгінгі тесті, тарихы, лига рейтингі
import { supabaseAdmin } from './supabaseAdmin'
import { shortName, topicStats, type Exam, type Student } from './bilimTest'
import { cefrOfTopic, cefrResult, type Cefr } from './cefr'
import { isEnglishExam } from './englishResults'
import { saveExam } from './bilimTestStore'
import { almatyDay } from './vocabDaily'
import { dailyLevelExam } from './vocabLevelExam'
import {
  LEAGUES,
  dayStreak,
  leagueOf,
  leaguePoints,
  levelState,
  parseLvday,
  parseVpick,
  sidOf,
  type DayResult,
  type League,
  type LevelState,
  type ScoreItem,
} from './vocabLevel'

const dayOfIso = (iso: string) => almatyDay(Date.parse(iso))

type Row = { exam_id: string; student_name: string; answers: string[]; submitted_at: string }
type KeyRow = { id: string; answer_key: Record<string, string[]> }

function check<T>(r: { data: any; error: any }): T {
  if (r.error) throw new Error(r.error.message)
  return (r.data ?? []) as T
}

async function keysFor(ids: string[]): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>()
  for (let i = 0; i < ids.length; i += 200) {
    const rows = check<KeyRow[]>(await supabaseAdmin.from('bt_exams').select('id, answer_key').in('id', ids.slice(i, i + 200)))
    for (const r of rows) out.set(r.id, r.answer_key?.english ?? [])
  }
  return out
}
const correctOf = (key: string[], answers: string[]) => key.reduce((a, k, i) => a + (k && answers?.[i] === k ? 1 : 0), 0)

/** Деңгей тесттерінен (сөздік деңгей тесті, 300/500 сөздік тест…) оқушының CEFR деңгейі */
export async function baseLevel(me: Student): Promise<{ level: Cefr; fromTest: boolean }> {
  const league = leagueOf(me.group_id)
  const fallback = league ? LEAGUES[league].base : 'A1'
  const exams = check<Exam[]>(
    await supabaseAdmin.from('bt_exams').select('id, subjects, answer_key, questions, practice').eq('group_id', me.group_id).or('practice.is.null,practice.eq.false')
  ).filter((e) => isEnglishExam(e) && (e.questions?.english ?? []).some((q) => cefrOfTopic(q?.topic)))
  if (!exams.length) return { level: fallback, fromTest: false }
  const subs = check<Row[]>(
    await supabaseAdmin.from('bt_submissions').select('exam_id, student_name, answers, submitted_at').eq('student_name', me.full_name).in('exam_id', exams.map((e) => e.id))
  )
  const stats = subs.flatMap((s) => {
    const e = exams.find((x) => x.id === s.exam_id)!
    const cfg = e.subjects.find((x) => x.id === 'english')!
    return topicStats(cfg, e.answer_key?.english, s.answers, e.questions?.english)
  })
  const cr = cefrResult(stats)
  if (!cr) return { level: fallback, fromTest: false }
  return { level: cr.level ?? 'A1', fromTest: true }
}

export type HistItem = { examId: string; kind: 'day' | 'pick'; level: Cefr; title: string; day: string; correct: number | null; total: number; topic?: number }

/** Оқушының соңғы 60 күндегі Daily Vocabulary және өз тесттері */
async function myItems(me: Student) {
  const sid = sidOf(me.id)
  const since = almatyDay(Date.now() - 60 * 86400000)
  const exams = check<{ id: string; title: string; subjects: any[]; created_at: string }[]>(
    await supabaseAdmin
      .from('bt_exams')
      .select('id, title, subjects, created_at')
      .eq('group_id', me.group_id)
      .or(`id.like.${me.group_id}_lvday-%-${sid},id.like.${me.group_id}_vpick-%-${sid}-%`)
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(300)
  )
  const subs = exams.length
    ? check<Row[]>(await supabaseAdmin.from('bt_submissions').select('exam_id, student_name, answers, submitted_at').eq('student_name', me.full_name).in('exam_id', exams.map((e) => e.id)))
    : []
  const keys = await keysFor(Array.from(new Set(subs.map((s) => s.exam_id))))
  const sub = new Map(subs.map((s) => [s.exam_id, s]))
  const items: HistItem[] = []
  for (const e of exams) {
    const d = parseLvday(e.id)
    const p = parseVpick(e.id)
    if ((!d && !p) || (d?.sid ?? p?.sid) !== sid) continue
    const s = sub.get(e.id)
    const total = e.subjects?.[0]?.questions ?? 0
    items.push({
      examId: e.id,
      kind: d ? 'day' : 'pick',
      level: (d ?? p)!.level,
      title: e.subjects?.[0]?.name ?? e.title,
      day: d ? d.day : s ? dayOfIso(s.submitted_at) : dayOfIso(e.created_at),
      correct: s ? correctOf(keys.get(e.id) ?? [], s.answers) : null,
      total,
      ...(p ? { topic: p.topic } : {}),
      // Күнделікті тест өз күні тапсырылды ма (рейтинг пен «қатарынан» үшін)
      ...(d && s ? { onTime: dayOfIso(s.submitted_at) === d.day } : {}),
    } as HistItem)
  }
  return items
}

export type LeagueRow = { place: number; name: string; me: boolean; level: Cefr | null; points: number; days: number; words: number }

/** Лига рейтингі: ағымдағы айдағы ұпай */
export async function leagueTable(league: League, meName: string, month = almatyDay().slice(0, 7)): Promise<LeagueRow[]> {
  const groups = LEAGUES[league].groups
  const students = check<{ full_name: string; group_id: string }[]>(await supabaseAdmin.from('bt_students').select('full_name, group_id').in('group_id', groups))
  const exams = check<{ id: string }[]>(
    await supabaseAdmin.from('bt_exams').select('id').in('group_id', groups).eq('month', month).or('id.like.%_lvday-%,id.like.%_vpick-%')
  )
  const ids = exams.map((e) => e.id)
  const subs: Row[] = []
  for (let i = 0; i < ids.length; i += 200)
    subs.push(...check<Row[]>(await supabaseAdmin.from('bt_submissions').select('exam_id, student_name, answers, submitted_at').in('exam_id', ids.slice(i, i + 200))))
  const keys = await keysFor(Array.from(new Set(subs.map((s) => s.exam_id))))
  const names = new Set(students.map((s) => s.full_name))
  const items: ScoreItem[] = []
  const lastLevel = new Map<string, { day: string; level: Cefr }>()
  for (const s of subs) {
    if (!names.has(s.student_name)) continue
    const d = parseLvday(s.exam_id)
    const p = parseVpick(s.exam_id)
    const at = dayOfIso(s.submitted_at)
    const correct = correctOf(keys.get(s.exam_id) ?? [], s.answers)
    if (d) {
      const prev = lastLevel.get(s.student_name)
      if (!prev || prev.day < d.day) lastLevel.set(s.student_name, { day: d.day, level: d.level })
      if (at !== d.day) continue // кешігіп тапсырылған күнделікті тест рейтингке кірмейді
      items.push({ student: s.student_name, kind: 'day', level: d.level, day: d.day, correct, total: 20 })
    } else if (p) items.push({ student: s.student_name, kind: 'pick', level: p.level, day: at, correct, total: p.count })
  }
  const pts = leaguePoints(items)
  const rows = Array.from(pts.entries())
    .filter(([, v]) => v.points > 0)
    .sort((a, b) => b[1].points - a[1].points || b[1].days - a[1].days || a[0].localeCompare(b[0]))
  return rows.map(([name, v]) => ({
    place: 1 + rows.filter(([, x]) => x.points > v.points).length,
    name: name === meName ? name : shortName(name),
    me: name === meName,
    level: lastLevel.get(name)?.level ?? null,
    points: v.points,
    days: v.days,
    words: v.words,
  }))
}

export type VocabView = {
  enabled: true
  league: { id: League; title: string }
  level: LevelState
  today: { examId: string; level: Cefr; done: boolean; correct: number | null; total: number }
  streak: number
  month: { points: number; words: number; days: number }
  history: HistItem[]
  picksToday: number
}

/** Оқушының Vocabulary беті: бүгінгі тест жоқ болса — жасаймыз */
export async function vocabView(me: Student): Promise<VocabView | { enabled: false }> {
  const league = leagueOf(me.group_id)
  if (!league) return { enabled: false }
  const sid = sidOf(me.id)
  const today = almatyDay()
  const [base, items] = await Promise.all([baseLevel(me), myItems(me)])
  const days: DayResult[] = items.filter((i) => i.kind === 'day' && i.correct !== null).map((i) => ({ level: i.level, day: i.day, correct: i.correct!, total: i.total }))
  const level = levelState(base.level, base.fromTest, days)
  let todayItem = items.find((i) => i.kind === 'day' && i.day === today)
  if (!todayItem) {
    const ex = dailyLevelExam(me.group_id, sid, me.full_name, level.level, today)
    await saveExam(ex)
    todayItem = { examId: ex.id, kind: 'day', level: level.level, title: ex.subjects[0].name, day: today, correct: null, total: ex.subjects[0].questions }
    items.unshift(todayItem)
  }
  const month = today.slice(0, 7)
  const monthItems: ScoreItem[] = items
    .filter((i) => i.correct !== null && i.day.startsWith(month) && (i.kind === 'pick' || (i as any).onTime))
    .map((i) => ({ student: me.full_name, kind: i.kind, level: i.level, day: i.day, correct: i.correct!, total: i.total }))
  const mine = leaguePoints(monthItems).get(me.full_name) ?? { points: 0, words: 0, days: 0 }
  const streakDays = items.filter((i) => i.kind === 'day' && (i as any).onTime).map((i) => i.day)
  return {
    enabled: true,
    league: { id: league, title: LEAGUES[league].title },
    level,
    today: { examId: todayItem.examId, level: todayItem.level, done: todayItem.correct !== null, correct: todayItem.correct, total: todayItem.total },
    streak: dayStreak(streakDays, today),
    month: mine,
    history: items.slice(0, 40),
    picksToday: items.filter((i) => i.kind === 'pick' && i.day === today).length,
  }
}

