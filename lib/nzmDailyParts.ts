// НИШ (НЗМ) топтарының күнделікті сұрақтары пән бойынша бөлек-бөлек:
//   main — Математика (формулалар + математика, сандық сипаттама),
//   sci — Жаратылыстану · 25 сұрақ, kz — Қазақ тілі · 10, ru — Орыс тілі · 10, en — Ағылшын тілі (мәтін + Reading Grammar).
import { LETTERS, type Exam } from './bilimTest'
import { dayIndex } from './daily'
import type { DailyQ } from './examDaily'
import { BANK_START, KZ_DAYS, RU_DAYS, readingGrammarDaily, toQuestion, nzmBankDaily } from './nzmBank'

export const DAILY_PARTS = ['main', 'sci', 'kz', 'ru', 'en'] as const
export type DailyPart = (typeof DAILY_PARTS)[number]
export const PART_NAME: Record<DailyPart, string> = { main: 'Математика', sci: 'Жаратылыстану', kz: 'Қазақ тілі', ru: 'Орыс тілі', en: 'Ағылшын тілі' }
export const PART_COUNT: Partial<Record<DailyPart, number>> = { sci: 25, kz: 10, ru: 10 }
/** bt_daily_answers.track мәні: негізгісі бұрынғыдай 'nzm' */
export const partTrack = (p: DailyPart) => (p === 'main' ? 'nzm' : `nzm-${p}`)
export const parsePart = (v: string | null | undefined): DailyPart => (DAILY_PARTS as readonly string[]).includes(v ?? '') ? (v as DailyPart) : 'main'

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
/** Тұрақты араластыру (seed бойынша) */
function shuffled<T>(arr: T[], seed: string): T[] {
  const a = [...arr]
  let x = hash(seed) || 1
  for (let i = a.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0
    const j = x % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
/** Қордан күн сайын келесі n сұрақ: барлығы біткенше қайталанбайды, сосын жаңа айналым */
function rotate<T>(pool: T[], day: string, n: number, seed: string): T[] {
  if (!pool.length) return []
  const k = Math.max(0, dayIndex(day) - dayIndex(BANK_START))
  const perCycle = Math.max(1, Math.floor(pool.length / n))
  const cycle = Math.floor(k / perCycle)
  const order = shuffled(pool, `${seed}:${cycle}`)
  const start = (k % perCycle) * n
  return order.slice(start, start + Math.min(n, pool.length))
}

/** Жаратылыстану: топтың өткен сынақтарындағы (БТС, апталық, дайындық нұсқалары) барлық сұрақтардан күніне 25 */
export function scienceDaily(exams: Exam[], day: string, n = PART_COUNT.sci!): DailyQ[] {
  const now = Date.parse(`${day}T00:00:00+05:00`)
  const seen = new Set<string>()
  const pool: { e: Exam; sid: string; i: number }[] = []
  for (const e of exams) {
    if (!e.published) continue
    if (e.opens_at && Date.parse(e.opens_at) > now - 2 * 86400e3) continue // жаңа сынақ әлі бәрі тапсырмаған болуы мүмкін
    for (const s of e.subjects) {
      if (s.id !== 'science' && !/жаратылыстану/i.test(s.name)) continue
      const qs = e.questions?.[s.id] ?? []
      const key = e.answer_key?.[s.id] ?? []
      key.forEach((a, i) => {
        const q = qs[i]
        if (!q || !(q.text?.trim() || q.image) || !/^[A-E]$/.test(a ?? '')) return
        const sig = (q.text?.trim() || q.image || '').slice(0, 160) + '|' + (q.options ?? []).join('|')
        if (seen.has(sig)) return
        seen.add(sig)
        pool.push({ e, sid: s.id, i })
      })
    }
  }
  return rotate(pool, day, n, 'sci').map(({ e, sid, i }) => {
    const s = e.subjects.find((x) => x.id === sid)!
    const q = e.questions[sid][i]
    const nOpt = Math.min(Math.max(s.options || 4, 2), LETTERS.length)
    const options = q.options?.length ? q.options.slice(0, nOpt) : LETTERS.slice(0, nOpt).map((l) => `${l} нұсқасы`)
    const answer = e.answer_key[sid][i]
    return {
      id: `sci:${e.id}:${i}`,
      section: 'Жаратылыстану',
      text: q.text?.trim() || 'Суреттегі тапсырманы орында',
      options,
      answer,
      image: q.image || undefined,
      topic: `Жаратылыстану · ${e.title}${q.topic ? ` · ${q.topic}` : ''}`,
      explain: `Дұрыс жауап: ${answer}${q.options?.length ? ` — ${q.options[LETTERS.indexOf(answer)] ?? ''}` : ''}${q.topic ? `\nТақырып: ${q.topic}` : ''}`,
    }
  })
}

/** Қазақ / орыс тілі: 15 күндік қор (күніне 20) → күніне 10, 30 күнде бір айналым */
export function langDaily(kind: 'kz' | 'ru', day: string, n = PART_COUNT[kind]!): DailyQ[] {
  const days = kind === 'kz' ? KZ_DAYS : RU_DAYS
  const flat = days.flatMap((rows, d) => rows.map((row, i) => ({ row, id: `${kind}:${d}:${i}` })))
  const k = Math.max(0, dayIndex(day) - dayIndex(BANK_START))
  const perCycle = Math.floor(flat.length / n)
  const start = (k % perCycle) * n
  return flat.slice(start, start + n).map(({ row, id }) => toQuestion(row, id, PART_NAME[kind], kind === 'kz' ? 'Қазақ тілі' : 'Русский язык'))
}

/** Ағылшын тілі: НИШ форматындағы мәтін + Reading Grammar */
export function englishDaily(day: string): DailyQ[] {
  const en = nzmBankDaily(day).filter((q) => q.id.startsWith('en:'))
  return [...en, ...readingGrammarDaily(day)]
}
