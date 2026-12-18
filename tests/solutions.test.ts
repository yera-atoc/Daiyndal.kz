import { expect, test } from 'vitest'
import { SOL_VERSION, parseSolution, solutionPrompt } from '@/lib/solutions'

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

test('нұсқасы белгіленеді (ескі видео пішімі қайта жасалады)', () => {
  const s = parseSolution('{"steps":[{"line":"Модуль деген не?","say":"Қашықтық"}]}', q)!
  expect(s.v).toBe(SOL_VERSION)
})

test('промптта дұрыс жауап пен мәтін бар', () => {
  const p = solutionPrompt({ kind: 'kazakh', n: 3, ...q, passage: 'Мәтін осында' })
  expect(p).toContain('ДҰРЫС ЖАУАП: A')
  expect(p).toContain('ҚАДАМ-ҚАДАМ')
  expect(p).toContain('Мәтін осында')
})
