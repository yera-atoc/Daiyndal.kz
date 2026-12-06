'use client'

// Мұғалім мен админге: топ оқушыларының апталық жоспарлары бір бетте.
// Кім белсенді / кім жоқ, орындалу %, жазған нәтижелері, түсінбеген тақырыптары (топ бойынша жиынтық),
// тапсырма беру (бір оқушыға не бүкіл топқа), пікір жазу, тақырыпты «түсіндірілді» деп белгілеу.
import { useEffect, useMemo, useState } from 'react'
import {
  DAYS, DAYS_SHORT, addDays, dayKey, dayStat, emptyPlan, emptyTeacher, mondayOf, shortDate, weekLabel, weekStat,
  type PlanData, type TeacherData,
} from '@/lib/planner'

type Row = { id: string; name: string; quest?: { points: number; done: string[] }; plan: { data: PlanData; teacher: TeacherData; updated_at: string | null } | null }
type Resp = { me?: string; groups: { id: string; name: string }[]; group: { id: string; name: string } | null; students: Row[]; migration?: boolean; error?: string }

const tone = (p: number) => (p >= 80 ? 'text-emerald-700 bg-emerald-50' : p >= 50 ? 'text-amber-700 bg-amber-50' : 'text-red-700 bg-red-50')
const ago = (iso: string | null) => {
  if (!iso) return 'ашпаған'
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000)
  return m < 60 ? `${m} мин бұрын` : m < 1440 ? `${Math.round(m / 60)} сағ бұрын` : `${Math.round(m / 1440)} күн бұрын`
}

