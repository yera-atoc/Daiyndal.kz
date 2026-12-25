'use client'

// AtoC English: деңгей тесті → нәтиже (4 дағды) → қателермен жұмыс (аралықпен қайталау)
import { useCallback, useEffect, useRef, useState } from 'react'
import { speechSupported, startSpeech, type SpeechCtl } from '@/lib/speechRec'
import Dashboard from './Dashboard'
import type { Cefr } from '@/lib/cefr'

type Skill = 'vocab' | 'grammar' | 'reading' | 'sentence' | 'listening' | 'det'
type QB = { id: string; skill: Skill; level: Cefr; topic: string; prompt: string; hint?: string; say?: string; audio?: ['A' | 'B', string][] }
type Q =
  | (QB & { kind: 'mc'; passage?: { title: string; text: string }; options: string[] })
  | (QB & { kind: 'build'; tiles: string[] })
  | (QB & { kind: 'select'; words: string[] })
  | (QB & { kind: 'ctest'; parts: (string | { pre: string; n: number })[] })
  | (QB & { kind: 'type' })
type SkillResult = { level: Cefr | null; label: string; correct: number; total: number }
export type Result = { overall: Cefr; label: string; skills: Record<Skill, SkillResult>; weak: { skill: Skill; topic: string; level: Cefr }[] }
export type View = {
  enabled: boolean
  last: (Result & { at: string }) | null
  history: { at: string; overall: Cefr; label: string }[]
  open: { attemptId: string; step: { skill: Skill; level: Cefr }; done: number } | null
  retakeAt: string | null
  outdated?: boolean
  srs: { due: number; learning: number; mastered: number; weak: { skill: Skill; topic: string; level: Cefr; n: number }[] }
}

