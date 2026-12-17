import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/requireAdmin'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { listGroups, listStudents } from '@/lib/bilimTestStore'
import { isNishGroup } from '@/lib/levelUp'

export const dynamic = 'force-dynamic'

// Әкімші/мұғалім: топтың Daiyndal.English прогресі (сабақтар, шешілген сұрақтар, сынақ балдары)
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 403 })
  if (req.nextUrl.searchParams.get('groups')) {
    const groups = (await listGroups()).filter((g) => isNishGroup(g.id, g.name)).map((g) => ({ id: g.id, name: g.name }))
    return NextResponse.json({ groups })
  }
  const group = req.nextUrl.searchParams.get('group') ?? ''
  if (!group) return NextResponse.json({ error: 'group керек' }, { status: 400 })
  const [students, rows] = await Promise.all([
    listStudents(group),
    supabaseAdmin.from('ne_progress').select('student_id, lessons, lessons_done, solved, mocks, updated_at').eq('group_id', group),
  ])
  if (rows.error) return NextResponse.json({ ready: false, students: [] })
  const by = new Map((rows.data ?? []).map((r: any) => [r.student_id, r]))
  return NextResponse.json({
    ready: true,
    students: students.map((s: any) => {
      const r: any = by.get(String(s.id))
      return { id: s.id, name: s.full_name, lessons: r?.lessons ?? [], lessonsDone: r?.lessons_done ?? 0, solved: r?.solved ?? 0, mocks: r?.mocks ?? [], at: r?.updated_at ?? null }
    }),
  })
}
