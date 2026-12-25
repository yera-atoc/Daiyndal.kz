// «Vocabulary»: оқушы өзі деңгей → тақырып → сөз санын таңдап тест жасайды,
// күн сайын өз деңгейінде 20 сөздік «Daily Vocabulary» тапсырады, деңгейі өседі, лигада рейтинг бар.
// Таза функциялар — серверде де, клиентте де, тестте де қолданылады.
import { CEFR, type Cefr } from './cefr'

export const DAILY_LV_SIZE = 20
export const PICK_COUNTS = [10, 20, 30, 40, 50] as const
export const PICK_MAX_PER_DAY = 15 // бір күнде өзі жасайтын тест саны
export const PROMOTE_PASS = 0.85 // күнделікті тесттің 85 %-ы (20-дан 17) — «өтті»
export const PROMOTE_NEED = 7 // деңгейде 7 рет өтсе — келесі деңгей
/** Рейтинг ұпайы: дұрыс сөз × деңгей коэффициенті */
export const LEVEL_WEIGHT: Record<Cefr, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 }
export const PICK_DAY_CAP = 100 // өз тесттерінен күніне ең көбі осынша ұпай

export type League = '4-6' | '8-11'
export const LEAGUES: Record<League, { title: string; groups: string[]; base: Cefr }> = {
  '4-6': { title: '4–6 сыныптар', groups: ['eng4', 'eng4b', 'g4t3', 'eng5e', 'eng5g3', 'nzm5', 'nzm'], base: 'A1' },
  '8-11': { title: '8–11 сынып · ересектер', groups: ['preielts810', 'eng9', 'eng11', 'preielts1', 'adults'], base: 'A2' },
}
export function leagueOf(groupId: string | null | undefined): League | null {
  for (const k of Object.keys(LEAGUES) as League[]) if (LEAGUES[k].groups.includes(groupId ?? '')) return k
  return null
}
export const vocabLevelEnabled = (groupId: string | null | undefined) => leagueOf(groupId) !== null

/** Оқушының қысқа белгісі (id-дің алғашқы 8 таңбасы) */
export const sidOf = (studentId: string) => studentId.replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase()

export const lvdayId = (groupId: string, level: Cefr, day: string, sid: string) => `${groupId}_lvday-${level}-${day}-${sid}`
export const vpickId = (groupId: string, level: Cefr, topic: number, count: number, sid: string, stamp: string) =>
  `${groupId}_vpick-${level}-${topic}-${count}-${sid}-${stamp}`

const LV = '(A1|A2|B1|B2|C1|C2)'
const LVDAY_RE = new RegExp(`_lvday-${LV}-(\\d{4}-\\d{2}-\\d{2})-([a-z0-9]+)$`)
const VPICK_RE = new RegExp(`_vpick-${LV}-(\\d+)-(\\d+)-([a-z0-9]+)-([a-z0-9]+)$`)
export const isLvdayId = (id: string) => LVDAY_RE.test(id)
export const isVpickId = (id: string) => VPICK_RE.test(id)
export const isLevelVocabId = (id: string) => isLvdayId(id) || isVpickId(id)

export function parseLvday(id: string): { level: Cefr; day: string; sid: string } | null {
  const m = id.match(LVDAY_RE)
  return m ? { level: m[1] as Cefr, day: m[2], sid: m[3] } : null
}
export function parseVpick(id: string): { level: Cefr; topic: number; count: number; sid: string } | null {
  const m = id.match(VPICK_RE)
  return m ? { level: m[1] as Cefr, topic: +m[2], count: +m[3], sid: m[4] } : null
}

/** Бір сөзге ~12 секунд */
export const vocabMinutes = (n: number) => Math.max(2, Math.ceil(n / 5))

/** Күнделікті тест нәтижесі: деңгей бойынша дұрыс/барлығы, тапсырған күні */
export type DayResult = { level: Cefr; day: string; correct: number; total: number }

export type LevelState = {
  level: Cefr
  /** Деңгей тестінен (немесе топтың бастапқы деңгейі) */
  base: Cefr
  fromTest: boolean
  /** Қазіргі деңгейде неше рет 85 %-дан өтті */
  passes: number
  need: number
  /** Ең жоғарғы деңгей (C2) — бұдан әрі өспейді */
  top: boolean
}

/** Деңгей: деңгей тестінің нәтижесінен бастаймыз, күнделікті тестте 7 рет 85 %+ болса — келесі деңгей */
export function levelState(base: Cefr, fromTest: boolean, days: DayResult[]): LevelState {
  let i = CEFR.indexOf(base)
  const sorted = [...days].sort((a, b) => a.day.localeCompare(b.day))
  let passes = 0
  for (const d of sorted) {
    if (d.level !== CEFR[i] || !d.total) continue
    if (d.correct / d.total >= PROMOTE_PASS) passes++
    if (passes >= PROMOTE_NEED && i < CEFR.length - 1) {
      i++
      passes = 0
    }
  }
  const top = i === CEFR.length - 1
  return { level: CEFR[i], base, fromTest, passes: top ? Math.min(passes, PROMOTE_NEED) : passes, need: PROMOTE_NEED, top }
}

/** Бір тапсырманың рейтинг ұпайы. Өз тесттері — жартысы. */
export function rawPoints(kind: 'day' | 'pick', level: Cefr, correct: number): number {
  const p = correct * LEVEL_WEIGHT[level]
  return kind === 'day' ? p : Math.floor(p / 2)
}

export type ScoreItem = { student: string; kind: 'day' | 'pick'; level: Cefr; day: string; correct: number; total: number }

/** Оқушылардың ай бойынша ұпайы: күнделікті тест (тек өз күні тапсырылса) + өз тесттері (күніне ең көбі 100) */
export function leaguePoints(items: ScoreItem[]): Map<string, { points: number; days: number; words: number }> {
  const out = new Map<string, { points: number; days: number; words: number }>()
  const pickDay = new Map<string, number>()
  for (const it of items) {
    const row = out.get(it.student) ?? { points: 0, days: 0, words: 0 }
    let p = rawPoints(it.kind, it.level, it.correct)
    if (it.kind === 'pick') {
      const k = `${it.student}|${it.day}`
      const used = pickDay.get(k) ?? 0
      p = Math.max(0, Math.min(p, PICK_DAY_CAP - used))
      pickDay.set(k, used + p)
    } else row.days++
    row.points += p
    row.words += it.correct
    out.set(it.student, row)
  }
  return out
}

/** Қатарынан неше күн күнделікті тест тапсырды (бүгін немесе кеше аяқталатын тізбек) */
export function dayStreak(days: string[], today: string): number {
  const set = new Set(days)
  const step = (d: string, k: number) => new Date(Date.parse(d + 'T00:00:00Z') + k * 86400000).toISOString().slice(0, 10)
  let cur = set.has(today) ? today : step(today, -1)
  let n = 0
  while (set.has(cur)) {
    n++
    cur = step(cur, -1)
  }
  return n
}
