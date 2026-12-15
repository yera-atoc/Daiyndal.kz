import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { getExam, listSubmissions } from '@/lib/bilimTestStore'
import { makeSolution } from '@/lib/solutionServer'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Бір сұрақтың видео-түсіндірмесі. Тек оқушы сол пәнді тапсырғаннан кейін (жауапты алдын ала білмесін).
// Сценарий бір рет жасалып, bt_solutions кестесінде барлығына ортақ сақталады.
export async function GET(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const sp = req.nextUrl.searchParams
    const n = Number(sp.get('n'))
    const exam = await getExam(sp.get('exam') ?? '')
    const cfg = exam?.subjects.find((s) => s.id === sp.get('subject'))
    if (!exam || !cfg || !exam.practice || exam.group_id !== me.group_id || !Number.isInteger(n) || n < 1 || n > cfg.questions)
      return NextResponse.json({ error: 'Сұрақ табылмады' }, { status: 404 })
    const done = (await listSubmissions(exam.id)).some((s) => s.student_name === me.full_name && s.subject === cfg.id)
    if (!done) return NextResponse.json({ error: 'Алдымен тестті тапсыр' }, { status: 403 })
    const solution = await makeSolution(exam, cfg.id, n)
    if (!solution) return NextResponse.json({ error: 'Толық шешім әлі дайын емес' }, { status: 503 })
    return NextResponse.json({ solution })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Қате' }, { status: 500 })
  }
}
