import { NextRequest, NextResponse } from 'next/server'
import { currentAdmin } from '@/lib/requireAdmin'
import { currentTeacherId } from '@/lib/requireTeacher'
import { supabaseAdmin as sb } from '@/lib/supabaseAdmin'
import { listGroups, listStudents } from '@/lib/bilimTestStore'
import { teacherBtGroups } from '@/lib/teacherAssign'
import { isWeekKey, newId, plannerEnabled } from '@/lib/planner'
import { getPlans, isMissingTable, updateTeacherPart } from '@/lib/plannerServer'

export const dynamic = 'force-dynamic'

// Кім: админ (барлық НЗМ топтары) не мұғалім (тек өз топтарының ішіндегі НЗМ топтары)
async function staff(req: NextRequest): Promise<{ name: string; groups: { id: string; name: string }[] } | null> {
  const asTeacher = req.nextUrl.searchParams.get('as') === 'teacher'
  if (!asTeacher) {
    const a = await currentAdmin()
    if (a && !a.office) {
      const groups = (await listGroups()).filter((g) => plannerEnabled(g.name, g.id)).map((g) => ({ id: g.id, name: g.name }))
      return { name: a.kind === 'owner' ? 'Әкімші' : a.name, groups }
    }
  }
  const tid = await currentTeacherId()
  if (!tid) return null
  const { data: t } = await sb.from('teachers').select('name').eq('id', tid).maybeSingle()
  const groups = (await teacherBtGroups(tid)).filter((g) => plannerEnabled(g.name, g.id)).map((g) => ({ id: g.id, name: g.name }))
  return { name: t?.name ?? 'Мұғалім', groups }
}

// GET ?group=&week= — топ оқушыларының апталық жоспарлары
export async function GET(req: NextRequest) {
  const who = await staff(req)
  if (!who) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const week = req.nextUrl.searchParams.get('week')
  const gid = req.nextUrl.searchParams.get('group') || who.groups[0]?.id
  const group = who.groups.find((g) => g.id === gid)
  if (!isWeekKey(week)) return NextResponse.json({ error: 'Апта қате' }, { status: 400 })
  if (!group) return NextResponse.json({ groups: who.groups, group: null, students: [] })
  try {
    const st = await listStudents(group.id)
    const plans = await getPlans(st.map((s) => s.id), week)
    // Квест ұпайлары (кесте жоқ болса — бос)
    const qd = await sb.from('bt_quest_done').select('student_id, quest_id, points').in('student_id', st.map((s) => s.id))
    const quest: Record<string, { points: number; done: string[] }> = {}
    for (const r of qd.error ? [] : qd.data ?? []) {
      const q = (quest[r.student_id] ??= { points: 0, done: [] })
      q.points += r.points ?? 0
      q.done.push(r.quest_id)
    }
    return NextResponse.json({
      me: who.name,
      groups: who.groups,
      group,
      students: st.map((s) => ({ id: s.id, name: s.full_name, plan: plans[s.id] ?? null, quest: quest[s.id] ?? { points: 0, done: [] } })),
    })
  } catch (e: any) {
    if (isMissingTable(e)) return NextResponse.json({ groups: who.groups, group, students: [], migration: true })
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// POST { action, group, week, ... }
//   task    { studentIds | all:true, day, x }  — оқушы(лар)ға тапсырма қосу
//   deltask { studentId, id }
//   comment { studentId, text }
//   explain { studentId, id, ok }               — түсінбеген тақырыпты «түсіндірілді» деп белгілеу
export async function POST(req: NextRequest) {
  const who = await staff(req)
  if (!who) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  if (!isWeekKey(b.week)) return NextResponse.json({ error: 'Апта қате' }, { status: 400 })
  const group = who.groups.find((g) => g.id === b.group)
  if (!group) return NextResponse.json({ error: 'Бұл топқа рұқсат жоқ' }, { status: 403 })
  try {
    const ids = new Set((await listStudents(group.id)).map((s) => s.id))
    const own = (id: unknown) => (typeof id === 'string' && ids.has(id) ? id : null)
    if (b.action === 'task') {
      const x = String(b.x ?? '').trim().slice(0, 200)
      const day = Math.min(6, Math.max(0, Number(b.day) || 0))
      if (!x) return NextResponse.json({ error: 'Тапсырманы жазыңыз' }, { status: 400 })
      const targets = b.all ? Array.from(ids) : (Array.isArray(b.studentIds) ? b.studentIds : []).map(own).filter(Boolean) as string[]
      const tid = newId()
      for (const sid of targets) await updateTeacherPart(sid, b.week, (t) => ({ ...t, tasks: [...t.tasks, { id: tid, day, x, by: who.name }] }))
      return NextResponse.json({ ok: true, count: targets.length })
    }
    const sid = own(b.studentId)
    if (!sid) return NextResponse.json({ error: 'Оқушы табылмады' }, { status: 404 })
    if (b.action === 'deltask') {
      const t = await updateTeacherPart(sid, b.week, (t) => ({ ...t, tasks: t.tasks.filter((x) => x.id !== b.id) }))
      return NextResponse.json({ ok: true, teacher: t })
    }
    if (b.action === 'comment') {
      const t = await updateTeacherPart(sid, b.week, (t) => ({ ...t, comment: String(b.text ?? '').slice(0, 1000), by: who.name, at: new Date().toISOString() }))
      return NextResponse.json({ ok: true, teacher: t })
    }
    if (b.action === 'explain') {
      const id = String(b.id ?? '')
      const t = await updateTeacherPart(sid, b.week, (t) => ({ ...t, explained: b.ok ? Array.from(new Set([...t.explained, id])) : t.explained.filter((x) => x !== id) }))
      return NextResponse.json({ ok: true, teacher: t })
    }
    return NextResponse.json({ error: 'Белгісіз әрекет' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ error: isMissingTable(e) ? 'Алдымен bt_planner кестесін қосатын SQL-ды іске қосыңыз.' : e.message }, { status: 500 })
  }
}
