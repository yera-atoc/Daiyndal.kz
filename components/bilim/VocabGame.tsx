'use client'

// «Сөз ойыны»: A2–B1 кітапшасының 1–10 тарауы, әр тарауда 20 сөз.
// 4 кезең: карточкалар → жұп тап → жылдам таңдау → әріптерден құра. Соңында ұпай мен жұлдыз (ең жақсысы құрылғыда сақталады).
import { useEffect, useMemo, useRef, useState } from 'react'
import { A2B1_CHAPTERS, type GameChapter } from '@/lib/vocabGameA2B1'

type W = [string, string]
const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const KEY = 'beles:vgame:a2b1'
type Best = Record<number, { stars: number; score: number }>
const loadBest = (): Best => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}
const saveBest = (n: number, score: number, stars: number) => {
  try {
    const b = loadBest()
    if (!b[n] || b[n].score < score) b[n] = { score, stars: Math.max(stars, b[n]?.stars ?? 0) }
    localStorage.setItem(KEY, JSON.stringify(b))
  } catch {}
}
const Stars = ({ n, size = 'text-base' }: { n: number; size?: string }) => (
  <span className={size}>
    {[1, 2, 3].map((i) => (
      <span key={i} className={i <= n ? '' : 'opacity-20 grayscale'}>⭐</span>
    ))}
  </span>
)

