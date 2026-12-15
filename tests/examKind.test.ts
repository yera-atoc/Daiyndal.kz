import { expect, it } from 'vitest'
import { examCat } from '@/lib/examKind'
it('сынақ түрлері', () => {
  expect(examCat({ id: 'nzm_w-2026-12-13', title: 'Желтоқсан айының 13.12 апталық тесті', standalone: true })).toBe('week')
  expect(examCat({ id: 'nzm_2026-11-atalyq', title: 'Желтоқсан айының 05.12 апталық тесті', standalone: true })).toBe('week')
  expect(examCat({ id: '2026-11', title: 'Қараша БТС' })).toBe('month')
  expect(examCat({ id: 'nzm_vocab-day-2026-12-15', title: 'Күнделікті сөздік', standalone: true, practice: true })).toBe('daily')
  expect(examCat({ id: 'nzm_evening-vocab-2026-12-15', title: 'Evening English Vocabulary', standalone: true })).toBe('daily')
  expect(examCat({ id: 'nzm_vocab-level-5', title: 'Vocabulary Level Test 5', standalone: true })).toBe('vocab')
  expect(examCat({ id: 'nzm_prep-math-v1', title: '1-нұсқа', practice: true })).toBe('prep')
  expect(examCat({ id: 'phys6_2026-12-mexanika', title: 'Физика · Механика', standalone: true })).toBe('other')
})
