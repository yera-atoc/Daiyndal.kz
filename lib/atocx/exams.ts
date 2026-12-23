// AtoC English · емтихан мақсаты: IELTS Academic, TOEFL iBT (2026, 1–6 шкала), Duolingo English Test (10–160).
// CEFR «индексі» — үздіксіз шкала: A1 = 0…1, A2 = 1…2, B1 = 2…3, B2 = 3…4, C1 = 4…5, C2 = 5…6.
// Сәйкестік: TOEFL 6 = C2, 5–5.5 = C1, 4–4.5 = B2, 3–3.5 = B1 (ETS, 2026);
// DET 60–95 = B1, 100–125 = B2, 130–150 = C1, 155–160 = C2 (Duolingo);
// IELTS 4.0–5.0 = B1, 5.5–6.5 = B2, 7.0–8.0 = C1, 8.5–9 = C2.
import { CEFR, type Cefr } from '../cefr'

export type ExamId = 'ielts' | 'toefl' | 'det'
type Anchor = [score: number, idx: number]

export const EXAM_INFO: Record<ExamId, { name: string; short: string; min: number; max: number; step: number; anchors: Anchor[]; targets: number[]; portal: string | null }> = {
  ielts: {
    name: 'IELTS Academic',
    short: 'IELTS',
    min: 1,
    max: 9,
    step: 0.5,
    anchors: [[1, 0], [3, 1], [4, 2], [5.5, 3], [7, 4], [8.5, 5], [9, 5.99]],
    targets: [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5],
    portal: '/ielts',
  },
  toefl: {
    name: 'TOEFL iBT',
    short: 'TOEFL',
    min: 1,
    max: 6,
    step: 0.5,
    anchors: [[1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5], [6.01, 5.99]],
    targets: [3, 3.5, 4, 4.5, 5, 5.5, 6],
    portal: '/toefl',
  },
  det: {
    name: 'Duolingo English Test',
    short: 'DET',
    min: 10,
    max: 160,
    step: 5,
    anchors: [[10, 0], [35, 1], [60, 2], [100, 3], [130, 4], [155, 5], [160, 5.99]],
    targets: [80, 90, 100, 105, 110, 115, 120, 125, 130, 135, 140, 150],
    portal: null,
  },
}

const interp = (x: number, pts: [number, number][]) => {
  if (x <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    if (x <= x1) return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0)
  }
  return pts[pts.length - 1][1]
}

/** Емтихан баллы → CEFR индексі */
export const scoreToIdx = (exam: ExamId, score: number) => interp(score, EXAM_INFO[exam].anchors)
/** CEFR индексі → емтихан баллы (шкала қадамына дейін дөңгелектенеді, шектен шықпайды) */
export function idxToScore(exam: ExamId, idx: number): number {
  const e = EXAM_INFO[exam]
  const raw = interp(idx, e.anchors.map(([s, i]) => [i, s] as [number, number]))
  const r = Math.round(raw / e.step) * e.step
  return Math.max(e.min, Math.min(e.max, +r.toFixed(1)))
}
export const idxToCefr = (idx: number): Cefr => CEFR[Math.max(0, Math.min(5, Math.floor(idx)))]
export const cefrStartIdx = (l: Cefr) => CEFR.indexOf(l)

// ─── Дағдылар бойынша болжам ───
export type ExamSkill = 'reading' | 'listening' | 'writing' | 'speaking'
export const EXAM_SKILLS: ExamSkill[] = ['reading', 'listening', 'writing', 'speaking']
export const EXAM_SKILL_NAMES: Record<ExamSkill, string> = { reading: 'Reading', listening: 'Listening', writing: 'Writing', speaking: 'Speaking' }

