import { expect, it } from 'vitest'
import { eventsFor } from '@/lib/events'
it('Қарағанды сынағы НЗМ-6-ға ғана, өткен соң жасырылады', () => {
  const before = Date.parse('2026-12-15T12:00:00+05:00')
  expect(eventsFor('nzm', 'НЗМ дайындық тобы - 6 сынып', before)).toHaveLength(1)
  expect(eventsFor('x', 'НЗМ - 4 сынып', before)).toHaveLength(0)
  expect(eventsFor('nzm', 'НЗМ дайындық тобы - 6 сынып', Date.parse('2026-12-20T09:00:00+05:00'))).toHaveLength(0)
})
