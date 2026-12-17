'use client'

import { useState, type ReactNode } from 'react'
import { MATH_FORMULAS, TIPS, type MF } from '@/lib/mathFormulas'
import { FIGS } from '@/components/bilim/MathFigures'
import { rich } from '@/components/bilim/richText'
import PhotoBanner from '@/components/bilim/PhotoBanner'

const PHOTO_SLOTS = [11, 12, 13, 14, 15, 16, 22, 40]

// Формула ма (чип) әлде сөйлем бе (жай мәтін)
const isFormula = (p: string) => /[=⇔≠≈]/.test(p) && p.length < 90 || /^[0-9A-Za-z\[\]_{}^().,+−·:;|¦ ]+$/.test(p)

function Lines({ f }: { f: MF }) {
  return (
    <div className="mt-2 space-y-3">
      {f.lines.map((l, i) => {
        const parts = l.split(/\s{3,}/).filter(Boolean)
        const formulaRow = parts.length > 1 || isFormula(l)
        if (!formulaRow) return <p key={i} className="text-[15.5px] leading-relaxed text-slate-800">{rich(l, `p${f.n}-${i}`)}</p>
        return (
          <div key={i} className="flex flex-wrap gap-x-3 gap-y-2.5">
            {parts.map((p, k) => (
              <span key={k} className="inline-block max-w-full rounded-xl bg-slate-50 px-3.5 py-2.5 text-[17px] leading-[2.1] text-slate-900 ring-1 ring-slate-200">{rich(p, `c${f.n}-${i}-${k}`)}</span>
            ))}
          </div>
        )
      })}
    </div>
  )
}

function Item({ f, print }: { f: MF; print?: boolean }) {
  const fig = FIGS[f.n]
  return (
    <div className="bt-block break-inside-avoid px-4 py-5">
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-600 text-sm font-bold text-white">{f.n}</span>
        <div className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-blue-800">{f.t}</div>
      </div>
      <div className="mt-1 pl-0 sm:pl-11">
        <Lines f={f} />
        {f.table && (
          <div className="-mx-1 mt-3 overflow-x-auto">
            <table className="min-w-full border-collapse text-center text-[14.5px] leading-[2] print-table">
              <thead>
                <tr>{f.table.head.map((h, i) => <th key={i} className="border border-slate-200 bg-blue-50 px-2.5 py-1.5 font-semibold text-blue-800">{rich(h, `h${i}`)}</th>)}</tr>
              </thead>
              <tbody>
                {f.table.rows.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j} className={`whitespace-nowrap border border-slate-200 px-2.5 py-1.5 ${j === 0 ? 'bg-blue-50 font-semibold' : ''}`}>{rich(c, `c${i}-${j}`)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {f.small?.map((l, i) => <p key={i} className="mt-2 text-[13.5px] leading-relaxed text-slate-500">{rich(l, `m${f.n}-${i}`)}</p>)}
        {!print && PHOTO_SLOTS.includes(f.n) && <PhotoBanner n={f.n} />}
        {fig?.()}
        {TIPS[f.n] && (
          <div className="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50 px-3.5 py-3 text-emerald-900">
            <div className="text-[12px] font-bold uppercase tracking-wide text-emerald-700">Мысалы</div>
            <p className="mt-1 text-[15.5px] font-semibold leading-relaxed">{rich(TIPS[f.n][0], `t${f.n}-0`)}</p>
            <ol className="mt-1.5 space-y-1.5">
              {TIPS[f.n].slice(1).map((l, i) => (
                <li key={i} className="rounded-lg bg-white/70 px-3 py-1.5 text-[16px] leading-[2] text-slate-900">{rich(l, `t${f.n}-${i + 1}`)}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}

export default function MathFormulas({ print }: { print?: boolean }) {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const sections = MATH_FORMULAS.map((s) => ({
    ...s,
    items: s.items.filter((f) => !needle || String(f.n) === needle || f.t.toLowerCase().includes(needle) || f.lines.some((l) => l.toLowerCase().includes(needle))),
  })).filter((s) => s.items.length)
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold">67 формула</h2>
          <p className="mt-0.5 text-sm text-slate-500">Математика формулалары · Қайрат Жолтай · 2026–2027</p>
        </div>
      </div>
      {!print && (
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Іздеу: нөмері немесе сөз (мысалы 22, пайыз)"
          className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-blue-500"
        />
      )}
      <div className="mt-4 space-y-6">
        {sections.map((s) => (
          <section key={s.title}>
            <h3 className="mb-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-900">{s.title}</h3>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {s.items.map((f) => <Item key={f.n} f={f} print={print} />)}
            </div>
          </section>
        ))}
        {!sections.length && <p className="py-8 text-center text-sm text-slate-500">Табылмады</p>}
      </div>
    </div>
  )
}
