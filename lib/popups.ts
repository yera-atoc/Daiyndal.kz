// Белгілі бір оқушыға пәнді тапсырғаннан кейін бір рет шығатын хабар (админ тапсырысы бойынша)
export type Popup = { student: string; exam: string; after?: string; before?: string; text: string }

export const POPUPS: Popup[] = [
  { student: 'Сауытбек Әмір', exam: 'nzm_w-2026-12-13', after: 'quant', text: 'Adminka?' },
  { student: 'Сауытбек Әмір', exam: 'nzm_w-2026-12-13', before: 'science', text: 'Adminka?' },
  { student: 'Аманжол Мұхаммад Иса', exam: 'nzm_w-2026-12-13', after: 'quant', text: 'Adminka?' },
  { student: 'Аманжол Мұхаммад Иса', exam: 'nzm_w-2026-12-13', before: 'science', text: 'Adminka?' },
  { student: 'Мұрат Бекназар', exam: 'nzm_w-2026-12-13', after: 'quant', text: 'Adminka?' },
  { student: 'Мұрат Бекназар', exam: 'nzm_w-2026-12-13', before: 'science', text: 'Adminka?' },
  { student: 'Боранқұл Нұрперзент', exam: 'nzm_w-2026-12-13', after: 'quant', text: 'Adminka?' },
  { student: 'Боранқұл Нұрперзент', exam: 'nzm_w-2026-12-13', before: 'science', text: 'Adminka?' },
]

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

export function popupFor(student: string, exam: string, subject: string): Popup | null {
  return POPUPS.find((p) => norm(p.student) === norm(student) && p.exam === exam && p.after === subject) ?? null
}

export function popupBefore(student: string, exam: string, subject: string): Popup | null {
  return POPUPS.find((p) => norm(p.student) === norm(student) && p.exam === exam && p.before === subject) ?? null
}
