// Asan.physics — Асан ағайдың физика сайты. Daiyndal оқушысы логинсіз кіреді.
// ASAN_PHYSICS_URL орнатылса (бөлек сайт), оқушы сонда қысқа мерзімді токенмен жіберіледі; әйтпесе Daiyndal ішіндегі /asan-physics бетіне.
import { currentStudent as ieltsStudent } from '@/lib/ieltsServer'
import { currentStudent as btStudent } from '@/lib/bilimTestAuth'
import { currentStudentId } from '@/lib/requireStudent'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

export function asanUrl(): string | null {
  const u = (process.env.ASAN_PHYSICS_URL || '').trim().replace(/\/$/, '')
  return u || null
}

/** Кірген оқушы (кез келген кабинет): { kind, id, name } немесе null */
export async function currentAnyStudent(): Promise<{ kind: string; id: string; name: string } | null> {
  const ie: any = await ieltsStudent().catch(() => null)
  if (ie) return { kind: 'crm', id: String(ie.id), name: ie.full_name ?? '' }
  const bt: any = await btStudent().catch(() => null)
  if (bt) return { kind: 'bt', id: String(bt.id), name: bt.full_name ?? '' }
  const crm = await currentStudentId().catch(() => null)
  if (crm) {
    const { data } = await supabaseAdmin.from('students').select('full_name').eq('id', crm).maybeSingle()
    return { kind: 'crm', id: crm, name: data?.full_name ?? '' }
  }
  return null
}
