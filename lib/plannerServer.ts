import { supabaseAdmin as sb } from './supabaseAdmin'
import { cleanPlan, cleanTeacher, type PlanData, type TeacherData } from './planner'

export type PlanRow = { student_id: string; week: string; data: PlanData; teacher: TeacherData; updated_at: string | null }

/** Кесте жоқ па (миграция іске қосылмаған) */
export const isMissingTable = (e: any) => /bt_planner|relation .* does not exist|schema cache/i.test(String(e?.message ?? ''))

export async function getPlan(studentId: string, week: string): Promise<PlanRow> {
  const { data, error } = await sb.from('bt_planner').select('student_id, week, data, teacher, updated_at').eq('student_id', studentId).eq('week', week).maybeSingle()
  if (error) throw error
  return { student_id: studentId, week, data: cleanPlan(data?.data), teacher: cleanTeacher(data?.teacher), updated_at: data?.updated_at ?? null }
}

export async function getPlans(studentIds: string[], week: string): Promise<Record<string, PlanRow>> {
  const out: Record<string, PlanRow> = {}
  if (!studentIds.length) return out
  const { data, error } = await sb.from('bt_planner').select('student_id, week, data, teacher, updated_at').eq('week', week).in('student_id', studentIds)
  if (error) throw error
  for (const r of data ?? []) out[r.student_id] = { student_id: r.student_id, week, data: cleanPlan(r.data), teacher: cleanTeacher(r.teacher), updated_at: r.updated_at }
  return out
}

/** Оқушы өз бөлігін сақтайды (мұғалімнің бөлігіне тимейді) */
export async function saveStudentPlan(studentId: string, week: string, data: PlanData) {
  const { error } = await sb.from('bt_planner').upsert({ student_id: studentId, week, data, updated_at: new Date().toISOString() }, { onConflict: 'student_id,week' })
  if (error) throw error
}

/** Мұғалімнің бөлігін өзгерту (оқушының бөлігіне тимейді) */
export async function updateTeacherPart(studentId: string, week: string, fn: (t: TeacherData) => TeacherData) {
  const cur = await getPlan(studentId, week)
  const next = cleanTeacher(fn(cur.teacher))
  const { error } = await sb.from('bt_planner').upsert({ student_id: studentId, week, teacher: next }, { onConflict: 'student_id,week' })
  if (error) throw error
  return next
}
