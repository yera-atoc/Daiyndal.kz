import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/requireAdmin'
import { supabaseAdmin as sb } from '@/lib/supabaseAdmin'
import { listStudents } from '@/lib/bilimTestStore'
import { isDailyVocabId } from '@/lib/vocabDaily'
import { isEveningVocabId } from '@/lib/eveningVocab'
import { buildEnglish, isEnglishExam, type EnExam, type EnSub } from '@/lib/englishResults'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'

// Ағылшын тілі: топтың барлық сөздік/ағылшын тесттері бойынша оқушы × тест және CEFR деңгейі
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const group = req.nextUrl.searchParams.get('group') ?? ''
  const daily = req.nextUrl.searchParams.get('daily') === '1'
  if (!group) return NextResponse.json({ error: 'Топ таңдаңыз' }, { status: 400 })
  try {
    const { data, error } = await sb.from('bt_exams').select('id, title, created_at, subjects, answer_key, questions, practice').eq('group_id', group)
    if (error) throw new Error(error.message)
    const exams = ((data ?? []) as (EnExam & { practice: boolean })[]).filter(
      (e) => !e.practice && isEnglishExam(e) && (daily || (!isDailyVocabId(e.id) && !isEveningVocabId(e.id)))
    )
    const subs: EnSub[] = []
    const ids = exams.map((e) => e.id)
    for (let i = 0; i < ids.length; i += 50) {
      const r = await sb.from('bt_submissions').select('exam_id, student_name, subject, answers, submitted_at').in('exam_id', ids.slice(i, i + 50))
      if (r.error) throw new Error(r.error.message)
      subs.push(...((r.data ?? []) as EnSub[]))
    }
    const roster = (await listStudents(group)).map((s) => s.full_name)
    return NextResponse.json(buildEnglish(exams, subs, roster), { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    await logServerError('admin/english', e).catch(() => {})
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
