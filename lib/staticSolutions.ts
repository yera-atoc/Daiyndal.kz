// Қолмен жазылған толық шешімдер (ИИ-ге тәуелсіз). Кілті — сұрақ мәтінінің тазартылған түрі.
// Жаңа шешім қосу үшін: key(сұрақ мәтіні) → Solution. Сұрақ мәтіні базадағымен бірдей болуы керек.
import { SOL_VERSION, type Solution } from '@/lib/solutions'
import { STATIC_ROWS } from '@/lib/staticSolutionsData'

export const normQ = (t: string) => t.toLowerCase().replace(/[\s.,;:!?«»"'()–—−-]+/g, '')

const S = (key: string, sol: Omit<Solution, 'v'>): [string, Solution] => [normQ(key), { v: SOL_VERSION, ...sol }]

const LIST: [string, Solution][] = [
  S('|2x – 1| = 7 теңдеуінің түбірлерінің көбейтіндісі неге тең?', {
    topic: 'Модуль',
    key: [],
    steps: [
      { line: 'Модуль белгісін қалай ашамыз?', say: '|A| = 7 болса, A = 7 немесе A = −7. Яғни 2x − 1 = 7 және 2x − 1 = −7 деген екі теңдеу шығады.' },
      { line: '1-теңдеуді шешеміз: 2x − 1 = 7', say: '2x = 7 + 1 = 8, x = 8 : 2 = 4. Бірінші түбір: x₁ = 4.' },
      { line: '2-теңдеуді шешеміз: 2x − 1 = −7', say: '2x = −7 + 1 = −6, x = −6 : 2 = −3. Екінші түбір: x₂ = −3.' },
      { line: 'Тексереміз', say: '|2·4 − 1| = |7| = 7 ✓; |2·(−3) − 1| = |−7| = 7 ✓. Екі түбір де дұрыс.' },
      { line: 'Түбірлердің көбейтіндісін табамыз', say: 'x₁ · x₂ = 4 · (−3) = −12. Бұл D нұсқасы.' },
    ],
    answer: 'Түбірлер 4 және −3, көбейтіндісі 4 · (−3) = −12, сондықтан D) −12 дұрыс.',
    traps: {},
    tip: '|A| = b (b > 0) болса, A = b немесе A = −b: әрқашан екі түбір. Екеуін де табып, содан кейін ғана көбейт.',
  }),
]

const MAP = new Map(LIST)

// ── Нұсқа деректері (НЗМ 1-күн): пән + № + дұрыс әріп + сұрақтағы цифрлар қолтаңбасы бойынша табылады ──
const SUP: Record<string, string> = { '²': '2', '³': '3', '₁': '1', '₂': '2', '⁴': '4', '¹': '1', '⁰': '0' }
const digitsOf = (t: string) => t.replace(/[²³₁₂⁴¹⁰]/g, (c) => SUP[c] ?? '').replace(/[^0-9]/g, '').split('').sort().join('')

const lettersOf = (t: string) =>
  t
    .toLowerCase()
    .replace(/қатары/g, '')
    .replace(/(?<![a-zа-яәіңғүұқөһ])[a-d](?![a-zа-яәіңғүұқөһ])/g, '')
    .replace(/[^a-zа-яәіңғүұқөһ]/g, '')
    .split('')
    .sort()
    .join('')

// Көпмүшелік (multiset) Dice коэффициенті — сұрақтағы цифрлар қаншалықты сәйкес
export function digitDice(a: string, b: string): number {
  if (!a && !b) return 1
  if (!a || !b) return 0
  const cnt: Record<string, number> = {}
  for (const c of a) cnt[c] = (cnt[c] ?? 0) + 1
  let common = 0
  for (const c of b) if (cnt[c] > 0) { cnt[c]--; common++ }
  return (2 * common) / (a.length + b.length)
}

const toSol = (r: (typeof STATIC_ROWS)[number]): Solution => ({
  v: SOL_VERSION,
  topic: r[4],
  key: [],
  steps: r[5].map(([line, say]) => ({ line, say })),
  answer: r[6],
  traps: {},
  tip: r[7] || undefined,
})

const BY_KEY = new Map<string, (typeof STATIC_ROWS)[number][]>()
for (const r of STATIC_ROWS) {
  const k = `${r[0]}|${r[1]}|${r[2]}`
  BY_KEY.set(k, [...(BY_KEY.get(k) ?? []), r])
}

export type StaticCtx = { subject?: string; n?: number; correct?: string; options?: string[] }

/** Қолмен жазылған шешімді табады: алдымен мәтін бойынша, содан кейін нұсқа деректері бойынша (пән, №, дұрыс әріп, цифрлар). */
export function staticSolution(text?: string, ctx?: StaticCtx): Solution | null {
  if (text) {
    const hit = MAP.get(normQ(text))
    if (hit) return hit
  }
  if (!text || !ctx?.subject || !ctx.n || !ctx.correct) return null
  const kind = ctx.subject === 'math' ? 'm' : ctx.subject === 'quant' ? 'q' : null
  if (!kind) return null
  const cands = BY_KEY.get(`${kind}|${ctx.n}|${ctx.correct.toUpperCase()}`)
  if (!cands) return null
  const all = text + ' ' + (ctx.options ?? []).join(' ')
  const sig = digitsOf(all)
  const lt = lettersOf(all)
  let best: (typeof STATIC_ROWS)[number] | null = null
  let bestScore = 0
  for (const r of cands) {
    const d = digitDice(sig, r[3])
    const l = digitDice(lt, r[8])
    if (d < 0.85 || l < 0.55) continue
    const sc = d + l
    if (sc > bestScore) { best = r; bestScore = sc }
  }
  return best ? toSol(best) : null
}
