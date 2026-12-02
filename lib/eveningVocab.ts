// «Evening English Vocabulary»: күн сайын кешкі 19:00–23:00 (Алматы) аралығында ашылатын 50 сұрақтық сөздік тест.
// Деңгей A2–B1–B2. Әр күні сөздер басқа: B1–B2 сөздері қордың бір айналымы біткенше қайталанбайды.
//   1–20  аударма (ағылшын → қазақша): 10 сөз A2 + 10 сөз B1–B2
//   21–35 анықтама → сөз (B1–B2)
//   36–50 қазақша → ағылшынша: 8 сөз A2 + 7 сөз B1–B2
import type { Exam } from './bilimTest'
import { VOCAB_BANK } from './vocabBank'
import { VOCAB_BANK_B } from './vocabBankB'
import { dayLabel } from './vocabDaily'

export const EVENING_OPEN = '19:00'
export const EVENING_CLOSE = '23:00'
export const EVENING_MINUTES = 20
const START = Date.UTC(2026, 11, 2) // 2026-12-02 — 1-кеш

/** Кешкі тест қосылған топтар: НЗМ-1 («НЗМ дайындық тобы - 6 сынып») */
export function eveningVocabEnabled(groupName: string | undefined | null): boolean {
  return /^\s*(нзм|ниш|nis)\s*дайындық\s*тобы\s*[-–—·]?\s*6\s*(сынып|class|класс)/i.test(groupName ?? '')
}
export const eveningVocabId = (groupId: string, day: string) => `${groupId}_evening-vocab-${day}`
export const isEveningVocabId = (id: string) => /_evening-vocab-\d{4}-\d{2}-\d{2}$/.test(id)
/** Кешкі тест жабылатын уақыт (ms), басқа тест болса — null */
export function eveningCloseAt(id: string | undefined): number | null {
  if (!id || !isEveningVocabId(id)) return null
  return Date.parse(`${id.slice(-10)}T${EVENING_CLOSE}:00+05:00`)
}

function rng(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function shuffle<T>(a: T[], r: () => number): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

// Ортақ түрі: [ағылшынша, сөз табы, қазақша, анықтама]
type W = { en: string; pos: string; kz: string; def: string }
const B: W[] = VOCAB_BANK_B.filter((x) => x[1] !== 'x').map(([en, pos, def, kz]) => ({ en, pos, kz, def }))
const bSet = new Set(B.map((w) => w.en))
const A: W[] = VOCAB_BANK.filter((x) => x[1] !== 'x' && !bSet.has(x[0]) && !/\s/.test(x[0])).map(([en, pos, kz]) => ({ en, pos, kz, def: '' }))

const parts = (s: string) => s.toLowerCase().split(/[\s,;()/—-]+/).filter((w) => w.length > 2)
const kzClash = (a: W, b: W) => {
  const x = new Set(parts(a.kz))
  return a.kz === b.kz || parts(b.kz).some((w) => x.has(w))
}
// Анықтамасы ұқсас сөздер бір сұрақта нұсқа болмасын
const SYN = [
  ['anxious', 'frightened', 'embarrassed', 'puzzled'], ['steal', 'rob'], ['cure', 'treatment', 'prescription', 'medicine'], ['journey', 'route', 'destination'],
  ['custom', 'tradition', 'heritage'], ['employee', 'colleague'], ['search', 'investigate', 'explore', 'observe', 'research'], ['proud', 'confident', 'delighted', 'grateful'],
  ['fit', 'healthy'], ['rubbish', 'resources', 'waste'], ['save', 'protect', 'support', 'rescue'], ['disappear', 'destroy', 'damage'], ['improve', 'increase', 'enhance', 'expand'],
  ['achieve', 'graduate'], ['evidence', 'prove'], ['cause', 'effect', 'consequence'], ['suspect', 'criminal'], ['citizen', 'neighbour'], ['reliable', 'responsible'],
  ['arrest', 'prevent'], ['fare', 'fine', 'tax', 'rent', 'wage', 'salary', 'debt'], ['stress', 'pain', 'headache'], ['persuade', 'convince', 'encourage'],
  ['reduce', 'decrease'], ['calm', 'relaxed', 'patient'], ['furious', 'jealous'], ['ancient', 'elderly'], ['humble', 'polite'], ['rare', 'temporary'],
  ['goods', 'product'], ['shelter', 'accommodation'], ['celebration', 'ceremony'], ['competitor', 'candidate'], ['coach', 'guide'], ['achievement', 'reward', 'trophy'],
  ['decision', 'solution', 'conclusion'], ['quantity', 'average'], ['borrow', 'loan'], ['refund', 'discount', 'bargain'], ['tiny', 'shallow', 'narrow'],
  ['fake', 'illegal'], ['wonder', 'curious'], ['shout', 'argue', 'complain'], ['storm', 'flood', 'disaster', 'earthquake', 'drought'], ['hide', 'escape'],
]
const defClash = (a: W, b: W) => SYN.some((g) => g.includes(a.en) && g.includes(b.en))

function distract(w: W, pool: W[], n: number, r: () => number, bad: (a: W, b: W) => boolean): W[] {
  const out: W[] = []
  for (const x of shuffle(pool.filter((x) => x.en !== w.en && x.pos === w.pos), r)) {
    if (out.length === n) break
    if (bad(w, x) || out.some((d) => bad(d, x) || d.kz === x.kz)) continue
    out.push(x)
  }
  return out
}

// Бір айналымда әр күні қордан жаңа сөздер (айналым біткен соң — жаңа ретпен)
function slice(bank: W[], per: number, day: string, tag: string): W[] {
  const n = Math.max(0, Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000))
  const perCycle = Math.floor(bank.length / per)
  const order = shuffle(bank, rng(`evening-${tag}-cycle-${Math.floor(n / perCycle)}`))
  const idx = n % perCycle
  return order.slice(idx * per, (idx + 1) * per)
}

