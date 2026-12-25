import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { atocxView } from '@/lib/atocx/server'
import { examPrepEnabled } from '@/lib/atocx/groups'
import { lessonSet } from '@/lib/atocx/engine'
import { levelTopics, parseUnit, unitData } from '@/lib/atocx/course'
import { LESSON_PASS, courseView } from '@/lib/atocx/courseServer'
import { markDone } from '@/lib/atocx/plan'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'

// Бағдарлама сабағы: ереже + жаттығулар. ?unit=B1-3 (болмаса — келесі сабақ)
export async function GET(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    if (!examPrepEnabled(me.group_id)) return NextResponse.json({ error: 'Бұл топта қосылмаған' }, { status: 403 })
    const v = await atocxView(me)
    const course = await courseView(me.id, v)
    const key = req.nextUrl.searchParams.get('unit') || course.current
    const p = key ? parseUnit(key) : null
    if (!p) return NextResponse.json({ error: 'Сабақ табылмады', course }, { status: 404 })
    const u = unitData(p.level, p.n)
    const topic = u?.topic ?? levelTopics(p.level)[p.n - 1]
    return NextResponse.json(
      {
        key,
        level: p.level,
        n: p.n,
        topic,
        theory: u ? { rule: u.rule, forms: u.forms, ex: u.ex } : null,
        write: u?.write ?? null,
        pass: LESSON_PASS,
        questions: lessonSet(p.level, p.n),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e: any) {
    await logServerError('atocx/lesson', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// Сабақ аяқталды: {unit, ok, all}. 70 %-дан жоғары болса — сабақ өтті деп белгіленеді
export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    if (!examPrepEnabled(me.group_id)) return NextResponse.json({ error: 'Бұл топта қосылмаған' }, { status: 403 })
    const b = await req.json().catch(() => null)
    const key = String(b?.unit ?? '')
    if (!parseUnit(key)) return NextResponse.json({ error: 'Сабақ табылмады' }, { status: 404 })
    const ok = Math.max(0, Number(b?.ok) || 0)
    const all = Math.max(0, Number(b?.all) || 0)
    const passed = all >= 10 && ok <= all && ok / all >= LESSON_PASS - 1e-9
    if (passed) {
      await markDone(me, `u:${key}`)
      await markDone(me, 'lesson')
    }
    return NextResponse.json({ passed })
  } catch (e: any) {
    await logServerError('atocx/lesson', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
