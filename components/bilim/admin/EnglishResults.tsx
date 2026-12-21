'use client'

import { useEffect, useState } from 'react'
import type { EnView } from '@/lib/englishResults'

const tone = (p: number) => (p >= 85 ? 'bg-emerald-100 text-emerald-800' : p >= 60 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800')
const LV: Record<string, string> = { C2: 'bg-purple-700', C1: 'bg-purple-600', B2: 'bg-indigo-600', B1: 'bg-blue-600', A2: 'bg-sky-500', A1: 'bg-teal-500' }

/** Ағылшын тілі: топтың барлық сөздік тесттері — оқушы деңгейі (CEFR) және әр тест нәтижесі */
export default function EnglishResults({ group }: { group: string }) {
  const [daily, setDaily] = useState(false)
  const [data, setData] = useState<(EnView & { error?: string }) | null>(null)
  useEffect(() => {
    let off = false
    setData(null)
    fetch(`/api/bilim-test/admin/english?group=${encodeURIComponent(group)}${daily ? '&daily=1' : ''}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => !off && setData(j))
      .catch((e) => !off && setData({ error: String(e) } as any))
    return () => {
      off = true
    }
  }, [group, daily])

  if (!data) return <p className="text-sm text-slate-500">Жүктелуде…</p>
  if (data.error) return <p className="text-sm text-red-600">{data.error}</p>
  const levels = ['C1', 'B2', 'B1', 'A2', 'A1']
  const count = Object.fromEntries(levels.map((l) => [l, data.students.filter((s) => s.level === l).length]))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {levels.filter((l) => count[l]).map((l) => (
          <span key={l} className={`rounded-full px-3 py-1 text-xs font-bold text-white ${LV[l]}`}>{l}: {count[l]}</span>
        ))}
        <span className="text-xs text-slate-500">{data.exams.length} тест · {data.students.filter((s) => s.done).length}/{data.students.length} оқушы тапсырған</span>
        <label className="ml-auto flex items-center gap-1.5 text-xs text-slate-600">
          <input type="checkbox" checked={daily} onChange={(e) => setDaily(e.target.checked)} /> Күнделікті сөздікті де қосу
        </label>
      </div>
      <p className="text-xs text-slate-500">
        Деңгей барлық тапсырған тесттердің сөздері бойынша есептеледі: деңгейдің сөздерінің кемі 70 %-ы дұрыс болса — меңгерілген. «+» — тесттегі ең жоғары деңгей де меңгерілген.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="sticky left-0 z-10 bg-slate-50 px-3 py-2 text-left">Оқушы</th>
              <th className="px-2 py-2">Деңгей</th>
              <th className="px-2 py-2 text-left">Деңгейлер бойынша</th>
              <th className="px-2 py-2">Орташа</th>
              {data.exams.map((e) => (
                <th key={e.id} className="min-w-[88px] px-2 py-2 text-left font-medium" title={e.title}>
                  <div className="line-clamp-2">{e.title}</div>
                  <div className="font-normal text-slate-400">{e.done} тапс. · {e.avg ?? '—'}%</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.students.map((s) => (
              <tr key={s.name} className="border-t border-slate-100">
                <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-3 py-2 font-medium">{s.name}</td>
                <td className="px-2 py-2 text-center">
                  {s.level ? <span className={`rounded-lg px-2 py-1 text-xs font-extrabold text-white ${LV[s.level] ?? 'bg-slate-500'}`}>{s.label}</span> : <span className="text-xs text-slate-400">{s.done ? 'A1-ден төмен' : '—'}</span>}
                </td>
                <td className="whitespace-nowrap px-2 py-2 text-xs text-slate-600">
                  {s.rows.map((r) => (
                    <span key={r.level} className={`mr-1 rounded px-1.5 py-0.5 ${tone(r.pct)}`}>{r.level} {r.pct}%</span>
                  ))}
                </td>
                <td className="px-2 py-2 text-center font-semibold tabular-nums">{s.avg ?? '—'}{s.avg !== null ? '%' : ''}</td>
                {data.exams.map((e) => {
                  const c = s.cells[e.id]
                  return (
                    <td key={e.id} className="px-2 py-2">
                      {c ? <span className={`rounded px-1.5 py-0.5 text-xs font-semibold tabular-nums ${tone(c.pct)}`} title={`${c.correct}/${c.total}`}>{c.pct}%</span> : <span className="text-xs text-slate-300">—</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
