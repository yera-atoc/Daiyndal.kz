'use client'

// Оқушының апталық жоспары (НЗМ топтары): күн сайынғы тапсырмалар, мұғалімнің тапсырмалары,
// апталық нәтижелер, түсінбеген тақырыптар және апта қорытындысы. Өзгерістер өзі сақталады.
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DAYS, DAYS_SHORT, MAX_TASKS, PLAN_SUBJECTS, addDays, dayKey, dayStat, emptyPlan, emptyTeacher, mondayOf, newId, shortDate, weekLabel, weekStat,
  type PlanData, type TeacherData,
} from '@/lib/planner'
import Quests from './Quests'

const Ring = ({ pct, size = 64, color = '#2563eb' }: { pct: number; size?: number; color?: string }) => (
  <div className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: `conic-gradient(${color} ${pct * 3.6}deg, #e5e7eb 0)` }}>
    <div className="grid place-items-center rounded-full bg-white font-extrabold text-slate-900" style={{ width: size * 0.76, height: size * 0.76, fontSize: size * 0.24 }}>{pct}%</div>
  </div>
)
const DAY_COL = ['#fde2bd', '#fecdc2', '#fbe3a6', '#e4dafa', '#c9e8f6', '#cdefd9', '#f8d3e5']

export default function StudentPlanner() {
  const [wk, setWk] = useState(() => mondayOf(new Date()))
  const todayIdx = (new Date().getDay() + 6) % 7
  const thisWeek = dayKey(wk) === dayKey(mondayOf(new Date()))
  const [day, setDay] = useState(todayIdx)
  const [p, setP] = useState<PlanData>(emptyPlan())
  const [t, setT] = useState<TeacherData>(emptyTeacher())
  const [state, setState] = useState<'load' | 'ok' | 'saving' | 'saved' | 'err'>('load')
  const [err, setErr] = useState('')
  const [newTask, setNewTask] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pending = useRef<PlanData | null>(null)
  const week = dayKey(wk)
  const [reload, setReload] = useState(0)

  const flush = useCallback(async (w: string) => {
    const data = pending.current
    if (!data) return
    pending.current = null
    setState('saving')
    const r = await fetch('/api/bilim-test/planner', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ week: w, data }) }).catch(() => null)
    setState(r?.ok ? 'saved' : 'err')
  }, [])

  useEffect(() => {
    let off = false
    setState('load')
    fetch(`/api/bilim-test/planner?week=${week}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => {
        if (off) return
        if (j.error) { setErr(j.error); setState('err'); return }
        setErr('')
        setP(j.data ?? emptyPlan())
        setT(j.teacher ?? emptyTeacher())
        setState('ok')
      })
      .catch(() => !off && setState('err'))
    return () => {
      off = true
    }
  }, [week, reload])
  // Апта ауысқанда не бет жабылғанда — сақталмағанын жіберу
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); void flush(week) }, [week, flush])

  const edit = (fn: (x: PlanData) => PlanData) => {
    setP((cur) => {
      const next = fn(structuredClone(cur))
      pending.current = next
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => void flush(week), 700)
      setState('saving')
      return next
    })
  }

  const ws = weekStat(p, t)
  const ds = dayStat(p, t, day)
  const tTasks = t.tasks.filter((x) => x.day === day)
  const own = p.days[day].t
  const addTask = () => {
    const x = newTask.trim()
    if (!x || own.length >= MAX_TASKS) return
    edit((c) => { c.days[day].t.push({ id: newId(), x, d: false }); return c })
    setNewTask('')
  }

  if (err) return <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">{err}</div>

  return (
    <div className="mx-auto max-w-xl pb-16">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Апталық жоспар</h1>
        <span className="text-xs text-slate-400">{state === 'saving' ? 'Сақталуда…' : state === 'saved' ? 'Сақталды ✓' : state === 'err' ? 'Сақталмады — интернетті тексер' : ''}</span>
      </div>

      {/* Апта + жалпы прогресс */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <button onClick={() => setWk(addDays(wk, -7))} className="h-10 w-10 rounded-xl bg-white/15 text-lg font-bold" aria-label="Алдыңғы апта">←</button>
          <div className="text-center">
            <div className="font-bold">{weekLabel(wk)}</div>
            {!thisWeek && <button onClick={() => { setWk(mondayOf(new Date())); setDay(todayIdx) }} className="text-xs underline opacity-90">Осы аптаға қайту</button>}
          </div>
          <button onClick={() => setWk(addDays(wk, 7))} className="h-10 w-10 rounded-xl bg-white/15 text-lg font-bold" aria-label="Келесі апта">→</button>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <Ring pct={ws.pct} size={76} color="#facc15" />
          <div className="grid flex-1 grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/15 p-2"><div className="text-xl font-extrabold">{ws.ok}/{ws.all}</div><div className="text-[11px] opacity-85">тапсырма</div></div>
            <div className="rounded-xl bg-white/15 p-2"><div className="text-xl font-extrabold">{ws.activeDays}/7</div><div className="text-[11px] opacity-85">белсенді күн</div></div>
            <div className="rounded-xl bg-white/15 p-2"><div className="text-xl font-extrabold">{ws.unclear}</div><div className="text-[11px] opacity-85">түсініксіз тақырып</div></div>
          </div>
        </div>
      </div>

      {t.comment && (
        <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="text-xs font-bold text-emerald-700">💬 Мұғалімнің пікірі{t.by ? ` · ${t.by}` : ''}</div>
          <p className="mt-1 whitespace-pre-line text-sm text-slate-800">{t.comment}</p>
        </div>
      )}

      {/* Күндер */}
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {DAYS_SHORT.map((d, i) => {
          const s = dayStat(p, t, i)
          const isToday = thisWeek && i === todayIdx
          return (
            <button key={d} onClick={() => setDay(i)} className={`rounded-xl border-2 px-0.5 py-1.5 text-center transition ${day === i ? 'border-slate-900' : 'border-transparent'}`} style={{ background: DAY_COL[i] }}>
              <div className="text-xs font-bold text-slate-700">{d}</div>
              <div className="text-[11px] text-slate-600">{shortDate(addDays(wk, i)).split(' ')[0]}</div>
              <div className={`mt-0.5 text-xs font-extrabold ${s.all && s.ok === s.all ? 'text-emerald-700' : 'text-slate-800'}`}>{s.all ? `${s.pct}%` : '·'}</div>
              {isToday && <div className="mx-auto mt-0.5 h-1 w-4 rounded bg-blue-600" />}
            </button>
          )
        })}
      </div>

      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-3" style={{ background: DAY_COL[day] }}>
          <div>
            <div className="text-lg font-bold">{DAYS[day]}</div>
            <div className="text-xs text-slate-600">{shortDate(addDays(wk, day))} · орындалды {ds.ok}, қалды {ds.all - ds.ok}</div>
          </div>
          <Ring pct={ds.pct} size={54} color="#0f172a" />
        </div>
        <ul className="divide-y divide-slate-100 px-3">
          {tTasks.map((x) => {
            const done = p.tdone.includes(x.id)
            return (
              <li key={x.id} className="flex items-center gap-3 py-2.5">
                <input type="checkbox" checked={done} onChange={(e) => edit((c) => { c.tdone = e.target.checked ? [...c.tdone, x.id] : c.tdone.filter((y) => y !== x.id); return c })} className="h-5 w-5 shrink-0 accent-emerald-600" />
                <div className="min-w-0 flex-1">
                  <div className={done ? 'text-slate-400 line-through' : ''}>{x.x}</div>
                  <div className="text-[11px] font-semibold text-emerald-700">📌 Мұғалімнен{x.by ? ` · ${x.by}` : ''}</div>
                </div>
              </li>
            )
          })}
          {own.map((x, j) => (
            <li key={x.id} className="flex items-center gap-3 py-1.5">
              <input type="checkbox" checked={x.d} onChange={(e) => edit((c) => { c.days[day].t[j].d = e.target.checked; return c })} className="h-5 w-5 shrink-0 accent-emerald-600" />
              <input value={x.x} onChange={(e) => edit((c) => { c.days[day].t[j].x = e.target.value; return c })} className={`min-w-0 flex-1 bg-transparent py-1.5 text-base outline-none ${x.d ? 'text-slate-400 line-through' : ''}`} />
              <button onClick={() => edit((c) => { c.days[day].t.splice(j, 1); return c })} className="h-8 w-8 shrink-0 rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500" aria-label="Өшіру">✕</button>
            </li>
          ))}
          {!tTasks.length && !own.length && <li className="py-4 text-center text-sm text-slate-400">Бұл күнге тапсырма жоқ. Төменнен қос 👇</li>}
        </ul>
        {own.length < MAX_TASKS && (
          <form onSubmit={(e) => { e.preventDefault(); addTask() }} className="flex gap-2 border-t border-slate-100 p-3">
            <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Жаңа тапсырма: мысалы, 20 есеп шығару" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-base outline-none focus:border-blue-500" />
            <button className="rounded-xl bg-blue-600 px-4 font-semibold text-white">+</button>
          </form>
        )}
        <div className="border-t border-slate-100 p-3">
          <textarea value={p.days[day].note} onChange={(e) => edit((c) => { c.days[day].note = e.target.value; return c })} rows={2} placeholder="Күн туралы жазба (не үйрендім, не қиын болды)…" className="w-full resize-none rounded-xl bg-slate-50 px-3 py-2 text-base outline-none focus:bg-white focus:ring-2 focus:ring-blue-200" />
        </div>
      </div>

      {/* Квесттер: оқу → тексеру → ұпай; тапсырма бүгінгі жоспарға түседі */}
      <Quests onTask={() => { if (thisWeek) { void flush(week).then(() => setReload((x) => x + 1)) } }} />

      {/* Нәтижелер */}
      <Section title="📊 Осы аптадағы нәтижелерім" hint="Тест, сынақ, үй жұмысы — балын жаз, мұғалім көреді.">
        {p.results.map((r, j) => (
          <div key={r.id} className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_auto] items-center gap-2 border-b border-slate-100 py-2">
            <select value={r.s} onChange={(e) => edit((c) => { c.results[j].s = e.target.value; return c })} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm">
              {PLAN_SUBJECTS.map((s) => <option key={s}>{s}</option>)}
            </select>
            <input value={r.v} onChange={(e) => edit((c) => { c.results[j].v = e.target.value; return c })} placeholder="32/40" className="rounded-lg border border-slate-200 px-2 py-2 text-base" />
            <button onClick={() => edit((c) => { c.results.splice(j, 1); return c })} className="h-9 w-9 rounded-lg text-slate-300 hover:text-red-500" aria-label="Өшіру">✕</button>
            <input value={r.n} onChange={(e) => edit((c) => { c.results[j].n = e.target.value; return c })} placeholder="Қандай тест? (мыс. апталық тест, 2-нұсқа)" className="col-span-3 rounded-lg bg-slate-50 px-2 py-1.5 text-sm outline-none" />
          </div>
        ))}
        <button onClick={() => edit((c) => { c.results.push({ id: newId(), s: PLAN_SUBJECTS[0], v: '', n: '' }); return c })} className="mt-2 w-full rounded-xl border-2 border-dashed border-slate-200 py-2.5 text-sm font-semibold text-slate-500">+ Нәтиже қосу</button>
      </Section>

      {/* Түсінбеген тақырыптар */}
      <Section title="❓ Түсінбеген тақырыптарым" hint="Жаз — мұғалім көріп, сабақта түсіндіреді. Түсінсең, «Түсіндім» бас.">
        {p.unclear.map((u, j) => {
          const exp = t.explained.includes(u.id)
          const solved = u.ok || exp
          return (
            <div key={u.id} className={`mb-2 rounded-xl border p-2.5 ${solved ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
              <div className="flex gap-2">
                <select value={u.s} onChange={(e) => edit((c) => { c.unclear[j].s = e.target.value; return c })} className="w-36 shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm">
                  {PLAN_SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button onClick={() => edit((c) => { c.unclear.splice(j, 1); return c })} className="ml-auto h-8 w-8 rounded-lg text-slate-400 hover:text-red-500" aria-label="Өшіру">✕</button>
              </div>
              <input value={u.x} onChange={(e) => edit((c) => { c.unclear[j].x = e.target.value; return c })} placeholder="Тақырып: мысалы, пайыз есептері" className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-base" />
              <div className="mt-2 flex items-center justify-between gap-2 text-sm">
                <span className={solved ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-800'}>{exp ? '✓ Мұғалім түсіндірді' : u.ok ? '✓ Түсіндім' : '• Әлі түсініксіз'}</span>
                <button onClick={() => edit((c) => { c.unclear[j].ok = !c.unclear[j].ok; return c })} className={`rounded-lg px-3 py-1.5 font-semibold ${u.ok ? 'bg-white text-slate-600' : 'bg-emerald-600 text-white'}`}>{u.ok ? 'Қайта ашу' : 'Түсіндім ✓'}</button>
              </div>
            </div>
          )
        })}
        <button onClick={() => edit((c) => { c.unclear.push({ id: newId(), s: PLAN_SUBJECTS[0], x: '', ok: false }); return c })} className="w-full rounded-xl border-2 border-dashed border-slate-200 py-2.5 text-sm font-semibold text-slate-500">+ Тақырып қосу</button>
      </Section>

      {/* Қорытынды */}
      <Section title="🌱 Апта қорытындысы">
        <label className="text-sm font-semibold text-slate-600">Не жақсартуға болады?</label>
        <textarea value={p.better} onChange={(e) => edit((c) => { c.better = e.target.value; return c })} rows={2} className="mt-1 w-full resize-none rounded-xl bg-slate-50 px-3 py-2 text-base outline-none focus:bg-white focus:ring-2 focus:ring-blue-200" />
        <label className="mt-2 block text-sm font-semibold text-slate-600">Неге алғыс айтамын?</label>
        <textarea value={p.thanks} onChange={(e) => edit((c) => { c.thanks = e.target.value; return c })} rows={2} className="mt-1 w-full resize-none rounded-xl bg-slate-50 px-3 py-2 text-base outline-none focus:bg-white focus:ring-2 focus:ring-blue-200" />
      </Section>
    </div>
  )
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="font-bold">{title}</h2>
      {hint && <p className="mb-2 text-xs text-slate-500">{hint}</p>}
      {children}
    </section>
  )
}
