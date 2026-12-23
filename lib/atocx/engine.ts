// AtoC English: деңгей тесті (Vocabulary · Grammar · Reading · Sentences), қателермен жұмыс (аралықпен қайталау).
// Сұрақтың id-і бойынша серверде кез келген уақытта қайта тексеріледі — кілт клиентке берілмейді.
import { CEFR, type Cefr } from '../cefr'
import BANK_JSON from '../vocabCefrBank.json'
import { VOCAB_TOPICS } from '../vocabCefrTopics'
import { GRAMMAR_BANK } from './grammarBank'
import { READING_BANK } from './readingBank'
import SENT_JSON from './sentenceBank.json'

export type Skill = 'vocab' | 'grammar' | 'reading' | 'sentence'
export const SKILLS: Skill[] = ['vocab', 'grammar', 'reading', 'sentence']
export const SKILL_NAMES: Record<Skill, string> = { vocab: 'Vocabulary', grammar: 'Grammar', reading: 'Reading', sentence: 'Сөйлем құрау' }

/** Клиентке берілетін сұрақ (кілтсіз) */
export type Q =
  | { kind: 'mc'; id: string; skill: Skill; level: Cefr; topic: string; prompt: string; hint?: string; passage?: { title: string; text: string }; options: string[] }
  | { kind: 'build'; id: string; skill: 'sentence'; level: Cefr; topic: string; prompt: string; hint?: string; tiles: string[] }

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
function grammarQ(id: string): Q | null {
  const g = GRAMMAR_BANK.find((x) => x.id === id)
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
  if (k === 'g') return grammarQ(a)
  if (k === 'r') return readingQ(a, +b)
  if (k === 's' && CEFR.includes(a as Cefr)) return sentenceQ(a as Cefr, +b)
  return null
}

export type Check = { correct: boolean; right: string; option?: string; why?: string; skill: Skill; level: Cefr; topic: string }

/** Жауапты тексеру (mc — нұсқаның мәтіні, build — сөздер бос орынмен) */
export function check(id: string, answer: string): Check | null {
  const [k, a, b, c] = id.split(':')
  const ans = String(answer ?? '')
  if (k === 'v') {
    const w = VB[a as Cefr]?.[+b]?.[+c]
    if (!w) return null
    return { correct: ans === vText(w), right: `${w[0]} — ${vText(w)}`, option: vText(w), skill: 'vocab', level: a as Cefr, topic: VOCAB_TOPICS[a as Cefr][+b][0] }
  }
  if (k === 'g') {
    const g = GRAMMAR_BANK.find((x) => x.id === a)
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
  return null
}

// ─── Деңгей тесті ───
/** Бір деңгейдің блогындағы сұрақ саны */
export const BLOCK_SIZE: Record<Skill, number> = { vocab: 6, grammar: 4, reading: 3, sentence: 3 }
export const BLOCK_PASS = 0.6

export function placementBlock(skill: Skill, level: Cefr): Q[] {
  if (skill === 'vocab') {
    const ts = shuffle(VB[level].map((_, t) => t)).slice(0, BLOCK_SIZE.vocab)
    return ts.map((t) => vocabQ(level, t, rnd(Math.random, VB[level][t].length)))
  }
  if (skill === 'grammar') {
    return shuffle(GRAMMAR_BANK.filter((g) => g.level === level)).slice(0, BLOCK_SIZE.grammar).map((g) => grammarQ(g.id)!)
  }
  if (skill === 'reading') {
    const t = READING_BANK.find((x) => x.level === level)
    return t ? t.q.map((_, i) => readingQ(t.id, i)!) : []
  }
  return shuffle(SENT_OK[level]).slice(0, BLOCK_SIZE.sentence).map((i) => sentenceQ(level, i)!)
}

export type Block = { skill: Skill; level: Cefr; correct: number; total: number; wrong: string[]; at: string }
export type SkillResult = { level: Cefr | null; label: string; correct: number; total: number }
export type PlacementResult = { overall: Cefr; label: string; skills: Record<Skill, SkillResult>; weak: { skill: Skill; topic: string; level: Cefr }[] }

/** Бөлімнің келесі блогы: блок өтпесе (60 %-дан төмен) немесе C2 біткенде — бөлім аяқталады */
export function nextStep(blocks: Block[]): { skill: Skill; level: Cefr } | null {
  for (const sk of SKILLS) {
    const mine = blocks.filter((b) => b.skill === sk)
    if (!mine.length) return { skill: sk, level: 'A1' }
    const last = mine[mine.length - 1]
    const passed = last.total > 0 && last.correct / last.total >= BLOCK_PASS
    const idx = CEFR.indexOf(last.level)
    if (passed && idx < CEFR.length - 1) return { skill: sk, level: CEFR[idx + 1] }
  }
  return null
}

export function placementResult(blocks: Block[], weakTopics: { skill: Skill; topic: string; level: Cefr }[] = []): PlacementResult {
  const skills = {} as Record<Skill, SkillResult>
  const idx: number[] = []
  for (const sk of SKILLS) {
    const mine = blocks.filter((b) => b.skill === sk)
    let lvl: Cefr | null = null
    for (const b of mine) if (b.total && b.correct / b.total >= BLOCK_PASS) lvl = b.level
    const correct = mine.reduce((a, b) => a + b.correct, 0)
    const total = mine.reduce((a, b) => a + b.total, 0)
    skills[sk] = { level: lvl, label: lvl ?? 'A1-ден төмен', correct, total }
    idx.push(lvl ? CEFR.indexOf(lvl) : -1)
  }
  // Жалпы деңгей — төрт дағдының орташасы (төмен жаққа дөңгелектенеді)
  const avg = idx.reduce((a, b) => a + b, 0) / idx.length
  const o = Math.max(0, Math.floor(avg + 1e-9))
  const overall = CEFR[Math.min(o, CEFR.length - 1)]
  return { overall, label: avg < 0 ? 'A1-ден төмен' : overall, skills, weak: weakTopics.slice(0, 8) }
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
export type DrillSkill = 'vocab' | 'grammar' | 'sentence'
export const DRILL_SIZE: Record<DrillSkill, number> = { vocab: 10, grammar: 8, sentence: 5 }

/** Оқушының деңгейіндегі жаттығу: grammar — өз деңгейі мен келесі деңгей аралас, vocab — өз деңгейінің әр тақырыбынан */
export function drillSet(skill: DrillSkill, level: Cefr): Q[] {
  const i = CEFR.indexOf(level)
  const next = CEFR[Math.min(5, i + 1)]
  if (skill === 'grammar') {
    const pool = shuffle(GRAMMAR_BANK.filter((g) => g.level === level))
      .slice(0, 5)
      .concat(shuffle(GRAMMAR_BANK.filter((g) => g.level === next && next !== level)).slice(0, 3))
    return shuffle(pool.length >= DRILL_SIZE.grammar ? pool : shuffle(GRAMMAR_BANK.filter((g) => g.level === level))).slice(0, DRILL_SIZE.grammar).map((g) => grammarQ(g.id)!)
  }
  if (skill === 'vocab') {
    const ts = shuffle(VB[level].map((_, t) => t)).slice(0, DRILL_SIZE.vocab)
    return ts.map((t) => vocabQ(level, t, rnd(Math.random, VB[level][t].length)))
  }
  return shuffle(SENT_OK[level]).slice(0, DRILL_SIZE.sentence).map((k) => sentenceQ(level, k)!)
}
