// Админде сынақтарды түрлеріне бөлу: айлық, апталық, сөздік, күнделікті, дайындық, басқа
export type ExamCat = 'month' | 'week' | 'vocab' | 'daily' | 'prep' | 'other'
export const CATS: { id: ExamCat; label: string; color: string }[] = [
  { id: 'month', label: 'Айлық', color: '#2563EB' },
  { id: 'week', label: 'Апталық', color: '#7C3AED' },
  { id: 'vocab', label: 'Сөздік тест', color: '#0891B2' },
  { id: 'daily', label: 'Күнделікті / кешкі', color: '#D97706' },
  { id: 'prep', label: 'Дайындық', color: '#059669' },
  { id: 'other', label: 'Басқа', color: '#64748B' },
]

type E = { id: string; title: string; standalone?: boolean; practice?: boolean }

export function examCat(e: E): ExamCat {
  const id = e.id
  const t = e.title.toLowerCase()
  if (/_vocab-day|evening-vocab|daily/.test(id)) return 'daily'
  if (/_prep-/.test(id) || e.practice) return 'prep'
  if (/_w-\d{4}-\d{2}-\d{2}$/.test(id) || /апталық/.test(t)) return 'week'
  if (/sozdik|vocab|definition|phrasal|irregular/i.test(id) || /сөздік|vocabulary|definition/.test(t)) return 'vocab'
  if (!e.standalone || /^(\w+_)?\d{4}-\d{2}$/.test(id) || /бтс|айлық|білім тексеру/.test(t)) return 'month'
  return 'other'
}

// Админдегі бөлімдер: Пәндер · Апталық тест · БТС (айлық) · Дайындық (НЗМ нұсқалары)
export type ExamSection = 'subjects' | 'week' | 'month' | 'prep'
export function examSection(e: E): ExamSection {
  if (/_prep-[a-z]+-v\d+$/.test(e.id)) return 'prep'
  const c = examCat(e)
  return c === 'week' ? 'week' : c === 'month' ? 'month' : 'subjects'
}

const SUBJ: [RegExp, string][] = [
  [/english|ағылшын|vocab|reading|grammar|definition|phrasal|irregular|logic|ielts|toefl/i, 'Ағылшын тілі'],
  [/сандық|quant/i, 'Сандық сипаттама'],
  [/математ|math/i, 'Математика'],
  [/жаратылыстану|science/i, 'Жаратылыстану'],
  [/қазақ|kazakh/i, 'Қазақ тілі'],
  [/орыс|russian/i, 'Орыс тілі'],
  [/физика|physics/i, 'Физика'],
  [/химия|chem/i, 'Химия'],
  [/биолог|bio/i, 'Биология'],
  [/тарих|history/i, 'Тарих'],
  [/география|geo/i, 'География'],
]

/** Сынақ қай пәнге жатады (Пәндер бөлімі үшін). Бірнеше пәнді сынақ — «Аралас». */
export function examSubject(e: E & { subjects?: string[] }): string {
  const hay = [e.id, e.title, ...(e.subjects ?? [])].join(' ')
  const found = new Set(SUBJ.filter(([re]) => re.test((e.subjects ?? []).join(' ') || hay)).map(([, n]) => n))
  if (found.size === 1) return Array.from(found)[0]
  if (found.size > 1) {
    const byTitle = SUBJ.find(([re]) => re.test(e.title) || re.test(e.id))
    return byTitle ? byTitle[1] : 'Аралас'
  }
  return SUBJ.find(([re]) => re.test(hay))?.[1] ?? 'Басқа'
}
