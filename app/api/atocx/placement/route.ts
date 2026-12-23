import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { listGroups } from '@/lib/bilimTestStore'
import { AtocxError, atocxEnabled, startPlacement, submitBlock } from '@/lib/atocx/server'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'

// Деңгей тесті: {action:'start'} немесе {action:'submit', attemptId, answers:[{id, answer}]}
export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const name = (await listGroups()).find((g) => g.id === me.group_id)?.name
    if (!atocxEnabled(me.group_id, name)) return NextResponse.json({ error: 'Бұл топта қосылмаған' }, { status: 403 })
    const b = await req.json().catch(() => null)
    if (b?.action === 'start') return NextResponse.json(await startPlacement(me))
    if (b?.action === 'submit') return NextResponse.json(await submitBlock(me, String(b.attemptId ?? ''), b.answers))
    return NextResponse.json({ error: 'action?' }, { status: 400 })
  } catch (e: any) {
    if (e instanceof AtocxError) return NextResponse.json({ error: e.message }, { status: e.status })
    await logServerError('atocx/placement', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
