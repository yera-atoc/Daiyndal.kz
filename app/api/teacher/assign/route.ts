import { NextRequest, NextResponse } from 'next/server'
import { currentTeacherId } from '@/lib/requireTeacher'
import { supabaseAdmin as sb } from '@/lib/supabaseAdmin'
import { assignMaterial, assignTest, teacherAssignments, teacherBtGroups, unassignTest } from '@/lib/teacherAssign'

export const dynamic = 'force-dynamic'

// GET — мұғалімнің топтары, тесттері берілген топтар (нәтижелерімен), материалдардың топтары
export async function GET() {
  const tid = await currentTeacherId()
  if (!tid) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  try {
    const groups = await teacherBtGroups(tid)
    const assigned = await teacherAssignments(tid, groups)
    const mat = await sb.from('materials').select('id, bt_group_ids').eq('teacher_id', tid)
    const materials = mat.error ? null : Object.fromEntries((mat.data ?? []).map((m: any) => [m.id, m.bt_group_ids ?? []]))
    return NextResponse.json({ groups, assigned, materials, migration: !!mat.error })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const tid = await currentTeacherId()
  if (!tid) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  try {
    if (b.action === 'assignTest') return NextResponse.json({ ok: true, made: await assignTest(tid, String(b.testId), (b.groupIds ?? []).map(String), Number(b.minutes) || null) })
    if (b.action === 'unassignTest') return NextResponse.json({ ok: true, result: await unassignTest(tid, String(b.examId)) })
    if (b.action === 'assignMaterial') {
      await assignMaterial(tid, String(b.materialId), (b.groupIds ?? []).map(String))
      return NextResponse.json({ ok: true })
    }
    return NextResponse.json({ error: 'Белгісіз әрекет' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message === 'MIGRATION' ? 'Материалды топқа беру үшін әкімші SQL-ды бір рет іске қосуы керек (materials.bt_group_ids).' : e.message }, { status: 400 })
  }
}
