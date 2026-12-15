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

it('бөлім және пән', async () => {
  const { examSection, examSubject } = await import('@/lib/examKind')
  expect(examSection({ id: '2026-11', title: 'Қараша БТС' })).toBe('month')
  expect(examSection({ id: 'nzm_w-2026-12-13', title: 'Апталық', standalone: true })).toBe('week')
  expect(examSection({ id: 'nzm_prep-math-v3', title: '3-нұсқа', standalone: true, practice: true })).toBe('prep')
  expect(examSection({ id: 'nzm_vocab-day-2026-12-15', title: 'Сөздік', practice: true })).toBe('subjects')
  expect(examSubject({ id: 'nzm_vocab-day-2026-12-15', title: 'Күнделікті сөздік', subjects: ['English'] })).toBe('Ағылшын тілі')
  expect(examSubject({ id: 'nzm_prep-quant-v1', title: '1-нұсқа', subjects: ['Сандық сипаттама'] })).toBe('Сандық сипаттама')
  expect(examSubject({ id: 'phys6_x', title: 'Физика · Механика', subjects: ['Физика'] })).toBe('Физика')
})
