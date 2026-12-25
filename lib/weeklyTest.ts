// НЗМ апталық тест (БТС форматындағы 6 пән): жеке ресми тест (standalone), кабинетте бөлек «Апталық тест» табында.
// Бұл файлда құпия дерек жоқ: кілт репоға түспейді, әкімші JSON файлмен жүктейді.
import { DEFAULT_SUBJECTS, normAnswer, type Exam, type SubjectConfig } from './bilimTest'
import { NZM_MINUTES } from './bilimTimer'

const ID_RE = /_w-(\d{4}-\d{2}-\d{2})(?:-(\d+))?$/
export const isWeeklyId = (id: string | undefined | null) => !!id && ID_RE.test(id)
/** Апталық тесттің күні: id-ден (`_w-2026-12-13`) не атауынан («05.12 апталық тест» + айы) */
export function weeklyDate(e: { id: string; title: string; month?: string | null }): string | null {
  const m = ID_RE.exec(e.id)
  if (m) return m[1]
  if (!/апталық/i.test(e.title)) return null
  const t = /(\d{2})\.(\d{2})/.exec(e.title)
  const year = /^(\d{4})-/.exec(e.month ?? '')?.[1]
  return t && year ? `${year}-${t[2]}-${t[1]}` : null
}
export const weeklyId = (groupId: string, date: string) => `${groupId}_w-${date}`

export const dayLabel = (date: string) => `${date.slice(8, 10)}.${date.slice(5, 7)}.${date.slice(0, 4)}`
export const weeklyTitle = (no: number, date: string) => `Апталық тест №${no} · ${dayLabel(date)}`

/** Әр пәннің саны, баллы және таймері (минут): математика 60, сандық 30, жаратылыстану 30, тілдер 40 */
export const WEEKLY_SUBJECTS: SubjectConfig[] = DEFAULT_SUBJECTS.map((s) => ({ ...s, minutes: NZM_MINUTES[s.id] }))

export type WeeklyInput = {
  date: string // YYYY-MM-DD
  no: number
  keys: Record<string, string[]>
  topics?: Record<string, string[]>
  opens?: string // HH:MM (Алматы), әдепкі 08:00
}

/** JSON-ды тексеріп, Exam жасайды. Қате болса — қазақша хабар лақтырады. */
export function buildWeekly(groupId: string, p: WeeklyInput): Exam {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || Number.isNaN(Date.parse(p.date))) throw new Error('date: YYYY-MM-DD болуы керек')
  const no = Math.round(Number(p.no))
  if (!(no >= 1 && no <= 99)) throw new Error('no: 1–99 аралығында болуы керек')
  const answer_key: Exam['answer_key'] = {}
  const questions: Exam['questions'] = {}
  for (const s of WEEKLY_SUBJECTS) {
    const k = p.keys?.[s.id]
    if (!Array.isArray(k) || k.length !== s.questions) throw new Error(`${s.name}: кілт ${s.questions} жауап болуы керек (келгені ${Array.isArray(k) ? k.length : 0})`)
    const norm = k.map((a, i) => normAnswer(s, i, String(a).toUpperCase()))
    const bad = norm.findIndex((a) => !a)
    if (bad >= 0) throw new Error(`${s.name}: ${bad + 1}-жауап дұрыс емес`)
    answer_key[s.id] = norm
    const t = p.topics?.[s.id]
    if (Array.isArray(t)) questions[s.id] = Array.from({ length: s.questions }, (_, i) => (t[i] ? { topic: String(t[i]).slice(0, 120) } : {}))
  }
  return {
    id: weeklyId(groupId, p.date),
    group_id: groupId,
    month: p.date.slice(0, 7),
    title: weeklyTitle(no, p.date),
    subjects: WEEKLY_SUBJECTS.map((s) => ({ ...s })),
    open_subjects: WEEKLY_SUBJECTS.map((s) => s.id),
    answer_key,
    questions,
    published: false,
    standalone: true,
    opens_at: `${p.date}T${/^\d{2}:\d{2}$/.test(p.opens ?? '') ? p.opens : '08:00'}:00+05:00`,
  }
}
