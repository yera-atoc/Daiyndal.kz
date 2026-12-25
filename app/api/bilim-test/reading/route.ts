import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { listGroups } from '@/lib/bilimTestStore'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { dayKey, streak } from '@/lib/daily'
import { isNishGroup } from '@/lib/levelUp'
import { articleFor, articleQuestions, readingDays } from '@/lib/reading/daily'
import { readMinutes } from '@/lib/reading/articles'

export const dynamic = 'force-dynamic'
const TRACK = 'read'

async function me() {
  const s = await currentStudent()
  if (!s) return { err: NextResponse.json({ error: 'Кіру керек' }, { status: 401 }) }
  const groupName = (await listGroups()).find((g) => g.id === s.group_id)?.name
  if (!isNishGroup(s.group_id, groupName)) return { err: NextResponse.json({ error: 'Бұл топқа қосылмаған' }, { status: 403 }) }
  return { s }
}

async function view(studentId: string, day: string) {
  const today = dayKey()
  const days = readingDays(today)
  const { data } = await supabaseAdmin.from('bt_daily_answers').select('day, answers, correct').eq('student_id', studentId).eq('track', TRACK).order('day', { ascending: false }).limit(400)
  const mine = new Map((data ?? []).map((r) => [r.day as string, r]))
  const a = articleFor(day)!
  const qs = articleQuestions(day)
  const r = mine.get(day)
  return {
    day,
    today,
    article: { lang: a.lang, rubric: a.rubric, emoji: a.emoji, title: a.title, lead: a.lead, body: a.body, words: a.words, minutes: readMinutes(a), ...(r ? { fact: a.fact, think: a.think } : {}) },
    questions: qs.map((q) => ({ id: q.id, text: q.text, options: q.options })),
    result: r ? { answers: r.answers as string[], correct: r.correct, key: qs.map((q) => q.answer), explain: qs.map((q) => q.explain) } : null,
    list: days.map((d) => {
      const x = articleFor(d)!
      const m = mine.get(d)
      return { day: d, title: x.title, emoji: x.emoji, lang: x.lang, rubric: x.rubric, done: !!m, correct: m?.correct ?? null }
    }),
    read: mine.size,
    streak: streak(Array.from(mine.keys()), today),
  }
}

export async function GET(req: NextRequest) {
  try {
    const { s, err } = await me()
    if (err) return err
    const today = dayKey()
    const q = req.nextUrl.searchParams.get('day') ?? today
    const day = readingDays(today).includes(q) ? q : today
    if (!articleFor(day)) return NextResponse.json({ error: 'Мақала жоқ' }, { status: 404 })
    return NextResponse.json(await view(s!.id, day), { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { s, err } = await me()
    if (err) return err
    const b = await req.json().catch(() => null)
    const day = String(b?.day ?? '')
    if (!readingDays(dayKey()).includes(day)) return NextResponse.json({ error: 'Мақала табылмады' }, { status: 404 })
    const qs = articleQuestions(day)
    const answers = qs.map((_, i) => {
      const a = String(b?.answers?.[i] ?? '').toUpperCase()
      return /^[A-D]$/.test(a) ? a : ''
    })
    const correct = qs.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0)
    const { error } = await supabaseAdmin.from('bt_daily_answers').insert({ student_id: s!.id, day, track: TRACK, answers, correct })
    if (error && !/duplicate|unique/i.test(error.message)) throw new Error(error.message)
    const v = await view(s!.id, day)
    if (error && !v.result) return NextResponse.json({ error: 'Жауап сақталмады: әкімші базаны жаңартуы керек' }, { status: 500 })
    return NextResponse.json(v)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
