import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { cleanSummary, corsHeaders, verifyNeToken } from '@/lib/nisEnglish'

export const dynamic = 'force-dynamic'
const MAX_BYTES = 200_000

const reply = (req: NextRequest, body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { ...corsHeaders(req.headers.get('origin')), 'Cache-Control': 'no-store' } })

async function who(req: NextRequest) {
  return verifyNeToken(req.headers.get('authorization')?.replace(/^Bearer\s+/i, ''))
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req.headers.get('origin')) })
}

// Басқа құрылғыдан кіргенде сақталған прогресті қайтарады
export async function GET(req: NextRequest) {
  const t = await who(req)
  if (!t) return reply(req, { error: 'Кіру мерзімі өтті' }, 401)
  const { data, error } = await supabaseAdmin.from('ne_progress').select('data, updated_at').eq('student_id', t.sid).maybeSingle()
  if (error) return reply(req, { name: t.n, data: null, error: 'unavailable' })
  return reply(req, { name: t.n, data: data?.data ?? null, at: data?.updated_at ?? null })
}

// Прогресті сақтау: толық күй (басқа құрылғы үшін) + мұғалімге арналған қысқаша мәлімет
export async function POST(req: NextRequest) {
  const t = await who(req)
  if (!t) return reply(req, { error: 'Кіру мерзімі өтті' }, 401)
  const raw = await req.text()
  if (raw.length > MAX_BYTES) return reply(req, { error: 'Тым үлкен' }, 413)
  let body: any
  try { body = JSON.parse(raw) } catch { return reply(req, { error: 'JSON қате' }, 400) }
  const sum = cleanSummary(body?.summary)
  const state = body?.state && typeof body.state === 'object' ? { done: body.state.done ?? {}, mocks: Array.isArray(body.state.mocks) ? body.state.mocks.slice(-60) : [] } : {}
  const { error } = await supabaseAdmin.from('ne_progress').upsert({
    student_id: t.sid,
    group_id: t.gid,
    name: t.n,
    data: state,
    lessons: sum.lessons,
    lessons_done: sum.lessons.length,
    solved: sum.solved,
    mocks: sum.mocks,
    updated_at: new Date().toISOString(),
  })
  if (error) return reply(req, { ok: false, error: 'unavailable' }, 503)
  return reply(req, { ok: true })
}
