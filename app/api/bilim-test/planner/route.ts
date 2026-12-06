import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { listGroups } from '@/lib/bilimTestStore'
import { cleanPlan, isWeekKey, plannerEnabled } from '@/lib/planner'
import { getPlan, isMissingTable, saveStudentPlan } from '@/lib/plannerServer'

export const dynamic = 'force-dynamic'

async function me() {
  const s = await currentStudent()
  if (!s) return null
  const g = (await listGroups().catch(() => [])).find((x) => x.id === s.group_id)
  return plannerEnabled(g?.name, s.group_id) ? s : null
}

// Оқушының апталық жоспары: GET ?week=YYYY-MM-DD (дүйсенбі)
export async function GET(req: NextRequest) {
  const s = await me()
  if (!s) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const week = req.nextUrl.searchParams.get('week')
  if (!isWeekKey(week)) return NextResponse.json({ error: 'Апта қате' }, { status: 400 })
  try {
    const p = await getPlan(s.id, week)
    return NextResponse.json({ data: p.data, teacher: p.teacher, updated_at: p.updated_at })
  } catch (e: any) {
    if (isMissingTable(e)) return NextResponse.json({ error: 'Жоспар әзірге қосылмаған — мұғалімге айтыңыз.', migration: true }, { status: 503 })
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// POST { week, data } — оқушы өз бөлігін сақтайды
export async function POST(req: NextRequest) {
  const s = await me()
  if (!s) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const b = await req.json().catch(() => null)
  if (!isWeekKey(b?.week)) return NextResponse.json({ error: 'Апта қате' }, { status: 400 })
  try {
    await saveStudentPlan(s.id, b.week, cleanPlan(b.data))
    return NextResponse.json({ ok: true, at: new Date().toISOString() })
  } catch (e: any) {
    return NextResponse.json({ error: isMissingTable(e) ? 'Жоспар әзірге қосылмаған.' : e.message }, { status: 500 })
  }
}
