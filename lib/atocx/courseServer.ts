// AtoC English · Бағдарлама: оқушының прогресі (тек серверде).
// Өткен сабақ atocx_plan.done ішінде 'u:B1-3' түрінде сақталады (жаңа кесте керек емес).
import { supabaseAdmin } from '../supabaseAdmin'
import { buildCourse, startLevel, type CourseView } from './course/progress'
import type { AtocxView } from './server'

export { LESSON_PASS, buildCourse, startLevel } from './course/progress'
export type { CourseView, CourseUnit } from './course/progress'

export async function courseDone(studentId: string): Promise<Set<string>> {
  const { data, error } = await supabaseAdmin.from('atocx_plan').select('done').eq('student_id', studentId)
  if (error) throw new Error(error.message)
  const s = new Set<string>()
  for (const r of data ?? []) for (const x of (r.done ?? []) as string[]) if (x.startsWith('u:')) s.add(x.slice(2))
  return s
}

export async function courseView(studentId: string, v: Pick<AtocxView, 'last'>): Promise<CourseView> {
  return buildCourse(startLevel(v), await courseDone(studentId))
}
