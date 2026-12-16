import { expect, test } from 'vitest'
import { subjectMatches } from '@/lib/subjectMatch'
test('мұғалім пәні мен сынақ пәні', () => {
  expect(subjectMatches('Физика ҰБТ', 'Физика')).toBe(true)
  expect(subjectMatches('Физика ҰБТ', 'Математика')).toBe(false)
  expect(subjectMatches('Математика', 'Математика және логика')).toBe(true)
  expect(subjectMatches('Ағылшын тілі', 'Ағылшын тілі · English A2')).toBe(true)
  expect(subjectMatches(null, 'Физика')).toBe(false)
})
