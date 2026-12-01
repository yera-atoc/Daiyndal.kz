// Мұғалім → өз оқушыларының Білім тексеру топтарына тест пен материал беру.
// Тест bt_exams-ке жеке тест (standalone) болып жазылады: id = `${топ}_t-${testId}` — оқушы «Сынақ» бөлімінде көреді.
// Материал: materials.bt_group_ids (SQL арқылы қосылатын баған) — оқушы «Сабақтар» бөлімінде көреді.
import { supabaseAdmin as sb } from '@/lib/supabaseAdmin'
import { teacherStudentIds } from '@/lib/journalServer'
import { gradeSubject, type Exam } from '@/lib/bilimTest'
import { getExam, saveExam } from '@/lib/bilimTestStore'

export type TGroup = { id: string; name: string; students: number }

/** Мұғалімнің оқушылары оқитын Білім тексеру топтары */
export async function teacherBtGroups(teacherId: string): Promise<TGroup[]> {
  const ids = await teacherStudentIds(teacherId)
  const [{ data: cls }] = await Promise.all([sb.from('teacher_classes').select('group_id').eq('teacher_id', teacherId)])
  const crmGroupIds = new Set<string>((cls ?? []).map((c: any) => c.group_id).filter(Boolean))
  const btStudentIds: string[] = []
  if (ids.length) {
    const { data: st } = await sb.from('students').select('group_id, bt_student_id').in('id', ids)
    for (const s of st ?? []) {
      if (s.group_id) crmGroupIds.add(s.group_id)
      if (s.bt_student_id) btStudentIds.push(s.bt_student_id)
    }
  }
  const bt = new Set<string>()
  if (crmGroupIds.size) {
    const { data: g } = await sb.from('student_groups').select('bt_group_id').in('id', Array.from(crmGroupIds))
    for (const x of g ?? []) if (x.bt_group_id) bt.add(x.bt_group_id)
  }
  if (btStudentIds.length) {
    const { data: s } = await sb.from('bt_students').select('group_id').in('id', btStudentIds)
    for (const x of s ?? []) if (x.group_id) bt.add(x.group_id)
  }
  if (!bt.size) return []
  const [{ data: groups }, { data: studs }] = await Promise.all([
    sb.from('bt_groups').select('id, name, position').in('id', Array.from(bt)),
    sb.from('bt_students').select('group_id').in('group_id', Array.from(bt)),
  ])
  const count = new Map<string, number>()
  for (const s of studs ?? []) count.set(s.group_id, (count.get(s.group_id) ?? 0) + 1)
  return (groups ?? [])
    .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))
    .map((g: any) => ({ id: g.id, name: g.name, students: count.get(g.id) ?? 0 }))
}

const almatyMonth = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7)
export const testExamId = (groupId: string, testId: string) => `${groupId}_t-${testId}`

/** Тестті топтарға беру (бар болса және ешкім тапсырмаған болса — жаңартады) */
export async function assignTest(teacherId: string, testId: string, groupIds: string[], minutes: number | null) {
  const mine = new Set((await teacherBtGroups(teacherId)).map((g) => g.id))
  const bad = groupIds.filter((g) => !mine.has(g))
  if (bad.length) throw new Error('Бұл топ сіздің оқушыларыңызға жатпайды')
  const { data: test } = await sb.from('tests').select('id, title, teacher_id').eq('id', testId).maybeSingle()
  if (!test || test.teacher_id !== teacherId) throw new Error('Тест табылмады')
  const { data: qs } = await sb.from('test_questions').select('question_text, options, correct_index, position').eq('test_id', testId).order('position')
  if (!qs?.length) throw new Error('Тестте сұрақ жоқ')
  const options = Math.max(2, Math.min(6, ...[Math.max(...qs.map((q: any) => (q.options ?? []).length))]))
  const L = 'ABCDEF'
  const subject = { id: 'test', name: String(test.title).slice(0, 60), short: 'Тест', max: qs.length, questions: qs.length, options, ...(minutes && minutes > 0 ? { minutes: Math.min(300, Math.round(minutes)) } : {}) }
  let made = 0
  for (const gid of groupIds) {
    const id = testExamId(gid, testId)
    const { count } = await sb.from('bt_submissions').select('id', { count: 'exact', head: true }).eq('exam_id', id)
    if ((count ?? 0) > 0) continue // тапсыру басталған — өзгертпейміз
    const exam: Exam = {
      id,
      group_id: gid,
      month: almatyMonth(),
      title: String(test.title),
      subjects: [subject as any],
      open_subjects: ['test'],
      answer_key: { test: qs.map((q: any) => L[q.correct_index] ?? '') },
      questions: { test: qs.map((q: any) => ({ text: q.question_text, options: q.options ?? [] })) as any },
      published: true,
      standalone: true,
    }
    await saveExam(exam)
    made++
  }
  return made
}

