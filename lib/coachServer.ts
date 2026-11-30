// Көмекші (мәтін және дауыс) үшін ортақ сервер логикасы: қолжетім және оқушының жеке анықтамасы.
import { NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { listGroups } from '@/lib/bilimTestStore'
import { countdown, seasonFor } from '@/lib/bilimSeason'
import { coachAllowed, coachContext } from '@/lib/coach'
import { computeLevelUp, loadState } from '@/lib/levelUpServer'
import { logServerError } from '@/lib/serverLog'

// Оқушының анықтамасы 5 минут кэште: әр хабарламада бүкіл статистиканы қайта есептемейміз
const ctxCache = new Map<string, { at: number; text: string }>()

export async function coachAccess() {
  const me = await currentStudent()
  if (!me) return { err: NextResponse.json({ error: 'Кіру керек' }, { status: 401 }) }
  const group = (await listGroups()).find((g) => g.id === me.group_id)
  if (!coachAllowed(me.group_id, group?.name)) return { err: NextResponse.json({ error: 'Көмекші 6-сыныптың НЗМ тобына арналған' }, { status: 404 }) }
  return { me, group }
}

type Me = NonNullable<Awaited<ReturnType<typeof currentStudent>>>

/** Есептеу сәтсіз болса да көмекші жұмыс істейді (тек аты мен емтихан күнімен). */
export async function studentContext(me: Me, groupName?: string): Promise<string> {
  let ctx = ctxCache.get(me.id)
  if (!ctx || Date.now() - ctx.at > 5 * 60_000) {
    const season = seasonFor(me.group_id, groupName)
    const left = season ? countdown(new Date(), new Date(season.examDate)) : null
    const base = { name: me.full_name, examLabel: season?.examLabel, daysLeft: left && !left.done ? left.totalDays : null }
    try {
      const { data, week } = await computeLevelUp(me, await loadState(me.id))
      ctx = { at: Date.now(), text: coachContext({ ...base, data, week }) }
    } catch (e) {
      await logServerError('coach-context', e)
      ctx = { at: Date.now() - 4 * 60_000, text: coachContext({ ...base, data: null, week: [] }) + '\nНәтижелерді қазір жүктеу мүмкін болмады — нақты балл сұраса, «Деңгей» бөлімін қарауға кеңес бер.' }
    }
    ctxCache.set(me.id, ctx)
  }
  return ctx.text
}
