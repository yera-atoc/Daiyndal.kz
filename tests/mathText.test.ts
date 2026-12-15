import { describe, expect, it } from 'vitest'
import { hasFraction } from '@/components/bilim/MathText'

describe('бөлшекті тану', () => {
  it('бөлшектер', () => {
    for (const s of ['3/8 – 4/9', '(–3/8) · (–4/9)', '(x + 1)/2 + 7 = 10', '1 / (300 + 1/2)', 'xy/2', '1/x²', '2 3/4', 'a/(a + 2b)']) expect(hasFraction(s), s).toBe(true)
  })
  it('бірліктер мен жай мәтін', () => {
    for (const s of ['54 км/сағ', '1,5 м/с', '3 : 4', 'A қатары', '2,(7)']) expect(hasFraction(s), s).toBe(false)
  })
})
