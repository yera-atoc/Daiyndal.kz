import { NextRequest, NextResponse } from 'next/server'
import { currentStudent as ieltsStudent } from '@/lib/ieltsServer'
import { currentStudent as btStudent } from '@/lib/bilimTestAuth'
import { currentStudentId } from '@/lib/requireStudent'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { distudyUrl, signDistudyToken, stableSid } from '@/lib/distudySso'

export const dynamic = 'force-dynamic'

// Кірген оқушыны DiStudy платформасына автоматты түрде кіргізеді.
// GET /api/distudy  →  302  https://distudy.vercel.app/#/sso?t=<қолтаңбалы токен>
export async function GET(req: NextRequest) {
  const login = new URL('/login', req.url)
  try {
    let kind = ''
    let id = ''
    let name = ''
    const ie = await ieltsStudent().catch(() => null)
    if (ie) { kind = 'crm'; id = ie.id; name = ie.full_name }
    if (!id) {
      const bt: any = await btStudent().catch(() => null)
      if (bt) { kind = 'bt'; id = String(bt.id); name = bt.full_name ?? '' }
    }
    if (!id) {
      const crm = await currentStudentId().catch(() => null)
      if (crm) { kind = 'crm'; id = crm }
    }
    if (!id) return NextResponse.redirect(login)

    let grade: number | null = null
    if (kind === 'crm') {
      const { data } = await supabaseAdmin.from('students').select('full_name, grade').eq('id', id).maybeSingle()
      if (data) { name = name || data.full_name; grade = data.grade ?? null }
    }

    const sid = await stableSid(kind, id)
    const token = await signDistudyToken({ sid, name: name || 'Оқушы', grade })
    if (!token) return NextResponse.json({ error: 'DISTUDY_SSO_SECRET орнатылмаған' }, { status: 500 })

    const res = NextResponse.redirect(`${distudyUrl()}/#/sso?t=${encodeURIComponent(token)}`)
    res.headers.set('Cache-Control', 'no-store')
    res.headers.set('Referrer-Policy', 'no-referrer')
    return res
  } catch {
    return NextResponse.redirect(login)
  }
}
