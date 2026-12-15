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
