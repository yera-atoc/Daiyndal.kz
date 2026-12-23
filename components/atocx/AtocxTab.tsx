'use client'

// AtoC English: деңгей тесті → нәтиже (4 дағды) → қателермен жұмыс (аралықпен қайталау)
import { useCallback, useEffect, useState } from 'react'
import type { Cefr } from '@/lib/cefr'

type Skill = 'vocab' | 'grammar' | 'reading' | 'sentence' | 'listening' | 'det'
type QB = { id: string; skill: Skill; level: Cefr; topic: string; prompt: string; hint?: string; say?: string }
type Q =
  | (QB & { kind: 'mc'; passage?: { title: string; text: string }; options: string[] })
  | (QB & { kind: 'build'; tiles: string[] })
  | (QB & { kind: 'select'; words: string[] })
  | (QB & { kind: 'ctest'; parts: (string | { pre: string; n: number })[] })
type SkillResult = { level: Cefr | null; label: string; correct: number; total: number }
type Result = { overall: Cefr; label: string; skills: Record<Skill, SkillResult>; weak: { skill: Skill; topic: string; level: Cefr }[] }
type View = {
  enabled: boolean
  last: (Result & { at: string }) | null
  history: { at: string; overall: Cefr; label: string }[]
  open: { attemptId: string; step: { skill: Skill; level: Cefr }; done: number } | null
  retakeAt: string | null
  outdated?: boolean
  srs: { due: number; learning: number; mastered: number; weak: { skill: Skill; topic: string; level: Cefr; n: number }[] }
}

const CEFR: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const SKILLS: Skill[] = ['vocab', 'grammar', 'reading', 'sentence']
const SK: Record<Skill, { name: string; icon: string }> = {
  vocab: { name: 'Vocabulary', icon: '📚' },
  grammar: { name: 'Grammar', icon: '🧩' },
  reading: { name: 'Reading', icon: '📖' },
  sentence: { name: 'Сөйлем құрау', icon: '✍️' },
  listening: { name: 'Listening', icon: '🎧' },
  det: { name: 'Duolingo', icon: '🦉' },
}
const LC: Record<Cefr, string> = { A1: 'bg-emerald-500', A2: 'bg-teal-500', B1: 'bg-sky-500', B2: 'bg-blue-600', C1: 'bg-violet-600', C2: 'bg-fuchsia-600' }
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('kk-KZ', { day: 'numeric', month: 'long' })

async function post<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Қате шықты')
  return j as T
}

export function useAtocx(on: boolean) {
  const [data, setData] = useState<View | null>(null)
  const load = useCallback(async () => {
    if (!on) return
    const r = await fetch('/api/atocx', { cache: 'no-store' }).catch(() => null)
    if (r?.ok) setData(await r.json())
  }, [on])
  useEffect(() => {
    load()
  }, [load])
  return { data, reload: load }
}

export default function AtocxTab({ data, reload, onVocab }: { data: View | null; reload: () => void; onVocab?: () => void }) {
  const [mode, setMode] = useState<'home' | 'test' | 'review' | 'drill'>('home')
  const [drill, setDrill] = useState<{ skill: string; item: string }>({ skill: 'grammar', item: 'drill' })
  const [fresh, setFresh] = useState<Result | null>(null)
  const prep = usePrep(!!data?.enabled)
  const back = () => { setMode('home'); reload(); prep.reload(); window.scrollTo({ top: 0 }) }
  if (!data) return <div className="mx-auto h-64 max-w-xl animate-pulse rounded-3xl bg-slate-100" />
  if (mode === 'drill')
    return <Review key={drill.skill + drill.item} getUrl={`/api/atocx/drill?skill=${drill.skill}`} postUrl="/api/atocx/drill" title={drill.skill === 'listening' ? '🎧 Listening' : drill.skill === 'det' ? '🦉 Duolingo' : '🧩 Жаттығу'} onExit={back} onFinish={() => { post('/api/atocx/prep', { done: drill.item }).catch(() => null) }} />
  if (mode === 'test')
    return (
      <Placement
        onExit={() => { setMode('home'); reload() }}
        onDone={(r) => { setFresh(r); setMode('home'); reload(); window.scrollTo({ top: 0 }) }}
      />
    )
  if (mode === 'review') return <Review onExit={back} />
  const onTest = () => { setFresh(null); setMode('test'); window.scrollTo({ top: 0 }) }
  const onReview = () => { setMode('review'); window.scrollTo({ top: 0 }) }
  return (
    <>
      {prep.data?.enabled && (
        <Prep
          p={prep.data}
          reload={prep.reload}
          act={(it) => {
            const a = it.action
            if (a.type === 'placement') onTest()
            else if (a.type === 'review') onReview()
            else if (a.type === 'vocab') onVocab?.()
            else if (a.type === 'drill') { setDrill({ skill: a.skill, item: a.item }); setMode('drill'); window.scrollTo({ top: 0 }) }
          }}
        />
      )}
      <Home data={data} fresh={fresh} onTest={onTest} onReview={onReview} />
    </>
  )
}

