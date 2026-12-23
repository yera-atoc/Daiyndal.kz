import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { examPrepEnabled } from '@/lib/atocx/groups'
import { MANUAL_ITEMS, markDone, prepView, saveGoal } from '@/lib/atocx/plan'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'

// Емтиханға дайындық: мақсат, болжам, бүгінгі жоспар
export async function GET() {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    return NextResponse.json(await prepView(me), { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    await logServerError('atocx/prep', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// {goal: {exam, target, exam_date}} — мақсатты сақтау; {done: 'skill'|'mock'|'drill'} — жоспардың бөлігі орындалды
export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    if (!examPrepEnabled(me.group_id)) return NextResponse.json({ error: 'Бұл топта қосылмаған' }, { status: 403 })
    const b = await req.json().catch(() => null)
    if (b?.goal) {
      if (!['ielts', 'toefl', 'det'].includes(b.goal.exam)) return NextResponse.json({ error: 'Емтихан?' }, { status: 400 })
      await saveGoal(me, { exam: b.goal.exam, target: Number(b.goal.target), exam_date: b.goal.exam_date ? String(b.goal.exam_date) : null })
    } else if (MANUAL_ITEMS.includes(String(b?.done))) await markDone(me, String(b.done))
    else return NextResponse.json({ error: 'goal не done керек' }, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    await logServerError('atocx/prep', e)
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
