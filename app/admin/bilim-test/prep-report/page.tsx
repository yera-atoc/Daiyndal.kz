'use client'

// Дайындық нұсқалары: әр пән — бір A4 бет (кім қанша нұсқа орындады, кім орындамады)
import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import PdfBar from '@/components/bilim/PdfBar'
import PrintStyles from '@/components/bilim/PrintStyles'
import { latestCells } from '@/components/bilim/admin/PrepResults'
import { PREP_KINDS, prepKind, type PrepKind } from '@/lib/prepTopics'

type Cell = { name: string; exam: string; score: number; max: number; correct: number; questions: number; at: string | null }
type Data = { exams: { id: string; title: string }[]; students: string[]; cells: Cell[] }

const vNo = (id: string) => Number(/-v(\d+)$/.exec(id)?.[1] ?? 0)
const tone = (p: number) => (p >= 80 ? { bg: '#DCFCE7', fg: '#15803D' } : p >= 60 ? { bg: '#E0EAFF', fg: '#1D4ED8' } : p >= 40 ? { bg: '#FEF3C7', fg: '#B45309' } : { bg: '#FEE2E2', fg: '#B91C1C' })

function Page() {
  const sp = useSearchParams()
  const groupId = sp.get('group') ?? ''
  const only = sp.get('kind') as PrepKind | null
  const [data, setData] = useState<Data | null>(null)
  const [group, setGroup] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    fetch(`/api/bilim-test/admin?group=${encodeURIComponent(groupId)}&prep=1`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => {
        if (j.prep) setData(j.prep)
        else setErr(j.error || 'Қате')
        setGroup(j.group?.name ?? '')
      })
      .catch(() => setErr('Жүктелмеді'))
  }, [groupId])

  const date = new Date().toLocaleDateString('kk-KZ', { day: 'numeric', month: 'long', year: 'numeric' })
  const title = `Дайындық нұсқалары — ${group}${only ? ` — ${PREP_KINDS.find((k) => k.kind === only)?.label ?? ''}` : ''}`
  useEffect(() => { document.title = title }, [title])
  const latest = useMemo(() => latestCells(data?.cells ?? []), [data])

  if (err) return <p className="p-10 text-center text-rose-600">{err}</p>
  if (!data) return <p className="p-10 text-center text-slate-400">Жүктелуде…</p>
  const kinds = PREP_KINDS.filter((k) => (!only || k.kind === only) && data.exams.some((e) => prepKind(e.id) === k.kind))
  const roster = data.students

  return (
    <>
      <div className="bt-toolbar sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <a href={`/admin/bilim-test?group=${groupId}&view=prep`} className="text-sm text-blue-600">← Дайындық нұсқалары</a>
        <span className="text-sm text-slate-500">{kinds.length} пән · {roster.length} оқушы</span>
        <div className="flex flex-wrap items-center gap-2">
          <PdfBar title={title} />
          <button onClick={() => window.print()} className="hidden rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 sm:block">Басып шығару</button>
        </div>
      </div>
      <div className="bt-pages space-y-6 py-6">
        {kinds.map((k) => {
          const variants = data.exams.filter((e) => prepKind(e.id) === k.kind).sort((a, b) => vNo(a.id) - vNo(b.id))
          const rows = roster
            .map((name) => {
              const cs = variants.map((v) => latest.get(`${name}|${v.id}`) ?? null)
              const done = cs.filter((c): c is Cell => !!c)
              const avg = done.length ? Math.round((done.reduce((p, c) => p + c.score / c.max, 0) / done.length) * 100) : null
              return { name, cs, n: done.length, avg }
            })
            .sort((a, b) => b.n - a.n || (b.avg ?? -1) - (a.avg ?? -1) || a.name.localeCompare(b.name))
          const active = rows.filter((r) => r.n)
          const none = rows.length - active.length
          const total = variants.length * roster.length
          const made = rows.reduce((p, r) => p + r.n, 0)
          const groupAvg = active.length ? Math.round(active.reduce((p, r) => p + (r.avg ?? 0), 0) / active.length) : null
          // Бір бетке сыю: жол биіктігі оқушы санына қарай
          const rowH = Math.max(4.2, Math.min(7.5, 205 / (rows.length + 1)))
          const fs = Math.max(6.6, Math.min(9.5, rowH * 1.25))
          const perV = variants.map((v) => {
            const cs = roster.map((n) => latest.get(`${n}|${v.id}`)).filter((c): c is Cell => !!c)
            return { n: cs.length, avg: cs.length ? Math.round((cs.reduce((p, c) => p + c.score / c.max, 0) / cs.length) * 100) : null }
          })
          return (
            <section key={k.kind} className="bt-sheet mx-auto bg-white text-[#111] shadow-xl" style={{ fontSize: `${fs}pt` }}>
              <div className="flex items-start justify-between">
                <img src="/beles-logo.png" alt="Beles education" style={{ height: '10mm' }} />
                <div className="text-right">
                  <div className="text-[8.5pt] font-bold uppercase tracking-[.12em] text-blue-600">Дайындық нұсқалары</div>
                  <div className="mt-0.5 text-[8.5pt] text-slate-500">{group} · {date}</div>
                </div>
              </div>
              <div className="mt-[2.5mm] h-[1mm] bg-black" />
              <div className="mt-[2.5mm] flex items-baseline justify-between gap-3">
                <div className="text-[17pt] font-extrabold leading-tight">{k.label}</div>
                <div className="text-[9pt] text-slate-500">{variants.length} нұсқа · {roster.length} оқушы</div>
              </div>
              <div className="mt-[2mm] grid grid-cols-4 gap-[2mm]" style={{ fontSize: '8pt' }}>
                {[
                  ['Орындаған', `${active.length} / ${roster.length}`, '#15803D'],
                  ['Орындамаған', String(none), none ? '#B91C1C' : '#15803D'],
                  ['Тапсырылған нұсқа', `${made} / ${total}`, '#1D4ED8'],
                  ['Орташа нәтиже', groupAvg === null ? '—' : `${groupAvg}%`, '#111'],
                ].map(([l, v, c]) => (
                  <div key={l} className="rounded border border-slate-300 px-2 py-1">
                    <div className="text-[7pt] uppercase tracking-wide text-slate-500">{l}</div>
                    <div className="text-[13pt] font-bold leading-tight" style={{ color: c }}>{v}</div>
                  </div>
                ))}
              </div>
              <table className="mt-[2.5mm] w-full border-collapse" style={{ fontSize: `${fs}pt` }}>
                <thead>
                  <tr className="text-left text-slate-500" style={{ fontSize: `${Math.min(fs, 7.4)}pt` }}>
                    <th className="border-b border-slate-400 py-[0.6mm] pr-1">№</th>
                    <th className="border-b border-slate-400 py-[0.6mm]">Оқушы</th>
                    {variants.map((v, i) => (
                      <th key={v.id} className="border-b border-slate-400 px-[0.5mm] text-center font-semibold leading-tight">
                        {vNo(v.id)}
                        <div className="font-normal">{perV[i].n ? `${perV[i].avg}%` : '—'}</div>
                      </th>
                    ))}
                    <th className="border-b border-slate-400 px-1 text-center">Орындады</th>
                    <th className="border-b border-slate-400 pl-1 text-right">Орт.</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.name} style={{ height: `${rowH}mm`, color: r.n ? '#111' : '#B91C1C' }}>
                      <td className="border-b border-slate-200 pr-1 text-slate-400">{i + 1}</td>
                      <td className="whitespace-nowrap border-b border-slate-200 pr-2 font-medium">{r.name}</td>
                      {r.cs.map((c, j) => {
                        if (!c) return <td key={j} className="border-b border-slate-200 text-center text-slate-300">—</td>
                        const t = tone(Math.round((c.score / c.max) * 100))
                        return (
                          <td key={j} className="border-b border-slate-200 px-[0.4mm] text-center font-semibold tabular-nums" style={{ background: t.bg, color: t.fg }}>
                            {c.correct}
                          </td>
                        )
                      })}
                      <td className="border-b border-slate-200 px-1 text-center font-semibold tabular-nums">{r.n}/{variants.length}</td>
                      <td className="border-b border-slate-200 pl-1 text-right font-semibold tabular-nums">{r.avg === null ? '—' : `${r.avg}%`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-[1.5mm] text-[6.8pt] text-slate-500">
                Ұяшықта — дұрыс жауап саны (бір нұсқада {variants.map((v) => latest.size && Array.from(latest.values()).find((c) => c.exam === v.id)?.questions).find(Boolean) ?? '—'} сұрақ). Түсі: жасыл ≥80 %, көк ≥60 %, сары ≥40 %, қызыл &lt;40 %. «—» — орындамаған. Қызыл атау — ешбір нұсқаны орындамаған оқушы.
              </p>
            </section>
          )
        })}
        {!kinds.length && <p className="p-10 text-center text-slate-500">Бұл топта дайындық нұсқалары жоқ.</p>}
      </div>
      <PrintStyles />
    </>
  )
}

export default function PrepReportPage() {
  return (
    <div id="bt-report">
      <Suspense fallback={null}>
        <Page />
      </Suspense>
    </div>
  )
}
