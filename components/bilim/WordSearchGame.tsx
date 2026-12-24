'use client'

import { useMemo, useRef, useState } from 'react'

// Word Search ойыны. Сұрақтар: әр сөз — бір сұрақ (text = сөз, options[0] = эмодзи).
// Әр тордың бірінші сөзінде passage = 'WS|Title|Аударма|ROW1/ROW2/…'. Табылған сөздің жауабы 'A'.
type Q = { text: string; passage: string; options: string[] }
type Cell = [number, number]
type Puzzle = { title: string; sub: string; grid: string[]; words: { i: number; word: string; norm: string; emoji: string }[] }

export const isWordSearch = (qs: { passage?: string }[] | null | undefined) => !!qs?.[0]?.passage?.startsWith('WS|')

const COLORS = ['#ffd43b', '#8ce99a', '#74c0fc', '#ffa8a8', '#d0bfff', '#ffc078', '#96f2d7', '#fcc2d7', '#c0eb75', '#a5d8ff']
const norm = (w: string) => w.toUpperCase().replace(/[^A-Z]/g, '')

function parse(qs: Q[]): Puzzle[] {
  const ps: Puzzle[] = []
  qs.forEach((q, i) => {
    if (q.passage?.startsWith('WS|')) {
      const [, title, sub, rows] = q.passage.split('|')
      ps.push({ title, sub, grid: rows.split('/'), words: [] })
    }
    ps[ps.length - 1]?.words.push({ i, word: q.text, norm: norm(q.text), emoji: q.options?.[0] ?? '' })
  })
  return ps
}

function locate(grid: string[], w: string): Cell[] | null {
  const n = grid.length, m = grid[0]?.length ?? 0
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]]
  for (let r = 0; r < n; r++)
    for (let c = 0; c < m; c++)
      for (const [dr, dc] of dirs) {
        const cells: Cell[] = []
        for (let k = 0; k < w.length; k++) {
          const rr = r + dr * k, cc = c + dc * k
          if (rr < 0 || cc < 0 || rr >= n || cc >= m || grid[rr][cc] !== w[k]) break
          cells.push([rr, cc])
        }
        if (cells.length === w.length) return cells
      }
  return null
}

function line(a: Cell, b: Cell): Cell[] {
  let dr = b[0] - a[0], dc = b[1] - a[1]
  const len = Math.max(Math.abs(dr), Math.abs(dc))
  if (!len) return [a]
  // түзу емес болса — ең жақын бағытқа (→ ↓ ↘ …) тартамыз
  const ang = Math.round(Math.atan2(dr, dc) / (Math.PI / 4))
  const sdr = Math.round(Math.sin((ang * Math.PI) / 4)), sdc = Math.round(Math.cos((ang * Math.PI) / 4))
  return Array.from({ length: len + 1 }, (_, k) => [a[0] + sdr * k, a[1] + sdc * k] as Cell)
}

