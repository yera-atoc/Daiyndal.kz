// Duolingo English Test форматындағы толық сынақ (≈30 минут): тапсырмалар оқушының деңгейінің айналасынан (L−1, L, L+1).
// Бөлімдер: Reading (Read and Select, Complete the Words, Interactive Reading), Listening (Listen and Type, диалог),
// Writing Sample және Speaking Sample (ИИ бағалайды). Әр бөлімнің қабілеті → CEFR индексі → DET баллы (10–160).
import { CEFR, type Cefr } from '../cefr'
import { detPick, type Q } from './engine'
import { idxToScore } from './exams'

export type DetSection = 'reading' | 'listening' | 'writing' | 'speaking'
export type DetItem = { id: string; section: DetSection; level: Cefr }

export function buildDetMock(base: Cefr): { items: DetItem[]; questions: Q[] } {
  const i = CEFR.indexOf(base)
  const lo = CEFR[Math.max(0, Math.min(3, i - 1))]
  const mid = CEFR[CEFR.indexOf(lo) + 1]
  const hi = CEFR[CEFR.indexOf(lo) + 2]
  const qs: Q[] = [
    detPick.select(lo), detPick.select(hi),
    detPick.ctest(lo), detPick.ctest(mid), detPick.ctest(hi),
    ...detPick.reading(mid),
    detPick.listenType(lo), detPick.listenType(mid), detPick.listenType(hi),
    ...detPick.dialog(mid),
  ]
  const section = (q: Q): DetSection => (q.skill === 'listening' ? 'listening' : 'reading')
  return { items: qs.map((q) => ({ id: q.id, section: section(q), level: q.level })), questions: qs }
}

/** Бөлімнің қабілеті: деңгейлер аралығы [lo; hi+1] ішінде дұрыс жауап үлесі бойынша (қиын сұрақ ауырырақ) */
export function sectionIdx(items: { level: Cefr; correct: boolean }[]): number | null {
  if (!items.length) return null
  const idx = items.map((x) => CEFR.indexOf(x.level))
  const lo = Math.min(...idx)
  const hi = Math.max(...idx) + 1
  const w = (k: number) => 1 + (k - lo) * 0.5
  const tot = items.reduce((a, x, n) => a + w(idx[n]), 0)
  const got = items.reduce((a, x, n) => a + (x.correct ? w(idx[n]) : 0), 0)
  return Math.max(0, Math.min(5.99, lo + (got / tot) * (hi - lo)))
}

export type DetResult = { overall: number; idx: number; sections: Record<DetSection, { score: number | null; idx: number | null }>; at: string }

export function detResult(parts: Record<DetSection, number | null>): DetResult {
  const known = Object.values(parts).filter((x): x is number => x !== null)
  const idx = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 0
  const sections = {} as DetResult['sections']
  for (const k of ['reading', 'listening', 'writing', 'speaking'] as DetSection[]) sections[k] = { idx: parts[k], score: parts[k] === null ? null : idxToScore('det', parts[k]!) }
  // DET жалпы баллы 5-ке дөңгелектенеді
  return { overall: idxToScore('det', idx), idx, sections, at: new Date().toISOString() }
}
