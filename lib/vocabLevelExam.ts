// Сөздік тесттерін құрастыру (тек серверде: сөз қоры үлкен — 12 000 сөз, A1–C2 × 25 тақырып × 80 сөз)
// Сұрақ: ағылшын сөзі → дұрыс аударма «қазақша — орысша», 4 нұсқа. Қате нұсқалар — сол деңгейден, мүмкіндігінше сол тақырыптан.
import type { Exam } from './bilimTest'
import type { Cefr } from './cefr'
import BANK_JSON from './vocabCefrBank.json'
import { VOCAB_TOPICS } from './vocabCefrTopics'
import { dayLabel } from './vocabDaily'
import { DAILY_LV_SIZE, lvdayId, vocabMinutes, vpickId } from './vocabLevel'

type W = [string, string, string] // [ағылшынша, қазақша, орысша]
const BANK = BANK_JSON as Record<Cefr, W[][]>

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
const parts = (s: string) => s.toLowerCase().split(/[\s,;()/—–-]+/).filter((w) => w.length > 2)
// Нұсқалардың аудармасында ортақ сөз болмасын (екі дұрыс жауап шықпауы үшін)
const clash = (a: W, b: W) => {
  if (a[0].toLowerCase() === b[0].toLowerCase()) return true
  const x = new Set([...parts(a[1]), ...parts(a[2])])
  return [...parts(b[1]), ...parts(b[2])].some((w) => x.has(w))
}

function balancedKey(len: number, r: () => number): string[] {
  const key: string[] = []
  const cnt: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 }
  for (let i = 0; i < len; i++) {
    const o = shuffle(['A', 'B', 'C', 'D'], r).sort((a, b) => cnt[a] - cnt[b])
    const pick = o.find((l) => !(key.length >= 2 && key[key.length - 1] === l && key[key.length - 2] === l)) ?? o[0]
    key.push(pick)
    cnt[pick]++
  }
  return key
}

type Item = { w: W; t: number } // t — тақырып нөмірі (0-ден)
const allOf = (level: Cefr): Item[] => BANK[level].flatMap((ws, t) => ws.map((w) => ({ w, t })))

function makeQuestions(level: Cefr, items: Item[], seed: string) {
  const r = rng(seed)
  const all = allOf(level)
  const key = balancedKey(items.length, r)
  const questions = items.map(({ w, t }, i) => {
    const same = shuffle(BANK[level][t].map((x) => ({ w: x, t })), r)
    const other = shuffle(all, r).slice(0, 60)
    const ds: W[] = []
    for (const x of [...same, ...other]) {
      if (ds.length === 3) break
      if (!clash(w, x.w) && !ds.some((d) => clash(d, x.w))) ds.push(x.w)
    }
    const opts = ds.map((d) => `${d[1]} — ${d[2]}`)
    opts.splice('ABCD'.indexOf(key[i]), 0, `${w[1]} — ${w[2]}`)
    return { text: w[0], options: opts, topic: `${level} · ${VOCAB_TOPICS[level][t][0]}` }
  })
  return { questions, key }
}

const START = Date.UTC(2026, 11, 23) // 2026-12-23 — Daily Vocabulary 1-күні

/** Оқушының бүгінгі 20 сөзі: өз деңгейінің сөздері жеке ретпен, деңгей қоры біткенше қайталанбайды */
export function dailyLevelExam(groupId: string, sid: string, name: string, level: Cefr, day: string): Exam {
  const all = allOf(level)
  const n = Math.max(0, Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000))
  const per = Math.floor(all.length / DAILY_LV_SIZE)
  const order = shuffle(all, rng(`lv-${sid}-${level}-c${Math.floor(n / per)}`))
  const today = order.slice((n % per) * DAILY_LV_SIZE, (n % per + 1) * DAILY_LV_SIZE)
  const { questions, key } = makeQuestions(level, today, `lvday-${sid}-${day}`)
  return {
    id: lvdayId(groupId, level, day, sid),
    group_id: groupId,
    month: day.slice(0, 7),
    title: `Daily Vocabulary · ${level} · ${dayLabel(day)}`,
    subjects: [{ id: 'english', name: `Daily Vocabulary · ${level} · ${DAILY_LV_SIZE} сөз`, short: 'Vocabulary', max: DAILY_LV_SIZE, questions: questions.length, options: 4, minutes: vocabMinutes(questions.length), only: [name] }],
    open_subjects: ['english'],
    answer_key: { english: key },
    questions: { english: questions },
    published: false,
    practice: true,
  } as Exam
}

/** Оқушы өзі таңдаған тест: деңгей, тақырып (1–25; 0 — барлық тақырып), сөз саны */
export function pickExam(groupId: string, sid: string, name: string, level: Cefr, topic: number, count: number, now = Date.now()): Exam {
  const stamp = now.toString(36)
  const r = rng(`pick-${sid}-${stamp}`)
  const pool = topic > 0 ? BANK[level][topic - 1].map((w) => ({ w, t: topic - 1 })) : allOf(level)
  const items = shuffle(pool, r).slice(0, Math.min(count, pool.length))
  const { questions, key } = makeQuestions(level, items, `pick-q-${sid}-${stamp}`)
  const tname = topic > 0 ? VOCAB_TOPICS[level][topic - 1][0] : 'Барлық тақырып'
  const day = new Date(now + 5 * 3600e3).toISOString().slice(0, 10)
  return {
    id: vpickId(groupId, level, topic, items.length, sid, stamp),
    group_id: groupId,
    month: day.slice(0, 7),
    title: `Сөздік · ${level} · ${tname}`,
    subjects: [{ id: 'english', name: `${level} · ${tname} · ${items.length} сөз`, short: 'Vocabulary', max: items.length, questions: items.length, options: 4, minutes: vocabMinutes(items.length), only: [name] }],
    open_subjects: ['english'],
    answer_key: { english: key },
    questions: { english: questions },
    published: false,
    practice: true,
  } as Exam
}
