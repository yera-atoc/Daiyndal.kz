'use client'

import { useEffect, useMemo, useState } from 'react'
import { BRAND } from '@/components/bilim/admin/shared'
import { PREP_KINDS, prepKind, type PrepKind } from '@/lib/prepTopics'

type Cell = { name: string; exam: string; score: number; max: number; correct: number; questions: number; at: string | null }
type Data = { exams: { id: string; title: string }[]; students: string[]; cells: Cell[] }

const vNo = (id: string) => Number(/-v(\d+)$/.exec(id)?.[1] ?? 0)
const tone = (p: number) => (p >= 80 ? { bg: '#DCFCE7', fg: '#15803D' } : p >= 60 ? { bg: '#E0EAFF', fg: '#1D4ED8' } : p >= 40 ? { bg: '#FEF3C7', fg: '#B45309' } : { bg: '#FEE2E2', fg: '#B91C1C' })

/** Соңғы тапсыру ғана саналады (практикада қайта тапсыруға болады) */
export function latestCells(cells: Cell[]): Map<string, Cell> {
  const m = new Map<string, Cell>()
  for (const c of cells) {
    const k = `${c.name}|${c.exam}`
    const o = m.get(k)
    if (!o || (c.at ?? '') > (o.at ?? '')) m.set(k, c)
  }
  return m
}

export default function PrepResults({ group, onOpenExam }: { group: string; onOpenExam: (id: string) => void }) {
  const [data, setData] = useState<Data | null>(null)
  const [err, setErr] = useState('')
  const [kind, setKind] = useState<PrepKind | null>(null)

  useEffect(() => {
    setData(null)
    fetch(`/api/bilim-test/admin?group=${encodeURIComponent(group)}&prep=1`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => (j.prep ? setData(j.prep) : setErr(j.error || 'Қате')))
      .catch(() => setErr('Жүктелмеді'))
  }, [group])

  const kinds = useMemo(() => PREP_KINDS.filter((k) => data?.exams.some((e) => prepKind(e.id) === k.kind)), [data])
  const active = kind && kinds.some((k) => k.kind === kind) ? kind : kinds[0]?.kind ?? null
  const latest = useMemo(() => latestCells(data?.cells ?? []), [data])

  if (err) return <p className="py-8 text-center text-sm" style={{ color: BRAND.red }}>{err}</p>
  if (!data) return <p className="py-8 text-center text-sm" style={{ color: BRAND.muted }}>Жүктелуде…</p>
  if (!kinds.length) return <p className="rounded-2xl border bg-white p-8 text-center text-sm" style={{ borderColor: BRAND.line, color: BRAND.muted }}>Бұл топта дайындық нұсқалары жоқ.</p>

  // Әр пәннің тапсырған оқушы саны (қойындыда көрсету үшін)
  const takers = (k: PrepKind) => new Set(Array.from(latest.values()).filter((c) => prepKind(c.exam) === k && data.students.includes(c.name)).map((c) => c.name)).size

  const variants = data.exams.filter((e) => prepKind(e.id) === active).sort((a, b) => vNo(a.id) - vNo(b.id))
  const rows = data.students
    .map((name) => {
      const cs = variants.map((v) => latest.get(`${name}|${v.id}`) ?? null)
      const done = cs.filter((c): c is Cell => !!c)
      const avg = done.length ? Math.round((done.reduce((p, c) => p + c.score / c.max, 0) / done.length) * 100) : null
      return { name, cs, avg, n: done.length }
    })
    .sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1) || a.name.localeCompare(b.name))
  const doneRows = rows.filter((r) => r.n)
  const groupAvg = doneRows.length ? Math.round(doneRows.reduce((p, r) => p + (r.avg ?? 0), 0) / doneRows.length) : null
  const perVariant = variants.map((v) => {
    const cs = data.students.map((n) => latest.get(`${n}|${v.id}`)).filter((c): c is Cell => !!c)
    return { n: cs.length, avg: cs.length ? Math.round((cs.reduce((p, c) => p + c.score / c.max, 0) / cs.length) * 100) : null }
  })

  return (
    <div className="space-y-4">
      <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {kinds.map((k) => {
          const on = k.kind === active
          return (
            <button key={k.kind} onClick={() => setKind(k.kind)} className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-semibold transition"
              style={on ? { background: BRAND.ink, color: '#fff', borderColor: BRAND.ink } : { background: '#fff', borderColor: BRAND.line }}>
              {k.label} <span className="font-normal opacity-60">{takers(k.kind)}</span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          ['Орташа', groupAvg === null ? '—' : `${groupAvg}%`],
          ['Тапсырған', `${doneRows.length} / ${data.students.length}`],
          ['Тапсыру', String(perVariant.reduce((p, v) => p + v.n, 0))],
        ].map(([l, v]) => (
          <div key={l} className="rounded-2xl border bg-white px-3 py-2.5" style={{ borderColor: BRAND.line }}>
            <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: BRAND.muted }}>{l}</div>
            <div className="font-display text-2xl">{v}</div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white" style={{ borderColor: BRAND.line }}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b text-left text-[11px] uppercase tracking-wide" style={{ borderColor: BRAND.line, color: BRAND.muted }}>
                <th className="sticky left-0 z-10 bg-white px-3 py-2.5 font-semibold">Оқушы</th>
                {variants.map((v, i) => (
                  <th key={v.id} className="px-1 py-2 text-center font-semibold">
                    <button onClick={() => onOpenExam(v.id)} className="rounded-md px-1.5 py-0.5 hover:bg-slate-100" title="Осы нұсқаның толық нәтижесі">
                      {vNo(v.id)}-нұсқа
                      <span className="block whitespace-nowrap text-[10px] font-normal normal-case">{perVariant[i].n ? <>{perVariant[i].avg}%<span className="opacity-60"> · {perVariant[i].n}</span></> : 'жоқ'}</span>
                    </button>
                  </th>
                ))}
                <th className="px-3 py-2.5 text-center font-semibold">Орт.</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className="border-b last:border-0" style={{ borderColor: BRAND.line, opacity: r.n ? 1 : 0.55 }}>
                  <td className="sticky left-0 z-10 max-w-[160px] truncate bg-white px-3 py-2 font-medium">{r.name}</td>
                  {r.cs.map((c, i) => {
                    if (!c) return <td key={i} className="px-1 py-2 text-center" style={{ color: '#CBD2DE' }}>—</td>
                    const p = Math.round((c.score / c.max) * 100)
                    const t = tone(p)
                    return (
                      <td key={i} className="px-1 py-2 text-center">
                        <button onClick={() => onOpenExam(c.exam)} className="inline-block min-w-[3.25rem] rounded-lg px-2 py-1 text-[13px] font-semibold tabular-nums" style={{ background: t.bg, color: t.fg }}
                          title={`${c.correct}/${c.questions} дұрыс${c.at ? ` · ${new Date(c.at).toLocaleDateString('kk-KZ')}` : ''}`}>
                          {c.correct}/{c.questions}
                        </button>
                      </td>
                    )
                  })}
                  <td className="px-3 py-2 text-center font-semibold tabular-nums">{r.avg === null ? <span style={{ color: '#CBD2DE' }}>—</span> : `${r.avg}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs" style={{ color: BRAND.muted }}>Ұяшықта — дұрыс жауап саны; нұсқа астында — орташа % · тапсырған оқушы саны. Оқушы бір нұсқаны қайта тапсырса, соңғысы саналады. Нұсқаны басса, оның толық нәтижесі ашылады.</p>
    </div>
  )
}
