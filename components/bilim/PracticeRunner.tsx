'use client'
import type { Solution } from '@/lib/solutions'

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LETTERS, gradeSubject, topicStats, weakTopics, type Question } from '@/lib/bilimTest'
import { fileSrc } from '@/lib/fileUrl'
import { useProctor } from '@/components/useProctor'
import QuestionText from '@/components/bilim/QuestionText'
import { parseCompare } from '@/lib/compareRows'
import { noteFor, prepKind, type PrepKind } from '@/lib/prepTopics'
import { renderInline, renderMath, renderStatement } from '@/components/bilim/MathText'

// Дайындық сынағы: сұрақтар мәтінімен, нұсқаларымен экранда. Тапсырған соң
// бірден тексеріліп, әр сұрақтың дұрыс жауабы көрсетіледі. Қайта тапсыруға болады.

type Data = {
  exam: { id: string; title: string }
  subject: { id: string; name: string; questions: number; options: number; max: number; minutes?: number; note?: string }
  questions: Question[]
  review: { answers: string[]; key: string[]; at: string } | null
}

// Сұрақ тек сурет (эмодзи) болса — үлкен етіп көрсетеміз (A0 күнделікті сөздік)
const isPic = (t?: string) => !!t && t.length <= 8 && (t.codePointAt(0) ?? 0) >= 0x2190 && !/[a-zа-яәіңғүұқөһ0-9]/i.test(t)

const draftKey = (exam: string, subject: string) => `bt_practice:${exam}:${subject}`
const startKey = (exam: string, subject: string) => `bt_practice_t:${exam}:${subject}`
function load(k: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(k) || '[]')
  } catch {
    return []
  }
}
function save(k: string, v: string[] | null) {
  try {
    if (v) localStorage.setItem(k, JSON.stringify(v))
    else localStorage.removeItem(k)
  } catch {}
}

