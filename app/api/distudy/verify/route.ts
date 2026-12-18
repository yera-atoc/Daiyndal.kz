import { NextRequest, NextResponse } from 'next/server'
import { verifyDistudyToken } from '@/lib/distudySso'

export const dynamic = 'force-dynamic'

// DiStudy сервері қысқа мерзімді токенді осы жерде тексереді: GET /api/distudy/verify?t=...
export async function GET(req: NextRequest) {
  const r = await verifyDistudyToken(req.nextUrl.searchParams.get('t') ?? '')
  const res = NextResponse.json(r ? { ok: true, ...r } : { ok: false }, { status: r ? 200 : 401 })
  res.headers.set('Cache-Control', 'no-store')
  return res
}
