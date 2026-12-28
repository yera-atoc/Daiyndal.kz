import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { getExamSubject } from '@/lib/bilimTestStore'
import { forStudent, liveSubjects, subjectFor } from '@/lib/bilimTest'
import { examVariant, toPersonal } from '@/lib/bilimShuffle'

export const dynamic = 'force-dynamic'
export const revalidate = 0

// «Бірден тексеру» режимі (subjects[].instant): бір сұрақтың дұрыс әрпін оқушының өз ретімен қайтарады
export async function GET(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const p = req.nextUrl.searchParams
    const subject = p.get('subject') ?? ''
    const n = Number(p.get('n'))
    const exam = await getExamSubject(p.get('exam') ?? '', subject)
    const cfg = exam?.subjects.find((s) => s.id === subject)
    if (!exam || !cfg?.instant || exam.group_id !== me.group_id || !subjectFor(cfg, me.full_name) || exam.practice || !Number.isInteger(n) || n < 0 || n >= cfg.questions || !liveSubjects(forStudent(exam, me.full_name), Date.now(), 25 * 60_000).includes(subject)) {
      return NextResponse.json({ error: 'Табылмады' }, { status: 404 })
    }
    const key = exam.answer_key?.[subject] ?? []
    const v = examVariant(exam, subject, me.full_name)
    const right = (v ? toPersonal(key, v) : key)[n] ?? ''
    return NextResponse.json({ right }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
