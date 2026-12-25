// AtoC English: деңгей тесті (Vocabulary · Grammar · Reading · Sentences), қателермен жұмыс (аралықпен қайталау).
// Сұрақтың id-і бойынша серверде кез келген уақытта қайта тексеріледі — кілт клиентке берілмейді.
import { CEFR, type Cefr } from '../cefr'
import BANK_JSON from '../vocabCefrBank.json'
import { VOCAB_TOPICS } from '../vocabCefrTopics'
import { GRAMMAR_BANK } from './grammarBank'
import { READING_BANK } from './readingBank'
import SENT_JSON from './sentenceBank.json'
import { LISTENING_BANK } from './listeningBank'
import { COURSE_GRAMMAR, levelTopics, unitData } from './course'

export type Skill = 'vocab' | 'grammar' | 'reading' | 'listening' | 'sentence'
export const SKILLS: Skill[] = ['vocab', 'grammar', 'reading', 'listening', 'sentence']
/** Listening уақытша өшірулі: деңгей тестінде, сабақтарда және күнделікті жоспарда жоқ (қайта қосу — true) */
export const LISTENING_ON = false
export const ACTIVE_SKILLS: Skill[] = SKILLS.filter((s) => LISTENING_ON || s !== 'listening')
export const SKILL_NAMES: Record<Skill, string> = { vocab: 'Vocabulary', grammar: 'Grammar', reading: 'Reading', listening: 'Listening', sentence: 'Сөйлем құрау' }

/** Клиентке берілетін сұрақ (кілтсіз) */
/** Дағды (деңгей тестінің 4 бөлімі + күнделікті жаттығудағы Listening және Duolingo тапсырмалары) */
export type AnySkill = Skill | 'det'
type QBase = { id: string; level: Cefr; topic: string; prompt: string; hint?: string; /** Дауыстап оқылатын мәтін (Listening) */ say?: string; /** Диалог: сөйлеушілер екі дауыспен оқылады */ audio?: ['A' | 'B', string][] }
export type Q =
  | (QBase & { kind: 'mc'; skill: AnySkill; passage?: { title: string; text: string }; options: string[] })
  | (QBase & { kind: 'build'; skill: AnySkill; tiles: string[] })
  | (QBase & { kind: 'select'; skill: 'det'; words: string[] }) // Duolingo · Read and Select: шын сөздерді белгіле
  | (QBase & { kind: 'ctest'; skill: 'det'; parts: (string | { pre: string; n: number })[] }) // Duolingo · Complete the words
  | (QBase & { kind: 'type'; skill: AnySkill }) // Duolingo · Listen and Type: естігенін жаз

type W = [string, string, string]
const VB = BANK_JSON as Record<Cefr, W[][]>
const SB = SENT_JSON as Record<Cefr, [string, string, string][]>

const rnd = (r: () => number, n: number) => Math.floor(r() * n)
function shuffle<T>(a: T[], r: () => number = Math.random): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = rnd(r, i + 1)
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const parts = (s: string) => s.toLowerCase().split(/[\s,;()/—–-]+/).filter((w) => w.length > 2)
const clash = (a: W, b: W) => a[0].toLowerCase() === b[0].toLowerCase() || [...parts(b[1]), ...parts(b[2])].some((w) => new Set([...parts(a[1]), ...parts(a[2])]).has(w))
const vText = (w: W) => `${w[1]} — ${w[2]}`

