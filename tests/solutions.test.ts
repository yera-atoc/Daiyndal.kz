import { expect, test } from 'vitest'
import { parseSolution, solutionPrompt, splitMarks } from '@/lib/solutions'

const q = { text: '|x – 2| = 5 теңдеуінің түбірлерінің көбейтіндісі неге тең?', options: ['–21', '–10', '10', '21'], correct: 'A' }

test('сценарийді тазалап алады, дұрыс нұсқаның трапын тастайды', () => {
  const raw = 'Міне: {"topic":"Модуль","key":["|x – 2| = 5","көбейтіндісі","жоқ сөз"],"steps":[{"line":"x – 2 = [[5]] немесе [[–5]]","say":"Екі жағдай"},{"line":"x = 7, x = –3","say":"Түбірлер"}],"answer":"–21","traps":{"A":"x","D":"Таңбаны ұмыттың"},"tip":"Модуль — екі жағдай"}'
  const s = parseSolution(raw, q)!
  expect(s.steps).toHaveLength(2)
  expect(s.key).toEqual(['|x – 2| = 5', 'көбейтіндісі'])
  expect(s.traps).toEqual({ D: 'Таңбаны ұмыттың' })
  expect(parseSolution('жоқ', q)).toBeNull()
  expect(parseSolution('{"steps":[]}', q)).toBeNull()
})

test('[[...]] белгілері бөлінеді', () => {
  expect(splitMarks('n ≥ [[38]] ок')).toEqual([{ t: 'n ≥ ', hot: false }, { t: '38', hot: true }, { t: ' ок', hot: false }])
})

test('промптта дұрыс жауап пен мәтін бар', () => {
  const p = solutionPrompt({ kind: 'kazakh', n: 3, ...q, passage: 'Мәтін осында' })
  expect(p).toContain('ДҰРЫС ЖАУАП: A')
  expect(p).toContain('Мәтін осында')
})
