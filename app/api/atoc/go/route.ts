import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { signNeToken } from '@/lib/nisEnglish'
import { ATOC_NS, ATOC_URL } from '@/lib/atoc'

export const dynamic = 'force-dynamic'

// Белес оқушысын AtoC сайтына өз атымен кіргізеді.
// Сайт Белес ішінде болса — жай /atoc/-қа; бөлек доменде болса — #sso=<токен> қосып жібереді.
export async function GET(req: NextRequest) {
  const st: any = await currentStudent().catch(() => null)
  if (!st) return NextResponse.redirect(new URL('/bilim-test', req.url))
  let target: string
  if (/^https?:\/\//.test(ATOC_URL)) {
    const token = await signNeToken({ sid: String(st.id), gid: String(st.group_id ?? ''), n: String(st.full_name ?? 'Оқушы') }, Date.now(), ATOC_NS)
    target = `${ATOC_URL}/#sso=${encodeURIComponent(token)}`
  } else {
    target = new URL(`${ATOC_URL}/`, req.url).toString()
  }
  const res = NextResponse.redirect(target)
  res.headers.set('Cache-Control', 'no-store')
  res.headers.set('Referrer-Policy', 'no-referrer')
  return res
}
