import { beforeAll, describe, expect, it } from 'vitest'

describe('listSubmissionsMany', () => {
  let store: typeof import('@/lib/bilimTestStore')
  beforeAll(async () => {
    process.env.BILIM_TEST_DEMO = '1'
    store = await import('@/lib/bilimTestStore')
  })
  it('listSubmissions-пен бірдей нәтиже, studentName — тек сол оқушынікі', async () => {
    const a = (exam_id: string, student_name: string, subject: string) => store.addSubmission({ exam_id, student_name, subject, answers: ['A'] })
    await a('m-1', 'Әли', 'math')
    await a('m-1', 'Дана', 'math')
    await a('m-2', 'Әли', 'english')
    const all = await store.listSubmissionsMany(['m-1', 'm-2', 'm-3'])
    expect(all.get('m-1')).toEqual(await store.listSubmissions('m-1'))
    expect(all.get('m-2')).toHaveLength(1)
    expect(all.get('m-3')).toEqual([])
    const mine = await store.listSubmissionsMany(['m-1', 'm-2'], 'Әли')
    expect(mine.get('m-1')!.map((s) => s.student_name)).toEqual(['Әли'])
    expect((await store.listSubmissionsMany([])).size).toBe(0)
  })
})