export function eveningVocab(day: string) {
  const r = rng(`evening-day-${day}`)
  const bw = slice(B, 32, day, 'b')
  const aw = slice(A, 18, day, 'a')
  type Q = { text: string; ans: string; wrong: string[]; topic: string }
  const qs: Q[] = []
  const tr = (w: W, pool: W[], topic: string) =>
    qs.push({ text: w.en, ans: w.kz, wrong: distract(w, pool, 3, r, kzClash).map((d) => d.kz), topic })
  for (const w of shuffle([...aw.slice(0, 10).map((w) => [w, 'A2'] as const), ...bw.slice(0, 10).map((w) => [w, 'B1–B2'] as const)], r))
    tr(w[0], w[1] === 'A2' ? A : B, `${w[1]} · аударма`)
  for (const w of bw.slice(10, 25))
    qs.push({ text: `Which word means: “${w.def}”?`, ans: w.en, wrong: distract(w, B, 3, r, defClash).map((d) => d.en), topic: 'B1–B2 · анықтама' })
  for (const [w, lvl] of shuffle([...aw.slice(10, 18).map((w) => [w, 'A2'] as const), ...bw.slice(25, 32).map((w) => [w, 'B1–B2'] as const)], r))
    qs.push({ text: `«${w.kz}» — in English?`, ans: w.en, wrong: distract(w, lvl === 'A2' ? A : B, 3, r, kzClash).map((d) => d.en), topic: `${lvl} · қазақша → ағылшынша` })

  // Кілт: әріптер тең бөлінеді, бір әріп қатарынан үш рет келмейді
  const key: string[] = []
  const cnt: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 }
  const questions = qs.map((q) => {
    const o4 = shuffle(['A', 'B', 'C', 'D'], r).sort((a, b) => cnt[a] - cnt[b])
    const pick = o4.find((l) => !(key.length >= 2 && key[key.length - 1] === l && key[key.length - 2] === l)) ?? o4[0]
    key.push(pick)
    cnt[pick]++
    const opts = shuffle(q.wrong, r)
    opts.splice('ABCD'.indexOf(pick), 0, q.ans)
    return { text: q.text, options: opts, topic: q.topic }
  })
  return { questions, key }
}

export function eveningVocabExam(groupId: string, day: string): Exam {
  const { questions, key } = eveningVocab(day)
  return {
    id: eveningVocabId(groupId, day),
    group_id: groupId,
    month: day.slice(0, 7),
    title: `Evening English Vocabulary · ${dayLabel(day)}`,
    subjects: [{ id: 'english', name: `Evening Vocabulary · A2–B1–B2 · ${EVENING_OPEN}–${EVENING_CLOSE}`, short: 'Vocabulary', max: questions.length, questions: questions.length, options: 4, minutes: EVENING_MINUTES }],
    open_subjects: ['english'],
    answer_key: { english: key },
    questions: { english: questions },
    published: true,
    practice: false,
    standalone: true,
    opens_at: `${day}T${EVENING_OPEN}:00+05:00`,
  } as Exam
}
