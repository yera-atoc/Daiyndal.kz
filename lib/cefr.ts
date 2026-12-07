// Сөздік деңгей тесті (A1–C2): сұрақтың topic-і «A1 деңгейі», «B2 деңгейі» т.с.с.
// Тест біткен соң оқушыға деңгейі бірден көрсетіледі.
export const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
export type Cefr = (typeof CEFR)[number]
export const CEFR_PASS = 0.7 // деңгейдің сөздерінің 70 %-ы дұрыс болса — деңгей меңгерілген

/** Деңгей тесті ме: id-да «vocab-level» бар */
export const isLevelTestId = (id: string) => /_vocab-level-\d+$/.test(id)

export function cefrOfTopic(topic: string | undefined | null): Cefr | null {
  const m = (topic ?? '').trim().match(/^(A1|A2|B1|B2|C1|C2)(?:\s|$)/i)
  return m ? (m[1].toUpperCase() as Cefr) : null
}

export type CefrRow = { level: Cefr; correct: number; total: number; pct: number; passed: boolean }
export type CefrResult = {
  /** Меңгерілген ең жоғары деңгей; тесттің ең төменгі деңгейі де өтпесе — одан бір саты төмен («A1-ден төмен» үшін null) */
  level: Cefr | null
  label: string
  rows: CefrRow[]
  /** Тесттегі ең жоғары деңгей де меңгерілді — келесі тестпен тексеру керек */
  top: boolean
  note: string
}

export function cefrResult(stats: { topic: string; correct: number; total: number }[]): CefrResult | null {
  const by = new Map<Cefr, { correct: number; total: number }>()
  for (const s of stats) {
    const l = cefrOfTopic(s.topic)
    if (!l || !s.total) continue
    const e = by.get(l) ?? { correct: 0, total: 0 }
    e.correct += s.correct
    e.total += s.total
    by.set(l, e)
  }
  if (!by.size) return null
  const rows: CefrRow[] = CEFR.filter((l) => by.has(l)).map((l) => {
    const e = by.get(l)!
    const pct = e.correct / e.total
    return { level: l, correct: e.correct, total: e.total, pct, passed: pct >= CEFR_PASS }
  })
  let level: Cefr | null = null
  let reached = 0
  for (const r of rows) {
    if (!r.passed) break
    level = r.level
    reached++
  }
  const lowest = CEFR.indexOf(rows[0].level)
  if (!level) level = lowest > 0 ? CEFR[lowest - 1] : null
  const top = reached === rows.length
  const label = level ?? 'A1-ден төмен'
  const next = rows[reached]
  const note = top
    ? `Тесттегі барлық деңгей меңгерілді — келесі, күрделірек тестті тапсыр.`
    : `${next.level} деңгейіне жету үшін сол деңгейдің сөздерінің кемі 70 %-ын білу керек (қазір ${Math.round(next.pct * 100)} %).`
  return { level, label: top && level ? `${level}+` : label, rows, top, note }
}
