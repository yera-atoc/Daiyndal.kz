import { expect, it } from 'vitest'
import { popupFor } from '@/lib/popups'
it('хабар тек сол оқушыға, сол пәннен кейін', () => {
  expect(popupFor('Сауытбек  Әмір', 'nzm_w-2026-12-13', 'quant')?.text).toBe('Adminka?')
  expect(popupFor('Сауытбек Әмір', 'nzm_w-2026-12-13', 'math')).toBeNull()
  expect(popupFor('Оразалы Жанель', 'nzm_w-2026-12-13', 'quant')).toBeNull()
})
it('жаратылыстану бастар алдында', async () => {
  const { popupBefore } = await import('@/lib/popups')
  expect(popupBefore('Сауытбек Әмір', 'nzm_w-2026-12-13', 'science')?.text).toBe('Adminka?')
  expect(popupBefore('Сауытбек Әмір', 'nzm_w-2026-12-13', 'quant')).toBeNull()
})