const CEFR: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
// Listening уақытша өшірулі (lib/atocx/engine.ts → LISTENING_ON)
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
  const [mode, setMode] = useState<'home' | 'test' | 'review' | 'drill' | 'ai' | 'detmock' | 'lesson' | 'writing'>('home')
  const [unit, setUnit] = useState<string>('')
  const [aiKind, setAiKind] = useState<'writing' | 'speaking'>('writing')
  const [drill, setDrill] = useState<{ skill: string; item: string }>({ skill: 'grammar', item: 'drill' })
  const [fresh, setFresh] = useState<Result | null>(null)
  const [goalEdit, setGoalEdit] = useState(false)
  const [goalSkip, setGoalSkip] = useState(false)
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
  if (mode === 'ai') return <AiTask kind={aiKind} onExit={back} />
  if (mode === 'writing') return <AiTask kind="writing" api="/api/atocx/writing" onExit={back} />
  if (mode === 'detmock') return <DetMock onExit={back} />
  if (mode === 'lesson') return <Lesson key={unit} unit={unit} onExit={back} onNext={(k) => { setUnit(k); window.scrollTo({ top: 0 }) }} />
  const onTest = () => { setFresh(null); setMode('test'); window.scrollTo({ top: 0 }) }
  const onReview = () => { setMode('review'); window.scrollTo({ top: 0 }) }
  const openLesson = (k: string) => { setUnit(k); setMode('lesson'); window.scrollTo({ top: 0 }) }
  const act = (it: PlanItem) => {
    const a = it.action
    if (a.type === 'placement') onTest()
    else if (a.type === 'review') onReview()
    else if (a.type === 'vocab') onVocab?.()
    else if (a.type === 'detmock') { setMode('detmock'); window.scrollTo({ top: 0 }) }
    else if (a.type === 'ai') { setAiKind(a.kind); setMode('ai'); window.scrollTo({ top: 0 }) }
    else if (a.type === 'lesson') openLesson(a.unit)
    else if (a.type === 'drill') { setDrill({ skill: a.skill, item: a.item }); setMode('drill'); window.scrollTo({ top: 0 }) }
  }
  const p = prep.data
  // Емтиханға дайындық тобы: мақсат таңдалмаса (не өзгертсе) — алдымен мақсат
  if (p?.enabled && (goalEdit || (!p.goal && data.last && !goalSkip)))
    return <GoalForm p={p} onSaved={() => { setGoalEdit(false); prep.reload() }} onCancel={() => { setGoalEdit(false); setGoalSkip(true) }} />
  return <Dashboard data={data} prep={p} fresh={fresh} onTest={onTest} onReview={onReview} act={act} reloadPrep={prep.reload} editGoal={() => setGoalEdit(true)} openLesson={openLesson} openWriting={() => { setMode('writing'); window.scrollTo({ top: 0 }) }} />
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
      {q.audio && <Dialog lines={q.audio} auto={q.id.endsWith(':0')} key={'d' + q.id} />}
      {q.say ? (
        <Speak text={q.say} key={q.id} />
      ) : (
        <div className={`mt-1 font-extrabold leading-snug ${q.skill === 'vocab' && q.kind === 'mc' && !q.prompt.includes(' — ') ? 'text-3xl' : 'text-xl'}`}>{q.prompt}</div>
      )}
      {q.kind === 'type' ? (
        <textarea disabled={locked} value={value} onChange={(e) => onChange(e.target.value)} rows={3} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="Естігеніңді ағылшынша жаз…" className="mt-4 w-full rounded-2xl border-2 border-slate-200 p-3 text-[16px] outline-none focus:border-blue-600" />
      ) : q.kind === 'select' ? (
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
  q.kind === 'mc' ? !!v : q.kind === 'type' ? !!v.trim() : q.kind === 'build' ? v.split(' ').filter(Boolean).length === q.tiles.length : q.kind === 'select' ? true : v.split('|').filter((x) => x.trim()).length === q.parts.filter((p) => typeof p !== 'string').length

// ─── Диалог: екі дауыспен кезекпен оқылады ───
function Dialog({ lines, auto }: { lines: ['A' | 'B', string][]; auto: boolean }) {
  const [playing, setPlaying] = useState(false)
  const [n, setN] = useState(0)
  const play = (rate = 0.92) => {
    try {
      speechSynthesis.cancel()
      const vs = speechSynthesis.getVoices().filter((x) => /^en(-|_)/i.test(x.lang))
      const female = vs.find((v) => /female|samantha|karen|moira|serena|libby|sonia|zira|google uk english female/i.test(v.name)) ?? vs[0]
      const male = vs.find((v) => v !== female && /male|daniel|alex|fred|ryan|thomas|david|google uk english male/i.test(v.name)) ?? vs.find((v) => v !== female) ?? female
      setPlaying(true)
      lines.forEach(([who, text], i) => {
        const u = new SpeechSynthesisUtterance(text)
        u.lang = 'en-GB'
        u.rate = rate
        const v = who === 'A' ? female : male
        if (v) u.voice = v
        if (!male || male === female) u.pitch = who === 'A' ? 1.15 : 0.8
        if (i === lines.length - 1) u.onend = () => setPlaying(false)
        speechSynthesis.speak(u)
      })
      setN((x) => x + 1)
    } catch {
      setPlaying(false)
    }
  }
  useEffect(() => {
    if (!auto) return
    const t = setTimeout(() => play(), 400)
    return () => { clearTimeout(t); try { speechSynthesis.cancel() } catch {} }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-3">
      <div className="flex gap-2">
        <button onClick={() => (playing ? (speechSynthesis.cancel(), setPlaying(false)) : play())} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-extrabold text-white">
          {playing ? '■ Тоқтату' : n ? '🔊 Қайта тыңдау' : '🔊 Тыңдау'}
        </button>
        <button onClick={() => play(0.7)} className="rounded-xl border-2 border-blue-600 px-3 text-sm font-bold text-blue-700">🐢</button>
      </div>
      <div className="mt-2 text-center text-xs text-blue-800/70">{lines.length > 1 ? `Диалог · ${lines.length} реплика` : 'Хабарландыру / дәріс'} · мәтін көрсетілмейді, тек тыңда</div>
    </div>
  )
}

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
      <div className="mt-3 grid grid-cols-5 gap-1">
        {SKILLS.map((s, k) => (
          <div key={s} className={`rounded-xl px-0.5 py-1.5 text-center text-[10.5px] font-bold leading-tight ${k < skillIdx ? 'bg-emerald-100 text-emerald-700' : k === skillIdx ? 'bg-[#0F1B3D] text-white' : 'bg-slate-100 text-slate-400'}`}>
            <div className="text-base leading-none">{k < skillIdx ? '✓' : SK[s].icon}</div>
            <div className="mt-0.5 truncate">{s === 'sentence' ? 'Сөйлем' : s === 'vocab' ? 'Vocab' : SK[s].name}</div>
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
function Review({ onExit, getUrl = '/api/atocx/review', postUrl = '/api/atocx/review', title = '🔁 Қателермен жұмыс', onFinish, initial, onDone }: { onExit: () => void; getUrl?: string; postUrl?: string; title?: string; onFinish?: () => void; initial?: Q[]; onDone?: (s: { ok: number; all: number }) => void }) {
  const [qs, setQs] = useState<Q[] | null>(initial ?? null)
  const [i, setI] = useState(0)
  const [v, setV] = useState('')
  const [fb, setFb] = useState<{ correct: boolean; right: string; option?: string; why?: string; mastered: boolean } | null>(null)
  const [score, setScore] = useState({ ok: 0, all: 0, mastered: 0 })
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (initial) return
    fetch(getUrl, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => setQs(j.questions ?? []))
      .catch(() => setQs([]))
  }, [])
  const q = qs?.[i]
  if (!qs) return <div className="mx-auto h-72 max-w-xl animate-pulse rounded-3xl bg-slate-100" />
  if (!q)
    return (
      <div className="mx-auto max-w-xl rounded-[28px] bg-white p-6 text-center shadow-[0_1px_0_#DDE3EE,0_12px_32px_-18px_rgba(15,27,61,.35)]" style={{ color: '#0F1B3D' }}>
        <div className="text-5xl">🏁</div>
        <h2 className="mt-2 font-display text-2xl font-extrabold">{score.all ? 'Бүгінгісі бітті' : 'Бүгін қайталайтын сұрақ жоқ'}</h2>
        {score.all > 0 && (
          <p className="mt-1 text-[#5C6880]">
            {score.ok} / {score.all} дұрыс{score.mastered ? ` · ${score.mastered} сұрақ меңгерілді ✓` : ''}
          </p>
        )}
        <button onClick={onExit} className="mt-5 rounded-2xl bg-[#2A5BD7] px-6 py-3 font-bold text-white">Жоспарға оралу</button>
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
    if (i === qs.length - 1) {
      onFinish?.()
      if (onDone) return onDone({ ok: score.ok, all: score.all })
    }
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
export type PlanItem = {
  id: string
  icon: string
  title: string
  sub: string
  minutes: number
  done: boolean
  action: { type: 'ai'; kind: 'writing' | 'speaking' } | { type: 'detmock' } | { type: 'review' } | { type: 'vocab' } | { type: 'drill'; skill: string; item: string } | { type: 'link'; href: string; manual: true } | { type: 'placement' } | { type: 'lesson'; unit: string }
}
export type CourseView = { start: Cefr; level: Cefr; units: { key: string; n: number; topic: string; done: boolean; full: boolean }[]; current: string | null; doneTotal: number }
export type PrepData = {
  enabled: boolean
  goal: { exam: ExamId; target: number; exam_date: string | null } | null
  exam?: { name: string; short: string; targets: number[]; min: number; max: number; step: number }
  estimate?: { overall: number | null; overallScore: number | null; cefr: Cefr | null; skills: Record<ExamSkill, { score: number | null; cefr: Cefr | null; source: string }>; known: number }
  target?: { score: number; cefr: Cefr; idx: number }
  pace?: { gap: number | null; days: number | null; weeks: number | null; minutesPerDay: number | null; ready: boolean }
  plan: PlanItem[]
  streak: number
  course?: CourseView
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
  const INK = '#0F1B3D'
  const BLUE = '#2A5BD7'
  const RULE = '#DDE3EE'
  return (
    <section className="mx-auto max-w-xl overflow-hidden rounded-[28px] bg-white shadow-[0_1px_0_#DDE3EE,0_12px_32px_-18px_rgba(15,27,61,.35)]" style={{ color: INK }}>
      <div className="px-5 pt-5">
        <h2 className="font-display text-[26px] font-extrabold leading-tight">Қай емтиханға дайындаласың?</h2>
        <p className="mt-1 text-[15px] text-[#5C6880]">Мақсатың бойынша жүйе күн сайын жоспар құрады және балыңды болжайды. Кейін өзгертуге болады.</p>
      </div>
      <div className="mt-4 grid grid-cols-3 border-y" style={{ borderColor: RULE }}>
        {EXAMS.map((e, k) => (
          <button key={e.id} onClick={() => pickExam(e.id)} className={`px-2 py-3.5 text-[14px] font-bold ${k ? 'border-l' : ''}`} style={{ borderColor: RULE, background: exam === e.id ? INK : '#fff', color: exam === e.id ? '#fff' : INK }}>
            {e.name}
          </button>
        ))}
      </div>
      <div className="px-5 py-4">
        <div className="text-[14px] font-semibold">Қажетті балл</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ex.targets.map((t) => (
            <button key={t} onClick={() => setTarget(t)} className="min-w-[50px] rounded-xl border-2 px-2.5 py-2 font-display text-[15px] font-extrabold tabular-nums" style={target === t ? { background: BLUE, borderColor: BLUE, color: '#fff' } : { borderColor: RULE }}>
              {t}
            </button>
          ))}
        </div>
        <label className="mt-4 block text-[14px] font-semibold" htmlFor="examdate">Емтихан күні, егер белгілі болса</label>
        <input id="examdate" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-2 w-full rounded-xl border-2 px-3 py-2.5" style={{ borderColor: RULE }} />
        {err && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
        <div className="mt-5 flex gap-2">
          {onCancel && <button onClick={onCancel} className="rounded-2xl border-2 px-4 py-3 font-bold" style={{ borderColor: RULE }}>Кейін</button>}
          <button disabled={busy} onClick={save} className="flex-1 rounded-2xl py-3 text-[17px] font-bold text-white disabled:opacity-60" style={{ background: BLUE }}>{busy ? 'Сақталуда…' : 'Мақсатты сақтау'}</button>
        </div>
      </div>
    </section>
  )
}

// ─── Writing / Speaking: ИИ бағалайды (мақсаттағы емтихан форматында) ───
type AiRes = { band: number; scores: Record<string, number>; summary: string; strengths: string[]; improve: string[]; fixes: { from: string; to: string; why: string }[]; better?: string; words?: number; wpm?: number; note?: string }
type AiTaskData = { available: boolean; exam: ExamId | 'level'; level?: Cefr; own?: Cefr; kind: 'writing' | 'speaking'; bank: { task: string; title: string; hint: string; minWords?: number; seconds?: number; prep?: number }; topic: { id: string; text: string; target?: string }; used: { writing: number; speaking: number }; limits: { writing: number; speaking: number } }
const SCALE: Record<ExamId | 'level', string> = { ielts: '/ 9', toefl: '/ 6', det: '/ 160', level: '/ 9 · IELTS шкаласы' }
const CRIT: Record<string, string> = { ta: 'Task', cc: 'Coherence', lr: 'Vocabulary', gra: 'Grammar', fc: 'Fluency', p: 'Pronunciation', score: 'Score', cefr: 'CEFR' }

function AiTask({ kind, onExit, api = '/api/atocx/ai' }: { kind: 'writing' | 'speaking'; onExit: () => void; api?: string }) {
  const [lvl, setLvl] = useState<Cefr | null>(null)
  const [d, setD] = useState<AiTaskData | null>(null)
  const [text, setText] = useState('')
  const [secs, setSecs] = useState(0)
  const [rec, setRec] = useState<'idle' | 'prep' | 'rec'>('idle')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [res, setRes] = useState<AiRes | null>(null)
  const ctl = useRef<SpeechCtl | null>(null)
  const t0 = useRef(0)
  const tick = useRef<any>(null)
  useEffect(() => {
    setD(null)
    fetch(`${api}?kind=${kind}${lvl ? `&level=${lvl}` : ''}`, { cache: 'no-store' }).then((r) => r.json()).then(setD).catch(() => setErr('Жүктелмеді'))
    return () => { clearInterval(tick.current); ctl.current?.stop().catch(() => null) }
  }, [kind, api, lvl])
  // Writing: уақыт есептегіші
  useEffect(() => {
    if (kind !== 'writing' || res) return
    const t = setInterval(() => setSecs((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [kind, res])
  if (!d) return <div className="mx-auto h-72 max-w-xl animate-pulse rounded-3xl bg-slate-100" />
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const left = d.limits[kind] - d.used[kind]
  const startRec = () => {
    setErr('')
    const begin = () => {
      const c = startSpeech((t) => setText(t))
      if (!c) { setErr('Бұл браузер сөйлеуді танымайды. Chrome не Safari-ді қолданып көр.'); setRec('idle'); return }
      ctl.current = c
      t0.current = Date.now()
      setSecs(0)
      setRec('rec')
      clearInterval(tick.current)
      tick.current = setInterval(() => {
        const s = Math.round((Date.now() - t0.current) / 1000)
        setSecs(s)
        if (d.bank.seconds && s >= d.bank.seconds + 30) stopRec()
      }, 500)
    }
    if (d.bank.prep) {
      setRec('prep')
      let p = d.bank.prep
      setSecs(p)
      clearInterval(tick.current)
      tick.current = setInterval(() => { p--; setSecs(p); if (p <= 0) { clearInterval(tick.current); begin() } }, 1000)
    } else begin()
  }
  const stopRec = async () => {
    clearInterval(tick.current)
    const t = (await ctl.current?.stop().catch(() => '')) ?? ''
    ctl.current = null
    if (t) setText(t)
    setRec('idle')
  }
  const send = async () => {
    setBusy(true)
    setErr('')
    try {
      const j = await post<{ result: AiRes }>(api, { kind, task: d.bank.task, topicId: d.topic.id, answer: text, seconds: secs })
      setRes(j.result)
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
        <button onClick={onExit} className="text-sm font-semibold text-slate-500">✕ Шығу</button>
        <span className="text-sm font-semibold text-slate-500">{kind === 'writing' ? '✍️ Writing' : '🎙️ Speaking'} · {d.bank.title}</span>
      </div>
      {res ? (
        <div className="mt-4 space-y-4">
          <div className="flex items-end justify-between rounded-3xl bg-[#0b1430] p-5 text-white">
            <div>
              <div className="text-xs text-white/60">ИИ бағасы (алдын ала)</div>
              <div className="text-4xl font-black">{res.band}<span className="text-base font-semibold text-white/50"> {SCALE[d.exam]}</span></div>
            </div>
            <div className="text-right text-xs text-white/70">
              {Object.entries(res.scores).map(([k, v]) => <div key={k}>{CRIT[k] ?? k}: <b className="text-white">{v}</b></div>)}
            </div>
          </div>
          {res.summary && <p className="rounded-2xl bg-slate-50 p-4 text-[15px] leading-relaxed">{res.summary}</p>}
          {res.fixes.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="font-extrabold">Қателер және түзету</h3>
              <div className="mt-2 space-y-2">
                {res.fixes.map((f, i) => (
                  <div key={i} className="text-sm">
                    <span className="rounded bg-red-50 px-1 text-red-700 line-through">{f.from}</span> → <span className="rounded bg-emerald-50 px-1 font-semibold text-emerald-800">{f.to}</span>
                    <div className="text-xs text-slate-500">{f.why}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {res.improve.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="font-extrabold">Келесі жолы</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{res.improve.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </section>
          )}
          {res.better && (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <h3 className="font-extrabold text-emerald-900">Жақсартылған нұсқа</h3>
              <p className="mt-1 text-[15px] italic text-emerald-900">{res.better}</p>
            </section>
          )}
          {res.note && <p className="text-xs text-slate-500">{res.note}</p>}
          <button onClick={onExit} className="w-full rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white">Жоспарға оралу →</button>
        </div>
      ) : (
        <>
          {d.level && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
              <span className="mr-1 text-slate-500">Деңгей:</span>
              {CEFR.map((l) => (
                <button key={l} onClick={() => { setText(''); setSecs(0); setLvl(l) }} className={`rounded-lg px-2.5 py-1 font-bold ${l === d.level ? `${LC[l]} text-white` : 'bg-slate-100 text-slate-600'}`}>
                  {l}{l === d.own ? ' •' : ''}
                </button>
              ))}
            </div>
          )}
          <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{d.bank.hint}</div>
            <p className="mt-2 whitespace-pre-line text-[16px] font-semibold leading-relaxed">{d.topic.text}</p>
          </section>
          {!d.available && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">ИИ-бағалау әзірге қосылмаған — мұғаліміңе айт.</p>}
          {kind === 'writing' ? (
            <>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} placeholder="Жауабыңды ағылшынша жаз…" className="mt-4 w-full rounded-2xl border-2 border-slate-200 p-4 text-[16px] leading-relaxed outline-none focus:border-blue-600" spellCheck={false} autoCorrect="off" />
              <div className="mt-1 flex justify-between text-xs text-slate-500">
                <span>{words} сөз{d.bank.minWords ? ` · кемінде ${d.bank.minWords}` : ''}</span>
                <span>⏱ {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>
              </div>
            </>
          ) : (
            <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 text-center">
              {rec === 'prep' ? (
                <><div className="text-sm text-slate-500">Дайындал</div><div className="text-5xl font-black tabular-nums">{secs}</div></>
              ) : rec === 'rec' ? (
                <>
                  <div className="text-sm font-bold text-red-600">● Жазылып жатыр · {secs} с{d.bank.seconds ? ` / ${d.bank.seconds}` : ''}</div>
                  <button onClick={stopRec} className="mt-3 w-full rounded-2xl bg-red-600 py-4 text-lg font-extrabold text-white">■ Тоқтату</button>
                </>
              ) : (
                <button onClick={startRec} disabled={!speechSupported()} className="w-full rounded-2xl bg-blue-600 py-4 text-lg font-extrabold text-white disabled:opacity-40">🎙️ {text ? 'Қайта жазу' : 'Жауап беруді бастау'}</button>
              )}
              {text && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-left text-sm text-slate-700">{text}</p>}
              {!speechSupported() && <p className="mt-2 text-xs text-slate-500">Бұл браузерде дауысты тану жоқ. Chrome не Safari-де аш.</p>}
            </section>
          )}
          {err && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
          <button disabled={busy || rec !== 'idle' || !text.trim() || !d.available || left <= 0} onClick={send} className="mt-4 w-full rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white disabled:opacity-40">
            {busy ? 'ИИ тексеріп жатыр… (≈30 с)' : left <= 0 ? 'Бүгінгі шек бітті' : 'Тексеруге жіберу →'}
          </button>
          <p className="mt-2 text-center text-xs text-slate-400">Бүгін қалды: {Math.max(0, left)} · баға алдын ала, мұғалім нақтылай алады</p>
        </>
      )}
    </div>
  )
}


// ─── Duolingo English Test · толық mock ───
type DetStart = { id: string; questions: Q[]; writing: { title: string; hint: string; minWords?: number; topic: { id: string; text: string } }; speaking: { title: string; hint: string; seconds?: number; prep?: number; topic: { id: string; text: string } }; ai: boolean }
type DetRes = { overall: number; sections: Record<'reading' | 'listening' | 'writing' | 'speaking', { score: number | null }>; correct: number; total: number; ai: { writing?: AiRes; speaking?: AiRes } }

function DetMock({ onExit }: { onExit: () => void }) {
  const [st, setSt] = useState<DetStart | null>(null)
  const [stage, setStage] = useState<'intro' | 'q' | 'write' | 'speak' | 'busy' | 'done'>('intro')
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<Record<string, string>>({})
  const [wText, setWText] = useState('')
  const [sText, setSText] = useState('')
  const [secs, setSecs] = useState(0)
  const [rec, setRec] = useState(false)
  const [res, setRes] = useState<DetRes | null>(null)
  const [err, setErr] = useState('')
  const ctl = useRef<SpeechCtl | null>(null)
  const t0 = useRef(0)
  useEffect(() => {
    if (stage !== 'write' && !(stage === 'speak' && rec)) return
    t0.current = t0.current || Date.now()
    const t = setInterval(() => setSecs(Math.round((Date.now() - t0.current) / 1000)), 500)
    return () => clearInterval(t)
  }, [stage, rec])
  const start = async () => {
    setErr('')
    try {
      const j = await post<DetStart>('/api/atocx/detmock', { action: 'start' })
      setSt(j)
      setStage('q')
    } catch (e: any) {
      setErr(e.message)
    }
  }
  const finish = async (speakSecs: number) => {
    if (!st) return
    setStage('busy')
    try {
      const j = await post<{ result: DetRes }>('/api/atocx/detmock', {
        action: 'finish',
        id: st.id,
        answers: st.questions.map((q) => ({ id: q.id, answer: ans[q.id] ?? '' })),
        writing: { text: wText, seconds: wSecs.current },
        speaking: { text: sText, seconds: speakSecs },
      })
      setRes(j.result)
      setStage('done')
      window.scrollTo({ top: 0 })
    } catch (e: any) {
      setErr(e.message)
      setStage('speak')
    }
  }
  const wSecs = useRef(0)
  if (stage === 'intro')
    return (
      <div className="mx-auto max-w-xl">
        <button onClick={onExit} className="text-sm font-semibold text-slate-500">✕ Шығу</button>
        <section className="mt-3 rounded-3xl bg-[#0b1430] p-6 text-white">
          <div className="text-xs font-bold uppercase tracking-[.18em] text-[#9db8ff]">Duolingo English Test · mock</div>
          <h1 className="mt-1 text-2xl font-extrabold">Толық сынақ · ≈30 минут</h1>
          <ul className="mt-3 space-y-1.5 text-sm text-white/80">
            <li>📖 Read and Select · Complete the Words · Interactive Reading</li>
            <li>🎧 Listen and Type · диалог</li>
            <li>✍️ Writing Sample (5 мин) · 🎙️ Speaking Sample (1–3 мин)</li>
          </ul>
          <p className="mt-3 text-xs text-white/60">Нәтиже: 10–160 шкаласында жалпы балл және 4 бөлім. Writing пен Speaking-ті ИИ бағалайды. Тест кезінде дұрыс жауап көрсетілмейді.</p>
          {err && <p className="mt-3 rounded-xl bg-red-500/20 px-3 py-2 text-sm">{err}</p>}
          <button onClick={start} className="mt-5 w-full rounded-2xl bg-[#5b86ff] py-3.5 text-lg font-extrabold">Бастау →</button>
        </section>
      </div>
    )
  if (!st) return null
  if (stage === 'q') {
    const q = st.questions[i]
    const v = ans[q.id] ?? ''
    return (
      <div className="mx-auto max-w-xl">
        <div className="flex items-center justify-between text-sm font-semibold text-slate-500">
          <span>🦉 Duolingo mock</span>
          <span>{i + 1} / {st.questions.length + 2}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: `${(i / (st.questions.length + 2)) * 100}%` }} /></div>
        <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <QCard key={q.id} q={q} value={v} onChange={(x) => setAns({ ...ans, [q.id]: x })} />
        </div>
        <button disabled={!complete(q, v)} onClick={() => { if (i === st.questions.length - 1) { setStage('write'); t0.current = 0; setSecs(0) } else setI(i + 1); window.scrollTo({ top: 0 }) }} className="mt-4 w-full rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white disabled:opacity-40">Келесі →</button>
      </div>
    )
  }
  if (stage === 'write') {
    const n = wText.trim().split(/\s+/).filter(Boolean).length
    return (
      <div className="mx-auto max-w-xl">
        <div className="text-sm font-semibold text-slate-500">✍️ {st.writing.title} · ⏱ {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')} / 5:00</div>
        <section className="mt-3 rounded-3xl border border-slate-200 bg-white p-5"><div className="text-xs text-slate-400">{st.writing.hint}</div><p className="mt-2 font-semibold">{st.writing.topic.text}</p></section>
        <textarea value={wText} onChange={(e) => setWText(e.target.value)} rows={9} spellCheck={false} autoCorrect="off" className="mt-3 w-full rounded-2xl border-2 border-slate-200 p-4 text-[16px] outline-none focus:border-blue-600" placeholder="Ағылшынша жаз…" />
        <div className="text-xs text-slate-500">{n} сөз · кемінде 50</div>
        <button onClick={() => { wSecs.current = secs; setStage('speak'); t0.current = 0; setSecs(0); window.scrollTo({ top: 0 }) }} className="mt-3 w-full rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white">Келесі: Speaking →</button>
      </div>
    )
  }
  if (stage === 'speak' || stage === 'busy')
    return (
      <div className="mx-auto max-w-xl">
        <div className="text-sm font-semibold text-slate-500">🎙️ {st.speaking.title}</div>
        <section className="mt-3 rounded-3xl border border-slate-200 bg-white p-5"><div className="text-xs text-slate-400">{st.speaking.hint}</div><p className="mt-2 font-semibold">{st.speaking.topic.text}</p></section>
        <section className="mt-3 rounded-3xl border border-slate-200 bg-white p-5 text-center">
          {rec ? (
            <>
              <div className="text-sm font-bold text-red-600">● Жазылып жатыр · {secs} с</div>
              <button onClick={async () => { const t = (await ctl.current?.stop().catch(() => '')) ?? ''; if (t) setSText(t); setRec(false) }} className="mt-3 w-full rounded-2xl bg-red-600 py-4 text-lg font-extrabold text-white">■ Тоқтату</button>
            </>
          ) : (
            <button disabled={!speechSupported() || stage === 'busy'} onClick={() => { const c = startSpeech((t) => setSText(t)); if (!c) return setErr('Бұл браузер сөйлеуді танымайды'); ctl.current = c; t0.current = Date.now(); setSecs(0); setRec(true) }} className="w-full rounded-2xl bg-blue-600 py-4 text-lg font-extrabold text-white disabled:opacity-40">🎙️ {sText ? 'Қайта жазу' : 'Сөйлеуді бастау'}</button>
          )}
          {sText && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-left text-sm">{sText}</p>}
        </section>
        {err && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
        <button disabled={rec || stage === 'busy'} onClick={() => finish(secs)} className="mt-4 w-full rounded-2xl bg-emerald-600 py-3 text-lg font-extrabold text-white disabled:opacity-40">{stage === 'busy' ? 'Тексерілуде… (≈30 с)' : 'Сынақты аяқтау →'}</button>
      </div>
    )
  if (!res) return null
  const SN: Record<string, string> = { reading: '📖 Reading', listening: '🎧 Listening', writing: '✍️ Writing', speaking: '🎙️ Speaking' }
  return (
    <div className="mx-auto max-w-xl">
      <section className="rounded-3xl bg-[#0b1430] p-6 text-white">
        <div className="text-xs font-bold uppercase tracking-[.18em] text-[#9db8ff]">Duolingo mock · нәтиже</div>
        <div className="mt-2 text-5xl font-black">{res.overall}<span className="text-lg font-semibold text-white/50"> / 160</span></div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {Object.entries(res.sections).map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/10 px-3 py-2">
              <div className="text-xs text-white/70">{SN[k]}</div>
              <div className="text-xl font-extrabold">{v.score ?? '—'}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-white/60">Тапсырмалар: {res.correct}/{res.total} дұрыс. Нәтиже болжамға қосылды. Бұл — ресми DET емес, жаттығу баллы.</p>
      </section>
      {(['writing', 'speaking'] as const).map((k) => res.ai?.[k] ? (
        <section key={k} className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="font-extrabold">{SN[k]} · {res.ai[k]!.band}</h3>
          <p className="mt-1 text-sm">{res.ai[k]!.summary}</p>
          {res.ai[k]!.fixes.slice(0, 4).map((f, i) => <div key={i} className="mt-1 text-sm"><span className="text-red-600 line-through">{f.from}</span> → <b className="text-emerald-700">{f.to}</b></div>)}
        </section>
      ) : null)}
      <button onClick={onExit} className="mt-4 w-full rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white">Жоспарға оралу →</button>
    </div>
  )
}

// ─── Бағдарлама сабағы: ереже → жаттығулар → нәтиже және үй тапсырмасы ───
type LessonData = { key: string; level: Cefr; n: number; topic: string; theory: { rule: string; forms: string[]; ex: string[] } | null; write: string | null; pass: number; questions: Q[] }
function Lesson({ unit, onExit, onNext }: { unit: string; onExit: () => void; onNext: (k: string) => void }) {
  const [d, setD] = useState<LessonData | null>(null)
  const [err, setErr] = useState('')
  const [stage, setStage] = useState<'theory' | 'quiz' | 'done'>('theory')
  const [res, setRes] = useState<{ ok: number; all: number; passed: boolean } | null>(null)
  const [next, setNext] = useState<string | null>(null)
  useEffect(() => {
    fetch(`/api/atocx/lesson${unit ? `?unit=${encodeURIComponent(unit)}` : ''}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => (j.questions ? setD(j) : setErr(j.error || 'Сабақ жүктелмеді')))
      .catch(() => setErr('Сабақ жүктелмеді'))
  }, [unit])
  if (err) return <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 text-center">{err}<div><button onClick={onExit} className="mt-4 font-bold text-blue-600">← Артқа</button></div></div>
  if (!d) return <div className="mx-auto h-72 max-w-xl animate-pulse rounded-3xl bg-slate-100" />
  const finish = async (s: { ok: number; all: number }) => {
    const j = await post<{ passed: boolean }>('/api/atocx/lesson', { unit: d.key, ...s }).catch(() => ({ passed: false }))
    setRes({ ...s, passed: j.passed })
    setStage('done')
    window.scrollTo({ top: 0 })
    if (j.passed) {
      const p = await fetch('/api/atocx/prep', { cache: 'no-store' }).then((r) => r.json()).catch(() => null)
      setNext(p?.course?.current ?? null)
    }
  }
  if (stage === 'quiz') return <Review initial={d.questions} postUrl="/api/atocx/drill" title={`📘 ${d.level} · ${d.n}/12`} onExit={onExit} onDone={finish} />
  if (stage === 'done' && res) {
    const pct = res.all ? Math.round((res.ok / res.all) * 100) : 0
    return (
      <div className="mx-auto max-w-xl space-y-4" style={{ color: '#0F1B3D' }}>
        <div className="rounded-[28px] bg-white p-6 text-center shadow-[0_1px_0_#DDE3EE,0_12px_32px_-18px_rgba(15,27,61,.35)]">
          <div className="text-5xl">{res.passed ? '🏆' : '💪'}</div>
          <h2 className="mt-2 font-display text-2xl font-extrabold">{res.passed ? 'Сабақ өтті!' : 'Тағы бір рет көрейік'}</h2>
          <p className="mt-1 text-[#5C6880]">{res.ok} / {res.all} дұрыс · {pct}%{res.passed ? '' : ` · өту үшін ${Math.round(d.pass * 100)}% керек`}</p>
          <p className="mt-2 text-sm text-[#5C6880]">Қате жауаптар «Қателермен жұмысқа» түсті — ертеңнен бастап қайталанады.</p>
        </div>
        {d.write && (
          <div className="rounded-[22px] border border-[#DDE3EE] bg-white p-5">
            <div className="text-xs font-bold uppercase tracking-wide text-[#5C6880]">✍️ Үй тапсырмасы · Writing</div>
            <p className="mt-2 text-[16px] leading-relaxed">{d.write}</p>
            <p className="mt-2 text-sm text-[#5C6880]">Дәптерге жазып, мұғаліміңе көрсет.</p>
          </div>
        )}
        <div className="grid gap-2">
          {res.passed && next && next !== d.key && (
            <button onClick={() => onNext(next)} className="rounded-2xl bg-[#2A5BD7] py-3.5 text-lg font-extrabold text-white">Келесі сабақ →</button>
          )}
          {!res.passed && (
            <button onClick={() => { setRes(null); setStage('theory'); window.scrollTo({ top: 0 }) }} className="rounded-2xl bg-[#2A5BD7] py-3.5 text-lg font-extrabold text-white">Ережені қайталап, қайта өту</button>
          )}
          <button onClick={onExit} className="rounded-2xl border border-[#DDE3EE] bg-white py-3 font-bold">Жоспарға оралу</button>
        </div>
      </div>
    )
  }
  const parts = [
    ['🧩', 'Grammar', d.questions.filter((q) => q.skill === 'grammar').length],
    ['📚', 'Vocabulary', d.questions.filter((q) => q.skill === 'vocab').length],
    ['✍️', 'Сөйлем құрау', d.questions.filter((q) => q.skill === 'sentence').length],
    ['📖', 'Reading', d.questions.filter((q) => q.skill === 'reading').length],
    ['🎧', 'Listening', d.questions.filter((q) => q.skill === 'listening').length],
  ] as const
  return (
    <div className="mx-auto max-w-xl space-y-4" style={{ color: '#0F1B3D' }}>
      <button onClick={onExit} className="text-sm font-semibold text-slate-500">← Артқа</button>
      <div className="rounded-[28px] bg-white p-5 shadow-[0_1px_0_#DDE3EE,0_12px_32px_-18px_rgba(15,27,61,.35)]">
        <div className="flex items-center gap-2 text-sm font-bold text-[#5C6880]">
          <span className={`rounded-md px-1.5 py-0.5 text-xs font-black text-white ${LC[d.level]}`}>{d.level}</span>
          {d.n}-сабақ / 12
        </div>
        <h1 className="mt-2 font-display text-[26px] font-extrabold leading-tight">{d.topic}</h1>
        {d.theory ? (
          <>
            <p className="mt-3 text-[16px] leading-relaxed">{d.theory.rule}</p>
            <div className="mt-4 rounded-2xl bg-[#F5F7FB] p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-[#5C6880]">Формула</div>
              <ul className="mt-2 space-y-1.5 text-[15px] font-semibold">
                {d.theory.forms.map((f, i) => <li key={i}>• {f}</li>)}
              </ul>
            </div>
            <div className="mt-4">
              <div className="text-xs font-bold uppercase tracking-wide text-[#5C6880]">Мысалдар</div>
              <ul className="mt-2 space-y-2 text-[15px]">
                {d.theory.ex.map((e, i) => {
                  const [en, kz] = e.split(' — ')
                  return (
                    <li key={i}>
                      <b>{en}</b>
                      {kz && <span className="text-[#5C6880]"> — {kz}</span>}
                    </li>
                  )
                })}
              </ul>
            </div>
          </>
        ) : (
          <p className="mt-3 text-[15px] text-[#5C6880]">Бұл деңгейдің ережесі дайындалып жатыр. Жаттығулар бар.</p>
        )}
      </div>
      <div className="rounded-[22px] border border-[#DDE3EE] bg-white p-4">
        <div className="text-sm font-bold">Сабақтың жоспары · {d.questions.length} тапсырма · ~30 минут</div>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          {parts.filter((p) => p[2] > 0).map(([ic, name, n]) => (
            <span key={name} className="rounded-full bg-[#F5F7FB] px-3 py-1">{ic} {name} · {n}</span>
          ))}
          {d.write && <span className="rounded-full bg-[#F5F7FB] px-3 py-1">✍️ Үй тапсырмасы</span>}
        </div>
        <p className="mt-2 text-xs text-[#5C6880]">Сабақ өту үшін {Math.round(d.pass * 100)}% дұрыс жауап керек.</p>
      </div>
      <button onClick={() => { setStage('quiz'); window.scrollTo({ top: 0 }) }} className="w-full rounded-2xl bg-[#2A5BD7] py-4 text-lg font-extrabold text-white">
        Жаттығуды бастау →
      </button>
    </div>
  )
}
