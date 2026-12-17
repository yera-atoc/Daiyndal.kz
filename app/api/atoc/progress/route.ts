import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { cleanSummary } from '@/lib/nisEnglish'

export const dynamic = 'force-dynamic'
const MAX_BYTES = 200_000
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

// AtoC сайты Белестің өз доменінде (/atoc/), сондықтан оқушы Белес кабинетінің cookie-і арқылы танылады.
export async function GET() {
  const st: any = await currentStudent().catch(() => null)
  if (!st) return reply({ error: 'Белес кабинетіне кіріңіз' }, 401)
  const { data, error } = await supabaseAdmin.from('atoc_progress').select('data, updated_at').eq('student_id', String(st.id)).maybeSingle()
  if (error) return reply({ name: st.full_name, data: null, error: 'unavailable' })
  return reply({ name: st.full_name, data: data?.data ?? null, at: data?.updated_at ?? null })
}

export async function POST(req: NextRequest) {
  const st: any = await currentStudent().catch(() => null)
  if (!st) return reply({ error: 'Белес кабинетіне кіріңіз' }, 401)
  const raw = await req.text()
  if (raw.length > MAX_BYTES) return reply({ error: 'Тым үлкен' }, 413)
  let body: any
  try { body = JSON.parse(raw) } catch { return reply({ error: 'JSON қате' }, 400) }
  const sum = cleanSummary(body?.summary)
  const state = body?.state && typeof body.state === 'object' ? { done: body.state.done ?? {}, mocks: Array.isArray(body.state.mocks) ? body.state.mocks.slice(-60) : [] } : {}
  const { error } = await supabaseAdmin.from('atoc_progress').upsert({
    student_id: String(st.id),
    group_id: String(st.group_id ?? ''),
    name: String(st.full_name ?? 'Оқушы'),
    data: state,
    lessons: sum.lessons,
    lessons_done: sum.lessons.length,
    solved: sum.solved,
    mocks: sum.mocks,
    updated_at: new Date().toISOString(),
  })
  if (error) return reply({ ok: false, error: 'unavailable' }, 503)
  return reply({ ok: true })
}