export type SkillSource = 'mock' | 'ai' | 'placement' | 'none'
export type SkillEst = { idx: number | null; source: SkillSource }
export type Inputs = {
  /** Деңгей тестінің дағдылары (CEFR деңгейі, null — A1-ден төмен; undefined — тапсырмаған) */
  placement?: { vocab: Cefr | null; grammar: Cefr | null; reading: Cefr | null; sentence: Cefr | null; listening?: Cefr | null; at: string } | null
  /** Vocabulary бөліміндегі қазіргі деңгей және келесіге өту үлесі (0…1) */
  vocab?: { level: Cefr; progress: number } | null
  /** Соңғы mock: дағды → CEFR индексі (IELTS/TOEFL band-тан айналдырылған) */
  mock?: { at: string; idx: Partial<Record<ExamSkill, number>> } | null
  /** Күнделікті Writing / Speaking (ИИ бағалаған, соңғы бірнешеуінің орташасы) */
  ai?: Partial<Record<'writing' | 'speaking', { idx: number; at: string }>> | null
}

const mid = (l: Cefr | null | undefined) => (l === undefined ? null : l === null ? 0.3 : CEFR.indexOf(l) + 0.5)
const avg = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null)
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}

/** Төрт емтихан дағдысы: mock жаңа болса — mock бойынша; әйтпесе деңгей тесті + Vocabulary (Reading, Writing) */
export function estimate(inp: Inputs): { skills: Record<ExamSkill, SkillEst>; overall: number | null; known: number } {
  const p = inp.placement ?? null
  const vocabIdx = inp.vocab ? CEFR.indexOf(inp.vocab.level) + Math.min(0.95, inp.vocab.progress) : p ? mid(p.vocab) : null
  const mockNewer = !!inp.mock && (!p || inp.mock.at >= p.at)
  const fromPlacement: Record<ExamSkill, number | null> = {
    reading: p ? avg([mid(p.reading), vocabIdx]) : vocabIdx,
    listening: p ? mid(p.listening) : null,
    writing: p ? avg([mid(p.grammar), mid(p.sentence)]) : null,
    speaking: null,
  }
  const skills = {} as Record<ExamSkill, SkillEst>
  for (const s of EXAM_SKILLS) {
    const m = inp.mock?.idx[s]
    const ai = s === 'writing' || s === 'speaking' ? inp.ai?.[s] : undefined
    // Жаңасы бірінші: mock пен ИИ-бағаның қайсысы кейін болса — сол; әйтпесе деңгей тесті
    if (typeof m === 'number' && (!ai || inp.mock!.at >= ai.at) && (mockNewer || fromPlacement[s] === null)) skills[s] = { idx: m, source: 'mock' }
    else if (ai) skills[s] = { idx: ai.idx, source: 'ai' }
    else if (fromPlacement[s] !== null) skills[s] = { idx: fromPlacement[s], source: 'placement' }
    else skills[s] = { idx: null, source: 'none' }
  }
  const known = EXAM_SKILLS.filter((s) => skills[s].idx !== null)
  // Белгісіз дағды (Listening/Speaking mock-сыз) — белгілі дағдылардың орташасынан сәл төмен деп аламыз
  const base = avg(known.map((s) => skills[s].idx))
  const overall = base === null ? null : avg(EXAM_SKILLS.map((s) => skills[s].idx ?? Math.max(0, base - 0.3)))
  return { skills, overall, known: known.length }
}

// ─── Мерзім және қарқын ───
export const HOURS_PER_LEVEL = 180 // бір CEFR деңгейіне шамамен 180–200 сағат жетекшілікпен оқу (Cambridge)

export function pace(currentIdx: number | null, targetIdx: number, examDate: string | null, today: string) {
  const gap = currentIdx === null ? null : Math.max(0, targetIdx - currentIdx)
  const days = examDate ? Math.max(0, Math.round((Date.parse(examDate) - Date.parse(today)) / 86400000)) : null
  const minutes = gap !== null && days ? Math.ceil(((gap * HOURS_PER_LEVEL * 60) / days) / 5) * 5 : null
  return { gap, days, weeks: days === null ? null : Math.ceil(days / 7), minutesPerDay: minutes, ready: gap !== null && gap <= 0.05 }
}
