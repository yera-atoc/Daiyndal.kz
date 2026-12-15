'use client'

import { useEffect, useState } from 'react'
import { BRAND } from './shared'

type Row = { name: string; tests: number; avg: number | null; prev: number | null }

// Топтың апталық қорытындысы: соңғы 7 күн, өткен аптамен салыстыру
export default function WeekSummary({ group }: { group: string }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setRows(null)
    fetch(`/api/bilim-test/admin?group=${encodeURIComponent(group)}&weekly=1`, { cache: 'no-store' })
      .then((r) => r.json()).then((j) => setRows(j.weekly ?? [])).catch(() => setRows([]))
  }, [group])
  if (!rows) return <div className="mb-5 h-[92px] animate-pulse rounded-2xl bg-white" />
  if (!rows.length) return null
  const active = rows.filter((r) => r.tests > 0)
  const mean = (xs: (number | null)[]) => { const v = xs.filter((x): x is number => x !== null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null }
  const cur = mean(active.map((r) => r.avg))
  const prev = mean(rows.map((r) => r.prev))
  const moved = rows.filter((r) => r.avg !== null && r.prev !== null).map((r) => ({ ...r, d: r.avg! - r.prev! }))
  const up = [...moved].sort((a, b) => b.d - a.d).filter((r) => r.d > 0).slice(0, 3)
  const down = [...moved].sort((a, b) => a.d - b.d).filter((r) => r.d < 0).slice(0, 3)
  const idle = rows.filter((r) => r.tests === 0)
  const tests = active.reduce((a, r) => a + r.tests, 0)
  const Stat = ({ l, v, s }: { l: string; v: string; s?: string }) => (
    <div className="min-w-0 rounded-xl bg-slate-50 px-3 py-2.5">
      <div className="text-xs" style={{ color: BRAND.muted }}>{l}</div>
      <div className="text-xl font-semibold tabular-nums">{v}</div>
      {s && <div className="truncate text-xs" style={{ color: BRAND.muted }}>{s}</div>}
    </div>
  )
  const name = (n: string) => n.split(' ').slice(0, 2).join(' ')
  return (
    <section className="mb-5 rounded-2xl border bg-white p-4" style={{ borderColor: BRAND.line }}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">Апта қорытындысы <span className="text-sm font-normal" style={{ color: BRAND.muted }}>· соңғы 7 күн</span></h2>
        <button onClick={() => setOpen(!open)} className="text-sm font-semibold" style={{ color: BRAND.blue }}>{open ? 'Жасыру' : 'Толығырақ'}</button>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat l="Орташа нәтиже" v={cur !== null ? `${cur}%` : '—'} s={prev !== null && cur !== null ? `өткен аптада ${prev}% · ${cur - prev >= 0 ? '+' : ''}${cur - prev}` : undefined} />
        <Stat l="Тапсырылған тест" v={String(tests)} s={`${active.length} оқушы белсенді`} />
        <Stat l="Ең көп өскен" v={up[0] ? `+${up[0].d}%` : '—'} s={up[0] ? name(up[0].name) : undefined} />
        <Stat l="Белсенді емес" v={String(idle.length)} s={idle.length ? idle.slice(0, 2).map((r) => name(r.name)).join(', ') + (idle.length > 2 ? '…' : '') : 'барлығы тапсырды'} />
      </div>
      {open && (
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          <div>
            <div className="mb-1 font-semibold text-emerald-700">↑ Өскендер</div>
            {up.length ? up.map((r) => <div key={r.name} className="flex justify-between"><span className="truncate">{r.name}</span><b className="text-emerald-700">+{r.d}%</b></div>) : <div style={{ color: BRAND.muted }}>—</div>}
          </div>
          <div>
            <div className="mb-1 font-semibold text-red-600">↓ Төмендегендер</div>
            {down.length ? down.map((r) => <div key={r.name} className="flex justify-between"><span className="truncate">{r.name}</span><b className="text-red-600">{r.d}%</b></div>) : <div style={{ color: BRAND.muted }}>—</div>}
          </div>
          <div>
            <div className="mb-1 font-semibold text-amber-700">○ Бұл аптада тест тапсырмағандар</div>
            {idle.length ? idle.map((r) => <div key={r.name} className="truncate">{r.name}</div>) : <div style={{ color: BRAND.muted }}>—</div>}
          </div>
        </div>
      )}
    </section>
  )
}
