'use client'

// «Жоспар» (автоматты): оқушы ештеңе жазбайды — сайт бүгінгі тапсырмаларды өзі жинайды, орындалғанын өзі белгілейді.
// + «Түсінбедім» (бір басумен мұғалімге), мұғалімнің тапсырмалары мен пікірі, апта қорытындысы.
import { useEffect, useState } from 'react'
import { DAYS_SHORT, PLAN_SUBJECTS, dayKey as dk, emptyPlan, emptyTeacher, mondayOf, newId, type PlanData, type TeacherData } from '@/lib/planner'

export type PlanItem = { id: string; icon: string; title: string; sub: string; minutes: number; done: boolean; go: () => void }
type WeekData = { today: string; days: { day: string; tasks: number; questions: number; correct: number }[]; week: { tasks: number; activeDays: number; pct: number | null }; prev: { tasks: number; pct: number | null } }

export default function AutoPlan({ items, name }: { items: PlanItem[]; name: string }) {
  const week = dk(mondayOf(new Date()))
  const todayIdx = (new Date().getDay() + 6) % 7
  const [p, setP] = useState<PlanData>(emptyPlan())
  const [t, setT] = useState<TeacherData>(emptyTeacher())
  const [w, setW] = useState<WeekData | null>(null)
  const [subj, setSubj] = useState<string>(PLAN_SUBJECTS[0])
  const [topic, setTopic] = useState('')
  const [open, setOpen] = useState(false)
  const [msg, setMsg] = useState('')
  useEffect(() => {
    fetch(`/api/bilim-test/planner?week=${week}`, { cache: 'no-store' }).then((r) => r.json()).then((j) => { if (!j.error) { setP(j.data ?? emptyPlan()); setT(j.teacher ?? emptyTeacher()) } }).catch(() => null)
    fetch('/api/bilim-test/week', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then(setW).catch(() => null)
  }, [week])
  const save = async (next: PlanData) => {
    setP(next)
    await fetch('/api/bilim-test/planner', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ week, data: next }) }).catch(() => null)
  }
  // Мұғалімнің бүгінгі тапсырмалары — қолмен белгіленеді
  const tTasks = t.tasks.filter((x) => x.day === todayIdx)
  const all = items.length + tTasks.length
  const doneN = items.filter((x) => x.done).length + tTasks.filter((x) => p.tdone.includes(x.id)).length
  const pct = all ? Math.round((doneN / all) * 100) : 0
  const mins = items.filter((x) => !x.done).reduce((a, x) => a + x.minutes, 0)
  const addUnclear = async () => {
    const x = topic.trim()
    if (!x) return
    await save({ ...p, unclear: [...p.unclear, { id: newId(), s: subj, x: x.slice(0, 200), ok: false }].slice(-30) })
    setTopic('')
    setOpen(false)
    setMsg('Жіберілді! Мұғалім келесі сабақта түсіндіреді.')
    setTimeout(() => setMsg(''), 3500)
  }
  const maxTasks = Math.max(1, ...(w?.days.map((d) => d.tasks) ?? [1]))

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* Бүгін */}
      <section className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#16a34a ${pct * 3.6}deg, #e5e7eb 0)` }}>
            <div className="grid h-12 w-12 place-items-center rounded-full bg-white text-sm font-extrabold">{doneN}/{all}</div>
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold">Бүгінгі жоспар</h2>
            <p className="text-sm text-slate-500">
              {all === 0 ? 'Бүгінге тапсырма жоқ — демал 🙂' : doneN === all ? `Бәрі орындалды, ${name.split(' ')[1] || name}! 🎉` : `Қалғаны шамамен ${mins} минут`}
            </p>
          </div>
        </div>
        <div className="mt-3 space-y-2">
          {items.map((x) => (
            <button key={x.id} onClick={x.go} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left ${x.done ? 'border-transparent bg-emerald-50/60' : 'border-slate-200 active:bg-slate-50'}`}>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${x.done ? 'bg-emerald-500 text-white' : 'border-2 border-slate-300'}`}>{x.done ? '✓' : ''}</span>
              <span className="text-xl">{x.icon}</span>
              <span className="min-w-0 flex-1">
                <span className={`block font-semibold ${x.done ? 'text-slate-500 line-through decoration-slate-300' : ''}`}>{x.title}</span>
                <span className="block truncate text-xs text-slate-500">{x.sub}</span>
              </span>
              {!x.done && <span className="shrink-0 text-xs text-slate-400">~{x.minutes} мин</span>}
            </button>
          ))}
          {tTasks.map((x) => {
            const d = p.tdone.includes(x.id)
            return (
              <button key={x.id} onClick={() => save({ ...p, tdone: d ? p.tdone.filter((i) => i !== x.id) : [...p.tdone, x.id] })} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left ${d ? 'border-transparent bg-emerald-50/60' : 'border-violet-200 bg-violet-50/40'}`}>
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${d ? 'bg-emerald-500 text-white' : 'border-2 border-violet-300'}`}>{d ? '✓' : ''}</span>
                <span className="text-xl">👩‍🏫</span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-semibold ${d ? 'text-slate-500 line-through' : ''}`}>{x.x}</span>
                  <span className="block text-xs text-violet-600">Мұғалімнің тапсырмасы{x.by ? ` · ${x.by}` : ''} — орындаған соң белгіле</span>
                </span>
              </button>
            )
          })}
        </div>
        {t.comment && <p className="mt-3 rounded-xl bg-violet-50 px-3 py-2 text-sm text-violet-900">👩‍🏫 <b>Мұғалімнің пікірі:</b> {t.comment}</p>}
      </section>

      {/* Түсінбедім */}
      <section className="rounded-[22px] border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold">🙋 Түсінбеген тақырып</h3>
            <p className="text-xs text-slate-500">Белгіле — мұғалім көреді және сабақта түсіндіреді</p>
          </div>
          {!open && <button onClick={() => setOpen(true)} className="shrink-0 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white">+ Түсінбедім</button>}
        </div>
        {open && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {PLAN_SUBJECTS.map((s) => (
                <button key={s} onClick={() => setSubj(s)} className={`rounded-lg px-2.5 py-1 text-sm ${subj === s ? 'bg-blue-600 font-semibold text-white' : 'bg-slate-100 text-slate-600'}`}>{s}</button>
              ))}
            </div>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Мысалы: бөлшектерді бөлу, 12-сұрақ…" className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 outline-none focus:border-blue-600" />
            <div className="flex gap-2">
              <button disabled={!topic.trim()} onClick={addUnclear} className="flex-1 rounded-xl bg-blue-600 py-2 font-semibold text-white disabled:opacity-40">Мұғалімге жіберу</button>
              <button onClick={() => setOpen(false)} className="rounded-xl border px-3 text-sm text-slate-500">Болдырмау</button>
            </div>
          </div>
        )}
        {msg && <p className="mt-2 text-sm font-semibold text-emerald-700">{msg}</p>}
        {p.unclear.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {p.unclear.map((u) => {
              const ok = u.ok || t.explained.includes(u.id)
              return (
                <li key={u.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <span className="shrink-0 rounded bg-white px-1.5 text-xs text-slate-500">{u.s}</span>
                  <span className={`min-w-0 flex-1 ${ok ? 'text-slate-400 line-through' : ''}`}>{u.x}</span>
                  <span className={`shrink-0 text-xs font-semibold ${ok ? 'text-emerald-600' : 'text-amber-600'}`}>{ok ? 'түсіндірілді ✓' : 'күтуде'}</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Апта */}
      {w && (
        <section className="rounded-[22px] border border-slate-200 bg-white p-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-extrabold">📅 Осы апта</h3>
            <span className="text-sm text-slate-500">{w.week.activeDays}/7 күн белсенді</span>
          </div>
          <div className="mt-3 flex h-24 items-end gap-2">
            {w.days.map((d, i) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] tabular-nums text-slate-500">{d.tasks || ''}</span>
                <div className={`w-full rounded-t-md ${d.tasks ? 'bg-emerald-500' : i <= todayIdx ? 'bg-red-200' : 'bg-slate-100'}`} style={{ height: `${d.tasks ? 12 + (d.tasks / maxTasks) * 52 : 6}px` }} />
                <span className={`text-[11px] ${i === todayIdx ? 'font-bold text-blue-600' : 'text-slate-500'}`}>{DAYS_SHORT[i]}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 p-2">
              <div className="text-xl font-extrabold tabular-nums">{w.week.tasks}</div>
              <div className="text-xs text-slate-500">тапсырма{w.prev.tasks ? ` · өткен апта ${w.prev.tasks}` : ''}</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-2">
              <div className="text-xl font-extrabold tabular-nums">{w.week.pct !== null ? `${w.week.pct}%` : '—'}</div>
              <div className="text-xs text-slate-500">дұрыс жауап{w.prev.pct !== null ? ` · өткен апта ${w.prev.pct}%` : ''}</div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
