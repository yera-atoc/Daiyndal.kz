// Оқушының бір сынақ бойынша толық нәтижесі (сервер). Кабинет те, PDF те осыны қолданады.
import {
  examMax,
  gradeSubject,
  subjectFor,
  ranking,
  rowTotal,
  shortName,
  type Exam,
  type ScoreRow,
  type Submission,
} from './bilimTest'
import { groupHistories, listGroups, listStudents, listSubmissions, previousScores } from './bilimTestStore'
import type { HistPoint } from './bilimTestForecast'
import { personalizeFor } from './bilimShuffle'
import { trForResult } from './readingTr'
import { computeAwards } from './bilimAwards'

/** Сынақтың тек осы оқушыға арналған пәндері (only бойынша); ондай бөлу жоқ болса — сынақ өзгеріссіз */
export function forStudent(exam: Exam, student: string | undefined): Exam {
  if (!student || !exam.subjects.some((s) => s.only?.length)) return exam
  const subjects = exam.subjects.filter((s) => subjectFor(s, student))
  return subjects.length && subjects.length < exam.subjects.length ? { ...exam, subjects } : exam
}

export type RankRow = { place: number | null; name: string; me: boolean; scores: ScoreRow; total: number | null; tag?: string }

/** Жеке пәндері бар сынақта оқушы қай деңгейдегі тест тапсырды (мыс. «A1»): рейтингте атының қасында көрсетіледі */
function testTag(exam: Exam, student: string): string | undefined {
  if (!exam.subjects.some((s) => s.only?.length)) return undefined
  const mine = exam.subjects.filter((s) => s.only?.length && s.only.includes(student))
  if (!mine.length) return undefined
  return mine.map((s) => s.short.match(/\b([ABC][12](?:[–-][ABC][12])?)\b/)?.[1] ?? s.short).join(' · ')
}

export type StudentResult = {
  exam: Exam
  groupName: string
  student: string
  subs: Submission[]
  prev: { id: string; month: string; title: string; row: ScoreRow | undefined } | null
  rank: { place: number; of: number } | null
  table: RankRow[]
  history: HistPoint[]
  /** Жеке пәндері бар сынақ: рейтинг кестесінің бағандары (барлық пән) */
  allSubjects?: { id: string; short: string }[]
}

export async function studentResult(exam: Exam, student: string, opts: { fullNames: boolean }): Promise<StudentResult> {
  const [subs, prev, groups, students, hist] = await Promise.all([
    listSubmissions(exam.id),
    previousScores(exam),
    listGroups(),
    listStudents(exam.group_id),
    groupHistories(exam),
  ])
  // Тізімнен шығарылған оқушылардың парақтары рейтингке кірмейді
  const names = new Set(students.map((s) => s.full_name))
  const rk = ranking(exam, subs.filter((s) => names.has(s.student_name)))
  const table: RankRow[] = students
    .map((s) => ({
      place: rk.place[s.full_name] ?? null,
      name: opts.fullNames || s.full_name === student ? s.full_name : shortName(s.full_name),
      me: s.full_name === student,
      scores: rk.scores[s.full_name] ?? {},
      total: rowTotal(rk.scores[s.full_name]),
      ...(testTag(exam, s.full_name) ? { tag: testTag(exam, s.full_name) } : {}),
    }))
    .filter((r) => r.total !== null)
    .sort((a, b) => (a.place ?? 999) - (b.place ?? 999))
  // Жеке нұсқа: оқушы өз парағындағы нөмірлер мен әріптерді көреді (балл, орын өзгермейді)
  const mine = personalizeFor(forStudent(exam, student), subs.filter((s) => s.student_name === student), student)
  return {
    exam: trForResult(mine.exam),
    groupName: groups.find((g) => g.id === exam.group_id)?.name ?? '',
    student,
    subs: mine.subs,
    prev: prev ? { id: prev.id, month: prev.month, title: prev.title, row: prev.scores[student] } : null,
    rank: rk.place[student] ? { place: rk.place[student], of: rk.of } : null,
    table,
    history: hist[student] ?? [],
    ...(exam.subjects.some((s) => s.only?.length) ? { allSubjects: exam.subjects.map((s) => ({ id: s.id, short: s.short })) } : {}),
  }
}

// «Нәтижелерім» тізіміндегі қысқаша карточка
export function resultSummary(exam0: Exam, mine: Submission[], place: number | null, of: number) {
  // Жеке пәндер (only): оқушыға тек өз пәндері саналады (мыс. бір айда A1 және A2 деңгейлі екі түрлі тест)
  const exam = forStudent(exam0, mine[0]?.student_name)
  let correct = 0
  let wrong = 0
  let blank = 0
  let score = 0
  let graded = false
  for (const s of exam.subjects) {
    const sub = mine.find((x) => x.subject === s.id)
    if (!sub) continue
    const g = gradeSubject(s, exam.answer_key[s.id], sub.answers)
    if (!g) continue
    graded = true
    correct += g.correct
    wrong += g.wrong.length
    blank += g.blank.length
    score += g.score
  }
  return {
    examId: exam.id,
    title: exam.title,
    month: exam.month,
    subjects: exam.subjects.length,
    taken: mine.length,
    correct,
    wrong,
    blank,
    score: graded ? score : null,
    max: examMax(exam),
    place,
    of,
  }
}

// Мадақтама алатындар (айдың үздік 3-і және ең көп өскен оқушы)
export async function examAwards(exam: Exam) {
  const [subs, prev, students, groups] = await Promise.all([listSubmissions(exam.id), previousScores(exam), listStudents(exam.group_id), listGroups()])
  return {
    exam: { id: exam.id, title: exam.title, month: exam.month, published: exam.published },
    groupName: groups.find((g) => g.id === exam.group_id)?.name ?? '',
    awards: computeAwards(exam, subs, students.map((s) => s.full_name), prev),
  }
}
