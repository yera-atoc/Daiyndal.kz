import { expect, it } from 'vitest'
import { resumeStart, timeExpired } from '../lib/bilimTimer'
it('жалғастыру: ашқан сәттен дәл берілген минут қалады', () => {
  const now = Date.parse('2026-12-29T08:00:00Z')
  const at = resumeStart(25, 45, now)
  expect((at + 45 * 60000 - now) / 60000).toBe(25)
  expect(timeExpired(new Date(at).toISOString(), 45, now + 25 * 60000)).toBe(false)
  expect(timeExpired(new Date(at).toISOString(), 45, now + 28 * 60000)).toBe(true)
})
