// Жабық материалдар: materials.bt_group_ids бос емес массив немесе [] болса — материал тек сол топтарға көрінеді.
// null — бұрынғыдай ашық (барлық кірген адамға). Мұғалім жаппай жүктегенде әдепкі [] — ешкімге көрінбейді,
// кейін «Оқушыларға беру» арқылы топтарды өзі таңдайды.
import { supabaseAdmin as sb } from '@/lib/supabaseAdmin'

export function isPrivateMaterial(m: { bt_group_ids?: unknown } | null | undefined): boolean {
  return Array.isArray(m?.bt_group_ids)
}

/** Оқушының Білім тексеру тобы (жабық материалды ашуға рұқсат тексеру үшін) */
export async function studentBtGroupId(actor: string): Promise<string | null> {
  if (actor.startsWith('bt:')) {
    const { data } = await sb.from('bt_students').select('group_id').eq('id', actor.slice(3)).maybeSingle()
    return (data as any)?.group_id ?? null
  }
  if (actor.startsWith('student:')) {
    const { data: s } = await sb.from('students').select('bt_student_id').eq('id', actor.slice(8)).maybeSingle()
    const btId = (s as any)?.bt_student_id
    if (!btId) return null
    const { data } = await sb.from('bt_students').select('group_id').eq('id', btId).maybeSingle()
    return (data as any)?.group_id ?? null
  }
  return null
}

/** Файлды ашуға бола ма: файл жабық материалға тиесілі болса — тек сол материал берілген топтың оқушысына */
export async function canOpenMaterialFile(actor: string, path: string): Promise<boolean> {
  if (actor.startsWith('admin') || actor.startsWith('teacher')) return true
  const { data, error } = await sb.from('materials').select('id, bt_group_ids').ilike('url', `%/materials/${path}`)
  if (error) return true // баған жоқ (миграция қосылмаған) — бұрынғы тәртіп
  const priv = (data ?? []).filter(isPrivateMaterial)
  if (!priv.length) return true
  // IELTS кабинеті: мұғалім жеке оқушыға ашқан материал
  const crmId = actor.startsWith('ielts:') ? actor.slice(6) : actor.startsWith('student:') ? actor.slice(8) : null
  if (crmId) {
    const { data: acc } = await sb.from('ielts_material_access').select('material_id').eq('student_id', crmId).in('material_id', priv.map((m: any) => m.id))
    if (acc?.length) return true
  }
  const g = await studentBtGroupId(actor.startsWith('ielts:') ? `student:${crmId}` : actor)
  return !!g && priv.some((m: any) => (m.bt_group_ids as string[]).includes(g))
}
