// Апталық жоспар (НЗМ топтары): оқушы күнделікті тапсырмаларын, нәтижелерін, түсінбеген тақырыптарын жазады;
// мұғалім мен админ көреді, тапсырма қосады, пікір жазады, тақырыпты «түсіндірілді» деп белгілейді.
// Кесте: bt_planner (student_id, week — дүйсенбі күні, data — оқушыныкі, teacher — мұғалімдікі).

export const PLAN_SUBJECTS = ['Математика', 'Сандық сипаттама', 'Жаратылыстану', 'Қазақ тілі', 'Орыс тілі', 'Ағылшын тілі'] as const
export const DAYS = ['Дүйсенбі', 'Сейсенбі', 'Сәрсенбі', 'Бейсенбі', 'Жұма', 'Сенбі', 'Жексенбі']
export const DAYS_SHORT = ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс']
export const MAX_TASKS = 20

export type PTask = { id: string; x: string; d: boolean }
export type PDay = { t: PTask[]; note: string }
export type PResult = { id: string; s: string; v: string; n: string }
export type PTopic = { id: string; s: string; x: string; ok: boolean }
export type PlanData = { days: PDay[]; results: PResult[]; unclear: PTopic[]; better: string; thanks: string; tdone: string[] }
export type TTask = { id: string; day: number; x: string; by?: string }
export type TeacherData = { tasks: TTask[]; comment: string; by?: string; at?: string; explained: string[] }

/** Апталық жоспар қосылған топтар: атауында НЗМ / НИШ / NIS бар топтар */
export const plannerEnabled = (groupName: string | null | undefined, groupId?: string) =>
  groupId === 'nzm' || /(нзм|ниш|\bnis\b)/i.test(groupName ?? '')

export const emptyPlan = (): PlanData => ({
  days: DAYS.map(() => ({ t: [], note: '' })),
  results: [],
  unclear: [],
  better: '',
  thanks: '',
  tdone: [],
})
export const emptyTeacher = (): TeacherData => ({ tasks: [], comment: '', explained: [] })

const str = (v: unknown, n: number) => String(v ?? '').slice(0, n)
const id = (v: unknown) => str(v, 40).replace(/[^\w-]/g, '') || Math.random().toString(36).slice(2, 10)

/** Сырттан келген деректі тазалау (өлшемдер шектеулі) */
export function cleanPlan(v: any): PlanData {
  const p = emptyPlan()
  if (!v || typeof v !== 'object') return p
  if (Array.isArray(v.days))
    p.days = DAYS.map((_, i) => {
      const d = v.days[i] ?? {}
      return {
        t: (Array.isArray(d.t) ? d.t : []).slice(0, MAX_TASKS).map((t: any) => ({ id: id(t?.id), x: str(t?.x, 200), d: !!t?.d })),
        note: str(d.note, 500),
      }
    })
  p.results = (Array.isArray(v.results) ? v.results : []).slice(0, 30).map((r: any) => ({ id: id(r?.id), s: str(r?.s, 40), v: str(r?.v, 30), n: str(r?.n, 200) }))
  p.unclear = (Array.isArray(v.unclear) ? v.unclear : []).slice(0, 40).map((r: any) => ({ id: id(r?.id), s: str(r?.s, 40), x: str(r?.x, 200), ok: !!r?.ok }))
  p.better = str(v.better, 800)
  p.thanks = str(v.thanks, 800)
  p.tdone = (Array.isArray(v.tdone) ? v.tdone : []).slice(0, 200).map((x: any) => str(x, 40))
  return p
}
export function cleanTeacher(v: any): TeacherData {
  const t = emptyTeacher()
  if (!v || typeof v !== 'object') return t
  t.tasks = (Array.isArray(v.tasks) ? v.tasks : []).slice(0, 100).map((x: any) => ({ id: id(x?.id), day: Math.min(6, Math.max(0, Number(x?.day) || 0)), x: str(x?.x, 200), by: x?.by ? str(x.by, 60) : undefined }))
  t.comment = str(v.comment, 1000)
  t.by = v.by ? str(v.by, 60) : undefined
  t.at = v.at ? str(v.at, 40) : undefined
  t.explained = (Array.isArray(v.explained) ? v.explained : []).slice(0, 100).map((x: any) => str(x, 40))
  return t
}

/** Бір күннің / аптаның орындалуы (оқушы тапсырмалары + мұғалім тапсырмалары) */
export function dayStat(p: PlanData, t: TeacherData, day: number) {
  const own = p.days[day]?.t.filter((x) => x.x.trim()) ?? []
  const tt = t.tasks.filter((x) => x.day === day)
  const all = own.length + tt.length
  const ok = own.filter((x) => x.d).length + tt.filter((x) => p.tdone.includes(x.id)).length
  return { all, ok, pct: all ? Math.round((ok / all) * 100) : 0 }
}
export function weekStat(p: PlanData, t: TeacherData) {
  let all = 0
  let ok = 0
  for (let i = 0; i < 7; i++) {
    const s = dayStat(p, t, i)
    all += s.all
    ok += s.ok
  }
  const open = p.unclear.filter((u) => u.x.trim() && !u.ok && !t.explained.includes(u.id)).length
  return { all, ok, pct: all ? Math.round((ok / all) * 100) : 0, results: p.results.filter((r) => r.v.trim()).length, unclear: open, activeDays: p.days.filter((d) => d.t.some((x) => x.d)).length }
}

const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/** Аптаның дүйсенбісі (жергілікті күн) */
export const mondayOf = (d: Date) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return x
}
export const addDays = (d: Date, n: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
export const parseDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const isWeekKey = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
const MON = ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел']
export const shortDate = (d: Date) => `${d.getDate()} ${MON[d.getMonth()]}`
export const weekLabel = (wk: Date) => {
  const e = addDays(wk, 6)
  return `${shortDate(wk)} – ${shortDate(e)}`
}
export const newId = () => Math.random().toString(36).slice(2, 10)
