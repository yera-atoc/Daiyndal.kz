import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { whoIsLoggedIn } from '@/lib/anySession'
import { isPrivateMaterial } from '@/lib/materialAccess'

// Материалдар тізімі — тек кірген адамдарға (оқушы, мұғалім, әкімші). Бәсекелестер көшіріп алмауы үшін
// бөгде адамға ештеңе көрсетілмейді; файлдардың өзі /api/files арқылы уақытша сілтемемен беріледі.
// It only ever SELECTs from `materials` + the teacher's public name/subject
// — never password_hash/password_salt (see app/api/teachers/route.ts for
// why those are excluded from any response that isn't admin-only).
export async function GET(req: NextRequest) {
  const actor = await whoIsLoggedIn()
  if (!actor) return NextResponse.json({ error: 'login' }, { status: 401 })
  const subject = req.nextUrl.searchParams.get('subject')
  const teacherId = req.nextUrl.searchParams.get('teacherId')

  const run = (cols: string) => {
    let query = supabaseAdmin.from('materials').select(cols).order('created_at', { ascending: false })
    if (subject) query = query.eq('subject', subject)
    if (teacherId) query = query.eq('teacher_id', teacherId)
    return query
  }
  const base = 'id, title, subject, description, url, created_at, teacher_id, teachers(name)'
  // Жабық материалдар (bt_group_ids бар) ортақ тізімде көрсетілмейді — оқушы оларды тек өз тобына берілгенде «Сабақтар» бөлімінен көреді.
  let res: any = await run(`${base}, bt_group_ids`)
  if (res.error && /bt_group_ids/.test(res.error.message)) res = await run(base)
  const { data: rows, error } = res
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const data = (rows ?? [])
    .filter((m: any) => actor.startsWith('admin') || !isPrivateMaterial(m))
    .map(({ bt_group_ids, ...m }: any) => m)
  return NextResponse.json(data)
}
