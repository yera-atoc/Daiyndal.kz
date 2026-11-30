import { NextRequest, NextResponse } from 'next/server'
import { cleanMessages, coachSystem, firstName } from '@/lib/coach'
import { coachAccess, studentContext } from '@/lib/coachServer'
import { askLLM, friendlyError, provider } from '@/lib/llm'
import { throttleCheck, throttleFail } from '@/lib/security'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const access = coachAccess

// GET: көмекші бар ма және сәлемдесу
export async function GET() {
  const a = await access()
  if (a.err) return a.err
  return NextResponse.json({ ok: true, ready: !!provider(), name: firstName(a.me!.full_name) })
}

export async function POST(req: NextRequest) {
  const a = await access()
  if (a.err) return a.err
  const me = a.me!
  if (!provider()) return NextResponse.json({ error: 'Көмекші әлі қосылмаған. Мұғаліміңе айт.' }, { status: 503 })
  const key = [`chat:bt:${me.id}`]
  if (await throttleCheck(key)) return NextResponse.json({ error: 'Бір сағатта тым көп сұрақ қойдың. Сәл демалып, кейінірек жаз.' }, { status: 429 })
  const messages = cleanMessages((await req.json().catch(() => null))?.messages)
  if (!messages.length) return NextResponse.json({ error: 'Сұрағыңды жаз' }, { status: 400 })
  await throttleFail(key) // әр хабарлама санауышқа қосылады

  // 1) Оқушы туралы анықтама (кэште)
  const ctxText = await studentContext(me, a.group?.name)

  // 2) ИИ жауабы
  try {
    const answer = (await askLLM({ system: [coachSystem(ctxText)], messages, maxTokens: 700, model: { anthropic: process.env.CHAT_MODEL ?? 'claude-haiku-5-5' } })).trim()
    if (!answer) throw new Error('бос жауап')
    return NextResponse.json({ answer })
  } catch (e) {
    await logServerError('coach', e)
    return NextResponse.json({ error: `Көмекші жауап бере алмады. ${friendlyError(e)}` }, { status: 502 })
  }
}
