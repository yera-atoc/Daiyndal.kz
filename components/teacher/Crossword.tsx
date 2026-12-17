'use client'

// Ағылшын тілі A2 сканворды: экранда шешуге (сабақта проектормен) және басып шығаруға.
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CROSSWORDS, type CwPuzzle } from '@/lib/crosswords'
import { buildCrossword, type Placed } from '@/lib/crosswordGen'

type Mode = 'play' | 'check' | 'answers'

export default function CrosswordTab() {
  const [pid, setPid] = useState(CROSSWORDS[0].id)
  const p = CROSSWORDS.find((x) => x.id === pid)!
  return (
    <section className="mt-6 space-y-4">
      <div className="no-print rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-zinc-600">Суретті сканвордтар · English <b>A2</b>. Сабақта экранға шығарып бірге шешуге немесе басып шығарып таратуға болады.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CROSSWORDS.map((x) => (
            <button key={x.id} onClick={() => setPid(x.id)} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${pid === x.id ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700'}`}>
              {x.words.length} сөз
            </button>
          ))}
        </div>
      </div>
      <Puzzle key={p.id} p={p} />
    </section>
  )
}

/** Оқушы кабинеті: берілген сканвордтар (жауаптарын ашу жоқ, толтырғаны телефонда сақталады) */
export function StudentCrosswords({ ids, student }: { ids: string[]; student: string }) {
  const list = CROSSWORDS.filter((x) => ids.includes(x.id))
  const [pid, setPid] = useState(list[0]?.id)
  const p = list.find((x) => x.id === pid)
  if (!p) return null
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-2xl leading-tight">🧩 Сканворд</h2>
        <p className="mt-1 text-sm text-slate-600">Суретке қарап, сөзді ағылшынша жаз. Ұяшықты немесе суретті бас — сөз белгіленеді. Бітірген соң «Тексеру» бас.</p>
        {list.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {list.map((x) => (
              <button key={x.id} onClick={() => setPid(x.id)} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${pid === x.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{x.words.length} сөз</button>
            ))}
          </div>
        )}
      </div>
      <Puzzle key={p.id} p={p} student={student} />
    </section>
  )
}