/** Сөйлем құрауға жарамды сөйлемдер: 4–12 сөз, тырнақша, сызықша, жақшасыз */
const okSentence = (en: string) => {
  const n = en.split(/\s+/).length
  return n >= 4 && n <= 12 && !/["“”«»()—–;:]/.test(en)
}
const SENT_OK: Record<Cefr, number[]> = Object.fromEntries(CEFR.map((l) => [l, (SB[l] ?? []).map((s, i) => (okSentence(s[0]) ? i : -1)).filter((i) => i >= 0)])) as any

export const normSentence = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// ─── Сұрақ жасау ───
// Кириллицаны латынға (ұқсас сөздерді анықтау үшін): «спа» → «spa», «компьютер» → «komputer»
const TR: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sh', ы: 'y', э: 'e', ю: 'u', я: 'ya', ә: 'a', ғ: 'g', қ: 'k', ң: 'n', ө: 'o', ұ: 'u', ү: 'u', һ: 'h', і: 'i' }
const translit = (s: string) => s.toLowerCase().split('').map((c) => TR[c] ?? c).join('')
const skel = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '').replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1').replace(/c|q/g, 'k').replace(/w/g, 'v').replace(/ph/g, 'f')
/** Аудармасы ағылшын сөзіне ұқсас (халықаралық сөз) — деңгей тестінде алмаймыз, жауап оңай табылады */
export function isCognate(w: W): boolean {
  const en = skel(w[0])
  if (en.length < 2) return false
  return [w[1], w[2]].some((t) => t.split(/[,;—–()/]+/).some((x) => { const k = skel(translit(x.trim())); return k.length >= 2 && (k.startsWith(en.slice(0, 3)) || en.startsWith(k.slice(0, 3))) && Math.abs(k.length - en.length) <= 3 }))
}
const nonCog = (level: Cefr, t: number) => VB[level][t].map((w, i) => (isCognate(w) ? -1 : i)).filter((i) => i >= 0)

/** Кері бағыт: аудармасы берілген, ағылшын сөзін таңда (сол тақырып пен деңгейден ұқсас сөздер) */
function vocabRevQ(level: Cefr, t: number, i: number): Q {
  const w = VB[level][t][i]
  const pool = shuffle([...VB[level][t], ...shuffle(VB[level].flat()).slice(0, 40)])
  const ds: W[] = []
  for (const x of pool) {
    if (ds.length === 3) break
    if (!clash(w, x) && !ds.some((d) => clash(d, x))) ds.push(x)
  }
  return { kind: 'mc', id: `vr:${level}:${t}:${i}`, skill: 'vocab', level, topic: VOCAB_TOPICS[level][t][0], prompt: vText(w), hint: 'Ағылшынша қалай болады?', options: shuffle([w[0], ...ds.map((d) => d[0])]) }
}

function vocabQ(level: Cefr, t: number, i: number): Q {
  const w = VB[level][t][i]
  const pool = shuffle([...VB[level][t], ...shuffle(VB[level].flat()).slice(0, 40)])
  const ds: W[] = []
  for (const x of pool) {
    if (ds.length === 3) break
    if (!clash(w, x) && !ds.some((d) => clash(d, x))) ds.push(x)
  }
  return { kind: 'mc', id: `v:${level}:${t}:${i}`, skill: 'vocab', level, topic: VOCAB_TOPICS[level][t][0], prompt: w[0], hint: 'Аудармасын таңда', options: shuffle([vText(w), ...ds.map(vText)]) }
}
/** Grammar: деңгей тестінің банкі + бағдарлама сабақтарының сұрақтары */
const GRAMMAR_ALL = [...GRAMMAR_BANK, ...COURSE_GRAMMAR]
const gFind = (id: string) => GRAMMAR_ALL.find((x) => x.id === id)
function grammarQ(id: string): Q | null {
  const g = gFind(id)
  if (!g) return null
  return { kind: 'mc', id: `g:${g.id}`, skill: 'grammar', level: g.level, topic: g.topic, prompt: g.q, hint: 'Бос орынға дұрыс нұсқаны таңда', options: shuffle([...g.options]) }
}
function readingQ(tid: string, qi: number): Q | null {
  const t = READING_BANK.find((x) => x.id === tid)
  const q = t?.q[qi]
  if (!t || !q) return null
  return { kind: 'mc', id: `r:${tid}:${qi}`, skill: 'reading', level: t.level, topic: t.title, prompt: q[0], passage: { title: t.title, text: t.text }, options: shuffle(q.slice(1)) }
}
function sentenceQ(level: Cefr, i: number): Q | null {
  const s = SB[level]?.[i]
  if (!s) return null
  const tiles = s[0].replace(/[.!?]+$/, '').split(/\s+/)
  let sh = shuffle(tiles)
  for (let k = 0; k < 5 && sh.join(' ') === tiles.join(' '); k++) sh = shuffle(tiles)
  return { kind: 'build', id: `s:${level}:${i}`, skill: 'sentence', level, topic: s[2], prompt: s[1], hint: 'Сөздерді дұрыс ретпен қой', tiles: sh }
}

