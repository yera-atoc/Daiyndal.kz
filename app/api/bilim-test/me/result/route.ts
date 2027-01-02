import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { getExam, listSubmissions } from '@/lib/bilimTestStore'
import { resultOpenFor } from '@/lib/bilimTest'
import { studentResult } from '@/lib/bilimTestResults'
import { listNotes } from '@/lib/teacherNotes'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

// Оқушының бір сынақ бойынша нәтижесі — тек мұғалім жариялаған соң
export async function GET(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const exam = await getExam(req.nextUrl.searchParams.get('exam') ?? '')
    if (!exam || exam.group_id !== me.group_id || !exam.published) {
      return NextResponse.json({ error: 'Нәтиже әлі жарияланбаған' }, { status: 404 })
    }
    if (exam.reveal_at) {
      const done = (await listSubmissions(exam.id)).filter((s) => s.student_name === me.full_name).map((s) => s.subject)
      if (!resultOpenFor(exam, me.full_name, done)) return NextResponse.json({ error: 'Алдымен барлық пәнді тапсыр: нәтиже содан кейін ашылады' }, { status: 403 })
    }
    const [res, notes] = await Promise.all([studentResult(exam, me.full_name, { fullNames: false }), listNotes(exam.id, [me.id])])
    return NextResponse.json({ ...res, notes }, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
