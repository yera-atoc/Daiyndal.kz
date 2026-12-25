import { NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { dayKey } from '@/lib/daily'

export const dynamic = 'force-dynamic'

// «Жоспар»: осы аптадағы (дүйсенбі–жексенбі) күнделікті тапсырмалар — күн сайын қанша орындалды, орташа нәтиже
export async function GET() {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const today = dayKey()
    const t = new Date(`${today}T00:00:00Z`)
    const mon = new Date(t.getTime() - ((t.getUTCDay() + 6) % 7) * 86400e3)
    const days = Array.from({ length: 7 }, (_, i) => new Date(mon.getTime() + i * 86400e3).toISOString().slice(0, 10))
    const prevMon = new Date(mon.getTime() - 7 * 86400e3).toISOString().slice(0, 10)
    const { data, error } = await supabaseAdmin.from('bt_daily_answers').select('day, track, answers, correct').eq('student_id', me.id).gte('day', prevMon).lte('day', days[6])
    if (error) throw new Error(error.message)
    const rows = data ?? []
    const per = days.map((d) => {
      const r = rows.filter((x) => x.day === d)
      const q = r.reduce((a, x) => a + ((x.answers as unknown[])?.length ?? 0), 0)
      const c = r.reduce((a, x) => a + (x.correct ?? 0), 0)
      return { day: d, tasks: r.length, questions: q, correct: c }
    })
    const prev = rows.filter((x) => x.day < days[0])
    const sum = (a: typeof rows) => ({ tasks: a.length, q: a.reduce((s, x) => s + ((x.answers as unknown[])?.length ?? 0), 0), c: a.reduce((s, x) => s + (x.correct ?? 0), 0) })
    const cur = sum(rows.filter((x) => x.day >= days[0]))
    const pw = sum(prev)
    return NextResponse.json(
      {
        today,
        days: per,
        week: { tasks: cur.tasks, activeDays: per.filter((d) => d.tasks > 0).length, pct: cur.q ? Math.round((cur.c / cur.q) * 100) : null },
        prev: { tasks: pw.tasks, pct: pw.q ? Math.round((pw.c / pw.q) * 100) : null },
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
