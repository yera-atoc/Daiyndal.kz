import { describe, expect, it } from 'vitest'
import { atocCourse, atocPath, isAtocGroup } from '@/lib/atoc'

describe('isAtocGroup', () => {
  it('7–10-сынып ағылшын топтары', () => {
    expect(isAtocGroup('preielts1', 'Pre-IELTS 9–10 сынып · 1-топ')).toBe(true)
    expect(isAtocGroup('preielts810', 'Pre-IELTS 8-10')).toBe(true)
    expect(isAtocGroup('eng9', 'English - 9 class')).toBe(true)
    expect(isAtocGroup('x', 'English - 7 class')).toBe(true)
  })
  it('басқа топтар емес', () => {
    expect(isAtocGroup('eng11', '11-English Group')).toBe(false)
    expect(isAtocGroup('nzm', 'НЗМ дайындық тобы - 6 сынып')).toBe(false)
    expect(isAtocGroup('bil', 'БИЛ дайындық тобы')).toBe(false)
  })
})

import { signNeToken, verifyNeToken } from '@/lib/nisEnglish'
describe('AtoC токені', () => {
  it('nis-english токені AtoC-қа жарамайды және керісінше', async () => {
    process.env.NIS_ENGLISH_SECRET = 'test-secret'
    const t = await signNeToken({ sid: '1', gid: 'eng9', n: 'A' }, Date.now(), 'atoc')
    expect((await verifyNeToken(t, Date.now(), 'atoc'))?.sid).toBe('1')
    expect(await verifyNeToken(t)).toBeNull()
    const ne = await signNeToken({ sid: '1', gid: 'nzm', n: 'A' })
    expect(await verifyNeToken(ne, Date.now(), 'atoc')).toBeNull()
  })
})

describe('atocCourse', () => {
  it('топтарды курсқа бағыттайды', () => {
    expect(atocCourse('a0g', 'A0')).toBe('g2')
    expect(atocCourse('a1a2', 'English A1–A2')).toBe('g3')
    expect(atocCourse('eng4', '4 class - English')).toBe('g4')
    expect(atocCourse('nzm5', 'НЗМ дайындық 1-топ - 5 сынып')).toBe('g5')
    expect(atocCourse('eng9', 'English - 9 class')).toBe('pre')
    expect(atocCourse('ubt1', '11 сынып ҰБТ-1 топ')).toBe('pre')
    expect(atocCourse('ubt2', '11 сынып ҰБТ-2 топ')).toBe('pre')
    expect(atocCourse('nzm', 'НЗМ дайындық тобы - 6 сынып')).toBeNull()
    expect(atocCourse('new1', '3 сынып - English')).toBe('g3')
    expect(atocPath('g2')).toBe('/g2/')
    expect(atocPath('pre')).toBe('/')
  })
})

import { examFor, subjectFor } from '@/lib/bilimTest'
describe('жеке тапсырма (only)', () => {
  it('тек аталған оқушыға көрінеді', () => {
    expect(subjectFor({ only: ['Asylbek'] }, 'Asylbek')).toBe(true)
    expect(subjectFor({ only: ['Asylbek'] }, 'Azhar')).toBe(false)
    expect(subjectFor({}, 'Azhar')).toBe(true)
    expect(examFor({ subjects: [{ only: ['Asylbek'] }] }, 'Azhar')).toBe(false)
  })
})

import { dailyVocab, dailyVocabExam, dailyVocabId, dailyVocabKind, isDailyVocabId, dailyVocabDay, dailyVariants } from '@/lib/vocabDaily'
describe('НЗМ 6: күнделікті B1–B2', () => {
  it('1-күн 5 нұсқа, сөздері қайталанбайды; келесі күн бір нұсқа', () => {
    expect(dailyVocabKind('НЗМ дайындық тобы - 6 сынып')).toBe('b12')
    expect(dailyVariants('2026-12-24', 'b12')).toBe(5)
    expect(dailyVariants('2026-12-25', 'b12')).toBe(1)
    const all = [1, 2, 3, 4, 5].flatMap((v) => dailyVocab('2026-12-24', 'b12', v).words)
    expect(new Set(all).size).toBe(500)
    expect(dailyVocab('2026-12-25', 'b12').words.length).toBe(100)
    const id = dailyVocabId('nzm', '2026-12-24', 'b12', 3)
    expect(id).toBe('nzm_vocab-dayb-2026-12-24-v3')
    expect(isDailyVocabId(id) && dailyVocabDay(id)).toBe('2026-12-24')
    expect(dailyVocabExam('nzm', '2026-12-24', 'b12', 2).title).toContain('2-нұсқа')
    expect(isDailyVocabId('nzm_vocab-day-2026-12-01')).toBe(true)
  })
})