/** Тестті топтан алу: тапсырғандар болса — тек жабамыз (нәтижелер сақталады), жоқ болса — өшіреміз */
export async function unassignTest(teacherId: string, examId: string) {
  const m = examId.match(/^(.+)_t-(.+)$/)
  if (!m) throw new Error('Қате тест')
  const mine = new Set((await teacherBtGroups(teacherId)).map((g) => g.id))
  if (!mine.has(m[1])) throw new Error('Рұқсат жоқ')
  const { data: test } = await sb.from('tests').select('teacher_id').eq('id', m[2]).maybeSingle()
  if (!test || test.teacher_id !== teacherId) throw new Error('Рұқсат жоқ')
  const { count } = await sb.from('bt_submissions').select('id', { count: 'exact', head: true }).eq('exam_id', examId)
  if ((count ?? 0) > 0) {
    await sb.from('bt_exams').update({ open_subjects: [] }).eq('id', examId)
    return 'closed'
  }
  await sb.from('bt_exams').delete().eq('id', examId)
  return 'deleted'
}

/** Мұғалімнің тесттері берілген топтар және нәтижелері */
export async function teacherAssignments(teacherId: string, groups: TGroup[]) {
  if (!groups.length) return []
  const { data: tests } = await sb.from('tests').select('id, title').eq('teacher_id', teacherId)
  if (!tests?.length) return []
  const ids = groups.flatMap((g) => tests.map((t: any) => testExamId(g.id, t.id)))
  const out: any[] = []
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await sb.from('bt_exams').select('id, group_id, title, open_subjects').in('id', ids.slice(i, i + 200))
    out.push(...(data ?? []))
  }
  if (!out.length) return []
  const { data: subs } = await sb.from('bt_submissions').select('exam_id, student_name, answers, submitted_at').in('exam_id', out.map((e) => e.id))
  const gName = new Map(groups.map((g) => [g.id, g]))
  const res = []
  for (const e of out) {
    const full = await getExam(e.id)
    const s = full?.subjects[0]
    const rows = (subs ?? [])
      .filter((x: any) => x.exam_id === e.id)
      .map((x: any) => {
        const g = s ? gradeSubject(s, full!.answer_key.test, x.answers ?? []) : null
        return { name: x.student_name, correct: g?.correct ?? 0, total: s?.questions ?? 0, at: x.submitted_at }
      })
      .sort((a, b) => b.correct - a.correct)
    res.push({
      examId: e.id,
      testId: e.id.split('_t-')[1],
      groupId: e.group_id,
      groupName: gName.get(e.group_id)?.name ?? e.group_id,
      groupSize: gName.get(e.group_id)?.students ?? 0,
      title: e.title,
      open: (e.open_subjects ?? []).length > 0,
      results: rows,
    })
  }
  return res
}

/** Материалды топтарға беру (бос тізім — ешкімге көрсетпеу) */
export async function assignMaterial(teacherId: string, materialId: string, groupIds: string[]) {
  const mine = new Set((await teacherBtGroups(teacherId)).map((g) => g.id))
  if (groupIds.some((g) => !mine.has(g))) throw new Error('Бұл топ сіздің оқушыларыңызға жатпайды')
  const { data: m } = await sb.from('materials').select('id, teacher_id').eq('id', materialId).maybeSingle()
  if (!m || m.teacher_id !== teacherId) throw new Error('Материал табылмады')
  const { error } = await sb.from('materials').update({ bt_group_ids: groupIds }).eq('id', materialId)
  if (error) throw new Error(/bt_group_ids/.test(error.message) ? 'MIGRATION' : error.message)
}

/** Оқушыға: оның тобына берілген материалдар */
export async function groupMaterials(groupId: string) {
  const { data, error } = await sb.from('materials').select('id, title, description, url, subject, created_at').contains('bt_group_ids', [groupId]).order('created_at', { ascending: false })
  if (error) return []
  return data ?? []
}
