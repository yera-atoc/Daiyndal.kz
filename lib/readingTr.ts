// «Reading Translation» (AtoC): мәтінді сөйлем-сөйлеммен аудару. Сұрақ: passage = 'TR', text = ағылшынша сөйлем,
// options = [аударма бөліктері дұрыс ретімен…, '+', артық бөліктер…]. Дұрыс құрылса — 'A', қате болса — 'B'.
import type { Exam, Question } from './bilimTest'

export const TR_MARK = 'TR'
export const isTrQuestion = (q: { passage?: string } | null | undefined) => q?.passage === TR_MARK
export const isReadingTr = (qs: ({ passage?: string } | null)[] | null | undefined) => isTrQuestion(qs?.[0])
export const isReadingTrId = (id: string) => /_nyrt-\d+$/.test(id)

export function trParts(options: string[] | undefined): { right: string[]; extra: string[] } {
  const o = options ?? []
  const k = o.indexOf('+')
  return k < 0 ? { right: o, extra: [] } : { right: o.slice(0, k), extra: o.slice(k + 1) }
}
const END = /[.?!]["”»)]?$/
export type TrLang = 'kz' | 'ru'
/** Толық аударма: бөліктер + ағылшын сөйлемінің соңғы тынысы */
export function trFull(q: { text?: string; options?: string[] }): string {
  const end = /([.?!])["”»)]?$/.exec((q.text ?? '').trim())?.[1] ?? '.'
  const s = trParts(q.options).right.join(' ')
  return END.test(s) ? s : s + end
}

function lcs(a: string[], b: string[]): number {
  const d = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1])
  return d[a.length][b.length]
}
/** Қазақ тілінде сөз реті еркіндеу: бөліктердің бәрі дұрыс, соңғысы орнында тұрса, біреуінің орын ауыстыруы қате емес */
export function trJudge(picked: string[], right: string[], lang: TrLang = 'kz'): boolean {
  if (picked.length !== right.length) return false
  if (picked.every((x, i) => x === right[i])) return true
  if ([...picked].sort().join('\n') !== [...right].sort().join('\n')) return false
  // Орысша сөйлемде етістік соңында тұруы міндетті емес
  return right.length >= 5 && (lang === 'ru' || picked[picked.length - 1] === right[right.length - 1]) && lcs(picked, right) >= right.length - 1
}

/** Нәтиже бетінде: бөліктердің орнына толық аударма көрсетіледі (A — дұрыс аударма, B — оқушының қатесі) */
export function trForResult(exam: Exam): Exam {
  if (!Object.values(exam.questions ?? {}).some((qs) => isReadingTr(qs))) return exam
  const questions: Record<string, Question[]> = {}
  for (const [k, qs] of Object.entries(exam.questions)) questions[k] = isReadingTr(qs) ? qs.map((q) => ({ ...q, text: `${q.text ?? ''}\n\n${trFull(q)}${q.ru?.length ? `\n\n${trFull({ text: q.text, options: q.ru })}` : ''}`, options: [trFull(q), 'Аударма қате құрылды'] })) : qs
  return { ...exam, questions }
}
