import { NextRequest, NextResponse } from 'next/server'
import { verifyDistudyToken } from '@/lib/distudySso'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

// Бөлек Asan.physics сайты қысқа мерзімді (2 мин) токенді осы жерде тексереді: тек оқушының атын береді
export async function GET(req: NextRequest) {
  const r = await verifyDistudyToken(req.nextUrl.searchParams.get('t') ?? '')
  const ok = !!r && (r.ent ?? []).includes('asan')
  const res = NextResponse.json(ok ? { ok: true, name: r!.name } : { ok: false }, { status: ok ? 200 : 401 })
  res.headers.set('Cache-Control', 'no-store')
  res.headers.set('Access-Control-Allow-Origin', '*')
  return res
}
