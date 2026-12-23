import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { aiAvailable, gradeSpeaking, gradeWriting, type SpeakingTask, type WritingTask } from '@/lib/aiGrade'
import { friendlyError } from '@/lib/llm'
import { logServerError } from '@/lib/serverLog'
import { examPrepEnabled } from '@/lib/atocx/groups'
import { getGoal, markDone } from '@/lib/atocx/plan'
import { aiBankFor, findAiTopic } from '@/lib/atocx/aiTasks'
import { gradeDet } from '@/lib/atocx/aiCefr'
import { scoreToIdx } from '@/lib/atocx/exams'
import { almatyDay } from '@/lib/vocabDaily'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Күнделікті шек (ИИ шығыны): Writing 3, Speaking 8
const ATOCX_AI_LIMITS = { writing: 3, speaking: 8 }
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })
const dayStartIso = () => new Date(Date.parse(almatyDay() + 'T00:00:00Z') - 5 * 3600e3).toISOString()

async function used(studentId: string) {
  const { data } = await supabaseAdmin.from('atocx_ai').select('kind').eq('student_id', studentId).gte('created_at', dayStartIso())
  const u = { writing: 0, speaking: 0 }
  for (const r of data ?? []) u[r.kind as 'writing' | 'speaking']++
  return u
}

// GET ?kind=writing|speaking — бүгінгі тапсырма (мақсаттағы емтихан форматында), шек, соңғы нәтижелер
export async function GET(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return bad('Кіру керек', 401)
    if (!examPrepEnabled(me.group_id)) return bad('Бұл топта қосылмаған', 403)
    const kind = req.nextUrl.searchParams.get('kind') === 'speaking' ? 'speaking' : 'writing'
    const exam = (await getGoal(me.id))?.exam ?? 'ielts'
    const bank = aiBankFor(exam, kind, Math.round(Date.parse(almatyDay()) / 86400000))
    const { data: hist } = await supabaseAdmin.from('atocx_ai').select('topic_id, band, task, created_at').eq('student_id', me.id).eq('kind', kind).order('created_at', { ascending: false }).limit(40)
    const seen = new Set((hist ?? []).map((h) => h.topic_id))
    const fresh = bank.topics.filter((t) => !seen.has(t.id))
    const pool = fresh.length ? fresh : bank.topics
    const topic = pool[Math.floor(Math.random() * pool.length)]
    return NextResponse.json({ available: aiAvailable(), exam, kind, bank: { task: bank.task, title: bank.title, hint: bank.hint, minWords: bank.minWords, seconds: bank.seconds, prep: bank.prep }, topic, used: await used(me.id), limits: ATOCX_AI_LIMITS, history: (hist ?? []).slice(0, 5) })
  } catch (e: any) {
    await logServerError('atocx/ai', e)
    return bad(e.message, 500)
  }
}

// POST {kind, task, topicId, answer, seconds} — ИИ бағалайды, нәтиже болжамға кіреді
export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return bad('Кіру керек', 401)
    if (!examPrepEnabled(me.group_id)) return bad('Бұл топта қосылмаған', 403)
    if (!aiAvailable()) return bad('ИИ-бағалау әзірге қосылмаған', 503)
    const b = await req.json().catch(() => null)
    const kind = b?.kind === 'speaking' ? 'speaking' : 'writing'
    const exam = (await getGoal(me.id))?.exam ?? 'ielts'
    const found = findAiTopic(exam, kind, String(b?.task ?? ''), String(b?.topicId ?? ''))
    if (!found?.topic) return bad('Тапсырма табылмады')
    const answer = String(b?.answer ?? '').slice(0, 12000)
    const seconds = Math.max(0, Math.min(3600, Number(b?.seconds) || 0))
    const n = answer.trim().split(/\s+/).filter(Boolean).length
    if (n < (kind === 'writing' ? 20 : 5)) return bad(kind === 'writing' ? 'Кемінде 20 сөз жаз' : 'Жауап естілмеді — қайта жазып көр')
    const u = await used(me.id)
    if (u[kind] >= ATOCX_AI_LIMITS[kind]) return bad(`Бүгінгі шек: ${ATOCX_AI_LIMITS[kind]}. Ертең жалғастыр 💪`, 429)
    const task = found.bank.task
    let result: any
    let idx: number
    if (exam === 'det') {
      result = await gradeDet({ kind, task, prompt: found.topic.text, answer, seconds })
      idx = result.idx
    } else if (kind === 'writing') {
      result = await gradeWriting({ exam, task: task as WritingTask, prompt: found.topic.text, text: answer, variant: task === 'task1' ? 'general' : 'academic' })
      idx = scoreToIdx(exam, result.band)
    } else {
      result = await gradeSpeaking({ exam, task: task as SpeakingTask, question: found.topic.text, transcript: answer, seconds, target: found.topic.target })
      idx = scoreToIdx(exam, result.band)
    }
    const { error } = await supabaseAdmin.from('atocx_ai').insert({ student_id: me.id, group_id: me.group_id, exam, kind, task, topic_id: found.topic.id, prompt: found.topic.text, answer, seconds, band: result.band, idx, result })
    if (error) throw new Error(error.message)
    await markDone(me, 'skill').catch(() => null)
    return NextResponse.json({ exam, result })
  } catch (e: any) {
    await logServerError('atocx/ai', e)
    return bad(friendlyError(e), 500)
  }
}
