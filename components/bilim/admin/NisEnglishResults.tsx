'use client'

import { useEffect, useState } from 'react'

type Row = { id: string; name: string; lessons: number[]; lessonsDone: number; solved: number; mocks: { v: string; score: number; d: string }[]; at: string | null }
const COURSES = {
  ne: { api: '/api/nis-english/report', total: 42, max: 200, title: '📖 Daiyndal.English · ағылшын курсы', link: '/admin/nis-english', color: '#9b1c31', table: 'ne_progress' },
  atoc: { api: '/api/atoc/report', total: 64, max: 100, title: '🅰️ AtoC · Pre-IELTS курсы', link: '/admin/atoc', color: '#1f4fe0', table: 'atoc_progress' },
} as const
export type CourseKey = keyof typeof COURSES
const MOCKS = ['1', '2', '3', '4', '5', '6']
const best = (r: Row, v: string) => { const s = r.mocks.filter((m) => m.v === v).map((m) => m.score); return s.length ? Math.max(...s) : null }
const tone = (score: number, max: number, p = (score / max) * 200) => (p >= 0.8 * 200 ? 'bg-emerald-100 text-emerald-700' : p >= 0.6 * 200 ? 'bg-blue-100 text-blue-700' : p >= 0.4 * 200 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700')
const ago = (iso: string | null) => {
  if (!iso) return '—'
  const d = Math.floor((Date.now() - Date.parse(iso)) / 86400000)
  return d <= 0 ? 'бүгін' : d === 1 ? 'кеше' : `${d} күн бұрын`
}

/** Daiyndal.English курсындағы прогресс: сабақтар (42-ден), сынақ балдары (200-ден) */
export default function NisEnglishResults({ group, bare = false, course = 'ne' }: { group: string; bare?: boolean; course?: CourseKey }) {
  const C = COURSES[course]
  const TOTAL = C.total
  const [rows, setRows] = useState<Row[] | null>(null)
  const [ready, setReady] = useState(true)
  useEffect(() => {
    setRows(null)
    fetch(`${C.api}?group=${encodeURIComponent(group)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => { setReady(j.ready !== false); setRows(j.students ?? []) })
      .catch(() => setRows([]))
  }, [group, C.api])

  const sorted = (rows ?? []).slice().sort((a, b) => b.lessonsDone - a.lessonsDone || a.name.localeCompare(b.name))
  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {!bare && <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{C.title}</h3>
          <p className="text-sm text-slate-500">Оқушы Белес кабинетіндегі батырма арқылы кірсе, прогресі осында түседі.</p>
        </div>
        <a href={C.link} className="shrink-0 rounded-xl px-3 py-2 text-sm font-semibold text-white" style={{ background: C.color }}>Толық →</a>
      </div>}
      {!ready && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Деректер кестесі ({C.table}) әлі жасалмаған.</p>}
      {rows === null ? (
        <p className="text-sm text-slate-500">Жүктелуде…</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="sticky left-0 bg-white py-2 pr-3">Оқушы</th>
                <th className="px-2">Сабақ</th>
                <th className="px-2">Сұрақ</th>
                {MOCKS.map((m) => <th key={m} className="px-1 text-center">{m}-сын.</th>)}
                <th className="px-2">Соңғы кіру</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.id} className={`border-b last:border-0 ${r.at ? '' : 'opacity-50'}`}>
                  <td className="sticky left-0 bg-white py-2 pr-3 font-medium">{r.name}</td>
                  <td className="px-2">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded bg-slate-100"><div className="h-full" style={{ background: C.color,  width: `${Math.round((r.lessonsDone / TOTAL) * 100)}%` }} /></div>
                      <span className="tabular-nums">{r.lessonsDone}/{TOTAL}</span>
                    </div>
                  </td>
                  <td className="px-2 tabular-nums">{r.solved || '—'}</td>
                  {MOCKS.map((m) => { const s = best(r, m); return <td key={m} className="px-1 text-center">{s === null ? <span className="text-slate-300">—</span> : <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums ${tone(s, C.max)}`}>{s}</span>}</td> })}
                  <td className="px-2 text-slate-500">{ago(r.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