export default function StaffPlanner({ asTeacher = false }: { asTeacher?: boolean }) {
  const [wk, setWk] = useState(() => mondayOf(new Date()))
  const [gid, setGid] = useState<string>('')
  const [d, setD] = useState<Resp | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [task, setTask] = useState({ x: '', day: (new Date().getDay() + 6) % 7 })
  const week = dayKey(wk)
  const q = asTeacher ? '&as=teacher' : ''

  const load = () =>
    fetch(`/api/planner/staff?week=${week}${gid ? `&group=${encodeURIComponent(gid)}` : ''}${q}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j: Resp) => { setD(j); if (!gid && j.group) setGid(j.group.id) })
      .catch((e) => setD({ groups: [], group: null, students: [], error: String(e) }))
  useEffect(() => { void load() }, [week, gid]) // eslint-disable-line react-hooks/exhaustive-deps

  const post = async (body: any, ok: string) => {
    const r = await fetch(`/api/planner/staff?week=${week}${q}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, week, group: gid }) })
    const j = await r.json().catch(() => ({}))
    setMsg(r.ok ? ok : j.error ?? 'Қате')
    setTimeout(() => setMsg(''), 3000)
    if (r.ok) await load()
    return r.ok
  }

  const rows = useMemo(
    () =>
      (d?.students ?? [])
        .map((s) => {
          const p = s.plan?.data ?? emptyPlan()
          const t = s.plan?.teacher ?? emptyTeacher()
          return { ...s, p, t, st: weekStat(p, t) }
        })
        .sort((a, b) => b.st.pct - a.st.pct || b.st.all - a.st.all),
    [d]
  )
  // Топ бойынша түсінбеген тақырыптар (пән + тақырып, неше оқушы)
  const topics = useMemo(() => {
    const m = new Map<string, { s: string; x: string; who: string[] }>()
    for (const r of rows)
      for (const u of r.p.unclear)
        if (u.x.trim() && !u.ok && !r.t.explained.includes(u.id)) {
          const k = `${u.s}|${u.x.trim().toLowerCase()}`
          const v = m.get(k) ?? { s: u.s, x: u.x.trim(), who: [] }
          v.who.push(r.name)
          m.set(k, v)
        }
    return Array.from(m.values()).sort((a, b) => b.who.length - a.who.length)
  }, [rows])

  if (!d) return <p className="py-10 text-center text-sm text-slate-500">Жүктелуде…</p>
  if (d.error) return <p className="py-10 text-center text-sm text-red-600">{d.error}</p>
  if (!d.groups.length) return <p className="py-10 text-center text-sm text-slate-500">НЗМ топтары табылмады.</p>

  const active = rows.filter((r) => r.st.all > 0).length
  const avg = active ? Math.round(rows.filter((r) => r.st.all).reduce((a, r) => a + r.st.pct, 0) / active) : 0
  const cur = rows.find((r) => r.id === open)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5">
          {d.groups.map((g) => (
            <button key={g.id} onClick={() => { setGid(g.id); setOpen(null) }} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${g.id === (d.group?.id ?? gid) ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white'}`}>{g.name}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          <button onClick={() => setWk(addDays(wk, -7))} className="h-9 w-9 rounded-lg hover:bg-slate-100">←</button>
          <span className="whitespace-nowrap px-1 text-sm font-semibold">{weekLabel(wk)}</span>
          <button onClick={() => setWk(addDays(wk, 7))} className="h-9 w-9 rounded-lg hover:bg-slate-100">→</button>
        </div>
      </div>

      {d.migration && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Жоспар кестесі әлі қосылмаған: Supabase-те <b>beles_planner_kestesi.sql</b> файлын бір рет іске қосыңыз.</div>
      )}
      {msg && <div className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white">{msg}</div>}

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ['Жоспар жазған', `${active} / ${rows.length}`, 'оқушы осы аптада'],
          ['Орташа орындалу', `${avg}%`, 'жоспар жазғандар арасында'],
          ['Түсініксіз тақырып', String(topics.reduce((a, x) => a + x.who.length, 0)), `${topics.length} түрлі тақырып`],
          ['Квест ұпайы', String(rows.reduce((a, r) => a + (r.quest?.points ?? 0), 0)), `${rows.filter((r) => r.quest?.points).length} оқушы квест орындады`],
        ].map(([a, b, c]) => (
          <div key={a} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">{a}</div>
            <div className="text-2xl font-extrabold">{b}</div>
            <div className="text-xs text-slate-400">{c}</div>
          </div>
        ))}
      </div>

      {/* Барлық топқа тапсырма */}
      <form onSubmit={(e) => { e.preventDefault(); if (task.x.trim()) void post({ action: 'task', all: true, day: task.day, x: task.x }, 'Тапсырма бүкіл топқа берілді').then((ok) => ok && setTask({ ...task, x: '' })) }} className="flex flex-wrap gap-2 rounded-2xl border border-blue-200 bg-blue-50/60 p-3">
        <span className="w-full text-sm font-bold text-blue-800">📌 Бүкіл топқа тапсырма беру</span>
        <select value={task.day} onChange={(e) => setTask({ ...task, day: +e.target.value })} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm">
          {DAYS.map((x, i) => <option key={x} value={i}>{x} · {shortDate(addDays(wk, i))}</option>)}
        </select>
        <input value={task.x} onChange={(e) => setTask({ ...task, x: e.target.value })} placeholder="Мысалы: 4-нұсқаның 1–20 есептерін шығару" className="min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-base" />
        <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Беру</button>
      </form>

      {topics.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-white p-4">
          <h3 className="font-bold">❓ Топ түсінбеген тақырыптар</h3>
          <p className="mb-2 text-xs text-slate-500">Көп оқушы жазған тақырыптар жоғарыда — келесі сабақта түсіндіруге.</p>
          <ul className="divide-y divide-slate-100">
            {topics.map((x) => (
              <li key={x.s + x.x} className="flex items-start justify-between gap-3 py-2">
                <div className="min-w-0">
                  <div className="font-semibold">{x.x}</div>
                  <div className="text-xs text-slate-500">{x.s} · {x.who.join(', ')}</div>
                </div>
                <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-bold text-amber-800">{x.who.length}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Оқушылар */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-500 sm:grid-cols-[minmax(0,1fr)_repeat(7,28px)_70px_60px_60px_90px]">
          <span>Оқушы</span>
          {DAYS_SHORT.map((x) => <span key={x} className="hidden text-center sm:block">{x}</span>)}
          <span className="text-right">Апта</span>
          <span className="hidden text-right sm:block">Нәтиже</span>
          <span className="hidden text-right sm:block">Квест</span>
          <span className="hidden text-right sm:block">Соңғы</span>
        </div>
        {rows.map((r) => (
          <div key={r.id}>
            <button onClick={() => setOpen(open === r.id ? null : r.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-slate-100 px-4 py-2.5 text-left hover:bg-slate-50 sm:grid-cols-[minmax(0,1fr)_repeat(7,28px)_70px_60px_60px_90px]">
              <span className="truncate font-medium">
                {r.name}
                {r.st.unclear > 0 && <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-xs font-bold text-amber-800">❓{r.st.unclear}</span>}
                {r.t.comment && <span className="ml-1 text-xs">💬</span>}
              </span>
              {DAYS_SHORT.map((x, i) => {
                const s = dayStat(r.p, r.t, i)
                return <span key={x} className={`hidden h-6 rounded text-center text-[11px] font-bold leading-6 sm:block ${s.all ? tone(s.pct) : 'bg-slate-50 text-slate-300'}`}>{s.all ? s.pct : '·'}</span>
              })}
              <span className={`rounded-lg px-2 py-0.5 text-right text-sm font-extrabold ${r.st.all ? tone(r.st.pct) : 'text-slate-300'}`}>{r.st.all ? `${r.st.pct}%` : '—'}</span>
              <span className="hidden text-right text-sm sm:block">{r.st.results || '—'}</span>
              <span className="hidden text-right text-sm font-bold text-amber-600 sm:block">{r.quest?.points ? `${r.quest.points}` : '—'}</span>
              <span className="hidden text-right text-xs text-slate-400 sm:block">{ago(r.plan?.updated_at ?? null)}</span>
            </button>
            {open === r.id && cur && <Detail r={cur} wk={wk} post={post} />}
          </div>
        ))}
      </section>
    </div>
  )
}

function Detail({ r, wk, post }: { r: Row & { p: PlanData; t: TeacherData }; wk: Date; post: (b: any, ok: string) => Promise<boolean> }) {
  const [comment, setComment] = useState(r.t.comment)
  const [tx, setTx] = useState({ x: '', day: (new Date().getDay() + 6) % 7 })
  const { p, t } = r
  return (
    <div className="space-y-3 border-b border-slate-200 bg-slate-50 p-4">
      <div className="grid gap-2 sm:grid-cols-7">
        {DAYS.map((dn, i) => {
          const own = p.days[i].t.filter((x) => x.x.trim())
          const tt = t.tasks.filter((x) => x.day === i)
          return (
            <div key={dn} className="rounded-xl border border-slate-200 bg-white p-2 text-xs">
              <div className="mb-1 font-bold">{dn.slice(0, 3)} · {shortDate(addDays(wk, i))}</div>
              {tt.map((x) => (
                <div key={x.id} className="flex items-start gap-1">
                  <span>{p.tdone.includes(x.id) ? '✅' : '📌'}</span>
                  <span className="min-w-0 flex-1">{x.x}</span>
                  <button onClick={() => post({ action: 'deltask', studentId: r.id, id: x.id }, 'Тапсырма алынды')} className="text-slate-300 hover:text-red-500" title="Алып тастау">✕</button>
                </div>
              ))}
              {own.map((x) => <div key={x.id} className={x.d ? 'text-slate-400 line-through' : ''}>{x.d ? '☑' : '☐'} {x.x}</div>)}
              {!tt.length && !own.length && <div className="text-slate-300">—</div>}
              {p.days[i].note && <div className="mt-1 rounded bg-slate-50 p-1 italic text-slate-600">{p.days[i].note}</div>}
            </div>
          )
        })}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-1 text-sm font-bold">📊 Жазған нәтижелері</div>
          {p.results.filter((x) => x.v.trim()).map((x) => <div key={x.id} className="flex justify-between gap-2 border-b border-slate-100 py-1 text-sm"><span>{x.s}{x.n ? ` · ${x.n}` : ''}</span><b className="whitespace-nowrap">{x.v}</b></div>)}
          {!p.results.some((x) => x.v.trim()) && <div className="text-sm text-slate-400">Жазылмаған</div>}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-1 text-sm font-bold">❓ Түсінбеген тақырыптары</div>
          {p.unclear.filter((x) => x.x.trim()).map((u) => {
            const exp = t.explained.includes(u.id)
            return (
              <div key={u.id} className="flex items-center justify-between gap-2 border-b border-slate-100 py-1 text-sm">
                <span className={u.ok || exp ? 'text-slate-400' : ''}>{u.s} · {u.x}{u.ok ? ' (өзі түсінді)' : ''}</span>
                <button onClick={() => post({ action: 'explain', studentId: r.id, id: u.id, ok: !exp }, exp ? 'Белгі алынды' : 'Түсіндірілді деп белгіленді')} className={`whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold ${exp ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-900 text-white'}`}>{exp ? '✓ Түсіндірілді' : 'Түсіндірдім'}</button>
              </div>
            )
          })}
          {!p.unclear.some((x) => x.x.trim()) && <div className="text-sm text-slate-400">Жоқ</div>}
        </div>
      </div>
      {(p.better || p.thanks) && (
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
          {p.better && <p><b>Не жақсартады:</b> {p.better}</p>}
          {p.thanks && <p className="mt-1"><b>Алғыс:</b> {p.thanks}</p>}
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        <form onSubmit={(e) => { e.preventDefault(); if (tx.x.trim()) void post({ action: 'task', studentIds: [r.id], day: tx.day, x: tx.x }, `${r.name}: тапсырма берілді`).then((ok) => ok && setTx({ ...tx, x: '' })) }} className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-1 text-sm font-bold">📌 Осы оқушыға тапсырма</div>
          <div className="flex gap-2">
            <select value={tx.day} onChange={(e) => setTx({ ...tx, day: +e.target.value })} className="rounded-lg border border-slate-200 px-2 text-sm">{DAYS_SHORT.map((x, i) => <option key={x} value={i}>{x}</option>)}</select>
            <input value={tx.x} onChange={(e) => setTx({ ...tx, x: e.target.value })} placeholder="Тапсырма…" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-2 text-base" />
            <button className="rounded-lg bg-blue-600 px-3 font-semibold text-white">+</button>
          </div>
        </form>
        <form onSubmit={(e) => { e.preventDefault(); void post({ action: 'comment', studentId: r.id, text: comment }, 'Пікір сақталды — оқушы жоспарында көрінеді') }} className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-1 text-sm font-bold">💬 Пікір (оқушы көреді)</div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} placeholder="Мысалы: Жарайсың! Келесі аптада геометрияға көбірек уақыт бөл." className="w-full resize-none rounded-lg border border-slate-200 px-2 py-1.5 text-base" />
          <button className="mt-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white">Сақтау</button>
        </form>
      </div>
    </div>
  )
}
