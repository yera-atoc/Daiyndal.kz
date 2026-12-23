import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { sendPush, type PushSub } from '@/lib/pushServer'
import { almatyDay } from '@/lib/vocabDaily'
import { DAILY_LV_SIZE, parseLvday, sidOf, vocabLevelEnabled } from '@/lib/vocabLevel'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Күн сайын 19:00 (Алматы) — Vercel Cron (vercel.json, 14:00 UTC). Тек оқушының өзіне (ата-анаға емес):
// бүгінгі Daily Vocabulary-ді әлі тапсырмаған, еске салуды өзі қосқан оқушылардың телефонына хабар.
// Vercel `Authorization: Bearer $CRON_SECRET` жібереді; CRON_SECRET жоқ болса — жабық.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const today = almatyDay()
  const { data: subs, error } = await supabaseAdmin.from('bt_push_subs').select('endpoint, student_id, group_id, name, keys')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const { data: done } = await supabaseAdmin.from('bt_submissions').select('exam_id').like('exam_id', `%_lvday-%-${today}-%`)
  const doneSid = new Set((done ?? []).map((d) => parseLvday(d.exam_id)?.sid).filter(Boolean))
  let sent = 0
  let skipped = 0
  let gone = 0
  for (const s of subs ?? []) {
    if (!vocabLevelEnabled(s.group_id) || doneSid.has(sidOf(s.student_id))) {
      skipped++
      continue
    }
    const r = await sendPush({ endpoint: s.endpoint, keys: s.keys } as PushSub, {
      title: '📚 Daily Vocabulary',
      body: `Бүгінгі ${DAILY_LV_SIZE} сөз сені күтіп тұр! 4 минут — қатарыңды үзбе 🔥`,
      url: '/bilim-test?tab=english',
      tag: `lvday-${today}`,
    })
    if (r === 'ok') {
      sent++
      await supabaseAdmin.from('bt_push_subs').update({ last_sent: new Date().toISOString() }).eq('endpoint', s.endpoint)
    } else if (r === 'gone') gone++
  }
  return NextResponse.json({ today, sent, skipped, gone })
}
