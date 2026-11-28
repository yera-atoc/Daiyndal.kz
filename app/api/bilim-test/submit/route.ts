import { logServerError } from '@/lib/serverLog'
import { NextRequest, NextResponse } from 'next/server'
import { LETTERS, liveSubjects } from '@/lib/bilimTest'
import { addSubmission, getExam, replaceSubmission, timerPeek } from '@/lib/bilimTestStore'
import { currentStudent } from '@/lib/bilimTestAuth'
import { timeExpired } from '@/lib/bilimTimer'
import { examVariant, toCanonical } from '@/lib/bilimShuffle'

export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Қайта кіріңіз' }, { status: 401 })
    const body = await req.json().catch(() => null)
    const exam = await getExam(String(body?.examId ?? ''), false)
    const cfg = exam?.subjects.find((s) => s.id === String(body?.subject ?? ''))
    if (!exam || !cfg || exam.group_id !== me.group_id) {
      return NextResponse.json({ error: 'Сынақ табылмады' }, { status: 404 })
    }
    if (!exam.practice && !liveSubjects(exam).includes(cfg.id)) {
      return NextResponse.json({ error: 'Бұл пән бойынша жауап қабылдау жабық' }, { status: 403 })
    }
    // Уақыт шегі: серверде де тексеріледі (бет жабылса не таймер бұзылса да, уақыт біткен соң жауап қабылданбайды)
    if (!exam.practice && cfg.minutes) {
      const at = await timerPeek(exam.id, me.full_name, cfg.id).catch(() => null)
      if (timeExpired(at, cfg.minutes)) {
        return NextResponse.json({ error: 'Бұл пәннің уақыты бітті, жауап қабылданбайды' }, { status: 403 })
      }
    }
    const answers = body?.answers
    const allowed = LETTERS.slice(0, cfg.options)
    if (!Array.isArray(answers) || answers.length !== cfg.questions || answers.some((a) => a !== '' && !allowed.includes(a))) {
      return NextResponse.json({ error: 'Жауап парағы дұрыс емес' }, { status: 400 })
    }
    // Дайындық сынағын қайта-қайта тапсыруға болады: соңғы жауабы сақталады
    if (exam.practice) {
      await replaceSubmission({ exam_id: exam.id, student_name: me.full_name, subject: cfg.id, answers })
      return NextResponse.json({ ok: true })
    }
    // Жеке нұсқа: оқушы өз парағының ретімен белгілейді → негізгі ретпен сақталады
    const v = examVariant(exam, cfg.id, me.full_name)
    const res = await addSubmission({ exam_id: exam.id, student_name: me.full_name, subject: cfg.id, answers: v ? toCanonical(answers, v) : answers })
    if (res === 'duplicate') return NextResponse.json({ error: 'Бұл пәнді бұрын тапсырдың' }, { status: 409 })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    await logServerError('bilim-test/submit', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