// ─── Басты бет ───
function Home({ data, fresh, onTest, onReview }: { data: View; fresh: Result | null; onTest: () => void; onReview: () => void }) {
  const r = fresh ?? data.last
  return (
    <div className="mx-auto max-w-xl">
      <section className="overflow-hidden rounded-3xl bg-[#05070f] p-6 text-white shadow-sm">
        <div className="text-xs font-bold uppercase tracking-[.2em] text-[#8fb0ff]">AtoC English · A → C</div>
        {!r ? (
          <>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight">Деңгейіңді анықта</h1>
            <p className="mt-2 text-sm text-white/75">4 бөлім: Vocabulary, Grammar, Reading, сөйлем құрау. Тест сенің деңгейіңе бейімделеді: оңай сұрақтан басталып, қиындай береді. Шамамен 20–40 минут.</p>
            <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
              {SKILLS.map((s) => (
                <div key={s} className="rounded-xl bg-white/10 px-1 py-2">
                  <div className="text-xl">{SK[s].icon}</div>
                  <div className="mt-0.5 font-semibold">{SK[s].name}</div>
                </div>
              ))}
            </div>
            <button onClick={onTest} className="mt-5 w-full rounded-2xl bg-[#3b6cff] py-3.5 text-lg font-extrabold active:scale-[.99]">
              {data.open ? 'Тестті жалғастыру →' : 'Деңгей тестін бастау →'}
            </button>
          </>
        ) : (
          <>
            <div className="mt-3 flex items-center gap-4">
              <div className={`grid h-20 w-20 shrink-0 place-items-center rounded-2xl text-3xl font-black ${LC[r.overall]}`}>{r.label === 'A1-ден төмен' ? 'A0' : r.overall}</div>
              <div>
                <div className="text-sm text-white/70">Жалпы деңгейің</div>
                <div className="text-2xl font-extrabold">{r.label === 'A1-ден төмен' ? 'A1-ге дейін' : `${r.overall} деңгейі`}</div>
                {data.last && <div className="text-xs text-white/60">Тест: {fmtDay(data.last.at)}</div>}
              </div>
            </div>
            <div className="mt-5 space-y-2.5">
              {SKILLS.map((s) => {
                const x = r.skills[s]
                const i = x.level ? CEFR.indexOf(x.level) + 1 : 0
                return (
                  <div key={s}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-semibold">{SK[s].icon} {SK[s].name}</span>
                      <span className="font-bold">{x.level ?? '—'}</span>
                    </div>
                    <div className="mt-1 grid grid-cols-6 gap-1">
                      {CEFR.map((l, k) => <div key={l} className={`h-2 rounded-full ${k < i ? LC[l] : 'bg-white/15'}`} />)}
                    </div>
                  </div>
                )
              })}
            </div>
            {data.outdated && !fresh && (
              <button onClick={onTest} className="mt-4 w-full rounded-xl bg-[#3b6cff] px-3 py-2.5 text-sm font-bold">Тест жаңартылды — нақтырақ деңгей үшін қайта тапсыр →</button>
            )}
            {fresh && <p className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-sm">🎉 Тест аяқталды! Қателерің «Қателермен жұмыс» бөліміне түсті — бүгіннен бастап қайталай бер.</p>}
          </>
        )}
      </section>

      {/* Қателермен жұмыс */}
      {(data.srs.learning > 0 || data.srs.mastered > 0) && (
        <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">Қателермен жұмыс</h2>
              <p className="text-sm text-slate-500">Қате кеткен сұрақ 1, 3, 7 күннен кейін қайта шығады. 3 рет қатарынан дұрыс — меңгерілді ✓</p>
            </div>
            <span className="shrink-0 text-3xl">🔁</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Stat v={data.srs.due} l="бүгін" tone={data.srs.due ? 'text-blue-700' : ''} />
            <Stat v={data.srs.learning} l="үйренуде" />
            <Stat v={data.srs.mastered} l="меңгерілді" tone="text-emerald-600" />
          </div>
          <button disabled={!data.srs.due} onClick={onReview} className="mt-4 w-full rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white disabled:bg-slate-200 disabled:text-slate-500">
            {data.srs.due ? `Бастау · ${Math.min(15, data.srs.due)} сұрақ →` : 'Бүгінгісі бітті ✓ Ертең жалғастыр'}
          </button>
        </section>
      )}

      {/* Әлсіз тақырыптар */}
      {data.srs.weak.length > 0 && (
        <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-extrabold">Назар аудар</h2>
          <p className="text-sm text-slate-500">Қатесі көп тақырыптар</p>
          <div className="mt-3 space-y-2">
            {data.srs.weak.map((w, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-black text-white ${LC[w.level]}`}>{w.level}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{w.topic}</span>
                  <span className="text-xs text-slate-500">{SK[w.skill].icon} {SK[w.skill].name}</span>
                </span>
                <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{w.n}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Қайта тексеру */}
      {data.last && (
        <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-extrabold">Деңгейді қайта тексеру</h2>
          {data.history.length > 1 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
              {data.history.map((h, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <span className="text-slate-300">→</span>}
                  <span className={`rounded-lg px-2 py-0.5 text-xs font-black text-white ${LC[h.overall]}`}>{h.overall}</span>
                </span>
              ))}
            </div>
          )}
          {data.retakeAt && !data.open ? (
            <p className="mt-2 text-sm text-slate-500">Келесі тест <b>{fmtDay(data.retakeAt)}</b> ашылады. Оған дейін қателермен жұмыс жаса — деңгейің өседі.</p>
          ) : (
            <button onClick={onTest} className="mt-3 w-full rounded-2xl border-2 border-blue-600 py-3 font-extrabold text-blue-700">{data.open ? 'Тестті жалғастыру →' : 'Деңгей тестін қайта тапсыру →'}</button>
          )}
        </section>
      )}
    </div>
  )
}

function Stat({ v, l, tone = '' }: { v: number; l: string; tone?: string }) {
  return (
    <div className="rounded-xl bg-slate-50 py-2">
      <div className={`text-2xl font-extrabold tabular-nums ${tone}`}>{v}</div>
      <div className="text-[11px] text-slate-500">{l}</div>
    </div>
  )
}

// ─── Сұрақ карточкасы ───
function QCard({ q, value, onChange, locked, feedback }: { q: Q; value: string; onChange: (v: string) => void; locked?: boolean; feedback?: { correct: boolean; right: string } | null }) {
  const [showText, setShowText] = useState(true)
  return (
    <div>
      {q.kind === 'mc' && q.passage && (
        <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <button onClick={() => setShowText(!showText)} className="flex w-full items-center justify-between text-left">
            <b>{q.passage.title}</b>
            <span className="text-xs font-semibold text-blue-600">{showText ? 'Жасыру' : 'Мәтінді көру'}</span>
          </button>
          {showText && <p className="mt-2 text-[15px] leading-relaxed text-slate-700">{q.passage.text}</p>}
        </div>
      )}
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{q.hint}</div>
      {q.say ? (
        <Speak text={q.say} key={q.id} />
      ) : (
        <div className={`mt-1 font-extrabold leading-snug ${q.skill === 'vocab' && q.kind === 'mc' && !q.prompt.includes(' — ') ? 'text-3xl' : 'text-xl'}`}>{q.prompt}</div>
      )}
      {q.kind === 'select' ? (
        <SelectWords q={q} value={value} onChange={onChange} locked={locked} />
      ) : q.kind === 'ctest' ? (
        <CTest q={q} value={value} onChange={onChange} locked={locked} />
      ) : q.kind === 'mc' ? (
        <div className="mt-4 space-y-2">
          {q.options.map((o, i) => {
            const sel = value === o
            const isRight = !!feedback && o === feedback.right
            const mark = feedback ? (feedback.correct && sel ? 'border-emerald-500 bg-emerald-50' : sel ? 'border-red-400 bg-red-50' : isRight ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 opacity-70') : sel ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white'
            return (
              <button key={i} disabled={locked} onClick={() => onChange(o)} className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-medium ${mark}`}>
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold ${sel ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 text-slate-500'}`}>{'ABCD'[i]}</span>
                {o}
              </button>
            )
          })}
        </div>
      ) : (
        <Build q={q} value={value} onChange={onChange} locked={locked} />
      )}
    </div>
  )
}