/** id бойынша сұрақты қайта жасау (қателермен жұмыс үшін) */
export function questionFor(id: string): Q | null {
  const [k, a, b, c] = id.split(':')
  if (k === 'v' && CEFR.includes(a as Cefr) && VB[a as Cefr]?.[+b]?.[+c]) return vocabQ(a as Cefr, +b, +c)
  if (k === 'vr' && CEFR.includes(a as Cefr) && VB[a as Cefr]?.[+b]?.[+c]) return vocabRevQ(a as Cefr, +b, +c)
  if (k === 'lv' && CEFR.includes(a as Cefr) && VB[a as Cefr]?.[+b]?.[+c]) return listenWordQ(a as Cefr, +b, +c)
  if (k === 'ls' && CEFR.includes(a as Cefr)) return listenSentQ(a as Cefr, +b)
  if (k === 'l') return dialogQ(a, +b)
  if (k === 'lt' && CEFR.includes(a as Cefr)) return listenTypeQ(a as Cefr, +b)
  if (k === 'g') return grammarQ(a)
  if (k === 'r') return readingQ(a, +b)
  if (k === 's' && CEFR.includes(a as Cefr)) return sentenceQ(a as Cefr, +b)
  if (k === 'cr' || k === 'cl') return courseQ(k, a, +b)
  return null
}

export type Check = { correct: boolean; right: string; option?: string; why?: string; skill: AnySkill; level: Cefr; topic: string }

/** Жауапты тексеру (mc — нұсқаның мәтіні, build — сөздер бос орынмен) */
export function check(id: string, answer: string): Check | null {
  const [k, a, b, c] = id.split(':')
  const ans = String(answer ?? '')
  if (k === 'v') {
    const w = VB[a as Cefr]?.[+b]?.[+c]
    if (!w) return null
    return { correct: ans === vText(w), right: `${w[0]} — ${vText(w)}`, option: vText(w), skill: 'vocab', level: a as Cefr, topic: VOCAB_TOPICS[a as Cefr][+b][0] }
  }
  if (k === 'vr' || k === 'lv') {
    const w = VB[a as Cefr]?.[+b]?.[+c]
    if (!w) return null
    const opt = k === 'vr' ? w[0] : vText(w)
    return { correct: ans === opt, right: `${w[0]} — ${vText(w)}`, option: opt, skill: k === 'vr' ? 'vocab' : 'listening', level: a as Cefr, topic: VOCAB_TOPICS[a as Cefr][+b][0] }
  }
  if (k === 'lt') {
    const s = SB[a as Cefr]?.[+b]
    if (!s) return null
    // Бір әріптік қате кешіріледі (сөздердің 90 %-ы дұрыс болса)
    const want = normSentence(s[0]).split(' ')
    const got = normSentence(ans).split(' ')
    const okW = want.filter((w, i) => got[i] === w).length
    return { correct: okW / want.length >= 0.9 && Math.abs(got.length - want.length) <= 1, right: s[0], why: s[1], skill: 'listening', level: a as Cefr, topic: 'Listen and Type' }
  }
  if (k === 'ls') {
    const s = SB[a as Cefr]?.[+b]
    if (!s) return null
    return { correct: normSentence(ans) === normSentence(s[0]), right: s[0], why: s[1], skill: 'listening', level: a as Cefr, topic: s[2] }
  }
  if (k === 'ds' || k === 'dc') return detCheck(id, ans)
  if (k === 'l') {
    const t = LISTENING_BANK.find((x) => x.id === a)
    const q = t?.q[+b]
    if (!t || !q) return null
    return { correct: ans === q[1], right: q[1], option: q[1], skill: 'listening', level: t.level, topic: t.title }
  }
  if (k === 'g') {
    const g = gFind(a)
    if (!g) return null
    const right = g.options[g.a]
    return { correct: ans === right, right: g.q.replace('___', right), option: right, why: g.why, skill: 'grammar', level: g.level, topic: g.topic }
  }
  if (k === 'r') {
    const t = READING_BANK.find((x) => x.id === a)
    const q = t?.q[+b]
    if (!t || !q) return null
    return { correct: ans === q[1], right: q[1], option: q[1], skill: 'reading', level: t.level, topic: t.title }
  }
  if (k === 's') {
    const s = SB[a as Cefr]?.[+b]
    if (!s) return null
    return { correct: normSentence(ans) === normSentence(s[0]), right: s[0], why: s[1], skill: 'sentence', level: a as Cefr, topic: s[2] }
  }
  if (k === 'cr' || k === 'cl') {
    const u = courseItem(k, a)
    const q = u?.part.q[+b]
    if (!u || !q) return null
    return { correct: ans === q[1], right: q[1], option: q[1], skill: k === 'cr' ? 'reading' : 'listening', level: u.level, topic: u.part.title }
  }
  return null
}

