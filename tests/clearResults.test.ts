import { beforeAll, describe, expect, it } from 'vitest'

// Демо режимде (жадта) тексереміз: басқа сынақ пен басқа оқушылар әсер етпеуі керек
describe('clearExamResults', () => {
  let store: typeof import('@/lib/bilimTestStore')
  beforeAll(async () => {
    process.env.BILIM_TEST_DEMO = '1'
    store = await import('@/lib/bilimTestStore')
  })
  it('тек сол сынақтың парақтарын өшіреді және санын қайтарады', async () => {
    const a = (exam_id: string, student_name: string, subject: string) => store.addSubmission({ exam_id, student_name, subject, answers: ['A'] })
    await a('e-nov', 'Оқушы 1', 'math')
    await a('e-nov', 'Оқушы 2', 'math')
    await a('e-oct', 'Оқушы 1', 'math')
    expect(await store.clearExamResults('e-nov')).toBe(2)
    expect(await store.listSubmissions('e-nov')).toHaveLength(0)
    expect(await store.listSubmissions('e-oct')).toHaveLength(1)
    expect(await store.clearExamResults('e-nov')).toBe(0)
  })
})