function Build({ q, value, onChange, locked }: { q: Extract<Q, { kind: 'build' }>; value: string; onChange: (v: string) => void; locked?: boolean }) {
  // Таңдалған сөздердің нөмірлері (бірдей сөз екі рет болуы мүмкін)
  const [picked, setPicked] = useState<number[]>([])
  useEffect(() => {
    if (!value) setPicked([])
  }, [q.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (p: number[]) => {
    setPicked(p)
    onChange(p.map((i) => q.tiles[i]).join(' '))
  }
  return (
    <div className="mt-4">
      <div className="min-h-[64px] rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-2">
        <div className="flex flex-wrap gap-1.5">
          {picked.map((i, k) => (
            <button key={k} disabled={locked} onClick={() => set(picked.filter((_, j) => j !== k))} className="rounded-xl bg-blue-600 px-3 py-2 text-[15px] font-semibold text-white">
              {q.tiles[i]}
            </button>
          ))}
          {!picked.length && <span className="px-2 py-2 text-sm text-slate-400">Төмендегі сөздерді басып, сөйлем құра</span>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {q.tiles.map((t, i) =>
          picked.includes(i) ? (
            <span key={i} className="rounded-xl bg-slate-100 px-3 py-2 text-[15px] text-transparent">{t}</span>
          ) : (
            <button key={i} disabled={locked} onClick={() => set([...picked, i])} className="rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-[15px] font-semibold shadow-sm active:scale-95">
              {t}
            </button>
          )
        )}
      </div>
    </div>
  )
}

const complete = (q: Q, v: string) =>
  q.kind === 'mc' ? !!v : q.kind === 'build' ? v.split(' ').filter(Boolean).length === q.tiles.length : q.kind === 'select' ? true : v.split('|').filter((x) => x.trim()).length === q.parts.filter((p) => typeof p !== 'string').length

// ─── Дауыстап оқу (браузердің ағылшын дауысы) ───
function Speak({ text }: { text: string }) {
  const [n, setN] = useState(0)
  const say = (rate = 0.9) => {
    try {
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'en-GB'
      u.rate = rate
      const v = speechSynthesis.getVoices().find((x) => /^en(-|_)(GB|US)/i.test(x.lang))
      if (v) u.voice = v
      speechSynthesis.cancel()
      speechSynthesis.speak(u)
      setN((x) => x + 1)
    } catch {}
  }
  useEffect(() => {
    const t = setTimeout(() => say(), 300)
    return () => clearTimeout(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mt-2 flex gap-2">
      <button onClick={() => say()} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 text-lg font-extrabold text-white active:scale-[.99]">🔊 {n ? 'Қайта тыңдау' : 'Тыңдау'}</button>
      <button onClick={() => say(0.6)} className="rounded-2xl border-2 border-blue-600 px-4 text-sm font-bold text-blue-700">🐢 Баяу</button>
    </div>
  )
}

function SelectWords({ q, value, onChange, locked }: { q: Extract<Q, { kind: 'select' }>; value: string; onChange: (v: string) => void; locked?: boolean }) {
  const sel = new Set(value.split(',').filter(Boolean))
  const toggle = (w: string) => {
    const n = new Set(sel)
    n.has(w) ? n.delete(w) : n.add(w)
    onChange(Array.from(n).join(','))
  }
  return (
    <div className="mt-4 grid grid-cols-3 gap-2">
      {q.words.map((w) => (
        <button key={w} disabled={locked} onClick={() => toggle(w)} className={`rounded-xl border-2 px-2 py-3 text-[15px] font-semibold ${sel.has(w) ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white'}`}>
          {w}
        </button>
      ))}
    </div>
  )
}

function CTest({ q, value, onChange, locked }: { q: Extract<Q, { kind: 'ctest' }>; value: string; onChange: (v: string) => void; locked?: boolean }) {
  const gaps = q.parts.filter((p) => typeof p !== 'string').length
  const vals = value ? value.split('|') : Array(gaps).fill('')
  let g = -1
  return (
    <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-lg leading-[2.4]">
      {q.parts.map((p, i) => {
        if (typeof p === 'string') return <span key={i}>{(i && !/^[.,!?;:]+$/.test(p) ? ' ' : '') + p}</span>
        g++
        const k = g
        return (
          <span key={i} className="whitespace-nowrap">
            {i ? ' ' : ''}
            <b>{p.pre}</b>
            <input
              disabled={locked}
              value={vals[k] ?? ''}
              maxLength={p.n}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => {
                const n = [...vals]
                while (n.length < gaps) n.push('')
                n[k] = e.target.value.replace(/[^A-Za-z']/g, '')
                onChange(n.join('|'))
              }}
              style={{ width: `${p.n * 0.72 + 0.6}em` }}
              className="mx-0.5 rounded-md border-b-2 border-blue-600 bg-white px-1 text-center font-bold outline-none"
            />
          </span>
        )
      })}
    </p>
  )
}

// ─── Деңгей тесті ───
function Placement({ onExit, onDone }: { onExit: () => void; onDone: (r: Result) => void }) {
  const [st, setSt] = useState<{ attemptId: string; step: { skill: Skill; level: Cefr }; questions: Q[]; done: number } | null>(null)
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    post<any>('/api/atocx/placement', { action: 'start' })
      .then((j) => setSt(j))
      .catch((e) => setErr(e.message))
  }, [])
  if (err && !st)
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 text-center">
        <p className="text-slate-700">{err}</p>
        <button onClick={onExit} className="mt-4 rounded-xl bg-slate-900 px-4 py-2 font-bold text-white">← Артқа</button>
      </div>
    )
  if (!st) return <div className="mx-auto h-72 max-w-xl animate-pulse rounded-3xl bg-slate-100" />
  const q = st.questions[i]
  const v = ans[q.id] ?? ''
  const skillIdx = SKILLS.indexOf(st.step.skill)
  const last = i === st.questions.length - 1
  const next = async () => {
    if (!last) return setI(i + 1)
    setBusy(true)
    setErr(null)
    try {
      const j = await post<any>('/api/atocx/placement', { action: 'submit', attemptId: st.attemptId, answers: st.questions.map((x) => ({ id: x.id, answer: ans[x.id] ?? '' })) })
      if (j.done) return onDone(j.result)
      setSt({ ...st, step: j.step, questions: j.questions, done: j.blocks })
      setI(0)
      setAns({})
      window.scrollTo({ top: 0 })
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center justify-between">
        <button onClick={() => confirm('Тесттен шығасың ба? Жауаптарың сақталады, кейін жалғастыра аласың.') && onExit()} className="text-sm font-semibold text-slate-500">✕ Шығу</button>
        <span className="text-sm font-semibold text-slate-500">Деңгей тесті</span>
      </div>
      {/* Бөлімдер */}
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {SKILLS.map((s, k) => (
          <div key={s} className={`rounded-xl px-1 py-1.5 text-center text-[11px] font-bold ${k < skillIdx ? 'bg-emerald-100 text-emerald-700' : k === skillIdx ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
            {SK[s].icon} {SK[s].name}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 text-sm">
        <span className={`rounded-lg px-2 py-0.5 text-xs font-black text-white ${LC[st.step.level]}`}>{st.step.level}</span>
        <span className="text-slate-500">
          {i + 1} / {st.questions.length}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${((i + (complete(q, v) ? 1 : 0)) / st.questions.length) * 100}%` }} />
        </div>
      </div>
      <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <QCard key={q.id} q={q} value={v} onChange={(x) => setAns({ ...ans, [q.id]: x })} />
      </div>
      {err && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <div className="mt-4 flex gap-2">
        {i > 0 && <button onClick={() => setI(i - 1)} className="rounded-2xl border-2 border-slate-200 px-5 py-3 font-bold">←</button>}
        <button disabled={!complete(q, v) || busy} onClick={next} className="flex-1 rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white disabled:opacity-40">
          {busy ? 'Тексерілуде…' : last ? 'Жалғастыру →' : 'Келесі →'}
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">Тест сенің жауаптарыңа қарай бейімделеді: дұрыс жауап берсең — келесі деңгей ашылады.</p>
    </div>
  )
}

// ─── Қателермен жұмыс ───
function Review({ onExit, getUrl = '/api/atocx/review', postUrl = '/api/atocx/review', title = '🔁 Қателермен жұмыс', onFinish }: { onExit: () => void; getUrl?: string; postUrl?: string; title?: string; onFinish?: () => void }) {
  const [qs, setQs] = useState<Q[] | null>(null)
  const [i, setI] = useState(0)
  const [v, setV] = useState('')
  const [fb, setFb] = useState<{ correct: boolean; right: string; option?: string; why?: string; mastered: boolean } | null>(null)
  const [score, setScore] = useState({ ok: 0, all: 0, mastered: 0 })
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    fetch(getUrl, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => setQs(j.questions ?? []))
      .catch(() => setQs([]))
  }, [])
  const q = qs?.[i]
  if (!qs) return <div className="mx-auto h-72 max-w-xl animate-pulse rounded-3xl bg-slate-100" />
  if (!q)
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-center text-white">
        <div className="text-5xl">🏁</div>
        <h2 className="mt-2 text-2xl font-extrabold">{score.all ? 'Бүгінгі қайталау бітті!' : 'Бүгін қайталайтын сұрақ жоқ'}</h2>
        {score.all > 0 && (
          <p className="mt-1 text-white/90">
            {score.ok} / {score.all} дұрыс{score.mastered ? ` · ${score.mastered} сұрақ меңгерілді ✓` : ''}
          </p>
        )}
        <button onClick={onExit} className="mt-5 rounded-2xl bg-white px-6 py-3 font-extrabold text-emerald-700">Жарайсың! →</button>
      </div>
    )
  const send = async () => {
    setBusy(true)
    try {
      const j = await post<any>(postUrl, { id: q.id, answer: v })
      setFb(j)
      setScore((s) => ({ ok: s.ok + (j.correct ? 1 : 0), all: s.all + 1, mastered: s.mastered + (j.mastered ? 1 : 0) }))
    } catch {
      setFb({ correct: false, right: '—', mastered: false })
    } finally {
      setBusy(false)
    }
  }
  const go = () => {
    setFb(null)
    setV('')
    if (i === qs.length - 1) onFinish?.()
    setI(i + 1)
    window.scrollTo({ top: 0 })
  }
  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-sm font-semibold text-slate-500">✕ Шығу</button>
        <span className="text-sm font-semibold text-slate-500">{title} · {i + 1}/{qs.length}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(i / qs.length) * 100}%` }} />
      </div>
      <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-2 flex items-center gap-2 text-xs">
          <span className={`rounded-md px-1.5 py-0.5 font-black text-white ${LC[q.level]}`}>{q.level}</span>
          <span className="text-slate-500">{SK[q.skill].icon} {SK[q.skill].name} · {q.topic}</span>
        </div>
        <QCard key={q.id} q={q} value={v} onChange={setV} locked={!!fb} feedback={fb?.option ? { correct: fb.correct, right: fb.option } : null} />
      </div>
      {fb && (
        <div className={`mt-4 rounded-2xl p-4 ${fb.correct ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-900'}`}>
          <div className="font-extrabold">{fb.correct ? (fb.mastered ? '✓ Дұрыс! Бұл сұрақ меңгерілді 🎉' : postUrl.includes('drill') ? '✓ Дұрыс!' : '✓ Дұрыс! Бірнеше күннен кейін тағы шығады') : postUrl.includes('drill') ? '✗ Қате — «Қателермен жұмысқа» қосылды' : '✗ Қате. Ертең тағы қайталаймыз'}</div>
          {!fb.correct && <div className="mt-1 text-[15px]">Дұрысы: <b>{fb.right}</b></div>}
          {fb.why && <div className="mt-1 text-sm opacity-80">{fb.why}</div>}
        </div>
      )}
      <button
        disabled={busy || (!fb && !complete(q, v))}
        onClick={fb ? go : send}
        className="mt-4 w-full rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white disabled:opacity-40"
      >
        {fb ? (i === qs.length - 1 ? 'Аяқтау →' : 'Келесі →') : busy ? '…' : 'Тексеру'}
      </button>
    </div>
  )
}

/** «Сынақ» бетіндегі шағын шақыру: деңгей тесті тапсырылмаса немесе бүгінгі қайталау бар болса */
export function AtocxBanner({ data, onOpen }: { data: View | null; onOpen: () => void }) {
  if (!data?.enabled) return null
  const need = !data.last
  if (!need && !data.srs.due) return null
  return (
    <button onClick={onOpen} className="mx-auto mb-4 flex w-full max-w-xl items-center gap-3 rounded-2xl bg-[#05070f] p-4 text-left text-white shadow-sm active:scale-[.99]">
      <span className="text-3xl">{need ? '🎯' : '🔁'}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{need ? 'AtoC English · деңгейіңді анықта' : `Қателермен жұмыс · ${Math.min(15, data.srs.due)} сұрақ`}</span>
        <span className="block text-sm text-white/75">{need ? 'Vocabulary · Grammar · Reading · сөйлем құрау' : 'Бүгінгі қайталау сені күтіп тұр'}</span>
      </span>
      <span className="shrink-0 rounded-full bg-[#3b6cff] px-3 py-1 text-sm font-bold">→</span>
    </button>
  )
}

// ─── Емтиханға дайындық: мақсат, болжам, бүгінгі жоспар ───
type ExamId = 'ielts' | 'toefl' | 'det'
type ExamSkill = 'reading' | 'listening' | 'writing' | 'speaking'
type PlanItem = {
  id: string
  icon: string
  title: string
  sub: string
  minutes: number
  done: boolean
  action: { type: 'review' } | { type: 'vocab' } | { type: 'drill'; skill: string; item: string } | { type: 'link'; href: string; manual: true } | { type: 'placement' }
}
type PrepData = {
  enabled: boolean
  goal: { exam: ExamId; target: number; exam_date: string | null } | null
  exam?: { name: string; short: string; targets: number[]; min: number; max: number; step: number }
  estimate?: { overall: number | null; overallScore: number | null; cefr: Cefr | null; skills: Record<ExamSkill, { score: number | null; cefr: Cefr | null; source: string }>; known: number }
  target?: { score: number; cefr: Cefr; idx: number }
  pace?: { gap: number | null; days: number | null; weeks: number | null; minutesPerDay: number | null; ready: boolean }
  plan: PlanItem[]
  streak: number
}
const EXAMS: { id: ExamId; name: string; targets: number[] }[] = [
  { id: 'ielts', name: 'IELTS Academic', targets: [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5] },
  { id: 'toefl', name: 'TOEFL iBT', targets: [3, 3.5, 4, 4.5, 5, 5.5, 6] },
  { id: 'det', name: 'Duolingo (DET)', targets: [80, 90, 100, 105, 110, 115, 120, 125, 130, 135, 140, 150] },
]
const ES: Record<ExamSkill, string> = { reading: '📖 Reading', listening: '🎧 Listening', writing: '✍️ Writing', speaking: '🎙️ Speaking' }

export function usePrep(on: boolean) {
  const [data, setData] = useState<PrepData | null>(null)
  const load = useCallback(async () => {
    if (!on) return
    const r = await fetch('/api/atocx/prep', { cache: 'no-store' }).catch(() => null)
    if (r?.ok) setData(await r.json())
  }, [on])
  useEffect(() => {
    load()
  }, [load])
  return { data, reload: load }
}

export function Prep({ p, reload, act }: { p: PrepData; reload: () => void; act: (it: PlanItem) => void }) {
  const [edit, setEdit] = useState(false)
  if (!p.goal || edit) return <GoalForm p={p} onSaved={() => { setEdit(false); reload() }} onCancel={p.goal ? () => setEdit(false) : undefined} />
  const est = p.estimate
  const cur = est?.overallScore ?? null
  const tgt = p.target!.score
  const min = p.exam!.min
  const pct = cur === null ? 0 : Math.max(3, Math.min(100, ((cur - min) / (tgt - min)) * 100))
  const total = p.plan.reduce((a, x) => a + x.minutes, 0)
  const doneN = p.plan.filter((x) => x.done).length
  return (
    <div className="mx-auto mb-4 max-w-xl">
      {/* Мақсат және дайындық */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1430] to-[#1d3a8a] p-5 text-white shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-[.18em] text-[#9db8ff]">Мақсатым</div>
            <div className="mt-1 text-2xl font-extrabold">{p.exam!.short} {tgt}</div>
            <div className="text-sm text-white/75">{p.target!.cefr} деңгейі{p.goal.exam_date ? ` · ${fmtDay(p.goal.exam_date)}` : ''}</div>
          </div>
          <button onClick={() => setEdit(true)} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">Өзгерту</button>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="text-xs text-white/60">Қазіргі болжам</div>
            <div className="text-3xl font-black">{cur ?? '—'}</div>
          </div>
          <div className="text-right text-sm">
            {p.pace?.ready ? (
              <span className="rounded-full bg-emerald-400 px-3 py-1 font-bold text-emerald-950">Мақсатқа жеттің! 🎉</span>
            ) : p.pace?.weeks != null ? (
              <>
                <div className="font-bold">{p.pace.weeks} апта қалды</div>
                {p.pace.minutesPerDay && <div className={`text-xs ${p.pace.minutesPerDay > 120 ? 'text-amber-300' : 'text-white/70'}`}>күніне ~{p.pace.minutesPerDay} мин{p.pace.minutesPerDay > 120 ? ' · мерзім тым қысқа' : ''}</div>}
              </>
            ) : (
              <div className="text-xs text-white/60">Емтихан күнін қос — қарқынды есептейміз</div>
            )}
          </div>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-gradient-to-r from-[#5b86ff] to-emerald-400" style={{ width: `${pct}%` }} />
        </div>
        {est && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {(Object.keys(ES) as ExamSkill[]).map((k) => {
              const x = est.skills[k]
              return (
                <div key={k} className="rounded-xl bg-white/10 px-3 py-2">
                  <div className="text-xs text-white/70">{ES[k]}</div>
                  <div className="text-lg font-extrabold">{x.score ?? '?'}{x.cefr && <span className="ml-1 text-xs font-bold text-white/60">{x.cefr}</span>}</div>
                  <div className="text-[10px] text-white/50">{x.source === 'mock' ? 'mock бойынша' : x.source === 'placement' ? 'деңгей тесті бойынша' : 'әлі тексерілмеген'}</div>
                </div>
              )
            })}
          </div>
        )}
        <p className="mt-3 text-[11px] leading-snug text-white/50">Болжам: деңгей тесті, Vocabulary және соңғы mock нәтижелері бойынша. Listening пен Speaking-ті mock тапсырған соң нақтылаймыз.</p>
      </section>

      {/* Бүгінгі жоспар */}
      <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-extrabold">Бүгінгі жоспар</h2>
          <span className="text-sm text-slate-500">{doneN}/{p.plan.length} · ~{total} мин{p.streak ? ` · 🔥 ${p.streak}` : ''}</span>
        </div>
        <div className="mt-3 space-y-2">
          {p.plan.map((it, i) => (
            <PlanRow key={i} it={it} act={act} reload={reload} />
          ))}
        </div>
        {p.plan.length > 0 && doneN === p.plan.length && <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">Бүгінгі жоспар орындалды! Ертең жаңасы дайын болады 💪</p>}
      </section>
    </div>
  )
}

function PlanRow({ it, act, reload }: { it: PlanItem; act: (it: PlanItem) => void; reload: () => void }) {
  const [opened, setOpened] = useState(false)
  const link = it.action.type === 'link' ? it.action : null
  const mark = async () => {
    await post('/api/atocx/prep', { done: it.id }).catch(() => null)
    reload()
  }
  return (
    <div className={`flex items-center gap-3 rounded-2xl border p-3 ${it.done ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-200'}`}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl ${it.done ? 'bg-emerald-500 text-white' : 'bg-slate-100'}`}>{it.done ? '✓' : it.icon}</span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-bold ${it.done ? 'text-emerald-800' : ''}`}>{it.title}</span>
        <span className="block text-xs text-slate-500">{it.sub} · {it.minutes} мин</span>
      </span>
      {it.done ? null : link ? (
        opened ? (
          <button onClick={mark} className="shrink-0 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">Орындадым ✓</button>
        ) : (
          <a href={link.href} target="_blank" rel="noopener" onClick={() => setOpened(true)} className="shrink-0 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-bold text-white">Ашу →</a>
        )
      ) : (
        <button onClick={() => act(it)} className="shrink-0 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-bold text-white">Бастау →</button>
      )}
    </div>
  )
}

function GoalForm({ p, onSaved, onCancel }: { p: PrepData; onSaved: () => void; onCancel?: () => void }) {
  const [exam, setExam] = useState<ExamId>(p.goal?.exam ?? 'ielts')
  const ex = EXAMS.find((e) => e.id === exam)!
  const [target, setTarget] = useState<number>(p.goal?.target ?? ex.targets[Math.floor(ex.targets.length / 2)])
  const [date, setDate] = useState(p.goal?.exam_date ?? '')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const pickExam = (id: ExamId) => {
    setExam(id)
    const t = EXAMS.find((e) => e.id === id)!.targets
    setTarget(t[Math.floor(t.length / 2)])
  }
  const save = async () => {
    setBusy(true)
    setErr(null)
    try {
      await post('/api/atocx/prep', { goal: { exam, target, exam_date: date || null } })
      onSaved()
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="mx-auto mb-4 max-w-xl rounded-3xl bg-gradient-to-br from-[#0b1430] to-[#1d3a8a] p-5 text-white shadow-sm">
      <div className="text-xs font-bold uppercase tracking-[.18em] text-[#9db8ff]">Емтиханға дайындық</div>
      <h2 className="mt-1 text-2xl font-extrabold">Мақсатыңды таңда</h2>
      <p className="mt-1 text-sm text-white/75">Жүйе күн сайын жоспар құрады: ең әлсіз дағдыңа көбірек уақыт береді, қатеңді қайталатады және балыңды болжайды.</p>
      <div className="mt-4 text-xs font-bold uppercase tracking-wide text-white/60">Емтихан</div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {EXAMS.map((e) => (
          <button key={e.id} onClick={() => pickExam(e.id)} className={`rounded-xl px-2 py-2.5 text-sm font-bold ${exam === e.id ? 'bg-white text-[#0b1430]' : 'bg-white/10'}`}>
            {e.name}
          </button>
        ))}
      </div>
      <div className="mt-4 text-xs font-bold uppercase tracking-wide text-white/60">Қажетті балл</div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {ex.targets.map((t) => (
          <button key={t} onClick={() => setTarget(t)} className={`min-w-[52px] rounded-xl px-2.5 py-2 text-sm font-extrabold ${target === t ? 'bg-[#5b86ff]' : 'bg-white/10'}`}>
            {t}
          </button>
        ))}
      </div>
      <div className="mt-4 text-xs font-bold uppercase tracking-wide text-white/60">Емтихан күні (міндетті емес)</div>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-2 w-full rounded-xl border-0 bg-white/10 px-3 py-2.5 text-white [color-scheme:dark]" />
      {err && <p className="mt-3 rounded-xl bg-red-500/20 px-3 py-2 text-sm">{err}</p>}
      <div className="mt-5 flex gap-2">
        {onCancel && <button onClick={onCancel} className="rounded-2xl bg-white/10 px-4 py-3 font-bold">Болдырмау</button>}
        <button disabled={busy} onClick={save} className="flex-1 rounded-2xl bg-[#5b86ff] py-3 text-lg font-extrabold disabled:opacity-60">{busy ? '…' : 'Сақтау →'}</button>
      </div>
    </section>
  )
}