function Puzzle({ p, student }: { p: CwPuzzle; student?: string }) {
  const L = useMemo(() => buildCrossword(p.words.map((w) => w.word)), [p])
  const info = (w: Placed) => p.words[w.index]
  // Әр ұяшық: дұрыс әрпі, нөмірі, қай сөздерге жатады
  const grid = useMemo(() => {
    const g: ({ ch: string; num?: number; words: Placed[] } | null)[][] = Array.from({ length: L.rows }, () => Array(L.cols).fill(null))
    for (const w of L.placed)
      for (let i = 0; i < w.word.length; i++) {
        const r = w.row + (w.dir === 'down' ? i : 0)
        const c = w.col + (w.dir === 'across' ? i : 0)
        const cell = g[r][c] ?? { ch: w.word[i], words: [] }
        cell.words.push(w)
        if (i === 0) cell.num = w.num
        g[r][c] = cell
      }
    return g
  }, [L])
  const store = student ? `cw:${student}:${p.id}` : null
  // Оқушының толтырғаны сақталады (бетті жапса да жоғалмайды)
  const [val, setVal] = useState<Record<string, string>>(() => {
    if (!store || typeof window === 'undefined') return {}
    try { return JSON.parse(localStorage.getItem(store) ?? '{}') } catch { return {} }
  })
  useEffect(() => {
    if (!store) return
    try { localStorage.setItem(store, JSON.stringify(val)) } catch {}
  }, [store, val])
  const [mode, setMode] = useState<Mode>('play')
  const [active, setActive] = useState<Placed | null>(null)
  const refs = useRef<Record<string, HTMLInputElement | null>>({})

  const cellsOf = (w: Placed) => Array.from({ length: w.word.length }, (_, i) => [w.row + (w.dir === 'down' ? i : 0), w.col + (w.dir === 'across' ? i : 0)] as const)
  const focus = (r: number, c: number) => refs.current[`${r},${c}`]?.focus()
  const inActive = (r: number, c: number) => !!active && cellsOf(active).some(([a, b]) => a === r && b === c)
  const pick = (r: number, c: number) => {
    const ws = grid[r][c]?.words ?? []
    if (!ws.length) return
    // Сол ұяшықты қайта басса — бағыт ауысады
    const next = active && ws.includes(active) && ws.length > 1 ? ws.find((w) => w !== active)! : ws.find((w) => w === active) ?? ws[0]
    setActive(next)
  }
  const type = (r: number, c: number, ch: string) => {
    const v = ch.toUpperCase().replace(/[^A-Z]/g, '').slice(-1)
    setVal((x) => ({ ...x, [`${r},${c}`]: v }))
    if (mode === 'check') setMode('play')
    if (v && active) {
      const cs = cellsOf(active)
      const i = cs.findIndex(([a, b]) => a === r && b === c)
      if (i >= 0 && i < cs.length - 1) focus(cs[i + 1][0], cs[i + 1][1])
    }
  }
  const back = (r: number, c: number) => {
    if (val[`${r},${c}`] || !active) return
    const cs = cellsOf(active)
    const i = cs.findIndex(([a, b]) => a === r && b === c)
    if (i > 0) focus(cs[i - 1][0], cs[i - 1][1])
  }
  const total = grid.flat().filter(Boolean).length
  const right = grid.flatMap((row, r) => row.map((cell, c) => (cell && val[`${r},${c}`] === cell.ch ? 1 : 0))).reduce<number>((a, b) => a + b, 0)
  const solved = (w: Placed) => cellsOf(w).every(([r, c]) => val[`${r},${c}`] === grid[r][c]!.ch)
  const across = L.placed.filter((w) => w.dir === 'across')
  const down = L.placed.filter((w) => w.dir === 'down')
  const size = `min(34px, calc((100vw - 80px) / ${L.cols}))`

  return (
    <div className="space-y-4">
      {!student && <PrintSheet p={p} grid={grid} cols={L.cols} rows={L.rows} across={across} down={down} answers={mode === 'answers'} />}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl leading-tight">Crossword · {p.title}</h2>
            <p className="text-sm text-zinc-500">Level {p.level} · Look at the pictures and write the words.</p>
                      </div>
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setMode('check')} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white">Тексеру</button>
            {!student && <button onClick={() => setMode(mode === 'answers' ? 'play' : 'answers')} className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-semibold">{mode === 'answers' ? 'Жауаптарды жасыру' : 'Жауаптары'}</button>}
            <button onClick={() => { if (!student || confirm('Барлығын өшіресің бе?')) { setVal({}); setMode('play') } }} className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-semibold">Тазалау</button>
            {!student && <button onClick={() => window.print()} className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-semibold text-white" title="«Жауаптары» ашық болса — жауап кілтімен басылады">🖨 Басып шығару</button>}
          </div>
        </div>
        {student && <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.round((Object.values(val).filter(Boolean).length / total) * 100)}%` }} /></div>}
        {mode === 'check' && <p className="mt-2 text-sm font-semibold text-blue-700">{right === total ? 'Бәрі дұрыс! 🎉 Well done!' : `${right} / ${total} әріп дұрыс`}</p>}

        {/* Тор */}
        <div className="mt-4 overflow-x-auto p-1">
          <div className="mx-auto grid w-max" style={{ gridTemplateColumns: `repeat(${L.cols}, ${size})`, gridAutoRows: size }}>
            {grid.flatMap((row, r) =>
              row.map((cell, c) => {
                if (!cell) return <div key={`${r},${c}`} />
                const k = `${r},${c}`
                const v = mode === 'answers' ? cell.ch : val[k] ?? ''
                const bad = mode === 'check' && val[k] && val[k] !== cell.ch
                const good = mode === 'check' && val[k] === cell.ch
                return (
                  <div key={k} className={`relative -ml-px -mt-px border border-zinc-800 ${inActive(r, c) ? 'bg-yellow-100' : good ? 'bg-emerald-100' : bad ? 'bg-red-100' : 'bg-white'}`}>
                    {cell.num && <span className="pointer-events-none absolute left-[2px] top-0 text-[9px] font-bold leading-none text-zinc-700 sm:text-[10px]">{cell.num}</span>}
                    <input
                      ref={(el) => { refs.current[k] = el }}
                      value={v}
                      readOnly={mode === 'answers'}
                      onFocus={() => (!active || !cell.words.includes(active)) && setActive(cell.words[0])}
                      onClick={() => pick(r, c)}
                      onChange={(e) => type(r, c, e.target.value)}
                      onKeyDown={(e) => e.key === 'Backspace' && back(r, c)}
                      inputMode="text"
                      autoCapitalize="characters"
                      autoComplete="off"
                      maxLength={2}
                      aria-label={`${r + 1}-қатар ${c + 1}-баған`}
                      className={`h-full w-full bg-transparent pt-[3px] text-center font-bold uppercase outline-none ${mode === 'answers' ? 'text-blue-700' : bad ? 'text-red-600' : ''}`}
                      style={{ fontSize: `calc(${size} * 0.5)` }}
                    />
                  </div>
                )
              })
            )}
          </div>
        </div>
        {active && (
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-yellow-50 px-3 py-2">
            <span className="text-3xl">{info(active).pic}</span>
            <span className="text-sm"><b>{active.num} {active.dir === 'across' ? 'Across' : 'Down'}:</b> {info(active).clue} <span className="text-zinc-500">({active.word.length})</span></span>
          </div>
        )}
      </div>

      {/* Сұрақтар — суретпен */}
      <div className="grid gap-4 md:grid-cols-2">
        {([['Across →', across], ['Down ↓', down]] as [string, Placed[]][]).map(([t, list]) => (
          <div key={t} className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
            <h3 className="mb-2 text-lg font-bold">{t}</h3>
            <ul className="space-y-1.5">
              {list.map((w) => (
                <li key={`${w.num}${w.dir}`}>
                  <button onClick={() => { setActive(w); focus(w.row, w.col) }} className={`flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left ${active === w ? 'bg-yellow-100' : 'hover:bg-zinc-50'} ${mode !== 'answers' && solved(w) ? 'opacity-50' : ''}`}>
                    <span className="w-6 shrink-0 text-right text-sm font-bold text-zinc-500">{w.num}</span>
                    <span className="text-[28px] leading-none">{info(w).pic}</span>
                    <span className="text-sm leading-snug">{info(w).clue} <span className="text-zinc-400">({w.word.length})</span>{mode === 'answers' && <b className="ml-1 text-blue-700">{w.word}</b>}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

type G = ({ ch: string; num?: number; words: Placed[] } | null)[][]
// Басып шығаруға арналған таза парақ: body-ға шығарылады, экранда көрінбейді
function PrintSheet({ p, grid, cols, rows, across, down, answers }: { p: CwPuzzle; grid: G; cols: number; rows: number; across: Placed[]; down: Placed[]; answers: boolean }) {
  const [ok, setOk] = useState(false)
  useEffect(() => setOk(true), [])
  if (!ok) return null
  const cell = `min(9.5mm, calc(184mm / ${cols}), calc(128mm / ${rows}))`
  const list = (t: string, ws: Placed[]) => (
    <div>
      <div style={{ fontWeight: 700, fontSize: 14, margin: '0 0 4px' }}>{t}</div>
      {ws.map((w) => (
        <div key={`${w.num}${w.dir}`} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, padding: '1px 0', breakInside: 'avoid' }}>
          <b style={{ width: 18, textAlign: 'right', color: '#555' }}>{w.num}</b>
          <span style={{ fontSize: 18, lineHeight: 1 }}>{p.words[w.index].pic}</span>
          <span>{p.words[w.index].clue} <span style={{ color: '#888' }}>({w.word.length})</span>{answers && <b style={{ marginLeft: 4, color: '#1d4ed8' }}>{w.word}</b>}</span>
        </div>
      ))}
    </div>
  )
  return createPortal(
    <div className="cw-print-root beles-type" style={{ color: '#111' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 }}>
        <div>
          <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: 22, fontWeight: 600 }}>Crossword · {p.title}{answers ? ' · ANSWERS' : ''}</div>
          <div style={{ fontSize: 12, color: '#555' }}>Level {p.level} · Look at the pictures and write the words.</div>
        </div>
        <div style={{ fontSize: 12 }}>Name: ____________________ Date: __________</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cell})`, gridAutoRows: cell, justifyContent: 'center', margin: '6px 0 14px' }}>
        {grid.flatMap((row, r) =>
          row.map((c, j) =>
            c ? (
              <div key={`${r},${j}`} style={{ position: 'relative', border: '1px solid #222', marginLeft: -1, marginTop: -1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: `calc(${cell} * 0.5)`, color: '#1d4ed8' }}>
                {c.num && <span style={{ position: 'absolute', left: 1.5, top: 0, fontSize: 7.5, color: '#333', fontWeight: 700 }}>{c.num}</span>}
                {answers ? c.ch : ''}
              </div>
            ) : (
              <div key={`${r},${j}`} />
            )
          )
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        {list('Across →', across)}
        {list('Down ↓', down)}
      </div>
    </div>,
    document.body
  )
}
