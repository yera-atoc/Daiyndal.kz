import { describe, expect, it } from 'vitest'
import { BANK_DAYS, EN_DAYS_COUNT, KZ_DAYS, RU_DAYS, bankDay, nzmBankDaily } from '@/lib/nzmBank'
import { EN_DAYS } from '@/lib/nzmBank/en'
import { RG_DAYS, rgDay } from '@/lib/nzmBank/rg'
import { readingGrammarDaily } from '@/lib/nzmBank'

const rowsOf = (days: any[][], name: string) => days.flatMap((d, di) => d.map((r, i) => ({ r, where: `${name} ${di + 1}-күн #${i + 1}` })))

describe('НЗМ күндік қор', () => {
  it('көлемі: 15 күн × 20 / 20 / 6', () => {
    expect(KZ_DAYS).toHaveLength(BANK_DAYS)
    expect(RU_DAYS).toHaveLength(BANK_DAYS)
    expect(EN_DAYS).toHaveLength(BANK_DAYS)
    KZ_DAYS.forEach((d) => expect(d).toHaveLength(20))
    RU_DAYS.forEach((d) => expect(d).toHaveLength(20))
    EN_DAYS.forEach((d) => expect(d.rows).toHaveLength(6))
    expect(EN_DAYS_COUNT).toBe(BANK_DAYS)
  })

  it('әр сұрақта 4 әртүрлі нұсқа, дұрыс жауап қайталанбайды, түсіндірме бар', () => {
    const all = [...rowsOf(KZ_DAYS, 'KZ'), ...rowsOf(RU_DAYS, 'RU'), ...rowsOf(EN_DAYS.map((d) => d.rows), 'EN')]
    const bad: string[] = []
    for (const { r, where } of all) {
      const [q, right, a, b, c, why] = r
      if (r.length !== 6) bad.push(`${where}: ұзындығы`)
      if (new Set([right, a, b, c]).size !== 4) bad.push(`${where}: нұсқалар қайталанады «${q}»`)
      if (![q, right, a, b, c, why].every((x) => typeof x === 'string' && x.trim())) bad.push(`${where}: бос өріс`)
    }
    expect(bad).toEqual([])
  })

  it('бір күн ішінде сұрақ мәтіні қайталанбайды (бір пәнде)', () => {
    const dup: string[] = []
    KZ_DAYS.concat(RU_DAYS).forEach((d, i) => {
      const seen = new Set<string>()
      d.forEach((r) => {
        const k = r[0] + '|' + r[1]
        if (seen.has(k)) dup.push(`${i}: ${r[0]}`)
        seen.add(k)
      })
    })
    expect(dup).toEqual([])
  })

  it('қор 22 желтоқсаннан басталады; алдында бос', () => {
    expect(nzmBankDaily('2026-12-21')).toEqual([])
    expect(bankDay('2026-12-22')).toBe(0)
    expect(bankDay('2027-01-04')).toBe(13)
    expect(bankDay('2027-01-05')).toBe(14)
    expect(bankDay('2027-01-06')).toBe(0)
  })

  it('күн сұрақтары: 6 + 20 + 20, дұрыс жауап әрпі нұсқаларда бар, күн сайын тұрақты', () => {
    const a = nzmBankDaily('2026-12-25')
    expect(a).toHaveLength(58)
    expect(a.slice(0, 6).every((q) => q.passage && q.section.startsWith('Ағылшын'))).toBe(true)
    expect(a.filter((q) => q.section === 'Қазақ тілі')).toHaveLength(20)
    expect(a.filter((q) => q.section === 'Орыс тілі')).toHaveLength(20)
    for (const q of a) {
      expect(q.options).toHaveLength(4)
      expect(/^[A-D]$/.test(q.answer)).toBe(true)
      expect(q.explain.startsWith(`Дұрыс жауап: ${q.answer} — ${q.options['ABCD'.indexOf(q.answer)]}`)).toBe(true)
    }
    expect(nzmBankDaily('2026-12-25')).toEqual(a)
    expect(new Set(a.map((q) => q.id)).size).toBe(a.length)
  })

  it('дұрыс жауап әрпі бірқалыпты таралған (бір әріпке жиналмайды)', () => {
    const cnt: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 }
    for (let d = 0; d < BANK_DAYS; d++) {
      const day = new Date(Date.UTC(2026, 11, 22 + d)).toISOString().slice(0, 10)
      nzmBankDaily(day).forEach((q) => cnt[q.answer]++)
    }
    const total = Object.values(cnt).reduce((x, y) => x + y, 0)
    for (const v of Object.values(cnt)) expect(v / total).toBeGreaterThan(0.18)
  })
})

describe('Reading Grammar күндік қоры', () => {
  it('30 күн × 2 мәтін × 6 сұрақ, 4 әртүрлі нұсқа, түсіндірме бар', () => {
    expect(RG_DAYS).toHaveLength(30)
    const bad: string[] = []
    RG_DAYS.forEach((d, di) => {
      expect(d).toHaveLength(2)
      d.forEach((t, ti) => {
        expect(t.rows).toHaveLength(6)
        expect(t.passage.length).toBeGreaterThan(200)
        t.rows.forEach((r, i) => {
          if (new Set([r[1], r[2], r[3], r[4]]).size !== 4) bad.push(`${di + 1}-күн ${ti + 1}-мәтін #${i + 1}`)
          if (!r.every((x) => typeof x === 'string' && x.trim())) bad.push(`${di + 1}-күн бос өріс`)
        })
      })
    })
    expect(bad).toEqual([])
  })
  it('25 желтоқсаннан басталады, 30 күнде қайталанады', () => {
    expect(readingGrammarDaily('2026-12-24')).toEqual([])
    expect(rgDay('2026-12-25')).toBe(0)
    expect(rgDay('2027-01-09')).toBe(15)
    expect(rgDay('2027-01-24')).toBe(0)
    const q = readingGrammarDaily('2026-12-25')
    expect(q).toHaveLength(12)
    expect(q.every((x) => x.section === 'Reading Grammar' && x.passage && /^[A-D]$/.test(x.answer))).toBe(true)
    expect(q.every((x) => x.explain.includes('Грамматика:'))).toBe(true)
  })
  it('дұрыс жауап әріптері 30 күнде біркелкі таралған', () => {
    const c: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 }
    for (let d = 0; d < 30; d++) {
      const day = new Date(Date.UTC(2026, 11, 25 + d)).toISOString().slice(0, 10)
      for (const q of readingGrammarDaily(day)) c[q.answer]++
    }
    expect(Object.values(c).reduce((x, y) => x + y, 0)).toBe(360)
    for (const n of Object.values(c)) expect(n).toBeGreaterThan(60)
  })
})
