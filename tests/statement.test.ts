import { expect, test } from 'vitest'
import { isFormula, splitStatement } from '@/components/bilim/MathText'

test('шарттан өрнекті бөліп алады', () => {
  expect(splitStatement('Теңсіздікті шешіңіз: (2 – x)/3 – (x – 2)/4 < 0')).toEqual(['Теңсіздікті шешіңіз:', '(2 – x)/3 – (x – 2)/4 < 0'])
  expect(splitStatement('Пропорцияның белгісіз мүшесін табыңыз: 0,(6) : 3 = 4 : x')).toEqual(['Пропорцияның белгісіз мүшесін табыңыз:', '0,(6) : 3 = 4 : x'])
  expect(splitStatement('|x – 2| = 5 теңдеуінің түбірлерінің көбейтіндісі неге тең?')).toBeNull()
  expect(splitStatement('Қатынасы 2 : 3 болатын сандардың қосындысы 20. Кішісін табыңыз.')).toBeNull()
  expect(splitStatement('Есептеңіз: 3,(2) – 1,(5).')).toEqual(['Есептеңіз:', '3,(2) – 1,(5)'])
  expect(splitStatement('Солдан оңға қарай: 1/3; m; 1 5/6; n; 3 1/3.\nn + m өрнегінің мәні неге тең?')).toBeNull()
  expect(isFormula('x мәні')).toBe(false)
})
