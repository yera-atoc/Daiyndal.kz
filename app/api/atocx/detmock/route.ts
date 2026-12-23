import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { aiAvailable } from '@/lib/aiGrade'
import { logServerError } from '@/lib/serverLog'
import { examPrepEnabled } from '@/lib/atocx/groups'
import { atocxView } from '@/lib/atocx/server'
import { check } from '@/lib/atocx/engine'
import { buildDetMock, detResult, sectionIdx, type DetItem, type DetSection } from '@/lib/atocx/detMock'
import { DET_SPEAKING, DET_WRITING } from '@/lib/atocx/aiTasks'
import { gradeDet } from '@/lib/atocx/aiCefr'
import { markDone } from '@/lib/atocx/plan'

export const dynamic = 'force-dynamic'
export const maxDuration = 60
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

// GET — соңғы нәтижелер
export async function GET() {
  const me = await currentStudent()
  if (!me) return bad('Кіру керек', 401)
  const { data } = await supabaseAdmin.from('atocx_detmock').select('id, result, finished_at').eq('student_id', me.id).not('finished_at', 'is', null).order('finished_at', { ascending: false }).limit(10)
  return NextResponse.json({ history: data ?? [] })
}

// POST {action:'start'} — жаңа сынақ; {action:'finish', id, answers, writing, speaking} — тексеру
export async function POST(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return bad('Кіру керек', 401)
    if (!examPrepEnabled(me.group_id)) return bad('Бұл топта қосылмаған', 403)
    const b = await req.json().catch(() => null)
    if (b?.action === 'start') {
      const view = await atocxView(me)
      const base = view.last?.overall ?? 'A2'
      const { items, questions } = buildDetMock(base)
      const w = pick(DET_WRITING[0].topics)
      const s = pick(DET_SPEAKING[0].topics)
      const { data, error } = await supabaseAdmin.from('atocx_detmock').insert({ student_id: me.id, group_id: me.group_id, items: { list: items, writing: w, speaking: s } }).select('id').single()
      if (error) throw new Error(error.message)
      return NextResponse.json({ id: data.id, questions, writing: { ...DET_WRITING[0], topics: undefined, topic: w }, speaking: { ...DET_SPEAKING[0], topics: undefined, topic: s }, ai: aiAvailable() })
    }
    if (b?.action === 'finish') {
      const { data: row } = await supabaseAdmin.from('atocx_detmock').select('id, student_id, items, finished_at').eq('id', String(b.id ?? '')).maybeSingle()
      if (!row || row.student_id !== me.id || row.finished_at) return bad('Сынақ табылмады', 404)
      const list: DetItem[] = row.items.list
      const ans = new Map<string, string>((Array.isArray(b.answers) ? b.answers : []).map((x: any) => [String(x?.id), String(x?.answer ?? '')]))
      const graded = list.map((it) => ({ ...it, correct: !!check(it.id, ans.get(it.id) ?? '')?.correct }))
      const parts: Record<DetSection, number | null> = {
        reading: sectionIdx(graded.filter((x) => x.section === 'reading')),
        listening: sectionIdx(graded.filter((x) => x.section === 'listening')),
        writing: null,
        speaking: null,
      }
      const wText = String(b.writing?.text ?? '').slice(0, 6000)
      const sText = String(b.speaking?.text ?? '').slice(0, 6000)
      const ai: Record<string, any> = {}
      if (aiAvailable()) {
        const jobs: Promise<void>[] = []
        if (wText.trim().split(/\s+/).length >= 10)
          jobs.push(gradeDet({ kind: 'writing', task: 'det_write', prompt: row.items.writing.text, answer: wText, seconds: Number(b.writing?.seconds) || 0 }).then((r) => { ai.writing = r; parts.writing = r.idx }).catch(() => undefined))
        if (sText.trim().split(/\s+/).length >= 5)
          jobs.push(gradeDet({ kind: 'speaking', task: 'det_speak', prompt: row.items.speaking.text, answer: sText, seconds: Number(b.speaking?.seconds) || 0 }).then((r) => { ai.speaking = r; parts.speaking = r.idx }).catch(() => undefined))
        await Promise.all(jobs)
      }
      const result = { ...detResult(parts), correct: graded.filter((x) => x.correct).length, total: graded.length, ai }
      await supabaseAdmin.from('atocx_detmock').update({ result, finished_at: new Date().toISOString(), items: { ...row.items, answers: Object.fromEntries(ans), writingText: wText, speakingText: sText } }).eq('id', row.id)
      await markDone(me, 'mock').catch(() => null)
      return NextResponse.json({ result })
    }
    return bad('action?')
  } catch (e: any) {
    await logServerError('atocx/detmock', e)
    return bad(e.message, 500)
  }
}
