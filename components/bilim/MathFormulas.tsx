'use client'

import { useState, type ReactNode } from 'react'
import { MATH_FORMULAS, type MF } from '@/lib/mathFormulas'

// [[алымы|бөлімі]] — бөлшек (кірістіруге болады), _{…} — төменгі, ^{…} — жоғарғы индекс
function close(s: string, i: number, open: string, end: string): number {
  let d = 0
  for (let k = i; k < s.length; k++) {
    if (s.startsWith(open, k)) { d++; k += open.length - 1 }
    else if (s.startsWith(end, k) && --d === 0) return k
  }
  return -1
}
function rich(s: string, key = ''): ReactNode[] {
  const out: ReactNode[] = []
  let buf = ''
  let i = 0
  const flush = () => { if (buf) { out.push(buf); buf = '' } }
  while (i < s.length) {
    if (s.startsWith('[[', i)) {
      const e = close(s, i, '[[', ']]')
      if (e > 0) {
        const inner = s.slice(i + 2, e)
        let d = 0, cut = -1
        for (let k = 0; k < inner.length; k++) {
          if (inner.startsWith('[[', k)) { d++; k++ } else if (inner.startsWith(']]', k)) { d--; k++ } else if (inner[k] === '|' && d === 0) { cut = k; break }
        }
        if (cut >= 0) {
          flush()
          const num = inner.slice(0, cut), den = inner.slice(cut + 1)
          out.push(
            <span key={`${key}f${i}`} className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.92em] leading-tight">
              <span className="border-b border-current px-1">{rich(num, `${key}n${i}`)}</span>
              <span className="px-1">{rich(den, `${key}d${i}`)}</span>
            </span>
          )
          i = e + 2
          continue
        }
      }
    }
    if ((s[i] === '_' || s[i] === '^') && s[i + 1] === '{') {
      const e = close(s, i + 1, '{', '}')
      if (e > 0) {
        flush()
        const inner = rich(s.slice(i + 2, e), `${key}s${i}`)
        out.push(s[i] === '_' ? <sub key={`${key}b${i}`}>{inner}</sub> : <sup key={`${key}p${i}`}>{inner}</sup>)
        i = e + 1
        continue
      }
    }
    buf += s[i++]
  }
  flush()
  return out
}

function Item({ f }: { f: MF }) {
  return (
    <div className="flex gap-3 px-3 py-3">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">{f.n}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold leading-snug text-blue-700">{f.t}</div>
        <div className="mt-1.5 space-y-1.5 text-[16px] leading-relaxed text-slate-900">
          {f.lines.map((l, i) => <div key={i} className="break-words">{rich(l, `l${f.n}-${i}`)}</div>)}
        </div>
        {f.table && (
          <div className="-mx-1 mt-2 overflow-x-auto">
            <table className="min-w-full border-collapse text-center text-[14px]">
              <thead>
                <tr>{f.table.head.map((h, i) => <th key={i} className="border border-slate-200 bg-blue-50 px-2 py-1.5 font-semibold text-blue-800">{rich(h, `h${i}`)}</th>)}</tr>
              </thead>
              <tbody>
                {f.table.rows.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j} className={`whitespace-nowrap border border-slate-200 px-2 py-1.5 ${j === 0 ? 'bg-blue-50 font-semibold' : ''}`}>{rich(c, `c${i}-${j}`)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {f.small?.map((l, i) => <div key={i} className="mt-1.5 text-[13px] leading-snug text-slate-500">{rich(l, `m${f.n}-${i}`)}</div>)}
      </div>
    </div>
  )
}

export default function MathFormulas() {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const sections = MATH_FORMULAS.map((s) => ({
    ...s,
    items: s.items.filter((f) => !needle || String(f.n) === needle || f.t.toLowerCase().includes(needle) || f.lines.some((l) => l.toLowerCase().includes(needle))),
  })).filter((s) => s.items.length)
  return (
    <div>
      <h2 className="text-xl font-extrabold">67 формула</h2>
      <p className="mt-1 text-sm text-slate-500">Математика формулалары · Қайрат Жолтай · 2026–2027</p>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Іздеу: нөмері немесе сөз (мысалы 22, пайыз)"
        className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-blue-500"
      />
      <div className="mt-4 space-y-5">
        {sections.map((s) => (
          <section key={s.title}>
            <h3 className="mb-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-900">{s.title}</h3>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {s.items.map((f) => <Item key={f.n} f={f} />)}
            </div>
          </section>
        ))}
        {!sections.length && <p className="py-8 text-center text-sm text-slate-500">Табылмады</p>}
      </div>
    </div>
  )
}
