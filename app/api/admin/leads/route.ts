import { NextRequest, NextResponse } from 'next/server'
import { currentAdmin } from '@/lib/requireAdmin'
import { LEAD_STATUSES } from '@/lib/leads'
import { ISO_RE } from '@/lib/payments'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!(await currentAdmin())) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
  const { data, error } = await supabaseAdmin
    .from('site_leads')
    .select('id, created_at, source, child_name, grade, phone, parent_name, direction, comment, trial, status, note')
    .order('created_at', { ascending: false })
    .limit(500)
  if (error) return NextResponse.json({ error: error.message, missing: /does not exist|schema cache/i.test(error.message) }, { status: 500 })
  return NextResponse.json({ leads: data })
}

export async function PATCH(req: NextRequest) {
  if (!(await currentAdmin())) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
  const b = await req.json().catch(() => null)
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (b?.status !== undefined) {
    if (!(LEAD_STATUSES as readonly string[]).includes(b.status)) return NextResponse.json({ error: 'Күй қате' }, { status: 400 })
    patch.status = b.status
  }
  if (b?.note !== undefined) patch.note = String(b.note).slice(0, 1000) || null
  const { error } = await supabaseAdmin.from('site_leads').update(patch).eq('id', String(b?.id ?? ''))
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

// POST { action:'enroll', id, groupId?, paymentAmount?, paymentDeadline? } — өтінімнен CRM-ге оқушы қосу
export async function POST(req: NextRequest) {
  if (!(await currentAdmin())) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
  const b = await req.json().catch(() => null)
  if (b?.action !== 'enroll') return NextResponse.json({ error: 'Белгісіз әрекет' }, { status: 400 })
  const { data: lead } = await supabaseAdmin.from('site_leads').select('id, child_name, grade, phone, parent_name, direction, note, status').eq('id', String(b.id ?? '')).maybeSingle()
  if (!lead) return NextResponse.json({ error: 'Өтінім табылмады' }, { status: 404 })
  if (lead.status === 'enrolled' && /CRM-ге қосылды/.test(lead.note ?? '')) return NextResponse.json({ error: 'Бұл өтінім бұрын CRM-ге қосылған' }, { status: 400 })
  const grade = Number(String(lead.grade ?? '').replace(/\D/g, '')) || null
  const amount = Number(b.paymentAmount)
  const deadline = typeof b.paymentDeadline === 'string' && ISO_RE.test(b.paymentDeadline) ? b.paymentDeadline : null
  const { data: st, error } = await supabaseAdmin
    .from('students')
    .insert({
      full_name: lead.child_name,
      grade: grade && grade <= 12 ? grade : null,
      group_id: typeof b.groupId === 'string' && b.groupId ? b.groupId : null,
      parent_name: lead.parent_name,
      parent_phone: lead.phone,
      payment_amount: Number.isFinite(amount) && amount > 0 ? Math.round(amount) : null,
      payment_deadline: deadline,
      start_date: new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Almaty' }),
      comment: `Сайттан өтінім${lead.direction ? `: ${lead.direction}` : ''}`,
      status: 'active',
    })
    .select('id')
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const note = [lead.note, 'CRM-ге қосылды'].filter(Boolean).join(' · ').slice(0, 1000)
  await supabaseAdmin.from('site_leads').update({ status: 'enrolled', note, updated_at: new Date().toISOString() }).eq('id', lead.id)
  return NextResponse.json({ ok: true, studentId: st.id })
}

export async function DELETE(req: NextRequest) {
  if (!(await currentAdmin())) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
  const { error } = await supabaseAdmin.from('site_leads').delete().eq('id', req.nextUrl.searchParams.get('id') ?? '')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