// ─── Бағдарлама сабағы ───
// cr:B1-3:0 — сабақтың Reading мәтінінің 0-сұрағы; cl:B1-3:1 — Listening диалогының 1-сұрағы
function courseItem(k: string, key: string) {
  const m = /^([ABC][12])-(\d{1,2})$/.exec(key)
  if (!m) return null
  const u = unitData(m[1] as Cefr, +m[2])
  if (!u) return null
  return { level: m[1] as Cefr, part: k === 'cr' ? { title: u.read.title, q: u.read.q, text: u.read.text } : { title: u.listen.title, q: u.listen.q, lines: u.listen.lines } }
}
function courseQ(k: 'cr' | 'cl', key: string, qi: number): Q | null {
  const u = courseItem(k, key)
  const q = u?.part.q[qi]
  if (!u || !q) return null
  const p = u.part as any
  return k === 'cr'
    ? { kind: 'mc', id: `cr:${key}:${qi}`, skill: 'reading', level: u.level, topic: p.title, prompt: q[0], passage: { title: p.title, text: p.text }, options: shuffle(q.slice(1)) }
    : { kind: 'mc', id: `cl:${key}:${qi}`, skill: 'listening', level: u.level, topic: p.title, prompt: q[0], hint: 'Диалогты тыңда', audio: p.lines, options: shuffle(q.slice(1)) }
}

/** Сабақтың жаттығулары: Grammar (тақырып бойынша) → Vocabulary → сөйлем құрау → Reading → Listening.
 *  C1–C2 (мазмұны әлі жоқ) — банктегі сұрақтар мен деңгейдің мәтіндері. */
export function lessonSet(level: Cefr, n: number): Q[] {
  const u = unitData(level, n)
  const topic = u?.topic ?? levelTopics(level)[n - 1]
  const gram = shuffle(GRAMMAR_ALL.filter((g) => g.level === level && g.topic === topic)).slice(0, 10).map((g) => grammarQ(g.id)!)
  // Сөздік: сабақтың екі тақырыбынан 4 + 4 сөз (бір бағытта аударма, екіншісінде ағылшын сөзі)
  const [t1, t2] = u?.vocab ?? [(2 * (n - 1)) % VB[level].length, (2 * (n - 1) + 1) % VB[level].length]
  const pick = (t: number, k: number) => shuffle(nonCog(level, t).length >= k ? nonCog(level, t) : VB[level][t].map((_, i) => i)).slice(0, k)
  const vocab = [...pick(t1, 4).map((i) => vocabQ(level, t1, i)), ...pick(t2, 4).map((i) => vocabRevQ(level, t2, i))]
  const sent = shuffle(SENT_OK[level]).slice(0, 3).map((k) => sentenceQ(level, k)!)
  let read: Q[]
  let listen: Q[]
  if (u) {
    const key = `${level}-${n}`
    read = u.read.q.map((_, i) => courseQ('cr', key, i)!)
    listen = u.listen.q.map((_, i) => courseQ('cl', key, i)!)
  } else {
    const texts = READING_BANK.filter((x) => x.level === level)
    const t = texts[(n - 1) % Math.max(1, texts.length)]
    read = t ? t.q.map((_, i) => readingQ(t.id, i)!) : []
    const ds = LISTENING_BANK.filter((x) => x.level === level)
    const d = ds[(n - 1) % Math.max(1, ds.length)]
    listen = d ? d.q.map((_, i) => dialogQ(d.id, i)!) : []
  }
  const ls = shuffle(SENT_OK[level]).slice(0, 2).map((k) => listenSentQ(level, k)!)
  return LISTENING_ON ? [...gram, ...vocab, ...sent, ...read, ...listen, ...ls] : [...gram, ...vocab, ...sent, ...read]
}

