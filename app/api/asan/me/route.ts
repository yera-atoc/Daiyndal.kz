import { NextResponse } from 'next/server'
import { currentAnyStudent } from '@/lib/asanPhysics'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

// Daiyndal ішіндегі /asan-physics беті: кірген оқушының атын қайтарады (тек аты — басқа дерек жоқ)
export async function GET() {
  const s = await currentAnyStudent().catch(() => null)
  const res = NextResponse.json(s ? { ok: true, name: s.name || 'Оқушы' } : { ok: false })
  res.headers.set('Cache-Control', 'no-store')
  return res
}
