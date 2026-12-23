import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { AtocxError, reviewAnswer, reviewQueue } from '@/lib/atocx/server'
import { logServerError } from '@/lib/serverLog'
import { markDone } from '@/lib/atocx/plan'

export const dynamic = 'force-dynamic'

// Қателермен жұмыс: бүгінгі кезек және бір сұрақтың жауабы (бірден тексеріледі)
export async function GET() {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    return NextResponse.json({ questions: await reviewQueue(me) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    await logServerError('atocx/review', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const b = await req.json().catch(() => null)
    const r = await reviewAnswer(me, String(b?.id ?? ''), String(b?.answer ?? ''))
    await markDone(me, 'review').catch(() => null)
    return NextResponse.json(r)
  } catch (e: any) {
    if (e instanceof AtocxError) return NextResponse.json({ error: e.message }, { status: e.status })
    await logServerError('atocx/review', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
