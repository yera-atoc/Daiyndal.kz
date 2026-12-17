'use client'

import { useEffect, useState } from 'react'

type Row = { id: string; name: string; lessons: number[]; lessonsDone: number; solved: number; mocks: { v: string; score: number; d: string }[]; at: string | null }
const TOTAL = 42
const MOCKS = ['1', '2', '3', '4', '5', '6']
const best = (r: Row, v: string) => { const s = r.mocks.filter((m) => m.v === v).map((m) => m.score); return s.length ? Math.max(...s) : null }
const tone = (p: number) => (p >= 160 ? 'bg-emerald-100 text-emerald-700' : p >= 120 ? 'bg-blue-100 text-blue-700' : p >= 80 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700')
const ago = (iso: string | null) => {
  if (!iso) return '—'
  const d = Math.floor((Date.now() - Date.parse(iso)) / 86400000)
  return d <= 0 ? 'бүгін' : d === 1 ? 'кеше' : `${d} күн бұрын`
}

/** Daiyndal.English курсындағы прогресс: сабақтар (42-ден), сынақ балдары (200-ден) */
export default function NisEnglishResults({ group }: { group: string }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [ready, setReady] = useState(true)
  useEffect(() => {
    setRows(null)
    fetch(`/api/nis-english/report?group=${encodeURIComponent(group)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => { setReady(j.ready !== false); setRows(j.students ?? []) })
      .catch(() => setRows([]))
  }, [group])

  const sorted = (rows ?? []).slice().sort((a, b) => b.lessonsDone - a.lessonsDone || a.name.localeCompare(b.name))
  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">📖 Daiyndal.English · ағылшын курсы</h3>
          <p className="text-sm text-slate-500">Оқушы Белес кабинетіндегі батырма арқылы кірсе, прогресі осында түседі.</p>
        </div>
        <a href="https://nis-english.vercel.app" target="_blank" rel="noopener" className="shrink-0 rounded-xl bg-[#9b1c31] px-3 py-2 text-sm font-semibold text-white">Сайт →</a>
      </div>
      {!ready && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Деректер кестесі (ne_progress) әлі жасалмаған.</p>}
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
                      <div className="h-1.5 w-16 overflow-hidden rounded bg-slate-100"><div className="h-full bg-[#9b1c31]" style={{ width: `${Math.round((r.lessonsDone / TOTAL) * 100)}%` }} /></div>
                      <span className="tabular-nums">{r.lessonsDone}/{TOTAL}</span>
                    </div>
                  </td>
                  <td className="px-2 tabular-nums">{r.solved || '—'}</td>
                  {MOCKS.map((m) => { const s = best(r, m); return <td key={m} className="px-1 text-center">{s === null ? <span className="text-slate-300">—</span> : <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums ${tone(s)}`}>{s}</span>}</td> })}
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
