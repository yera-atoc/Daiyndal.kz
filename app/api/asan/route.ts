import { NextRequest, NextResponse } from 'next/server'
import { asanUrl, currentAnyStudent } from '@/lib/asanPhysics'
import { signDistudyToken, stableSid } from '@/lib/distudySso'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

// Оқушыны Asan.physics сайтына жібереді: бөлек сайт болса — токенмен, болмаса Daiyndal ішіндегі бетке
export async function GET(req: NextRequest) {
  const ext = asanUrl()
  if (!ext) return NextResponse.redirect(new URL('/asan-physics', req.url))
  const s = await currentAnyStudent().catch(() => null)
  if (!s) return NextResponse.redirect(ext)
  const token = await signDistudyToken({ sid: await stableSid(s.kind, s.id), name: s.name || 'Оқушы', grade: null, ent: ['asan'] })
  const res = NextResponse.redirect(token ? `${ext}/#/?t=${encodeURIComponent(token)}` : ext)
  res.headers.set('Cache-Control', 'no-store')
  res.headers.set('Referrer-Policy', 'no-referrer')
  return res
}
