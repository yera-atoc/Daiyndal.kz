import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { vapid } from '@/lib/pushServer'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'

// Еске салу (Web Push): ашық кілт, жазылу, жазылымнан шығу
export async function GET() {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const [{ publicKey }, { count }] = await Promise.all([
      vapid(),
      supabaseAdmin.from('bt_push_subs').select('endpoint', { count: 'exact', head: true }).eq('student_id', me.id),
    ])
    return NextResponse.json({ key: publicKey, subscribed: (count ?? 0) > 0 })
  } catch (e: any) {
    await logServerError('bilim-test/push', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

const okUrl = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/[^\s]{10,900}$/.test(u)

export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const b = await req.json().catch(() => null)
    const sub = b?.subscription
    const p256dh = sub?.keys?.p256dh
    const auth = sub?.keys?.auth
    if (!okUrl(sub?.endpoint) || typeof p256dh !== 'string' || typeof auth !== 'string' || p256dh.length > 200 || auth.length > 100) {
      return NextResponse.json({ error: 'Жазылым дұрыс емес' }, { status: 400 })
    }
    const { error } = await supabaseAdmin
      .from('bt_push_subs')
      .upsert({ endpoint: sub.endpoint, student_id: me.id, group_id: me.group_id, name: me.full_name, keys: { p256dh, auth } }, { onConflict: 'endpoint' })
    if (error) throw new Error(error.message)
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    await logServerError('bilim-test/push', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const b = await req.json().catch(() => null)
    const q = supabaseAdmin.from('bt_push_subs').delete().eq('student_id', me.id)
    const { error } = okUrl(b?.endpoint) ? await q.eq('endpoint', b.endpoint) : await q
    if (error) throw new Error(error.message)
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    await logServerError('bilim-test/push', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
