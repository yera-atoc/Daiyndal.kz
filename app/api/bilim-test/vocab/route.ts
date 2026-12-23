import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { saveExam } from '@/lib/bilimTestStore'
import { logServerError } from '@/lib/serverLog'
import { CEFR, type Cefr } from '@/lib/cefr'
import { PICK_COUNTS, PICK_MAX_PER_DAY, leagueOf, sidOf } from '@/lib/vocabLevel'
import { pickExam } from '@/lib/vocabLevelExam'
import { leagueTable, vocabView } from '@/lib/vocabLevelServer'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

// Оқушының «Vocabulary» беті: деңгейі, бүгінгі Daily Vocabulary, тарихы, лига рейтингі
export async function GET() {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const league = leagueOf(me.group_id)
    if (!league) return NextResponse.json({ enabled: false })
    const [view, rating] = await Promise.all([vocabView(me), leagueTable(league, me.full_name)])
    return NextResponse.json({ ...view, rating }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    await logServerError('bilim-test/vocab', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// Оқушы өзі тест жасайды: деңгей, тақырып (0 — барлығы, 1–25), сөз саны
export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    if (!leagueOf(me.group_id)) return NextResponse.json({ error: 'Бұл топта қосылмаған' }, { status: 403 })
    const b = await req.json().catch(() => null)
    const level = String(b?.level ?? '') as Cefr
    const topic = Number(b?.topic)
    const count = Number(b?.count)
    if (!CEFR.includes(level) || !Number.isInteger(topic) || topic < 0 || topic > 25 || !(PICK_COUNTS as readonly number[]).includes(count)) {
      return NextResponse.json({ error: 'Таңдау дұрыс емес' }, { status: 400 })
    }
    const view = await vocabView(me)
    if (view.enabled && view.picksToday >= PICK_MAX_PER_DAY) {
      return NextResponse.json({ error: `Бүгін ${PICK_MAX_PER_DAY} тест жасадың — ертең жалғастыр 💪` }, { status: 429 })
    }
    const ex = pickExam(me.group_id, sidOf(me.id), me.full_name, level, topic, count)
    await saveExam(ex)
    return NextResponse.json({ examId: ex.id, subjectId: 'english' })
  } catch (e: any) {
    await logServerError('bilim-test/vocab', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
