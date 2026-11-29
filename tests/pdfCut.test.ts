import { describe, expect, it } from 'vitest'
import { cutPages } from '@/lib/pdfExport'

const mm = 10
describe('PDF беттерін бөлу', () => {
  it('бір бет (.bt-sheet) бөлінбейді', () => expect(cutPages(2970, mm, [])).toEqual([[0, 2970]]))
  it('ұзын бет блоктың ортасынан кесілмейді', () => {
    // A4-тен ұзын; блок 2500…3300 аралығында бет шекарасын (≈2880) басып өтеді
    const segs = cutPages(5200, mm, [[100, 900], [2500, 3300], [3400, 5100]])
    expect(segs[0][1]).toBe(2499) // үзіліс блоктың үстінде
    expect(segs[1][0]).toBe(2499)
    // ешбір үзіліс блоктың ішінде емес
    for (const [, e] of segs.slice(0, -1)) for (const [t, b] of [[100, 900], [2500, 3300], [3400, 5100]]) expect(e > t && e < b).toBe(false)
    expect(segs[segs.length - 1][1]).toBe(5200)
  })
  it('бет биіктігінен үлкен блок қалай да кесіледі (шексіз цикл жоқ)', () => {
    const segs = cutPages(9000, mm, [[0, 9000]])
    expect(segs.length).toBeGreaterThan(2)
    expect(segs[segs.length - 1][1]).toBe(9000)
  })
})