// ─── Деңгей тесті ───
/** Бір деңгейдің блогындағы сұрақ саны */
export const BLOCK_SIZE: Record<Skill, number> = { vocab: 8, grammar: 6, reading: 6, listening: 6, sentence: 3 }
export const BLOCK_PASS = 0.6
export const PLACEMENT_VERSION = 3
/** Блок өтті ме: таңдау сұрақтарында кездейсоқ табу түзетіледі (4 нұсқа: (дұрыс − қате/3) / барлығы ≥ 60 %).
 *  Мыс. 8 сұрақтан 6 дұрыс → 67 % (өтті), 5 дұрыс → 50 % (өтпеді). Сөйлем құрауда табу мүмкін емес — жай 60 %. */
export function blockPassed(b: Pick<Block, 'skill' | 'correct' | 'total'>): boolean {
  if (!b.total) return false
  const score = b.skill === 'sentence' ? b.correct / b.total : (b.correct - (b.total - b.correct) / 3) / b.total
  return score >= BLOCK_PASS - 1e-9
}

export function placementBlock(skill: Skill, level: Cefr): Q[] {
  if (skill === 'vocab') {
    // Халықаралық (ұқсас) сөздерсіз; жартысы ағылшын → аударма, жартысы аударма → ағылшын
    const ts = shuffle(VB[level].map((_, t) => t)).slice(0, BLOCK_SIZE.vocab)
    return ts.map((t, k) => {
      const ok = nonCog(level, t)
      const i = ok.length ? ok[rnd(Math.random, ok.length)] : rnd(Math.random, VB[level][t].length)
      return k % 2 ? vocabRevQ(level, t, i) : vocabQ(level, t, i)
    })
  }
  if (skill === 'grammar') {
    return shuffle(GRAMMAR_BANK.filter((g) => g.level === level)).slice(0, BLOCK_SIZE.grammar).map((g) => grammarQ(g.id)!)
  }
  if (skill === 'listening') return LISTENING_BANK.filter((x) => x.level === level).flatMap((t) => t.q.map((_, i) => dialogQ(t.id, i)!))
  if (skill === 'reading') {
    // Әр деңгейде 4 мәтін бар — кездейсоқ 2-уі (6 сұрақ)
    return shuffle(READING_BANK.filter((x) => x.level === level)).slice(0, 2).flatMap((t) => t.q.map((_, i) => readingQ(t.id, i)!))
  }
  return shuffle(SENT_OK[level]).slice(0, BLOCK_SIZE.sentence).map((i) => sentenceQ(level, i)!)
}

export type Block = { skill: Skill; level: Cefr; correct: number; total: number; wrong: string[]; at: string }
export type SkillResult = { level: Cefr | null; label: string; correct: number; total: number }
export type PlacementResult = { v?: number; overall: Cefr; label: string; skills: Record<Skill, SkillResult>; weak: { skill: Skill; topic: string; level: Cefr }[] }

/** Бөлімнің келесі блогы: блок өтпесе (60 %-дан төмен) немесе C2 біткенде — бөлім аяқталады */
export function nextStep(blocks: Block[]): { skill: Skill; level: Cefr } | null {
  for (const sk of ACTIVE_SKILLS) {
    const mine = blocks.filter((b) => b.skill === sk)
    if (!mine.length) return { skill: sk, level: 'A1' }
    const last = mine[mine.length - 1]
    const passed = blockPassed(last)
    const idx = CEFR.indexOf(last.level)
    if (passed && idx < CEFR.length - 1) return { skill: sk, level: CEFR[idx + 1] }
  }
  return null
}

