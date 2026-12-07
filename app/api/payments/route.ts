import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { isAdmin } from '@/lib/requireAdmin'
import { nextDayOfMonth, todayAlmatyISO } from '@/lib/payments'

// GET /api/payments?from=YYYY-MM-DD&to=YYYY-MM-DD — admin only
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  }
  const from = req.nextUrl.searchParams.get('from')
  const to = req.nextUrl.searchParams.get('to')

  let q = supabaseAdmin
    .from('crm_payments')
    .select('id, student_id, student_name, amount, paid_on, period_end, note')
    .order('paid_on', { ascending: false })
    .limit(5000)
  if (from) q = q.gte('paid_on', from)
  if (to) q = q.lte('paid_on', to)

  const { data, error } = await q
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST { action:'setupGroup', groupId, amount, day } — төлем мәліметі жоқ оқушыларға топ бойынша
// айлық сома мен төлем күнін бірден қою. Бұрыннан төлем күні барларға тимейді.
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const b = await req.json().catch(() => null)
  if (b?.action !== 'setupGroup') return NextResponse.json({ error: 'Белгісіз әрекет' }, { status: 400 })
  const amount = Math.round(Number(b.amount))
  const day = Math.round(Number(b.day))
  if (!(amount > 0 && amount <= 2_000_000)) return NextResponse.json({ error: 'Соманы жазыңыз' }, { status: 400 })
  if (!(day >= 1 && day <= 28)) return NextResponse.json({ error: 'Төлем күні 1–28 аралығында болсын' }, { status: 400 })
  const groupId = String(b.groupId ?? '')
  const deadline = nextDayOfMonth(day, todayAlmatyISO())
  const { data, error } = await supabaseAdmin
    .from('students')
    .update({ payment_deadline: deadline })
    .eq('group_id', groupId)
    .is('payment_deadline', null)
    .or('status.is.null,status.eq.active')
    .select('id')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const ids = (data ?? []).map((x: any) => x.id)
  // Сомасы бұрыннан бар оқушының сомасын өзгертпейміз
  if (ids.length) await supabaseAdmin.from('students').update({ payment_amount: amount }).in('id', ids).is('payment_amount', null)
  await supabaseAdmin.from('student_groups').update({ monthly_fee: amount }).eq('id', groupId).is('monthly_fee', null)
  return NextResponse.json({ ok: true, updated: data?.length ?? 0, deadline })
}
