// Жеке ресми тест (мысалы, «Желтоқсан БТС»): кез келген пәндер жиынтығы, кілт, таймер, ашылу уақыты.
// Құпия дерек жоқ: кілт пен сұрақтар JSON файлмен әкімші арқылы жүктеледі.
import { normAnswer, type Exam, type SubjectConfig } from './bilimTest'

export type CustomTestInput = {
  id: string // slug: bts-2026-12-25
  title: string
  date: string // YYYY-MM-DD (ашылу күні)
  opens?: string // HH:MM (Алматы)
  subjects: Partial<SubjectConfig>[]
  keys: Record<string, string[]>
  topics?: Record<string, string[]>
}

export const customId = (groupId: string, slug: string) => `${groupId}_${slug}`

export function buildCustomTest(groupId: string, p: CustomTestInput): Exam {
  if (!/^[a-z0-9-]{3,40}$/.test(String(p.id ?? ''))) throw new Error('id: латын әріп, сан және «-» болуы керек')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || Number.isNaN(Date.parse(p.date))) throw new Error('date: YYYY-MM-DD болуы керек')
  const title = String(p.title ?? '').trim().slice(0, 120)
  if (!title) throw new Error('title керек')
  if (!Array.isArray(p.subjects) || !p.subjects.length || p.subjects.length > 8) throw new Error('subjects: 1–8 пән керек')
  const subjects: SubjectConfig[] = []
  const answer_key: Exam['answer_key'] = {}
  const questions: Exam['questions'] = {}
  for (const s of p.subjects) {
    const id = String(s.id ?? '')
    if (!/^[a-z0-9-]{2,20}$/.test(id) || subjects.some((x) => x.id === id)) throw new Error(`пән id дұрыс емес: ${id}`)
    const n = Number(s.questions), max = Number(s.max), options = Number(s.options) || 4
    if (!(n >= 1 && n <= 120) || !(max > 0 && max <= 2000) || options < 2 || options > 6) throw new Error(`${id}: сұрақ саны/балл дұрыс емес`)
    const cfg: SubjectConfig = { id, name: String(s.name ?? id).slice(0, 40), short: String(s.short ?? s.name ?? id).slice(0, 24), max, questions: n, options, ...(s.minutes ? { minutes: Number(s.minutes) } : {}) }
    const k = p.keys?.[id]
    if (!Array.isArray(k) || k.length !== n) throw new Error(`${cfg.name}: кілт ${n} жауап болуы керек (келгені ${Array.isArray(k) ? k.length : 0})`)
    const norm = k.map((a, i) => normAnswer(cfg, i, String(a).toUpperCase()))
    const bad = norm.findIndex((a) => !a)
    if (bad >= 0) throw new Error(`${cfg.name}: ${bad + 1}-жауап дұрыс емес`)
    answer_key[id] = norm
    const t = p.topics?.[id]
    if (Array.isArray(t)) questions[id] = Array.from({ length: n }, (_, i) => (t[i] ? { topic: String(t[i]).slice(0, 120) } : {}))
    subjects.push(cfg)
  }
  return {
    id: customId(groupId, p.id),
    group_id: groupId,
    month: p.date.slice(0, 7),
    title,
    subjects,
    open_subjects: subjects.map((s) => s.id),
    answer_key,
    questions,
    published: false,
    standalone: true,
    opens_at: `${p.date}T${/^\d{2}:\d{2}$/.test(p.opens ?? '') ? p.opens : '08:00'}:00+05:00`,
  }
}
