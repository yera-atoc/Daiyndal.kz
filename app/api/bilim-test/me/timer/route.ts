import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { getExam, timerPeek, timerResume, timerRow, timerSaveDraft, timerStart } from '@/lib/bilimTestStore'
import { forStudent, liveSubjects, normAnswer, subjectFor } from '@/lib/bilimTest'
import { examVariant, timesToCanonical, toCanonical, toPersonal } from '@/lib/bilimShuffle'
import { timeExpired } from '@/lib/bilimTimer'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

// Уақыт шегі: оқушы бланкті алғаш ашқанда сервер уақытты жазады. Қайта жүктеу немесе басқа құрылғы уақыт қоспайды.
export async function GET(req: NextRequest) {
  const me = await currentStudent()
  if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
  const exam = await getExam(req.nextUrl.searchParams.get('exam') ?? '', false)
  const subject = req.nextUrl.searchParams.get('subject') ?? ''
  const cfg = exam?.subjects.find((s) => s.id === subject)
  if (!exam || !cfg || exam.group_id !== me.group_id || !subjectFor(cfg, me.full_name) || exam.practice || !liveSubjects(forStudent(exam, me.full_name), Date.now(), 25 * 60_000).includes(subject) || !cfg.minutes) {
    return NextResponse.json({ timer: null }, { headers: { 'Cache-Control': 'no-store' } })
  }
  // peek=1: тек қарау (таймерді қоспайды) — «Бастау» алдындағы ескерту үшін
  const row = await timerRow(exam.id, me.full_name, subject).catch(() => null)
  const resume = Number(row?.draft?.resumeMin) || 0
  if (req.nextUrl.searchParams.get('peek')) {
    if (resume) return NextResponse.json({ timer: { minutes: cfg.minutes, started: true, left: resume * 60 } }, { headers: { 'Cache-Control': 'no-store' } })
    const at = await timerPeek(exam.id, me.full_name, subject).catch(() => null)
    const left = at ? Math.max(0, Math.round((new Date(at).getTime() + cfg.minutes * 60000 - Date.now()) / 1000)) : null
    return NextResponse.json({ timer: { minutes: cfg.minutes, started: !!at, left } }, { headers: { 'Cache-Control': 'no-store' } })
  }
  const started = row && resume ? await timerResume(exam.id, me.full_name, subject, row, cfg.minutes).catch(() => null) : await timerStart(exam.id, me.full_name, subject).catch(() => null)
  if (!started) return NextResponse.json({ timer: null }, { headers: { 'Cache-Control': 'no-store' } })
  const left = Math.max(0, Math.round((new Date(started).getTime() + cfg.minutes * 60000 - Date.now()) / 1000))
  // Сақталған жауаптар: басқа құрылғыда не жалғастыруға ашылғанда орнына қойылады
  const v = examVariant(exam, subject, me.full_name)
  const da = row?.draft?.answers
  const draft = Array.isArray(da) && da.length === cfg.questions ? { answers: v ? toPersonal(da, v) : da, ...(!v && Array.isArray(row?.draft?.times) ? { times: row!.draft!.times } : {}) } : null
  return NextResponse.json({ timer: { minutes: cfg.minutes, left, at: started, ...(draft ? { draft } : {}) } }, { headers: { 'Cache-Control': 'no-store' } })
}

// Жауаптардың серверлік көшірмесі: оқушы бетті жауып кетсе, уақыт біткенде осы жауаптар тапсырылады
export async function POST(req: NextRequest) {
  const me = await currentStudent()
  if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
  const body = await req.json().catch(() => null)
  const exam = await getExam(String(body?.exam ?? ''), false)
  const cfg = exam?.subjects.find((s) => s.id === String(body?.subject ?? ''))
  if (!exam || !cfg || exam.group_id !== me.group_id || !subjectFor(cfg, me.full_name) || exam.practice || !cfg.minutes) return NextResponse.json({ ok: false })
  const at = await timerPeek(exam.id, me.full_name, cfg.id).catch(() => null)
  if (!at || timeExpired(at, cfg.minutes)) return NextResponse.json({ ok: false })
  const raw = body?.answers
  if (!Array.isArray(raw) || raw.length !== cfg.questions || raw.some((a: unknown, i: number) => typeof a !== 'string' || (a !== '' && normAnswer(cfg, i, a) !== a))) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const tr = body?.times
  const times = Array.isArray(tr) && tr.length === cfg.questions && tr.every((x: unknown) => typeof x === 'number' && Number.isFinite(x)) ? (tr as number[]).map((x) => Math.max(0, Math.min(7200, Math.round(x)))) : undefined
  const v = examVariant(exam, cfg.id, me.full_name)
  const ok = await timerSaveDraft(exam.id, me.full_name, cfg.id, { answers: v ? toCanonical(raw, v) : raw, ...(times ? { times: v ? timesToCanonical(times, v) : times } : {}) }).catch(() => false)
  return NextResponse.json({ ok })
}