export default function WordSearchGame({ qs, answers, onFound, disabled }: { qs: Q[]; answers: string[]; onFound: (i: number) => void; disabled?: boolean }) {
  const puzzles = useMemo(() => parse(qs), [qs])
  const [p, setP] = useState(() => Math.max(0, puzzles.findIndex((pz) => pz.words.some((w) => !answers[w.i]))))
  const [sel, setSel] = useState<Cell[]>([])
  const [pending, setPending] = useState<Cell | null>(null)
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null)
  const start = useRef<Cell | null>(null)
  const moved = useRef(false)
  const gridRef = useRef<HTMLDivElement>(null)

  const pz = puzzles[p]
  if (!pz) return null
  const n = pz.grid.length
  const found = pz.words.filter((w) => answers[w.i])
  const done = found.length === pz.words.length
  const allDone = puzzles.every((x) => x.words.every((w) => answers[w.i]))
  const colorOf = new Map<string, string>()
  pz.words.forEach((w, k) => {
    if (!answers[w.i]) return
    locate(pz.grid, w.norm)?.forEach(([r, c]) => colorOf.set(`${r},${c}`, COLORS[k % COLORS.length]))
  })
  const inSel = new Set(sel.map(([r, c]) => `${r},${c}`))

  const cellAt = (x: number, y: number): Cell | null => {
    const el = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest('[data-r]') as HTMLElement | null
    return el ? [Number(el.dataset.r), Number(el.dataset.c)] : null
  }
  const check = (cells: Cell[]) => {
    const s = cells.map(([r, c]) => pz.grid[r]?.[c] ?? '').join('')
    const hit = pz.words.find((w) => !answers[w.i] && (w.norm === s || w.norm === s.split('').reverse().join('')))
    if (hit) {
      onFound(hit.i)
      setFlash('ok')
      try { navigator.vibrate?.(40) } catch {}
    } else if (cells.length > 1) setFlash('no')
    setTimeout(() => setFlash(null), 700)
    setSel([])
  }

  return (
    <div className="mt-4 select-none">
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        {puzzles.map((x, k) => {
          const ok = x.words.every((w) => answers[w.i])
          return (
            <button key={k} onClick={() => { setP(k); setPending(null); setSel([]) }} className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${k === p ? 'bg-blue-600 text-white' : ok ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
              {ok ? '✓ ' : ''}{k + 1}. {x.title}
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-between rounded-2xl bg-gradient-to-r from-rose-400 to-orange-400 px-4 py-3 text-white">
        <div>
          <div className="text-xl font-bold">{p + 1}. {pz.title}</div>
          {pz.sub && <div className="text-sm opacity-90">{pz.sub}</div>}
        </div>
        <div className="text-right text-2xl font-bold tabular-nums">{found.length}<span className="text-base opacity-80">/{pz.words.length}</span></div>
      </div>
      <p className="mt-2 text-center text-sm text-slate-500">Сөздің бірінші әрпінен соңғы әрпіне дейін саусағыңмен сыз ✏️ (не екі әріпті кезекпен бас)</p>

      <div
        ref={gridRef}
        className={`relative mx-auto mt-2 grid aspect-square w-full max-w-md touch-none gap-1 rounded-2xl border-2 bg-white p-2 transition ${flash === 'ok' ? 'border-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,.35)]' : flash === 'no' ? 'animate-[shake_.3s] border-rose-300' : 'border-slate-200'}`}
        style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        onPointerDown={(e) => {
          if (disabled) return
          const c = cellAt(e.clientX, e.clientY)
          if (!c) return
          ;(e.target as HTMLElement).releasePointerCapture?.(e.pointerId)
          start.current = c
          moved.current = false
          setSel([c])
        }}
        onPointerMove={(e) => {
          if (!start.current) return
          const c = cellAt(e.clientX, e.clientY)
          if (!c) return
          if (c[0] !== start.current[0] || c[1] !== start.current[1]) moved.current = true
          setSel(line(start.current, c).filter(([r, cc]) => r >= 0 && cc >= 0 && r < n && cc < n))
        }}
        onPointerUp={() => {
          const s = start.current
          start.current = null
          if (!s) return
          if (moved.current) { setPending(null); check(sel) ; return }
          // басу режимі: бірінші әріп → соңғы әріп
          if (pending && (pending[0] !== s[0] || pending[1] !== s[1])) {
            check(line(pending, s).filter(([r, cc]) => r >= 0 && cc >= 0 && r < n && cc < n))
            setPending(null)
          } else {
            setPending(pending ? null : s)
            setSel(pending ? [] : [s])
          }
        }}
        onPointerCancel={() => { start.current = null; setSel([]) }}
      >
        {pz.grid.flatMap((row, r) =>
          row.split('').map((ch, c) => {
            const k = `${r},${c}`
            const bg = inSel.has(k) ? '#4c6ef5' : colorOf.get(k)
            return (
              <div
                key={k}
                data-r={r}
                data-c={c}
                className={`grid place-items-center rounded-lg text-[clamp(14px,5vw,24px)] font-bold transition-colors ${inSel.has(k) ? 'text-white' : 'text-slate-800'}`}
                style={{ background: bg ?? '#f1f3f5' }}
              >
                {ch}
              </div>
            )
          })
        )}
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2">
        {pz.words.map((w, k) => {
          const ok = !!answers[w.i]
          return (
            <div key={w.i} className={`relative rounded-xl border-2 px-1 py-2 text-center ${ok ? 'border-transparent' : 'border-slate-200 bg-white'}`} style={ok ? { background: COLORS[k % COLORS.length] } : undefined}>
              <div className="text-3xl leading-none">{w.emoji}</div>
              <div className={`mt-1 text-sm font-semibold ${ok ? 'line-through decoration-2' : ''}`}>{w.word}</div>
              {ok && <span className="absolute right-1 top-0.5 text-sm">✅</span>}
            </div>
          )
        })}
      </div>

      {flash === 'ok' && <div className="pointer-events-none fixed inset-x-0 top-1/3 z-40 text-center text-5xl drop-shadow">🎉</div>}

      {done && (
        <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-center">
          <div className="text-3xl">{allDone ? '🏆' : '⭐'}</div>
          <div className="mt-1 font-bold text-emerald-800">{allDone ? 'Барлық сөзді таптың! Енді «Тапсыру» бас.' : 'Жарайсың! Бұл тордағы барлық сөз табылды.'}</div>
          {!allDone && (
            <button
              onClick={() => { const nx = puzzles.findIndex((x, k) => k > p && x.words.some((w) => !answers[w.i])); setP(nx >= 0 ? nx : puzzles.findIndex((x) => x.words.some((w) => !answers[w.i]))); setSel([]); setPending(null) }}
              className="mt-3 rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white"
            >
              Келесі ойын →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