export function placementResult(blocks: Block[], weakTopics: { skill: Skill; topic: string; level: Cefr }[] = []): PlacementResult {
  const skills = {} as Record<Skill, SkillResult>
  const idx: number[] = []
  for (const sk of ACTIVE_SKILLS) {
    const mine = blocks.filter((b) => b.skill === sk)
    let lvl: Cefr | null = null
    for (const b of mine) if (blockPassed(b)) lvl = b.level
    if (!mine.length) continue // ескі нұсқадағы тестте бұл бөлім болмаған
    const correct = mine.reduce((a, b) => a + b.correct, 0)
    const total = mine.reduce((a, b) => a + b.total, 0)
    skills[sk] = { level: lvl, label: lvl ?? 'A1-ден төмен', correct, total }
    idx.push(lvl ? CEFR.indexOf(lvl) : -1)
  }
  // Жалпы деңгей — төрт дағдының орташасы (төмен жаққа дөңгелектенеді)
  const avg = idx.reduce((a, b) => a + b, 0) / idx.length
  const o = Math.max(0, Math.floor(avg + 1e-9))
  const overall = CEFR[Math.min(o, CEFR.length - 1)]
  return { v: PLACEMENT_VERSION, overall, label: avg < 0 ? 'A1-ден төмен' : overall, skills, weak: weakTopics.slice(0, 8) }
}

// ─── Аралықпен қайталау ───
export const SRS_DAYS = [1, 3, 7] // қате → ертең; дұрыс → 3 күннен соң; тағы дұрыс → 7 күннен соң; тағы дұрыс → меңгерілді
export type SrsRow = { box: number; due: string; mastered: boolean }
const addDays = (day: string, n: number) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)

/** Қайталауда жауап бергеннен кейінгі күй */
export function srsAfter(prev: SrsRow | null, correct: boolean, today: string): SrsRow {
  if (!correct) return { box: 0, due: addDays(today, SRS_DAYS[0]), mastered: false }
  const box = (prev?.box ?? 0) + 1
  if (box >= SRS_DAYS.length) return { box, due: today, mastered: true }
  return { box, due: addDays(today, SRS_DAYS[box]), mastered: false }
}

// ─── Күнделікті жаттығу (жоспардағы «Drill») ───
export type DrillSkill = 'vocab' | 'grammar' | 'sentence' | 'listening' | 'det'
export const DRILL_SIZE: Record<DrillSkill, number> = { vocab: 10, grammar: 8, sentence: 5, listening: 8, det: 6 }

/** Оқушының деңгейіндегі жаттығу: grammar — өз деңгейі мен келесі деңгей аралас, vocab — өз деңгейінің әр тақырыбынан */
export function drillSet(skill: DrillSkill, level: Cefr): Q[] {
  const i = CEFR.indexOf(level)
  const next = CEFR[Math.min(5, i + 1)]
  if (skill === 'grammar') {
    const pool = shuffle(GRAMMAR_ALL.filter((g) => g.level === level))
      .slice(0, 5)
      .concat(shuffle(GRAMMAR_ALL.filter((g) => g.level === next && next !== level)).slice(0, 3))
    return shuffle(pool.length >= DRILL_SIZE.grammar ? pool : shuffle(GRAMMAR_BANK.filter((g) => g.level === level))).slice(0, DRILL_SIZE.grammar).map((g) => grammarQ(g.id)!)
  }
  if (skill === 'vocab') {
    const ts = shuffle(VB[level].map((_, t) => t)).slice(0, DRILL_SIZE.vocab)
    return ts.map((t) => vocabQ(level, t, rnd(Math.random, VB[level][t].length)))
  }
  if (skill === 'listening') {
    // Диалог (3 сұрақ) + 3 сөз (естіп, аудармасын таңда) + 2 сөйлем (естіп, сөздерден құра)
    const d = shuffle(LISTENING_BANK.filter((x) => x.level === level))[0]
    const dq = d ? d.q.map((_, i) => dialogQ(d.id, i)!) : []
    const ts = shuffle(VB[level].map((_, t) => t)).slice(0, 3)
    const words = ts.map((t) => listenWordQ(level, t, rnd(Math.random, VB[level][t].length)))
    const sents = shuffle(SENT_OK[level]).slice(0, 2).map((k) => listenSentQ(level, k)!)
    return [...dq, ...words, ...sents]
  }
  if (skill === 'det') return detSet(level)
  return shuffle(SENT_OK[level]).slice(0, DRILL_SIZE.sentence).map((k) => sentenceQ(level, k)!)
}