export default function VocabGame() {
  const [ch, setCh] = useState<GameChapter | null>(null)
  const [best, setBest] = useState<Best>({})
  useEffect(() => setBest(loadBest()), [ch])
  if (ch) return <Play ch={ch} onExit={() => { setCh(null); window.scrollTo({ top: 0 }) }} />
  const total = Object.values(best).reduce((a, b) => a + b.stars, 0)
  return (
    <div className="mt-4">
      <div className="mb-3 flex items-center justify-between rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 p-4 text-white">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest opacity-80">Менің жұлдыздарым</div>
          <div className="text-3xl font-extrabold">⭐ {total} <span className="text-base font-semibold opacity-80">/ 30</span></div>
        </div>
        <div className="text-right text-sm opacity-90">10 тарау · 200 сөз<br />Әр тарауда 4 ойын</div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {A2B1_CHAPTERS.map((c) => {
          const b = best[c.n]
          return (
            <button key={c.n} onClick={() => { setCh(c); window.scrollTo({ top: 0 }) }} className="rounded-2xl border-2 border-slate-200 bg-white p-3 text-left shadow-sm transition active:scale-95">
              <div className="text-3xl">{c.icon}</div>
              <div className="mt-1 text-xs font-bold text-slate-400">{c.n}-тарау</div>
              <div className="font-bold leading-tight">{c.en}</div>
              <div className="text-xs text-slate-500">{c.kz}</div>
              <div className="mt-1.5 flex items-center justify-between">
                <Stars n={b?.stars ?? 0} size="text-sm" />
                {b && <span className="text-xs font-semibold text-slate-500">{b.score}</span>}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

const STAGES = ['Карточкалар', 'Жұп тап', 'Жылдам таңдау', 'Әріптерден құра'] as const

function Play({ ch, onExit }: { ch: GameChapter; onExit: () => void }) {
  const [stage, setStage] = useState(0)
  const [score, setScore] = useState(0)
  const [maxScore, setMax] = useState(0)
  const add = (got: number, max: number) => {
    setScore((s) => s + got)
    setMax((m) => m + max)
  }
  const next = () => {
    setStage((s) => s + 1)
    window.scrollTo({ top: 0 })
  }
  return (
    <div className="mt-4">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={onExit} className="text-sm font-semibold text-blue-600">← Тараулар</button>
        <div className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800">🏆 {score}</div>
      </div>
      <div className="mb-3 rounded-2xl bg-white p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{ch.icon}</span>
          <div>
            <div className="text-xs font-bold text-slate-400">{ch.n}-тарау</div>
            <div className="font-bold">{ch.en} · {ch.kz}</div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-1">
          {STAGES.map((s, i) => (
            <div key={s} className="text-center">
              <div className={`h-1.5 rounded-full ${i < stage ? 'bg-emerald-500' : i === stage ? 'bg-blue-600' : 'bg-slate-200'}`} />
              <div className={`mt-1 text-[10px] font-semibold ${i === stage ? 'text-blue-700' : 'text-slate-400'}`}>{s}</div>
            </div>
          ))}
        </div>
      </div>
      {stage === 0 && <Cards words={ch.words} onDone={next} />}
      {stage === 1 && <Match words={ch.words} onDone={(g, m) => { add(g, m); next() }} />}
      {stage === 2 && <Quiz words={ch.words} onDone={(g, m) => { add(g, m); next() }} />}
      {stage === 3 && <Spell words={ch.words} onDone={(g, m) => { add(g, m); next() }} />}
      {stage === 4 && <Final ch={ch} score={score} max={maxScore} onAgain={() => { setStage(0); setScore(0); setMax(0) }} onExit={onExit} />}
    </div>
  )
}

// 1) Карточкалар: басқанда аударылады
function Cards({ words, onDone }: { words: W[]; onDone: () => void }) {
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const w = words[i]
  return (
    <div>
      <p className="mb-2 text-center text-sm text-slate-500">Сөзді оқы, карточканы бас — аудармасы шығады. {i + 1} / {words.length}</p>
      <button onClick={() => setFlip(!flip)} className={`flex h-48 w-full flex-col items-center justify-center rounded-3xl p-4 text-center shadow-lg transition ${flip ? 'bg-emerald-500 text-white' : 'bg-white text-slate-900'}`}>
        <div className="text-xs font-bold uppercase tracking-widest opacity-60">{flip ? 'Қазақша' : 'English'}</div>
        <div className="mt-2 text-3xl font-extrabold">{flip ? w[1] : w[0]}</div>
        {!flip && <div className="mt-3 text-xs text-slate-400">👆 бас</div>}
      </button>
      <div className="mt-3 flex gap-2">
        <button disabled={i === 0} onClick={() => { setI(i - 1); setFlip(false) }} className="flex-1 rounded-xl border border-slate-300 bg-white py-3 font-semibold disabled:opacity-40">←</button>
        {i < words.length - 1 ? (
          <button onClick={() => { setI(i + 1); setFlip(false) }} className="flex-[2] rounded-xl bg-blue-600 py-3 font-semibold text-white">Келесі →</button>
        ) : (
          <button onClick={onDone} className="flex-[2] rounded-xl bg-emerald-600 py-3 font-semibold text-white">Ойынды бастау 🎮</button>
        )}
      </div>
      {i < words.length - 1 && <button onClick={onDone} className="mt-2 w-full text-sm text-slate-500">Сөздерді білемін — ойынға өту →</button>}
    </div>
  )
}

// 2) Жұп тап: 4 раунд × 5 жұп, уақытқа
function Match({ words, onDone }: { words: W[]; onDone: (got: number, max: number) => void }) {
  const rounds = useMemo(() => {
    const s = shuffle(words)
    return [0, 1, 2, 3].map((r) => s.slice(r * 5, r * 5 + 5))
  }, [words])
  const [r, setR] = useState(0)
  const [left, setLeft] = useState<string[]>([])
  const [right, setRight] = useState<string[]>([])
  const [selL, setSelL] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [wrong, setWrong] = useState<string | null>(null)
  const [miss, setMiss] = useState(0)
  const t0 = useRef(Date.now())
  const [sec, setSec] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setSec(Math.floor((Date.now() - t0.current) / 1000)), 500)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    setLeft(shuffle(rounds[r].map((w) => w[0])))
    setRight(shuffle(rounds[r].map((w) => w[1])))
    setDone([])
    setSelL(null)
  }, [r, rounds])
  const kzOf = (en: string) => words.find((w) => w[0] === en)![1]
  const pickR = (kz: string) => {
    if (!selL) return
    if (kzOf(selL) === kz) {
      const d = [...done, selL]
      setDone(d)
      setSelL(null)
      if (d.length === 5) {
        if (r < 3) setTimeout(() => setR(r + 1), 350)
        else {
          const t = Math.floor((Date.now() - t0.current) / 1000)
          const got = Math.max(0, 20 * 5 - miss * 5) + (t < 60 ? 20 : t < 100 ? 10 : 0)
          setTimeout(() => onDone(got, 120), 400)
        }
      }
    } else {
      setWrong(kz)
      setMiss((m) => m + 1)
      setTimeout(() => setWrong(null), 450)
    }
  }
  const doneKz = done.map(kzOf)
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm font-semibold text-slate-600">
        <span>Раунд {r + 1} / 4</span>
        <span>⏱ {sec} с · ✗ {miss}</span>
      </div>
      <p className="mb-2 text-center text-sm text-slate-500">Ағылшын сөзін, сосын оның аудармасын бас.</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          {left.map((en) => (
            <button key={en} disabled={done.includes(en)} onClick={() => setSelL(en)}
              className={`w-full rounded-xl border-2 px-2 py-3 text-sm font-bold transition ${done.includes(en) ? 'border-emerald-200 bg-emerald-50 text-emerald-400' : selL === en ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white'}`}>
              {en}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((kz) => (
            <button key={kz} disabled={doneKz.includes(kz)} onClick={() => pickR(kz)}
              className={`w-full rounded-xl border-2 px-2 py-3 text-sm font-semibold transition ${doneKz.includes(kz) ? 'border-emerald-200 bg-emerald-50 text-emerald-400' : wrong === kz ? 'animate-pulse border-red-500 bg-red-50' : 'border-slate-200 bg-white'}`}>
              {kz}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// 3) Жылдам таңдау: 20 сұрақ, қатарынан дұрыс — бонус
function Quiz({ words, onDone }: { words: W[]; onDone: (got: number, max: number) => void }) {
  const qs = useMemo(
    () =>
      shuffle(words).map((w, i) => {
        const toKz = i % 2 === 0
        const wrongs = shuffle(words.filter((x) => x !== w)).slice(0, 3)
        return { q: toKz ? w[0] : w[1], a: toKz ? w[1] : w[0], opts: shuffle([w, ...wrongs].map((x) => (toKz ? x[1] : x[0]))), toKz }
      }),
    [words]
  )
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [got, setGot] = useState(0)
  const [streak, setStreak] = useState(0)
  const q = qs[i]
  const choose = (o: string) => {
    if (pick) return
    setPick(o)
    const ok = o === q.a
    const ns = ok ? streak + 1 : 0
    setStreak(ns)
    const pts = ok ? 5 + (ns >= 3 ? 2 : 0) : 0
    // Барлық 20 сұраққа дұрыс жауап берсе — «мінсіз» бонусы +4 (сонда ең көп ұпай 140, жалпы 340/340)
    const perfect = ok && i === qs.length - 1 && ns === qs.length ? 4 : 0
    const total = got + pts + perfect
    setGot(total)
    setTimeout(() => {
      if (i < qs.length - 1) {
        setI(i + 1)
        setPick(null)
      } else onDone(total, qs.length * 5 + Math.max(0, qs.length - 2) * 2 + 4)
    }, ok ? 450 : 1100)
  }
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm font-semibold text-slate-600">
        <span>{i + 1} / {qs.length}</span>
        <span>{streak >= 3 ? `🔥 ${streak} қатарынан · +2 бонус` : `✓ ${got} ұпай`}{pick && i === qs.length - 1 && streak === qs.length ? ' · 💯 +4' : ''}</span>
      </div>
      <div className="rounded-3xl bg-white p-6 text-center shadow-lg">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-400">{q.toKz ? 'Қазақшасы қандай?' : 'Ағылшынша қалай?'}</div>
        <div className="mt-2 text-3xl font-extrabold">{q.q}</div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {q.opts.map((o) => {
          const tone = !pick ? 'border-slate-200 bg-white' : o === q.a ? 'border-emerald-500 bg-emerald-500 text-white' : o === pick ? 'border-red-500 bg-red-500 text-white' : 'border-slate-200 bg-white opacity-50'
          return (
            <button key={o} onClick={() => choose(o)} className={`rounded-2xl border-2 px-2 py-4 text-base font-bold transition active:scale-95 ${tone}`}>{o}</button>
          )
        })}
      </div>
    </div>
  )
}

// 4) Әріптерден құра: 8 сөз (бос орынсыз), әріптерді ретімен бас
function Spell({ words, onDone }: { words: W[]; onDone: (got: number, max: number) => void }) {
  const list = useMemo(() => shuffle(words.filter((w) => !/\s/.test(w[0]) && w[0].length <= 10)).slice(0, 8), [words])
  const [i, setI] = useState(0)
  const [tiles, setTiles] = useState<{ ch: string; id: number; used: boolean }[]>([])
  const [built, setBuilt] = useState<number[]>([])
  const [state, setState] = useState<'play' | 'ok' | 'bad'>('play')
  const [got, setGot] = useState(0)
  const [hints, setHints] = useState(0)
  const w = list[i]
  useEffect(() => {
    if (!w) return
    let t = shuffle(w[0].split('').map((ch, id) => ({ ch, id, used: false })))
    if (t.map((x) => x.ch).join('') === w[0] && w[0].length > 1) t = [...t.slice(1), t[0]]
    setTiles(t)
    setBuilt([])
    setState('play')
    setHints(0)
  }, [w])
  if (!w) return null
  const word = built.map((id) => tiles.find((t) => t.id === id)!.ch).join('')
  const tap = (id: number) => {
    if (state !== 'play') return
    const nb = [...built, id]
    setBuilt(nb)
    setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, used: true } : t)))
    if (nb.length === w[0].length) {
      const s = nb.map((x) => tiles.find((t) => t.id === x)!.ch).join('')
      if (s === w[0]) {
        setState('ok')
        setGot((g) => g + Math.max(4, 10 - hints * 3))
      } else setState('bad')
    }
  }
  const undo = () => {
    if (!built.length || state === 'ok') return
    const id = built[built.length - 1]
    setBuilt(built.slice(0, -1))
    setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, used: false } : t)))
    setState('play')
  }
  const reset = () => {
    setBuilt([])
    setTiles((ts) => ts.map((t) => ({ ...t, used: false })))
    setState('play')
  }
  const next = () => {
    if (i < list.length - 1) setI(i + 1)
    else onDone(got, list.length * 10)
  }
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm font-semibold text-slate-600">
        <span>{i + 1} / {list.length}</span>
        <span>✓ {got} ұпай</span>
      </div>
      <div className="rounded-3xl bg-white p-5 text-center shadow-lg">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Ағылшынша құрастыр</div>
        <div className="mt-1 text-2xl font-extrabold">{w[1]}</div>
        <div className={`mx-auto mt-4 flex min-h-[3rem] flex-wrap justify-center gap-1 rounded-xl border-2 border-dashed p-2 text-2xl font-extrabold tracking-widest ${state === 'ok' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : state === 'bad' ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-300'}`}>
          {word || <span className="text-base font-normal text-slate-300">{'_ '.repeat(w[0].length)}</span>}
        </div>
        {hints > 0 && state === 'play' && <div className="mt-2 text-sm text-slate-500">Кеңес: <b>{w[0].slice(0, hints)}…</b></div>}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {tiles.map((t) => (
          <button key={t.id} disabled={t.used || state === 'ok'} onClick={() => tap(t.id)} className={`h-12 w-12 rounded-xl text-xl font-extrabold shadow transition active:scale-90 ${t.used ? 'bg-slate-100 text-slate-300' : 'bg-amber-400 text-slate-900'}`}>{t.ch}</button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        {state === 'ok' ? (
          <button onClick={next} className="flex-1 rounded-xl bg-emerald-600 py-3 font-semibold text-white">Керемет! Келесі →</button>
        ) : (
          <>
            <button onClick={undo} className="flex-1 rounded-xl border border-slate-300 bg-white py-3 font-semibold">⌫</button>
            <button onClick={reset} className="flex-1 rounded-xl border border-slate-300 bg-white py-3 font-semibold">↺</button>
            <button disabled={hints >= 2} onClick={() => { setHints(hints + 1); reset() }} className="flex-1 rounded-xl border border-amber-300 bg-amber-50 py-3 font-semibold disabled:opacity-40">💡</button>
            {state === 'bad' && <button onClick={next} className="flex-1 rounded-xl bg-slate-700 py-3 text-sm font-semibold text-white">Өткізу ({w[0]})</button>}
          </>
        )}
      </div>
    </div>
  )
}

function Final({ ch, score, max, onAgain, onExit }: { ch: GameChapter; score: number; max: number; onAgain: () => void; onExit: () => void }) {
  const pct = max ? score / max : 0
  const stars = pct >= 0.85 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0
  useEffect(() => saveBest(ch.n, score, stars), [ch.n, score, stars])
  return (
    <div className="rounded-3xl bg-gradient-to-b from-violet-600 to-blue-600 p-6 text-center text-white shadow-lg">
      <div className="text-5xl">{stars === 3 ? '🏆' : stars === 2 ? '🎉' : '💪'}</div>
      <div className="mt-2 text-xl font-extrabold">{ch.en} — тарау аяқталды!</div>
      <div className="mt-3"><Stars n={stars} size="text-4xl" /></div>
      <div className="mt-2 text-3xl font-extrabold">{score} <span className="text-lg opacity-80">/ {max} ұпай</span></div>
      <p className="mt-2 text-sm opacity-90">{stars === 3 ? 'Тамаша! Бұл тараудың сөздерін жақсы білесің.' : 'Тағы бір рет ойнап, 3 жұлдызды жина!'}</p>
      <div className="mt-4 flex gap-2">
        <button onClick={onAgain} className="flex-1 rounded-xl bg-white/20 py-3 font-semibold">↺ Қайта ойнау</button>
        <button onClick={onExit} className="flex-1 rounded-xl bg-white py-3 font-semibold text-blue-700">Келесі тарау →</button>
      </div>
    </div>
  )
}
