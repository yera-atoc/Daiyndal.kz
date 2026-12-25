import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { aiAvailable } from '@/lib/aiGrade'
import { friendlyError } from '@/lib/llm'
import { logServerError } from '@/lib/serverLog'
import { CEFR, type Cefr } from '@/lib/cefr'
import { atocxView } from '@/lib/atocx/server'
import { markDone } from '@/lib/atocx/plan'
import { findWritingTopic, writingTasksFor } from '@/lib/atocx/writingTasks'
import { gradeLevelWriting } from '@/lib/atocx/aiLevelWriting'
import { almatyDay } from '@/lib/vocabDaily'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Writing деңгей бойынша — AtoC қосылған барлық ағылшын топтарына. Күнделікті шек: 3 жұмыс (ИИ шығыны)
const LIMIT = 3
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })
const dayStartIso = () => new Date(Date.parse(almatyDay() + 'T00:00:00Z') - 5 * 3600e3).toISOString()

async function usedToday(studentId: string) {
  const { count } = await supabaseAdmin.from('atocx_ai').select('id', { count: 'exact', head: true }).eq('student_id', studentId).eq('kind', 'writing').gte('created_at', dayStartIso())
  return count ?? 0
}

// GET ?level=B1 (болмаса — деңгей тестінің нәтижесі) — бүгінгі тақырып
export async function GET(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return bad('Кіру керек', 401)
    const v = await atocxView(me)
    if (!v.enabled) return bad('Бұл топта қосылмаған', 403)
    const own: Cefr = v.last && v.last.label !== 'A1-ден төмен' ? v.last.overall : 'A1'
    const q = req.nextUrl.searchParams.get('level') as Cefr
    const level = CEFR.includes(q) ? q : own
    const banks = writingTasksFor(level)
    const { data: hist } = await supabaseAdmin.from('atocx_ai').select('topic_id').eq('student_id', me.id).eq('kind', 'writing').limit(200)
    const seen = new Set((hist ?? []).map((h) => h.topic_id))
    const all = banks.flatMap((b) => b.topics.map((t) => ({ b, t })))
    const fresh = all.filter((x) => !seen.has(x.t.id))
    const pick = (fresh.length ? fresh : all)[Math.floor(Math.random() * (fresh.length || all.length))]
    const used = await usedToday(me.id)
    return NextResponse.json({
      available: aiAvailable(),
      exam: 'level',
      kind: 'writing',
      level,
      own,
      bank: { task: pick.b.task, title: `${level} · ${pick.b.title}`, hint: pick.b.hint, minWords: pick.b.minWords },
      topic: pick.t,
      used: { writing: used, speaking: 0 },
      limits: { writing: LIMIT, speaking: 0 },
    })
  } catch (e: any) {
    await logServerError('atocx/writing', e)
    return bad(e.message, 500)
  }
}

// POST {task, topicId, answer, seconds}
export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return bad('Кіру керек', 401)
    const v = await atocxView(me)
    if (!v.enabled) return bad('Бұл топта қосылмаған', 403)
    if (!aiAvailable()) return bad('ИИ-бағалау әзірге қосылмаған', 503)
    const b = await req.json().catch(() => null)
    const found = findWritingTopic(String(b?.task ?? ''), String(b?.topicId ?? ''))
    if (!found?.topic) return bad('Тапсырма табылмады')
    const answer = String(b?.answer ?? '').slice(0, 12000)
    const seconds = Math.max(0, Math.min(7200, Number(b?.seconds) || 0))
    const n = answer.trim().split(/\s+/).filter(Boolean).length
    if (n < Math.min(20, found.bank.minWords)) return bad(`Кемінде ${Math.min(20, found.bank.minWords)} сөз жаз`)
    if ((await usedToday(me.id)) >= LIMIT) return bad(`Бүгінгі шек: ${LIMIT} жұмыс. Ертең жалғастыр 💪`, 429)
    const result = await gradeLevelWriting({ level: found.bank.level, task: found.bank.task, prompt: found.topic.text, text: answer, minWords: found.bank.minWords, maxWords: found.bank.maxWords })
    const { idx, ...res } = result
    const { error } = await supabaseAdmin.from('atocx_ai').insert({ student_id: me.id, group_id: me.group_id, exam: 'level', kind: 'writing', task: found.bank.task, topic_id: found.topic.id, prompt: found.topic.text, answer, seconds, band: res.band, idx, result: res })
    if (error) throw new Error(error.message)
    await markDone(me, 'skill').catch(() => null)
    return NextResponse.json({ exam: 'level', result: res })
  } catch (e: any) {
    await logServerError('atocx/writing', e)
    return bad(friendlyError(e), 500)
  }
}