// ─── Listening (браузер дауыстап оқиды) ───
function dialogQ(tid: string, qi: number): Q | null {
  const t = LISTENING_BANK.find((x) => x.id === tid)
  const q = t?.q[qi]
  if (!t || !q) return null
  return { kind: 'mc', id: `l:${tid}:${qi}`, skill: 'listening', level: t.level, topic: t.title, prompt: q[0], hint: t.lines.length > 1 ? 'Диалогты тыңда' : 'Тыңда', audio: t.lines, options: shuffle(q.slice(1)) }
}
function listenWordQ(level: Cefr, t: number, i: number): Q {
  const q = vocabQ(level, t, i) as Extract<Q, { kind: 'mc' }>
  return { ...q, id: `lv:${level}:${t}:${i}`, skill: 'listening', prompt: '🔊 Тыңда', say: VB[level][t][i][0], hint: 'Естіген сөздің аудармасын таңда' }
}
function listenTypeQ(level: Cefr, i: number): Q | null {
  const s = SB[level]?.[i]
  if (!s) return null
  return { kind: 'type', id: `lt:${level}:${i}`, skill: 'listening', level, topic: 'Listen and Type', prompt: '🔊 Тыңда да, естігеніңді жаз', hint: 'Duolingo · Listen and Type', say: s[0] }
}
/** Duolingo mock үшін: деңгейдегі кездейсоқ сұрақтар */
export const detPick = {
  select: (level: Cefr) => selectQ(level, Math.random().toString(36).slice(2, 8)),
  ctest: (level: Cefr) => shuffle(SENT_OK[level]).map((k) => ctestQ(level, k)).find((q) => !!q)!,
  listenType: (level: Cefr) => listenTypeQ(level, shuffle(SENT_OK[level])[0])!,
  reading: (level: Cefr) => {
    const t = shuffle(READING_BANK.filter((x) => x.level === level))[0]
    return t.q.map((_, i) => readingQ(t.id, i)!)
  },
  dialog: (level: Cefr) => {
    const t = shuffle(LISTENING_BANK.filter((x) => x.level === level))[0]
    return t.q.map((_, i) => dialogQ(t.id, i)!)
  },
}
function listenSentQ(level: Cefr, i: number): Q | null {
  const q = sentenceQ(level, i) as Extract<Q, { kind: 'build' }> | null
  const s = SB[level]?.[i]
  if (!q || !s) return null
  return { ...q, id: `ls:${level}:${i}`, skill: 'listening', prompt: '🔊 Тыңда да, сөйлемді құра', say: s[0], hint: 'Естігеніңді сөздерден құрастыр' }
}