export default function PracticeRunner({ examId, subjectId, onBack, onChanged }: { examId: string; subjectId: string; onBack: () => void; onChanged: () => void }) {
  const [data, setData] = useState<Data | null>(null)
  const [err, setErr] = useState('')
  const [retake, setRetake] = useState(false)

  const fetchData = useCallback(async () => {
    setErr('')
    const r = await fetch(`/api/bilim-test/me/practice?exam=${encodeURIComponent(examId)}&subject=${encodeURIComponent(subjectId)}`, { cache: 'no-store' })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) return setErr(j.error || 'Жүктелмеді')
    setData(j)
  }, [examId, subjectId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (err) return <p className="rounded-xl bg-rose-50 p-4 text-rose-700">{err}</p>
  if (!data) return <p className="py-20 text-center text-slate-400">Жүктелуде…</p>

  const back = (
    <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-blue-600 active:bg-blue-50">
      ← Пәндер
    </button>
  )

  if (data.review && !retake)
    return (
      <>
        {back}
        <Review data={data} onRetake={() => { setRetake(true); window.scrollTo({ top: 0 }) }} />
      </>
    )

  return (
    <>
      {back}
      <Runner
        data={data}
        onSubmitted={async () => {
          await fetchData()
          setRetake(false)
          onChanged()
          window.scrollTo({ top: 0 })
        }}
      />
    </>
  )
}

function Passage({ text }: { text: string }) {
  return <div className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 text-[15px] leading-relaxed text-slate-800">{text}</div>
}

function Runner({ data, onSubmitted }: { data: Data; onSubmitted: () => Promise<void> }) {
  const { subject, exam } = data
  const sk = startKey(exam.id, subject.id)
  const [started, setStarted] = useState<number | null>(() => {
    try { return Number(localStorage.getItem(sk)) || null } catch { return null }
  })
  // Уақыты бар тест: «Бастау» басылғанда ғана уақыт жүреді
  if (subject.minutes && !started)
    return <StartScreen subject={subject} onStart={() => { const t = Date.now(); try { localStorage.setItem(sk, String(t)) } catch {}; setStarted(t) }} />
  return <RunnerInner data={data} onSubmitted={onSubmitted} started={started} sk={sk} />
}

function StartScreen({ subject, onStart }: { subject: Data['subject']; onStart: () => void }) {
  const [ok, setOk] = useState(!subject.note)
  return (
    <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="text-center">
        <div className="text-5xl">⏱️</div>
        <h1 className="mt-3 text-2xl font-bold">{subject.name}</h1>
        <p className="mt-2 text-slate-600">{subject.questions} сұрақ · <b>{subject.minutes} минут</b></p>
        {!subject.note && <p className="mt-1 text-sm text-slate-500">Уақыт біткенде белгілегенің өзі тапсырылады.</p>}
      </div>
      {subject.note && (
        <>
          <div className="mt-4 whitespace-pre-line rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[15px] leading-relaxed text-amber-900">{subject.note}</div>
          <label className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-[15px] font-medium">
            <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="h-5 w-5 accent-blue-600" />
            Ескертуді оқыдым, түсіндім
          </label>
        </>
      )}
      <button
        disabled={!ok}
        onClick={onStart}
        className="mt-5 w-full rounded-xl bg-blue-600 py-3.5 text-base font-semibold text-white active:bg-blue-700 disabled:opacity-40"
      >
        Бастау
      </button>
    </div>
  )
}

function RunnerInner({ data, onSubmitted, started, sk }: { data: Data; onSubmitted: () => Promise<void>; started: number | null; sk: string }) {
  const { subject, questions, exam } = data
  const kind = prepKind(exam.id)
  const key = draftKey(exam.id, subject.id)
  const [answers, setAnswers] = useState<string[]>(() => {
    const d = load(key)
    return Array.from({ length: subject.questions }, (_, i) => d[i] ?? '')
  })
  const [confirm, setConfirm] = useState(false)
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const pr = useProctor({ kind: 'practice', ref: `${exam.id}/${subject.id}`, title: `Дайындық · ${exam.title}`, questions: subject.questions })

  useEffect(() => save(key, answers), [key, answers])

  const letters = useMemo(() => LETTERS.slice(0, subject.options), [subject.options])
  const filled = answers.filter(Boolean).length
  const blanks = useMemo(() => answers.map((a, i) => (a ? 0 : i + 1)).filter(Boolean), [answers])
  const markRef = useRef(pr.mark)
  markRef.current = pr.mark
  const pick = useCallback((i: number, l: string) => {
    markRef.current(i)
    setAnswers((p) => p.map((a, j) => (j === i ? (a === l ? '' : l) : a)))
  }, [])

  const submit = async () => {
    setSending(true)
    setErr('')
    try {
      const r = await fetch('/api/bilim-test/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId: exam.id, subject: subject.id, answers }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error)
      save(key, null)
      try { localStorage.removeItem(sk) } catch {}
      setConfirm(false)
      pr.report()
      await onSubmitted()
    } catch (e: any) {
      setErr(e.message || 'Жіберілмеді. Интернетті тексеріп, қайта бас.')
    }
    setSending(false)
  }

  // Уақыт есебі: біткенде белгіленгені өзі тапсырылады
  const endAt = subject.minutes && started ? started + subject.minutes * 60000 : null
  const [now, setNow] = useState(() => Date.now())
  const auto = useRef(false)
  useEffect(() => {
    if (!endAt) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [endAt])
  const left = endAt ? Math.max(0, endAt - now) : null
  useEffect(() => {
    if (left === 0 && !auto.current && !sending) {
      auto.current = true
      submit()
    }
  }, [left]) // eslint-disable-line react-hooks/exhaustive-deps
  const mmss = left !== null ? `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}` : ''

  return (
    <>
      {pr.ui}
      {left === 0 && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-6">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center">
            <div className="text-4xl">⏰</div>
            <h2 className="mt-2 text-xl font-bold">Уақыт бітті</h2>
            <p className="mt-1 text-slate-600">{sending ? 'Жауаптарың тапсырылуда…' : err ? err : 'Тапсырылды'}</p>
            {err && <button onClick={submit} className="mt-4 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white">Қайта жіберу</button>}
          </div>
        </div>
      )}
      <div className="sticky top-[57px] z-10 -mx-4 mt-1 border-b border-slate-200 bg-slate-50/95 px-4 pb-3 pt-2 backdrop-blur">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-600">Дайындық · {exam.title}</div>
            <h1 className="text-xl font-bold">{subject.name}</h1>
          </div>
          <div className="flex items-end gap-3">
            {left !== null && (
              <div className={`rounded-xl px-2.5 py-1 text-lg font-bold tabular-nums ${left < 60000 ? 'animate-pulse bg-rose-100 text-rose-700' : 'bg-blue-50 text-blue-700'}`} aria-label="Қалған уақыт">
                ⏱ {mmss}
              </div>
            )}
            <div className="text-right text-xl font-bold tabular-nums">
              {filled}
              <span className="text-sm font-normal text-slate-400">/{subject.questions}</span>
            </div>
          </div>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${(filled / subject.questions) * 100}%` }} />
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {Array.from({ length: subject.questions }, (_, i) => {
          const q = questions[i] ?? {}
          const sec = q.section && q.section !== questions[i - 1]?.section ? q.section : null
          return (
            <div key={i} className="space-y-3">
              {sec && <div className="mt-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white">{sec}</div>}
              <QItem i={i} q={q} letters={letters} value={answers[i]} pick={pick} kind={kind} />
            </div>
          )
        })}
      </div>
      <p className="mt-4 text-center text-xs text-slate-400">Жауаптар телефонда сақталып тұрады. Белгіні алу үшін қайта бас.</p>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-xl">
          <button onClick={() => setConfirm(true)} className="w-full rounded-xl bg-blue-600 py-3.5 text-base font-semibold text-white active:bg-blue-700">
            Тапсыру және тексеру
          </button>
        </div>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 sm:items-center" onClick={() => !sending && setConfirm(false)}>
          <div className="w-full max-w-xl rounded-t-3xl bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold">{subject.name}: тапсырасың ба?</h2>
            <p className="mt-2 text-slate-600">Бірден тексеріліп, дұрыс жауаптар көрсетіледі. Кейін қайта тапсыруға болады.</p>
            {blanks.length > 0 ? (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                <b>{blanks.length} сұрақ бос:</b> {blanks.join(', ')}
              </p>
            ) : (
              <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Барлық сұрақ белгіленді.</p>
            )}
            {err && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button disabled={sending} onClick={() => setConfirm(false)} className="rounded-xl border border-slate-300 py-3 font-semibold">
                Қайту
              </button>
              <button disabled={sending} onClick={submit} className="rounded-xl bg-blue-600 py-3 font-semibold text-white disabled:opacity-60">
                {sending ? 'Тексерілуде…' : 'Иә, тапсыру'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// Бір сұрақ (memo: 500 сұрақтық тестте бір белгі басқанда барлығы қайта салынбайды)
const QItem = memo(function QItem({ i, q, letters, value, pick, kind }: { i: number; q: Question; letters: string[]; value: string; pick: (i: number, l: string) => void; kind: PrepKind | null }) {
  return (
    <>
      {q.passage && <Passage text={q.passage} />}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex gap-2">
          <span className="shrink-0 font-bold text-slate-400 tabular-nums">{i + 1}.</span>
          {parseCompare(q.text) ? <div className="min-w-0 flex-1"><QuestionText text={q.text!} /></div> : <p className={`whitespace-pre-wrap font-medium leading-relaxed ${isPic(q.text) ? 'text-6xl leading-none' : ''}`}>{q.text ? renderStatement(q.text) : `${i + 1}-сұрақ`}</p>}
        </div>
        {q.image && <img src={fileSrc(q.image)} alt="" className="mt-3 max-h-80 w-full rounded-lg object-contain" />}
        <div className="mt-3 space-y-2">
          {letters.map((l, j) => {
            const on = value === l
            return (
              <button
                key={l}
                onClick={() => pick(i, l)}
                className={`flex w-full items-start gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition ${on ? 'border-blue-600 bg-blue-50' : 'border-slate-200 active:border-blue-300'}`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${on ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{l}</span>
                <span className="pt-0.5 leading-snug">{renderMath(q.options?.[j] ?? '')}</span>
              </button>
            )
          })}
        </div>
        {kind && <TopicHint kind={kind} topic={q.topic} />}
      </div>
    </>
  )
})

function Review({ data, onRetake }: { data: Data; onRetake: () => void }) {
  const { subject, questions, exam } = data
  const kind = prepKind(exam.id)
  const { answers, key } = data.review!
  const [onlyWrong, setOnlyWrong] = useState(false)
  const g = gradeSubject({ ...subject, short: subject.name }, key, answers)
  const stats = topicStats({ ...subject, short: subject.name }, key, answers, questions)
  const weak = weakTopics(stats)
  const letters = LETTERS.slice(0, subject.options)
  const p = g ? g.correct / subject.questions : 0

  return (
    <>
      <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-blue-600">Дайындық · {exam.title}</div>
      <h1 className="text-2xl font-bold">{subject.name}</h1>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Балл</div>
            <div className="text-4xl font-extrabold tabular-nums">
              {g?.score ?? '—'}
              <span className="text-lg font-semibold text-slate-400"> / {subject.max}</span>
            </div>
          </div>
          <div className="text-right text-sm">
            <div className="font-semibold">{p >= 0.85 ? 'Керемет!' : p >= 0.6 ? 'Жақсы, тағы аздап' : 'Қателерді қарап шық'}</div>
            <div className="text-slate-500">{Math.round(p * 100)}% дұрыс</div>
          </div>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-blue-600" style={{ width: `${p * 100}%` }} />
        </div>
        {g && (
          <div className="mt-3 flex flex-wrap gap-1.5 text-sm">
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700">Дұрыс {g.correct}</span>
            <span className="rounded-md bg-red-50 px-2 py-0.5 text-red-600">Қате {g.wrong.length}</span>
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-amber-700">Бос {g.blank.length}</span>
          </div>
        )}
        {weak.length > 0 && (
          <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm">
            <b className="text-red-700">Қайталау керек:</b> {weak.join(' · ')}
          </p>
        )}
        <button onClick={onRetake} className="mt-4 w-full rounded-xl border border-blue-200 bg-blue-50 py-2.5 font-semibold text-blue-700 active:bg-blue-100">
          Қайта тапсыру
        </button>
      </div>

      <div className="mt-5 flex gap-2">
        {([[false, 'Барлық сұрақ'], [true, 'Тек қателер']] as const).map(([v, l]) => (
          <button key={l} onClick={() => setOnlyWrong(v)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${onlyWrong === v ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600'}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-3">
        {Array.from({ length: subject.questions }, (_, i) => {
          const q = questions[i] ?? {}
          const a = answers[i] ?? ''
          const k = key[i] ?? ''
          const ok = !!k && a === k
          if (onlyWrong && ok) return null
          // Мәтін бірінші сұрақта ғана — «тек қателер» режимінде де контекст көрінсін
          let passage = q.passage
          if (onlyWrong && !passage) for (let j = i - 1; j >= 0 && !passage; j--) if (questions[j]?.passage) passage = questions[j]!.passage
          return (
            <div key={i} className="space-y-2">
              {passage && (onlyWrong ? <details className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm"><summary className="cursor-pointer font-medium text-slate-600">Мәтінді көру</summary><div className="mt-2 whitespace-pre-wrap leading-relaxed">{passage}</div></details> : <Passage text={passage} />)}
              <div className={`rounded-2xl border bg-white p-4 ${ok ? 'border-emerald-200' : a ? 'border-red-200' : 'border-amber-200'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex gap-2">
                    <span className="shrink-0 font-bold text-slate-400 tabular-nums">{i + 1}.</span>
                    {parseCompare(q.text) ? <div className="min-w-0 flex-1"><QuestionText text={q.text!} /></div> : <p className={`whitespace-pre-wrap font-medium leading-relaxed ${isPic(q.text) ? 'text-6xl leading-none' : ''}`}>{q.text ? renderStatement(q.text) : `${i + 1}-сұрақ`}</p>}
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${ok ? 'bg-emerald-100 text-emerald-700' : a ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'}`}>{ok ? 'дұрыс' : a ? 'қате' : 'бос'}</span>
                </div>
                <div className="mt-3 space-y-1.5">
                  {letters.map((l, j) => {
                    const right = l === k
                    const mine = l === a
                    return (
                      <div key={l} className={`flex items-start gap-3 rounded-xl px-3 py-2 ${right ? 'bg-emerald-50 ring-1 ring-emerald-300' : mine ? 'bg-red-50 ring-1 ring-red-300' : ''}`}>
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${right ? 'bg-emerald-600 text-white' : mine ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-500'}`}>{l}</span>
                        <span className="text-[15px] leading-snug">{renderMath(q.options?.[j] ?? '')}</span>
                        {mine && <span className="ml-auto shrink-0 text-xs text-slate-500">сенің жауабың</span>}
                      </div>
                    )
                  })}
                </div>
                {kind && q.text && (q.options?.length ?? 0) > 0 ? (
                  <Socrates examId={exam.id} subjectId={subject.id} n={i + 1} q={q} kind={kind} options={(q.options ?? []).slice(0, subject.options)} correct={k} mine={a} defaultOpen={!ok} />
                ) : kind ? <TopicHint kind={kind} topic={q.topic} open={!ok} /> : q.topic && <div className="mt-2 text-xs text-slate-400">{q.topic}</div>}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

// НЗМ дайындық: сұрақтың тақырыбын түсіндіру (қате/бос жауапта ашық тұрады)
function TopicHint({ kind, topic, open = false }: { kind: PrepKind; topic?: string; open?: boolean }) {
  const n = noteFor(kind, topic)
  if (!topic) return null
  if (!n) return <div className="mt-2 text-xs text-slate-400">{topic}</div>
  return (
    <details open={open} className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm">
      <summary className="cursor-pointer font-semibold text-amber-800">💡 {topic} — түсіндіру</summary>
      <p className="mt-1.5 leading-relaxed text-slate-700">{n.about}</p>
      <p className="mt-1.5 font-mono text-[13px] text-slate-900">{renderMath(n.rule)}</p>
      <p className="mt-1.5 text-slate-600"><b>Мысал:</b> {renderMath(n.ex)}</p>
    </details>
  )
}

// Сократ түсіндірмесі: бір сұраққа бір рет сұраймыз (бет ашық тұрғанда есте сақталады)
const solCache = new Map<string, Promise<Solution>>()
// Қате сұрақтардың бәрі бірден ашылғанда сервер тұншықпауы үшін: бір мезгілде ең көбі 3 сұраныс
let solActive = 0
const solQueue: (() => void)[] = []
const solRun = <T,>(fn: () => Promise<T>): Promise<T> =>
  new Promise<T>((res, rej) => {
    const go = () => {
      solActive++
      fn().then(res, rej).finally(() => { solActive--; solQueue.shift()?.() })
    }
    solActive < 3 ? go() : solQueue.push(go)
  })
function loadSolution(exam: string, subject: string, n: number): Promise<Solution> {
  const k = `${exam}|${subject}|${n}`
  let p = solCache.get(k)
  if (!p) {
    p = solRun(() => fetch(`/api/bilim-test/me/solution?exam=${encodeURIComponent(exam)}&subject=${encodeURIComponent(subject)}&n=${n}`, { cache: 'no-store' })).then(async (r) => {
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !j.solution) throw new Error(j.error || 'Жүктелмеді')
      return j.solution as Solution
    })
    p.catch(() => solCache.delete(k))
    solCache.set(k, p)
  }
  return p
}

// ИИ түсіндірмесі әзірге дайын болмаса — тақырып ережесі мен мысалы
function basicSolution(kind: PrepKind | null, q: Question): Solution {
  const n = kind ? noteFor(kind, q.topic) : null
  const steps = n
    ? [
        { line: `«${q.topic}» тақырыбында не есте сақтау керек?`, say: `${n.about} ${n.rule}` },
        { line: 'Осы ереже мысалда қалай қолданылады?', say: n.ex.replace(/^Мысал:\s*/, '') },
      ]
    : []
  return { topic: q.topic ?? '', key: [], steps, answer: '', traps: {}, tip: undefined }
}

// Сократ әдісімен түсіндірме: жетелеуші сұрақтар, жауабы басқанда ашылады (оқушы алдымен өзі ойлансын)
function Socrates({ examId, subjectId, n, q, kind, options, correct, mine, defaultOpen }: { examId: string; subjectId: string; n: number; q: Question; kind: PrepKind; options: string[]; correct: string; mine: string; defaultOpen: boolean }) {
  // ИИ-ге сұрау тек оқушы «ашу» басқанда (бұрын көрінген бойда өзі сұрайтын — ИИ лимиті тез бітіп, көмекші тоқтап қалды)
  const [open, setOpen] = useState(defaultOpen) // қате/бос сұрақтың шешімі бірден ашық
  const [sol, setSol] = useState<Solution | null>(null)
  const [basic, setBasic] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [shown, setShown] = useState<Set<number>>(new Set())
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open || sol) return
    let alive = true
    loadSolution(examId, subjectId, n)
      .then((s) => alive && setSol(s))
      .catch(() => { if (alive) { setSol(basicSolution(kind, q)); setBasic(true) } })
    return () => { alive = false }
  }, [open, attempt]) // eslint-disable-line react-hooks/exhaustive-deps
  const letters = 'ABCDE'.slice(0, options.length).split('')
  const wrong = mine && mine !== correct ? mine : ''
  const direct = basic || kind === 'math' || kind === 'quant' // есептерде шешім бірден толық көрінеді
  const all = !!sol && shown.size >= sol.steps.length
  return (
    <div ref={ref} className="mt-3 overflow-hidden rounded-xl border border-indigo-100 bg-indigo-50/50">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-semibold text-indigo-800">
        <span>{defaultOpen ? '📝 Толық шешу жолы' : '🤔 Ойланып көр · талдау'}</span>
        <span className="rounded-lg bg-white px-2 py-0.5 text-xs text-indigo-600 ring-1 ring-indigo-100">{open ? 'жасыру' : 'ашу'}</span>
      </button>
      {open && (
        <div className="space-y-2.5 border-t border-indigo-100 px-3 pb-3 pt-2.5 text-[15px] leading-relaxed">
          {!sol && (
            <div className="space-y-2" aria-label="Жүктелуде">
              <div className="h-4 w-4/5 animate-pulse rounded bg-indigo-100" />
              <div className="h-4 w-3/5 animate-pulse rounded bg-indigo-100" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-indigo-100" />
            </div>
          )}
          {sol && basic && (
            <div className="rounded-lg bg-amber-50 p-2.5 text-sm text-amber-900 ring-1 ring-amber-100">
              Бұл есептің жеке шешімі әлі жүктелмеді — төменде тақырыптың жалпы ережесі.
              <button onClick={() => { solCache.delete(`${examId}|${subjectId}|${n}`); setBasic(false); setSol(null); setAttempt(attempt + 1) }} className="ml-2 font-bold underline">Қайта жүктеу</button>
            </div>
          )}
          {sol && sol.steps.map((st, i) => (
            <div key={i} className="rounded-lg bg-white p-2.5 ring-1 ring-indigo-100">
              <div className="flex gap-2 font-semibold"><span className="shrink-0 text-indigo-500">{i + 1}.</span><span>{renderInline(st.line)}</span></div>
              {shown.has(i) || direct ? (
                <div className="mt-1.5 border-l-2 border-emerald-300 pl-2.5 text-slate-700">{renderInline(st.say)}</div>
              ) : (
                <button onClick={() => setShown(new Set(shown).add(i))} className="mt-1.5 text-sm font-semibold text-indigo-600">Ойландым — жауабын көру</button>
              )}
            </div>
          ))}
          {sol && !direct && !all && sol.steps.length > 1 && (
            <button onClick={() => setShown(new Set(sol.steps.map((_, i) => i)))} className="text-xs font-semibold text-slate-500">Барлығын бірден ашу</button>
          )}
          {sol && (all || direct) && (
            <>
              {wrong && sol.traps[wrong] && (
                <div className="rounded-lg bg-red-50 p-2.5 text-red-800 ring-1 ring-red-100"><b>Сен {wrong} таңдадың:</b> {renderMath(sol.traps[wrong])}</div>
              )}
              <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-900 ring-1 ring-emerald-100">
                <b>Дұрыс жауап: {correct}) {renderMath(options[letters.indexOf(correct)] ?? '')}</b>
                {sol.answer && <div className="mt-0.5">{renderMath(sol.answer)}</div>}
              </div>
              {sol.tip && <div className="text-sm text-slate-600">💡 {renderMath(sol.tip)}</div>}
            </>
          )}
        </div>
      )}
    </div>
  )
}
