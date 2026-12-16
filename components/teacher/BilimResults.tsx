'use client'

import { useEffect, useMemo, useState } from 'react'

type Col = { id: string; title: string; cat: string; date: string; max: number; questions: number }
type Cell = { score: number | null; correct: number | null }
type Resp = {
  subject: string | null
  groups: { id: string; name: string }[]
  group: { id: string; name: string } | null
  students?: string[]
  exams?: Col[]
  cells?: Record<string, Record<string, Cell>>
  error?: string
}

const tone = (p: number) => (p >= 80 ? 'bg-emerald-100 text-emerald-800' : p >= 60 ? 'bg-blue-100 text-blue-800' : p >= 40 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700')
const dmy = (d: string) => d.slice(0, 10).split('-').reverse().slice(0, 2).join('.')

// Мұғалім кабинеті: өз пәні бойынша Білім тексеру нәтижелері (топ → оқушы × сынақ)
export default function BilimResults() {
  const [group, setGroup] = useState<string | null>(null)
  const [data, setData] = useState<Resp | null>(null)
  const [fail, setFail] = useState('')
  const [cat, setCat] = useState('Барлығы')

  useEffect(() => {
    setData(null)
    fetch(`/api/teacher/bilim-results${group ? `?group=${encodeURIComponent(group)}` : ''}`, { cache: 'no-store' })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(j.error ?? 'Жүктелмеді')
        setData(j)
        if (!group && j.group) setGroup(j.group.id)
      })
      .catch((e) => setFail(e.message))
  }, [group])

  const cats = useMemo(() => ['Барлығы', ...Array.from(new Set((data?.exams ?? []).map((e) => e.cat)))], [data])
  const cols = (data?.exams ?? []).filter((e) => cat === 'Барлығы' || e.cat === cat)
  const rows = useMemo(() => {
    if (!data?.students) return []
    return data.students
      .map((name) => {
        const ps = cols.map((c) => { const v = data.cells?.[c.id]?.[name]?.score; return typeof v === 'number' && c.max ? v / c.max : null }).filter((p): p is number => p !== null)
        return { name, avg: ps.length ? Math.round((ps.reduce((a, b) => a + b, 0) / ps.length) * 100) : null, n: ps.length }
      })
      .sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1) || a.name.localeCompare(b.name, 'kk'))
  }, [data, cols])

  if (fail) return <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{fail}</p>
  if (data && !data.groups.length)
    return (
      <p className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500">
        «{data.subject ?? 'Сіздің пәніңіз'}» бойынша Білім тексеру топтары табылмады.
      </p>
    )

  return (
    <section className="mt-6 space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-zinc-600">
          Білім тексеру сынағының нәтижелері{data?.subject ? <> · <b>{data.subject}</b></> : ''}: айлық БТС, апталық және пән тесттері.
        </p>
        <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {(data?.groups ?? []).map((g) => (
            <button key={g.id} ref={(el) => { if (el && group === g.id) el.scrollIntoView({ block: 'nearest', inline: 'center' }) }} onClick={() => { setGroup(g.id); setCat('Барлығы') }} className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium ${group === g.id ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700'}`}>
              {g.name.replace(/^ҰБТ:\s*/, '')}
            </button>
          ))}
        </div>
        {cats.length > 2 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`rounded-lg px-2.5 py-1 text-xs font-medium ${cat === c ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-600'}`}>{c}</button>
            ))}
          </div>
        )}
      </div>

      {!data ? (
        <p className="text-sm text-zinc-500">Жүктелуде…</p>
      ) : !cols.length ? (
        <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500">Бұл топта әзірге сынақ жоқ.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <table className="w-full whitespace-nowrap text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-left text-[11px] uppercase tracking-wide text-zinc-500">
                <th className="sticky left-0 z-10 bg-zinc-50 px-3 py-2.5">Оқушы</th>
                <th className="px-2 py-2.5 text-center">Орт.</th>
                {cols.map((c) => {
                  const vs = Object.values(data.cells?.[c.id] ?? {}).map((x) => x.score).filter((v): v is number => typeof v === 'number')
                  const avg = vs.length && c.max ? Math.round((vs.reduce((a, b) => a + b, 0) / vs.length / c.max) * 100) : null
                  return (
                    <th key={c.id} className="px-2 py-2 text-center font-semibold normal-case" title={c.title}>
                      <div className="max-w-[8.5rem] truncate text-xs text-zinc-800">{c.title}</div>
                      <div className="text-[10px] font-normal text-zinc-500">{dmy(c.date)} · {c.cat}{avg !== null ? ` · ${avg}%` : ''}</div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className={`border-b border-zinc-100 last:border-0 ${r.n ? '' : 'opacity-50'}`}>
                  <td className="sticky left-0 z-10 max-w-[44vw] truncate bg-white px-3 py-2 font-medium sm:max-w-none">{r.name}</td>
                  <td className="px-2 py-2 text-center font-semibold tabular-nums">{r.avg === null ? <span className="text-zinc-300">—</span> : `${r.avg}%`}</td>
                  {cols.map((c) => {
                    const v = data.cells?.[c.id]?.[r.name]
                    if (!v) return <td key={c.id} className="px-2 py-2 text-center text-zinc-300">—</td>
                    if (v.score === null) return <td key={c.id} className="px-2 py-2 text-center text-xs text-zinc-400" title="Кілт әлі енгізілмеген">тапсырды</td>
                    const p = c.max ? Math.round((v.score / c.max) * 100) : 0
                    return (
                      <td key={c.id} className="px-2 py-2 text-center">
                        <span className={`inline-block min-w-[3.5rem] rounded-lg px-2 py-0.5 text-[13px] font-semibold tabular-nums ${tone(p)}`} title={v.correct !== null ? `${v.correct}/${c.questions} дұрыс · ${p}%` : `${p}%`}>
                          {v.score}/{c.max}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-zinc-500">Жаңа сынақтар сол жақта. «Орт.» — таңдалған сынақтар бойынша орташа пайыз. Сұр «—» — тапсырмаған.</p>
    </section>
  )
}