// ─── Duolingo English Test форматы ───
const ALL_WORDS = new Set(CEFR.flatMap((l) => VB[l].flat().map((w) => w[0].toLowerCase())))
const seeded = (seed: string) => {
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
/** Шын сөзге ұқсас, бірақ жоқ сөз (бір әріпті ауыстыру/алмастыру) */
function fakeWord(real: string, r: () => number): string | null {
  const V = 'aeiou'
  const C = 'bcdfglmnprstv'
  for (let k = 0; k < 20; k++) {
    const a = real.split('')
    const p = 1 + rnd(r, Math.max(1, a.length - 1))
    if (r() < 0.5 && p < a.length - 1) [a[p], a[p + 1]] = [a[p + 1], a[p]]
    else a[p] = (V.includes(a[p]) ? V : C)[rnd(r, 5)]
    const f = a.join('')
    if (f !== real && !ALL_WORDS.has(f) && !/(.)\1\1/.test(f)) return f
  }
  return null
}
const singleWords = (level: Cefr) => VB[level].flat().map((w) => w[0]).filter((w) => /^[a-z]{4,10}$/.test(w))
function selectQ(level: Cefr, seed: string): Q {
  const r = seeded(`ds-${level}-${seed}`)
  const pool = shuffle(singleWords(level), r)
  const real = pool.slice(0, 7)
  const fake = pool.slice(7, 30).map((w) => fakeWord(w, r)).filter((x): x is string => !!x).slice(0, 5)
  return { kind: 'select', id: `ds:${level}:${seed}`, skill: 'det', level, topic: 'Read and Select', prompt: 'Шын ағылшын сөздерін белгіле', hint: 'Duolingo · Read and Select', words: shuffle([...real, ...fake], r) }
}
/** Complete the words: әр екінші ұзын сөздің екінші жартысы жасырылады */
function ctestParts(en: string) {
  const words = en.split(/\s+/)
  let gaps = 0
  return words.map((w, i) => {
    // Апостроф пен сызықшасы бар сөздер (couldn't, check-up) жасырылмайды
    const m = w.match(/^([A-Za-z]+)([.,!?;:]?)$/)
    if (i % 2 === 1 && m && m[1].length >= 4 && gaps < 4) {
      gaps++
      const keep = Math.ceil(m[1].length / 2)
      return { pre: m[1].slice(0, keep), n: m[1].length - keep, rest: m[1].slice(keep), tail: m[2] }
    }
    return w
  })
}
function ctestQ(level: Cefr, i: number): Q | null {
  const s = SB[level]?.[i]
  if (!s) return null
  const parts = ctestParts(s[0])
  if (!parts.some((p) => typeof p !== 'string')) return null
  const out: (string | { pre: string; n: number })[] = []
  for (const p of parts) {
    if (typeof p === 'string') out.push(p)
    else {
      out.push({ pre: p.pre, n: p.n })
      if (p.tail) out.push(p.tail)
    }
  }
  return { kind: 'ctest', id: `dc:${level}:${i}`, skill: 'det', level, topic: 'Complete the Words', prompt: s[1], hint: 'Duolingo · сөздердің жетпейтін әріптерін жаз', parts: out }
}
function detSet(level: Cefr): Q[] {
  const seed = Date.now().toString(36)
  const cs = shuffle(SENT_OK[level]).map((k) => ctestQ(level, k)).filter((q): q is Q => !!q).slice(0, DRILL_SIZE.det - 2)
  return [selectQ(level, seed), ...cs.slice(0, 2), selectQ(level, seed + 'b'), ...cs.slice(2)]
}
/** Тест үшін: Complete the Words тапсырмасының дұрыс әріптері */
export function ctestKey(id: string): string {
  const [, a, b] = id.split(':')
  const s = SB[a as Cefr]?.[+b]
  return s ? ctestParts(s[0]).filter((p): p is Exclude<ReturnType<typeof ctestParts>[number], string> => typeof p !== 'string').map((p) => p.rest).join('|') : ''
}
function detCheck(id: string, ans: string): Check | null {
  const [k, a, b] = id.split(':')
  const level = a as Cefr
  if (!CEFR.includes(level)) return null
  if (k === 'ds') {
    const q = selectQ(level, b) as Extract<Q, { kind: 'select' }>
    const real = q.words.filter((w) => ALL_WORDS.has(w.toLowerCase()))
    const picked = new Set(ans.split(',').map((x) => x.trim()).filter(Boolean))
    const errors = q.words.filter((w) => picked.has(w) !== real.includes(w)).length
    return { correct: errors <= 1, right: real.join(', '), option: real.join(','), why: errors ? `Қате саны: ${errors}. Шын сөздер: ${real.join(', ')}` : undefined, skill: 'det', level, topic: 'Read and Select' }
  }
  const s = SB[level]?.[+b]
  if (!s) return null
  const rests = ctestParts(s[0]).filter((p): p is Exclude<ReturnType<typeof ctestParts>[number], string> => typeof p !== 'string').map((p) => p.rest.toLowerCase())
  const given = ans.split('|').map((x) => x.trim().toLowerCase())
  const okN = rests.filter((r, i) => given[i] === r).length
  return { correct: okN === rests.length, right: s[0], why: `${okN}/${rests.length} сөз дұрыс`, skill: 'det', level, topic: 'Complete the Words' }
}
