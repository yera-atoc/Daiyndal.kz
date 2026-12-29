import { logServerError } from '@/lib/serverLog'
import { NextRequest, NextResponse } from 'next/server'
import { forStudent, liveSubjects, normAnswer, subjectFor } from '@/lib/bilimTest'
import { addSubmission, getExam, replaceSubmission, timerPeek } from '@/lib/bilimTestStore'
import { currentStudent } from '@/lib/bilimTestAuth'
import { timeExpired } from '@/lib/bilimTimer'
import { examVariant, timesToCanonical, toCanonical } from '@/lib/bilimShuffle'

export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Қайта кіріңіз' }, { status: 401 })
    const body = await req.json().catch(() => null)
    const exam = await getExam(String(body?.examId ?? ''), false)
    const cfg = exam?.subjects.find((s) => s.id === String(body?.subject ?? ''))
    if (!exam || !cfg || exam.group_id !== me.group_id || !subjectFor(cfg, me.full_name)) {
      return NextResponse.json({ error: 'Сынақ табылмады' }, { status: 404 })
    }
    // Кешкі тест 23:00-де жабылады; таймері жүріп тұрғандар үшін 25 минут қосымша
    if (!exam.practice && !liveSubjects(forStudent(exam, me.full_name), Date.now(), 25 * 60_000).includes(cfg.id)) {
      return NextResponse.json({ error: 'Бұл пән бойынша жауап қабылдау жабық' }, { status: 403 })
    }
    // Уақыт шегі: серверде де тексеріледі (бет жабылса не таймер бұзылса да, уақыт біткен соң жауап қабылданбайды)
    if (!exam.practice && cfg.minutes) {
      const at = await timerPeek(exam.id, me.full_name, cfg.id).catch(() => null)
      if (timeExpired(at, cfg.minutes)) {
        return NextResponse.json({ error: 'Бұл пәннің уақыты бітті, жауап қабылданбайды' }, { status: 403 })
      }
    }
    const raw = body?.answers
    // Әр жауап өз сұрағының нұсқаларына сай болуы керек (көп жауапты сұрақта — A–F әріптері)
    if (!Array.isArray(raw) || raw.length !== cfg.questions || raw.some((a: unknown, i: number) => typeof a !== 'string' || (a !== '' && normAnswer(cfg, i, a) !== a))) {
      return NextResponse.json({ error: 'Жауап парағы дұрыс емес' }, { status: 400 })
    }
    const answers: string[] = raw
    // Байқаусызда басылған мүлде бос парақ: уақыты бітпей тұрып қабылданбайды
    if (!exam.practice && cfg.minutes && !answers.some(Boolean)) {
      const at = await timerPeek(exam.id, me.full_name, cfg.id).catch(() => null)
      if (at && Date.now() < Date.parse(at) + cfg.minutes * 60000 - 30_000) return NextResponse.json({ error: 'Әлі ештеңе белгіленбеген' }, { status: 400 })
    }
    // Дайындық сынағын қайта-қайта тапсыруға болады: соңғы жауабы сақталады
    if (exam.practice) {
      await replaceSubmission({ exam_id: exam.id, student_name: me.full_name, subject: cfg.id, answers })
      return NextResponse.json({ ok: true })
    }
    // Жеке нұсқа: оқушы өз парағының ретімен белгілейді → негізгі ретпен сақталады
    const v = examVariant(exam, cfg.id, me.full_name)
    // Әр сұраққа жұмсалған уақыт (секунд): міндетті емес, тексеріп, шектейміз
    const tr = body?.times
    const times =
      Array.isArray(tr) && tr.length === cfg.questions && tr.every((x: unknown) => typeof x === 'number' && Number.isFinite(x))
        ? (tr as number[]).map((x) => Math.max(0, Math.min(7200, Math.round(x))))
        : undefined
    const res = await addSubmission({
      exam_id: exam.id,
      student_name: me.full_name,
      subject: cfg.id,
      answers: v ? toCanonical(answers, v) : answers,
      ...(times ? { times: v ? timesToCanonical(times, v) : times } : {}),
    })
    if (res === 'duplicate') return NextResponse.json({ error: 'Бұл пәнді бұрын тапсырдың' }, { status: 409 })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    await logServerError('bilim-test/submit', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
