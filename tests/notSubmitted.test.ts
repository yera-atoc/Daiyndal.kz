import { expect, it } from 'vitest'
import { waPhone } from '@/components/bilim/admin/NotSubmitted'
it('WhatsApp нөмірі', () => {
  expect(waPhone('8 701 555 33 11')).toBe('77015553311')
  expect(waPhone('+7 (701) 555-33-11')).toBe('77015553311')
  expect(waPhone('7015553311')).toBe('77015553311')
  expect(waPhone('123')).toBeNull()
})
