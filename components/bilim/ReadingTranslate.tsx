'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { trFull, trJudge, trParts } from '@/lib/readingTr'

// «Reading Translation» (AtoC): мәтінді оқып, әр сөйлемді сөз тіркестерінен қазақшаға аударады.
type Q = { text: string; passage: string; options: string[] }

function shuffledIdx(n: number, seed: number) {
  let s = (seed + 1) * 9301 + 49297
  const idx = Array.from({ length: n }, (_, k) => k)
  for (let r = 0; r < 3; r++)
    for (let k = n - 1; k > 0; k--) {
      s = (s * 9301 + 49297) % 233280
      const j = Math.floor((s / 233280) * (k + 1))
      ;[idx[k], idx[j]] = [idx[j], idx[k]]
    }
  return idx
}

export default function ReadingTranslate({ qs, answers, onAnswer, disabled, storeKey }: { qs: Q[]; answers: string[]; onAnswer: (i: number, v: string) => void; disabled?: boolean; storeKey: string }) {
  const [cur, setCur] = useState(() => Math.max(0, answers.findIndex((a) => !a)))
  const [picked, setPicked] = useState<number[]>([])
  const [showText, setShowText] = useState(true)
  const card = useRef<HTMLDivElement>(null)
  const q = qs[cur]
  const { right, extra } = useMemo(() => trParts(q?.options), [q])
  const tiles = useMemo(() => [...right, ...extra], [right, extra])
  const order = useMemo(() => shuffledIdx(tiles.length, cur * 7 + tiles.length), [tiles, cur])
  const val = answers[cur] ?? ''
  const locked = !!val || !!disabled
  const sk = `${storeKey}:tr${cur}`
  useEffect(() => {
    let p: number[] = []
    try {
      const v = JSON.parse(localStorage.getItem(sk) ?? '[]')
      if (Array.isArray(v) && v.every((x) => Number.isInteger(x) && x >= 0 && x < tiles.length)) p = v
    } catch {}
    setPicked(p)
  }, [sk, tiles.length])
  const set = (p: number[]) => {
    setPicked(p)
    try { localStorage.setItem(sk, JSON.stringify(p)) } catch {}
  }
  const go = (i: number) => {
    setCur(i)
    setTimeout(() => card.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60)
  }
  if (!q) return null
  const doneN = answers.filter(Boolean).length
  const okN = answers.filter((a) => a === 'A').length
  const next = (() => {
    for (let k = 1; k < qs.length; k++) if (!answers[(cur + k) % qs.length]) return (cur + k) % qs.length
    return -1
  })()

  return (
    <div className="mt-4 space-y-3 pb-24">
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <button onClick={() => setShowText((v) => !v)} className="flex w-full items-center justify-between text-left" aria-expanded={showText}>
          <span className="font-bold">Мәтінді оқы</span>
          <span className="text-sm font-semibold text-blue-600">{showText ? 'Жасыру' : 'Көрсету'}</span>
        </button>
        {showText && (
          <p className="mt-2 text-[16px] leading-relaxed text-slate-800" lang="en">
            {qs.map((x, i) => (
              <span key={i}>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={() => go(i)}
                  onKeyDown={(e) => e.key === 'Enter' && go(i)}
                  className={`cursor-pointer rounded px-0.5 ${i === cur ? 'bg-amber-200' : answers[i] === 'A' ? 'bg-emerald-100' : answers[i] === 'B' ? 'bg-rose-100' : ''}`}
                >
                  {x.text}
                </span>{' '}
              </span>
            ))}
          </p>
        )}
      </section>

      <section ref={card} className="scroll-mt-20 rounded-2xl border-2 border-blue-200 bg-white p-4">
        <div className="text-sm font-semibold text-slate-500">{cur + 1}-сөйлем, барлығы {qs.length}</div>
        <p className="mt-1 text-lg font-bold leading-snug" lang="en">{q.text}</p>
        <div className={`mt-3 min-h-[60px] rounded-xl border-2 border-dashed p-2 ${val === 'A' ? 'border-emerald-400 bg-emerald-50' : val === 'B' ? 'border-rose-300 bg-rose-50' : 'border-slate-300 bg-slate-50'}`}>
          <div className="flex flex-wrap gap-1.5">
            {picked.map((k, n) => (
              <button key={n} disabled={locked} onClick={() => set(picked.filter((_, j) => j !== n))} className={`rounded-lg px-2.5 py-2 text-[15px] font-semibold text-white ${val === 'A' ? 'bg-emerald-600' : val === 'B' ? 'bg-rose-500' : 'bg-blue-600'}`}>
                {tiles[k]}
              </button>
            ))}
            {!picked.length && <span className="px-1 py-2 text-sm text-slate-500">{val ? 'Жауап сақталған' : 'Аудармасын төмендегі сөздерден құра. Артық сөздер де бар.'}</span>}
          </div>
        </div>
        {!val && (
          <>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {order.map((k) =>
                picked.includes(k) ? (
                  <span key={k} aria-hidden className="rounded-lg border-2 border-transparent bg-slate-100 px-2.5 py-2 text-[15px] font-semibold text-transparent">{tiles[k]}</span>
                ) : (
                  <button key={k} disabled={locked} onClick={() => set([...picked, k])} className="rounded-lg border-2 border-slate-200 bg-white px-2.5 py-2 text-[15px] font-semibold shadow-sm active:scale-95">
                    {tiles[k]}
                  </button>
                )
              )}
            </div>
            <button
              disabled={locked || picked.length < 2}
              onClick={() => onAnswer(cur, trJudge(picked.map((k) => tiles[k]), right) ? 'A' : 'B')}
              className="mt-4 w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500"
            >
              Тексеру
            </button>
          </>
        )}
        {val && (
          <div className="mt-3">
            <p className={`font-bold ${val === 'A' ? 'text-emerald-700' : 'text-rose-700'}`}>{val === 'A' ? 'Дұрыс!' : 'Қате. Дұрыс аудармасын оқып ал:'}</p>
            <p className="mt-1 text-[16px] leading-snug text-slate-800">{trFull(q)}</p>
            {next >= 0 ? (
              <button onClick={() => go(next)} disabled={disabled} className="mt-4 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white">Келесі сөйлем</button>
            ) : (
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm font-semibold text-blue-900">Мәтін толық аударылды: {okN}/{qs.length} дұрыс. Енді төмендегі «Тапсыру» батырмасын бас.</p>
            )}
          </div>
        )}
      </section>
      <p className="text-center text-sm text-slate-500">Аударылды: {doneN}/{qs.length}. Дұрыс: {okN}</p>
    </div>
  )
}
