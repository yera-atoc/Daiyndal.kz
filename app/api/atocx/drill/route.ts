import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { atocxView, addMistakes } from '@/lib/atocx/server'
import { check, drillSet, type DrillSkill } from '@/lib/atocx/engine'
import { logServerError } from '@/lib/serverLog'
import { examPrepEnabled } from '@/lib/atocx/groups'

export const dynamic = 'force-dynamic'
const SK: DrillSkill[] = ['vocab', 'grammar', 'sentence', 'listening', 'det']

// Күнделікті жаттығу: оқушының деңгейіндегі сұрақтар (деңгей тестінің нәтижесі бойынша)
export async function GET(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    if (!examPrepEnabled(me.group_id)) return NextResponse.json({ error: 'Бұл топта қосылмаған' }, { status: 403 })
    const skill = req.nextUrl.searchParams.get('skill') as DrillSkill
    if (!SK.includes(skill)) return NextResponse.json({ error: 'skill?' }, { status: 400 })
    const v = await atocxView(me)
    // Listening пен Duolingo тапсырмалары — жалпы деңгей бойынша
    const level = (skill === 'listening' || skill === 'det' ? v.last?.overall : v.last?.skills[skill].level) ?? 'A1'
    return NextResponse.json({ level, questions: drillSet(skill, level) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    await logServerError('atocx/drill', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// Бір сұрақтың жауабы: бірден тексеріледі, қате болса — қателермен жұмысқа түседі
export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const b = await req.json().catch(() => null)
    const id = String(b?.id ?? '')
    if (!/^(v|vr|g|s|lv|ls|ds|dc|r|l|cr|cl):/.test(id)) return NextResponse.json({ error: 'Сұрақ табылмады' }, { status: 404 })
    const c = check(id, String(b?.answer ?? ''))
    if (!c) return NextResponse.json({ error: 'Сұрақ табылмады' }, { status: 404 })
    // Duolingo тапсырмалары қайталауға түспейді (әр жолы жаңадан жасалады)
    if (!c.correct && !/^d[sc]:/.test(id)) await addMistakes(me, [{ id, c }])
    return NextResponse.json({ ...c, mastered: false })
  } catch (e: any) {
    await logServerError('atocx/drill', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
