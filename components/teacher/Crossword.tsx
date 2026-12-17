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
              {x.title.replace(' words', ' сөз')}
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
      {list.length > 1 && (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-1.5">
            {list.map((x) => (
              <button key={x.id} onClick={() => setPid(x.id)} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${pid === x.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{x.title.replace(' words', ' сөз')}</button>
            ))}
          </div>
      </div>
      )}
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
  const inputRef = useRef<HTMLInputElement | null>(null)

  const cellsOf = (w: Placed) => Array.from({ length: w.word.length }, (_, i) => [w.row + (w.dir === 'down' ? i : 0), w.col + (w.dir === 'across' ? i : 0)] as const)
  const inActive = (r: number, c: number) => !!active && cellsOf(active).some(([a, b]) => a === r && b === c)
  const lettersOf = (w: Placed) => cellsOf(w).map(([r, c]) => val[`${r},${c}`] ?? '')
  const select = (w: Placed) => {
    setActive(w)
    if (mode !== 'answers') setTimeout(() => inputRef.current?.focus({ preventScroll: false }), 30)
  }
  const pick = (r: number, c: number) => {
    const ws = grid[r][c]?.words ?? []
    if (!ws.length) return
    // Сол ұяшықты қайта басса — бағыт ауысады
    select(active && ws.includes(active) && ws.length > 1 ? ws.find((w) => w !== active)! : ws.find((w) => w === active) ?? ws[0])
  }
  const write = (w: Placed, raw: string) => {
    const t = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, w.word.length)
    setVal((x) => {
      const n = { ...x }
      cellsOf(w).forEach(([r, c], i) => {
        const k = `${r},${c}`
        if (i < t.length) n[k] = t[i]
        else if ((grid[r][c]?.words.length ?? 1) === 1) n[k] = '' // қиылыспайтын ұяшық қана өшіріледі
      })
      return n
    })
    if (mode === 'check') setMode('play')
  }
  const order = L.placed
  const go = (d: 1 | -1) => {
    if (!active) return select(order[0])
    const i = order.indexOf(active)
    for (let k = 1; k <= order.length; k++) {
      const w = order[(i + d * k + order.length * 2) % order.length]
      if (!solved(w) || k === order.length) return select(w)
    }
  }
  const total = grid.flat().filter(Boolean).length
  const right = grid.flatMap((row, r) => row.map((cell, c) => (cell && val[`${r},${c}`] === cell.ch ? 1 : 0))).reduce<number>((a, b) => a + b, 0)
  const solved = (w: Placed) => cellsOf(w).every(([r, c]) => val[`${r},${c}`] === grid[r][c]!.ch)
  const across = L.placed.filter((w) => w.dir === 'across')
  const down = L.placed.filter((w) => w.dir === 'down')
  const size = `max(18px, min(36px, calc((100vw - 66px) / ${L.cols})))`

  return (
    <div className="space-y-4">
      {!student && <PrintSheet p={p} grid={grid} cols={L.cols} rows={L.rows} across={across} down={down} answers={mode === 'answers'} />}
      <div className="rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl leading-tight">{student ? '🧩 ' : 'Crossword · '}{p.title}</h2>
            <p className="text-sm text-zinc-500">{student ? 'Торды немесе суретті бас, сөзді төмендегі өріске жаз. Бітірген соң «Тексеру» бас.' : `Level ${p.level} · Look at the pictures and write the words.`}</p>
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
        <div className="mt-4 overflow-x-auto p-px">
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
                    <button
                      type="button"
                      onClick={() => pick(r, c)}
                      aria-label={`${cell.num ? cell.num + ' · ' : ''}${r + 1}-қатар ${c + 1}-баған`}
                      className={`flex h-full w-full items-center justify-center pt-[3px] font-bold ${mode === 'answers' ? 'text-blue-700' : bad ? 'text-red-600' : ''}`}
                      style={{ fontSize: `calc(${size} * 0.52)` }}
                    >
                      {v}
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </div>
        {/* Сөз панелі: сурет, тапсырма, үлкен әріптер және сөзді тұтас жазатын бір өріс */}
        {active ? (
          <div className="mt-4 rounded-2xl bg-yellow-50 p-3 ring-1 ring-yellow-200">
            <div className="flex items-center gap-3">
              <span className="text-[44px] leading-none">{info(active).pic}</span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold uppercase tracking-wide text-amber-700">{active.num} {active.dir === 'across' ? 'Across →' : 'Down ↓'} · {active.word.length} letters</div>
                <div className="text-[15px] font-semibold leading-snug">{info(active).clue}</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {cellsOf(active).map(([r, c], i) => {
                const ch = mode === 'answers' ? active.word[i] : val[`${r},${c}`] ?? ''
                const bad = mode === 'check' && ch && ch !== active.word[i]
                return (
                  <span key={i} className={`grid h-11 w-10 place-items-center rounded-lg border-2 text-xl font-extrabold ${bad ? 'border-red-400 bg-red-50 text-red-600' : ch ? 'border-zinc-800 bg-white' : 'border-zinc-300 bg-white/70'}`}>{ch}</span>
                )
              })}
            </div>
            {mode !== 'answers' && (
              <div className="mt-3 flex gap-2">
                <button onClick={() => go(-1)} className="grid w-11 shrink-0 place-items-center rounded-xl bg-white text-lg font-bold ring-1 ring-zinc-200" aria-label="Алдыңғы сөз">‹</button>
                <input
                  key={`${active.num}${active.dir}`}
                  ref={inputRef}
                  defaultValue={lettersOf(active).every(Boolean) ? lettersOf(active).join('') : ''}
                  onChange={(e) => write(active, e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); go(1) } }}
                  maxLength={active.word.length}
                  placeholder="Сөзді жаз…"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  className="min-w-0 flex-1 rounded-xl border-2 border-zinc-300 bg-white px-3 py-2.5 text-center text-lg font-bold uppercase tracking-[0.3em] outline-none placeholder:normal-case placeholder:tracking-normal placeholder:font-medium focus:border-blue-500"
                />
                <button onClick={() => go(1)} className="shrink-0 rounded-xl bg-zinc-900 px-4 text-sm font-bold text-white">Келесі ›</button>
              </div>
            )}
          </div>
        ) : (
          <button onClick={() => go(1)} className="mt-4 w-full rounded-2xl bg-yellow-50 p-3 text-sm font-semibold text-amber-800 ring-1 ring-yellow-200">Бастау: торды немесе төмендегі суретті бас 👆</button>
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
                  <button onClick={() => select(w)} className={`flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left ${active === w ? 'bg-yellow-100' : 'hover:bg-zinc-50'} ${mode !== 'answers' && solved(w) ? 'opacity-50' : ''}`}>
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
