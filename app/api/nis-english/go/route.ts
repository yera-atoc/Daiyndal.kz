import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { NIS_ENGLISH_URL, signNeToken } from '@/lib/nisEnglish'

export const dynamic = 'force-dynamic'

// Белес оқушысын Daiyndal.English сайтына өз атымен кіргізеді.
// GET /api/nis-english/go → 302 https://nis-english.vercel.app/#sso=<токен>
export async function GET(req: NextRequest) {
  const st: any = await currentStudent().catch(() => null)
  if (!st) return NextResponse.redirect(new URL('/bilim-test', req.url))
  const token = await signNeToken({ sid: String(st.id), gid: String(st.group_id ?? ''), n: String(st.full_name ?? 'Оқушы') })
  const res = NextResponse.redirect(`${NIS_ENGLISH_URL}/#sso=${encodeURIComponent(token)}`)
  res.headers.set('Cache-Control', 'no-store')
  res.headers.set('Referrer-Policy', 'no-referrer')
  return res
}
