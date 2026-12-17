import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { cleanSummary, verifyNeToken } from '@/lib/nisEnglish'
import { ATOC_NS, atocCors } from '@/lib/atoc'

export const dynamic = 'force-dynamic'
const MAX_BYTES = 200_000
const reply = (req: NextRequest, body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { ...atocCors(req.headers.get('origin')), 'Cache-Control': 'no-store' } })

// Оқушыны тану: бөлек доменнен — Bearer токен, Белес ішінен — cookie
async function who(req: NextRequest): Promise<{ id: string; gid: string; name: string } | null> {
  const bearer = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (bearer) {
    const t = await verifyNeToken(bearer, Date.now(), ATOC_NS)
    return t ? { id: t.sid, gid: t.gid, name: t.n } : null
  }
  const st: any = await currentStudent().catch(() => null)
  return st ? { id: String(st.id), gid: String(st.group_id ?? ''), name: String(st.full_name ?? 'Оқушы') } : null
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: atocCors(req.headers.get('origin')) })
}

export async function GET(req: NextRequest) {
  const st = await who(req)
  if (!st) return reply(req, { error: 'Белес кабинетіне кіріңіз' }, 401)
  const { data, error } = await supabaseAdmin.from('atoc_progress').select('data, updated_at').eq('student_id', st.id).maybeSingle()
  if (error) return reply(req, { name: st.name, data: null, error: 'unavailable' })
  return reply(req, { name: st.name, data: data?.data ?? null, at: data?.updated_at ?? null })
}

export async function POST(req: NextRequest) {
  const st = await who(req)
  if (!st) return reply(req, { error: 'Белес кабинетіне кіріңіз' }, 401)
  const raw = await req.text()
  if (raw.length > MAX_BYTES) return reply(req, { error: 'Тым үлкен' }, 413)
  let body: any
  try { body = JSON.parse(raw) } catch { return reply(req, { error: 'JSON қате' }, 400) }
  const sum = cleanSummary(body?.summary)
  const state = body?.state && typeof body.state === 'object' ? { done: body.state.done ?? {}, mocks: Array.isArray(body.state.mocks) ? body.state.mocks.slice(-60) : [] } : {}
  const { error } = await supabaseAdmin.from('atoc_progress').upsert({
    student_id: st.id,
    group_id: st.gid,
    name: st.name,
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
