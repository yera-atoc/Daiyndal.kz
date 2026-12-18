import { describe, expect, it } from 'vitest'
import { staticSolution, digitDice } from '@/lib/staticSolutions'
import { STATIC_ROWS } from '@/lib/staticSolutionsData'

describe('staticSolution', () => {
  it('|2x − 1| = 7 есебінің шешімі мәтін бойынша табылады', () => {
    const s = staticSolution('|2x – 1| = 7 теңдеуінің түбірлерінің көбейтіндісі неге тең?')
    expect(s?.answer).toContain('−12')
  })
  it('нұсқа деректері: пән + № + дұрыс әріп + цифрлар', () => {
    const s = staticSolution('Есептеңіз: 5,(6) – 2,(8).', { subject: 'math', n: 2, correct: 'A', options: ['2,(7)', '2,8', '2,(8)', '3,(2)'] })
    expect(s?.answer).toContain('2,(7)')
  })
  it('дұрыс әріп сәйкес келмесе — табылмайды', () => {
    expect(staticSolution('Есептеңіз: 5,(6) – 2,(8).', { subject: 'math', n: 2, correct: 'C', options: ['2,(7)', '2,8', '2,(8)', '3,(2)'] })).toBeNull()
  })
  it('цифрлар сәйкес келмесе — табылмайды (басқа сандармен ұқсас есеп)', () => {
    expect(staticSolution('Есептеңіз: 7,(1) – 3,(4).', { subject: 'math', n: 2, correct: 'A', options: ['3,(7)', '3,8', '4,(8)', '5,(2)'] })).toBeNull()
  })
  it('барлық жолдар толық', () => {
    for (const r of STATIC_ROWS) {
      expect(['m', 'q']).toContain(r[0])
      expect('ABCD').toContain(r[2])
      expect(r[5].length).toBeGreaterThanOrEqual(1)
      expect(r[6].length).toBeGreaterThan(3)
      for (const [line, say] of r[5]) { expect(line.length).toBeGreaterThan(0); expect(say.length).toBeGreaterThan(0) }
      // әріп атаулары жоқ (бірдей сұрақ әртүрлі нұсқада әртүрлі әріппен келеді)
      expect(/\b[ABCD]\)/.test(r[6])).toBe(false)
    }
  })
  it('digitDice', () => {
    expect(digitDice('123', '123')).toBe(1)
    expect(digitDice('123', '456')).toBe(0)
  })
})

describe('қолтаңба бірегейлігі', () => {
  it('бір пән/№/әріптегі әртүрлі есептердің қолтаңбасы бірдей емес', () => {
    const by: Record<string, typeof STATIC_ROWS> = {}
    for (const r of STATIC_ROWS) (by[`${r[0]}|${r[1]}|${r[2]}`] ??= []).push(r)
    for (const rows of Object.values(by)) for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
      if (rows[i][6] === rows[j][6] && rows[i][5][0][1] === rows[j][5][0][1]) continue
      expect(rows[i][3] + '/' + rows[i][8]).not.toBe(rows[j][3] + '/' + rows[j][8])
    }
  })
})
