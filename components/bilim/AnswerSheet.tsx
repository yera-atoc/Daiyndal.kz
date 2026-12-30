'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { LETTERS, isMultiQ, optionsFor } from '@/lib/bilimTest'
import { fileSrc } from '@/lib/fileUrl'
import { useProctor } from '@/components/useProctor'
import QuestionText from '@/components/bilim/QuestionText'
import { renderMath } from '@/components/bilim/MathText'
import WordSearchGame, { isWordSearch } from '@/components/bilim/WordSearchGame'
import ReadingTranslate from '@/components/bilim/ReadingTranslate'
import { isReadingTr } from '@/lib/readingTr'
import SentenceBuild, { isSentenceBuild } from '@/components/bilim/SentenceBuild'

export type SheetSubject = { id: string; name: string; questions: number; options: number; minutes?: number; penalty?: number; per?: number; multiFrom?: number; instant?: boolean }

const draftKey = (exam: string, student: string, subject: string) => `bt_draft:${exam}:${student}:${subject}`

function load<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
function store(k: string, v: unknown) {
  try {
    if (v === null) localStorage.removeItem(k)
    else localStorage.setItem(k, JSON.stringify(v))
  } catch {}
}

export default function AnswerSheet({
  examId,
  student,
  subject,
  onBack,
  onSubmitted,
}: {
  examId: string
  student: string
  subject: SheetSubject
  onBack: () => void
  onSubmitted: () => void
}) {
  const exam = { id: examId }
  const key = draftKey(exam.id, student, subject.id)
  const [answers, setAnswers] = useState<string[]>(() => {
    const d = load<string[]>(key, [])
    return Array.from({ length: subject.questions }, (_, i) => d[i] ?? '')
  })
  const [confirm, setConfirm] = useState(false)
  // Телефон қатып, экранды бірнеше рет басқанда «Бастау» → «Тапсыру» → «Иә» бірден өтіп кетпеуі керек:
  // батырмалар пайда болғаннан кейін аз уақыт басылмайды
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setArmed(true), 2000)
    return () => clearTimeout(t)
  }, [])
  const [yesReady, setYesReady] = useState(false)
  const [sure, setSure] = useState(false) // бос сұрақпен тапсыруды екінші рет растау
  useEffect(() => {
    setYesReady(false)
    setSure(false)
    if (!confirm) return
    const t = setTimeout(() => setYesReady(true), 1500)
    return () => clearTimeout(t)
  }, [confirm])
  // Браузердің авто-аудармасы (Google Translate) бет мәтінін ауыстырып, таймер мен «белгіленді» санын қатырып тастайды.
  // Тест ашық кезде аударма өшіріледі (тіл пәндерінде де керек емес)
  useEffect(() => {
    const el = document.documentElement
    const old = el.getAttribute('translate')
    el.setAttribute('translate', 'no')
    el.classList.add('notranslate')
    return () => {
      if (old === null) el.removeAttribute('translate')
      else el.setAttribute('translate', old)
      el.classList.remove('notranslate')
    }
  }, [])
  const [zoom, setZoom] = useState('')
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const pr = useProctor({ kind: 'bilim', ref: `${examId}/${subject.id}`, title: `Білім тексеру · ${subject.name}`, questions: subject.questions })

  useEffect(() => store(key, answers), [key, answers])

  // Әр сұраққа жұмсалған уақыт (секунд): экран ортасындағы сұраққа (сұрақтармен режимі)
  // не соңғы белгіленген сұраққа (жауап парағы режимі) бет ашық тұрғанда әр секунд қосылады
  const tkey = key + ':t'
  const times = useRef<number[]>(Array.from({ length: subject.questions }, (_, i) => load<number[]>(tkey, [])[i] ?? 0))
  const active = useRef(0)

  // Сұрақтар сайтта болса — мәтінімен көрсетеміз (жеке нұсқада оқушының өз ретімен)
  type Q = { text: string; image: string; passage: string; options: string[]; ru?: string[] }
  const [qs, setQs] = useState<Q[] | null>(null)
  const [mode, setMode] = useState<'questions' | 'sheet'>('questions')
  useEffect(() => {
    fetch(`/api/bilim-test/me/questions?exam=${encodeURIComponent(examId)}&subject=${encodeURIComponent(subject.id)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { questions: null }))
      .then((j) => setQs(Array.isArray(j.questions) && j.questions.length ? j.questions : null))
      .catch(() => setQs(null))
  }, [examId, subject.id])
  const sb = isSentenceBuild(qs) // «Сөздерді ретке қой»: дұрыс = 'A', қате = 'B'
  const tr = isReadingTr(qs) // «Reading Translation»: сөйлем аудармасы дұрыс = 'A', қате = 'B'
  const ws = isWordSearch(qs) || sb || tr // Word Search ойыны: тор + сөздер, табылған сөз = 'A'
  const withText = !!qs && mode === 'questions' && !ws

  // Уақыт шегі (мұғалім қойса): сервер санайды, біткенде жауаптар өзі жіберіледі
  const [endAt, setEndAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    fetch(`/api/bilim-test/me/timer?exam=${encodeURIComponent(examId)}&subject=${encodeURIComponent(subject.id)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { timer: null }))
      .then((j) => {
        if (!j.timer) return
        // Мұғалім тестті қайта ашса (таймер жаңадан басталды) — осы құрылғыдағы ескі жауаптарды тазалаймыз
        const skey = key + ':s'
        const at = j.timer.at ? String(j.timer.at) : ''
        const prev = load<string>(skey, '')
        if (at && prev && prev !== at) {
          setAnswers(Array.from({ length: subject.questions }, () => ''))
          setChecked([])
          times.current = times.current.map(() => 0)
        }
        // Сервердегі жауаптар: мұғалім жалғастыруға ашса не басқа телефоннан кірсе — орнына қойылады
        const d = j.timer.draft
        const fresh = (at && prev && prev !== at) || !load<string[]>(key, []).some(Boolean)
        if (fresh && Array.isArray(d?.answers) && d.answers.length === subject.questions) {
          setAnswers(d.answers.map((x: unknown) => (typeof x === 'string' ? x : '')))
          if (Array.isArray(d.times) && d.times.length === subject.questions) times.current = d.times.map((x: unknown) => Number(x) || 0)
        }
        if (at) store(skey, at)
        setEndAt(Date.now() + j.timer.left * 1000)
      })
      .catch(() => {})
  }, [examId, subject.id])
  useEffect(() => {
    if (endAt === null) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [endAt])
  // Компьютердің сағаты тест кезінде ауысса, экрандағы таймер қате көрсетеді («109:49»).
  // Сондықтан қалған уақыт сервермен салыстырылады: минут сайын, бетке оралғанда және сағат секіргенде бірден
  const ticking = endAt !== null
  useEffect(() => {
    if (!ticking) return
    let busy = false
    const sync = async () => {
      if (busy) return
      busy = true
      try {
        const r = await fetch(`/api/bilim-test/me/timer?peek=1&exam=${encodeURIComponent(examId)}&subject=${encodeURIComponent(subject.id)}`, { cache: 'no-store' })
        const j = r.ok ? await r.json() : null
        if (j?.timer?.started && typeof j.timer.left === 'number') {
          const e = Date.now() + j.timer.left * 1000
          setEndAt((old) => (old === null || Math.abs(old - e) > 3000 ? e : old))
          setNow(Date.now())
        }
      } catch {}
      busy = false
    }
    let gap = Date.now() - performance.now()
    let n = 0
    const t = setInterval(() => {
      const g = Date.now() - performance.now()
      const jumped = Math.abs(g - gap) > 3000
      gap = g
      if (jumped || ++n % 60 === 0) sync()
    }, 1000)
    const vis = () => document.visibilityState === 'visible' && sync()
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis) }
  }, [ticking, examId, subject.id])
  const left = endAt === null ? null : Math.max(0, Math.ceil((endAt - now) / 1000))
  const timeUp = left === 0

  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState !== 'visible' || timeUp) return
      const i = active.current
      if (i >= 0 && i < times.current.length) times.current[i] += 1
      if (Math.round(Date.now() / 1000) % 5 === 0) store(tkey, times.current)
    }, 1000)
    return () => clearInterval(t)
  }, [tkey, timeUp])
  useEffect(() => {
    if (!withText) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (active.current = Number((e.target as HTMLElement).dataset.q))),
      { rootMargin: '-45% 0px -45% 0px' }
    )
    document.querySelectorAll('[data-q]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [withText, qs])

  // Уақыт шегі бар пән: жауаптар серверге де жазылады (3 с кейін, бет жасырылғанда, шыққанда).
  // Оқушы «Тапсыру» баспай кетсе, уақыт біткенде осы жауаптар өзі тапсырылады.
  const ansRef = useRef(answers)
  ansRef.current = answers
  const lastSent = useRef('')
  const sendDraft = useRef((force: boolean) => {})
  sendDraft.current = (force: boolean) => {
    if (endAt === null || timeUp) return
    const sig = ansRef.current.join('|')
    if (!force && sig === lastSent.current) return
    if (!ansRef.current.some(Boolean)) return
    lastSent.current = sig
    fetch('/api/bilim-test/me/timer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exam: examId, subject: subject.id, answers: ansRef.current, times: times.current }),
      keepalive: true,
    }).catch(() => {})
  }
  useEffect(() => {
    if (endAt === null) return
    const t = setTimeout(() => sendDraft.current(false), 3000)
    return () => clearTimeout(t)
  }, [answers, endAt])
  useEffect(() => {
    const h = () => document.visibilityState === 'hidden' && sendDraft.current(true)
    document.addEventListener('visibilitychange', h)
    const t = setInterval(() => sendDraft.current(true), 60_000)
    return () => {
      document.removeEventListener('visibilitychange', h)
      clearInterval(t)
      sendDraft.current(true)
    }
  }, [])

  const lettersFor = (i: number) => LETTERS.slice(0, optionsFor(subject, i))
  const isOn = (a: string, l: string) => a.includes(l) // бір жауапта a === l, көп жауапта әріп жиынында бар
  const filled = answers.filter(Boolean).length
  const blanks = useMemo(() => answers.map((a, i) => (a ? 0 : i + 1)).filter(Boolean), [answers])

  // Бірден тексеру режимі: басқан жауап құлыпталады, сервер дұрыс әріпті айтады
  const ckey = key + ':c'
  const [checked, setChecked] = useState<string[]>(() => load<string[]>(ckey, []))
  useEffect(() => store(ckey, checked), [ckey, checked])
  const instantCls = (i: number, a: string, l: string): string | undefined => {
    if (!subject.instant || !a || !checked[i]) return undefined
    if (checked[i] === l) return 'border-emerald-500 bg-emerald-50'
    if (a === l) return 'border-red-500 bg-red-50'
    return 'border-slate-200 opacity-60'
  }
  const pick = (i: number, l: string) => {
    if (timeUp) return
    if (subject.instant) {
      if (answers[i]) return
      setAnswers((prev) => prev.map((a, j) => (j === i ? l : a)))
      fetch(`/api/bilim-test/me/check?exam=${encodeURIComponent(examId)}&subject=${encodeURIComponent(subject.id)}&n=${i}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => j?.right && setChecked((prev) => { const c = [...prev]; c[i] = j.right; return c }))
        .catch(() => {})
      active.current = i
      pr.mark(i)
      return
    }
    active.current = i
    pr.mark(i)
    setAnswers((prev) =>
      prev.map((a, j) => {
        if (j !== i) return a
        if (!isMultiQ(subject, i)) return a === l ? '' : l
        // көп жауап: әріпті қосу/алу, әрқашан реттелген
        const set = new Set(a.split('').filter(Boolean))
        if (set.has(l)) set.delete(l)
        else set.add(l)
        return Array.from(set).sort().join('')
      })
    )
  }

  const submit = async () => {
    if (sending) return
    setSending(true)
    setErr('')
    try {
      const r = await fetch('/api/bilim-test/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId: exam.id, subject: subject.id, answers, times: times.current }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      store(key, null)
      store(tkey, null)
      pr.report()
      onSubmitted()
    } catch (e: any) {
      setErr(e.message || 'Жіберілмеді. Интернетті тексеріп, қайта бас.')
      setSending(false)
    }
  }

  // Уақыт біткенде — бір рет автоматты жіберу (қате болса, «Қайта жіберу» батырмасы қалады)
  const [autoSent, setAutoSent] = useState(false)
  useEffect(() => {
    if (timeUp && !autoSent) {
      setAutoSent(true)
      submit()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp, autoSent])

  return (
    <>
      {pr.ui}
      {zoom && (
        <div className="fixed inset-0 z-50 overflow-auto bg-black/85 p-2" onClick={() => setZoom('')}>
          <img src={zoom} alt="" className="mx-auto min-w-[160%] max-w-none sm:min-w-0 sm:max-w-full" />
        </div>
      )}
      {left !== null && (
        <div className={`sticky top-2 z-30 mb-3 flex items-center justify-between rounded-2xl px-4 py-2.5 text-white shadow-lg ${timeUp ? 'bg-slate-700' : left <= 60 ? 'bg-red-600' : 'bg-slate-900'}`}>
          <span className="text-sm font-semibold">{timeUp ? (sending ? 'Уақыт бітті — жіберілуде…' : 'Уақыт бітті') : 'Қалған уақыт'}</span>
          <span className="text-2xl font-bold tabular-nums">{String(Math.floor((left ?? 0) / 60)).padStart(2, '0')}:{String((left ?? 0) % 60).padStart(2, '0')}</span>
        </div>
      )}
      <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-blue-600 active:bg-blue-50">
        ← Пәндер
      </button>
      <div className="mt-1 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">{subject.name}</h1>
          <p className="text-sm text-slate-500">{student}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold tabular-nums">
            {filled}
            <span className="text-base font-normal text-slate-400">/{subject.questions}</span>
          </div>
          <div className="text-xs text-slate-500">{tr ? 'аударылды' : sb ? 'құрылды' : ws ? 'табылды' : 'белгіленді'}</div>
        </div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-blue-600 transition-all" style={{ width: `${(filled / subject.questions) * 100}%` }} />
      </div>

      {sb && qs && (
        <SentenceBuild
          qs={qs}
          answers={answers}
          disabled={timeUp}
          storeKey={key}
          onAnswer={(i, v) => {
            if (timeUp) return
            active.current = i
            if (v) pr.mark(i)
            setAnswers((prev) => prev.map((a, j) => (j === i ? v : a)))
          }}
        />
      )}

      {tr && qs && (
        <ReadingTranslate
          qs={qs}
          answers={answers}
          disabled={timeUp}
          storeKey={key}
          onAnswer={(i, v) => {
            if (timeUp || answers[i]) return
            active.current = i
            pr.mark(i)
            setAnswers((prev) => prev.map((a, j) => (j === i ? v : a)))
          }}
        />
      )}

      {ws && !sb && !tr && qs && (
        <WordSearchGame
          qs={qs}
          answers={answers}
          disabled={timeUp}
          onFound={(i) => {
            if (timeUp) return
            active.current = i
            pr.mark(i)
            setAnswers((prev) => prev.map((a, j) => (j === i ? 'A' : a)))
          }}
        />
      )}

      {qs && !ws && (
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
          {([['questions', 'Сұрақтармен'], ['sheet', 'Тек жауап парағы']] as const).map(([m, l]) => (
            <button key={m} onClick={() => setMode(m)} className={`rounded-lg py-2 ${mode === m ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>{l}</button>
          ))}
        </div>
      )}

      {withText && (
        <ol className="mt-4 space-y-3">
          {answers.map((a, i) => {
            const q = qs![i]
            return (
              <li key={i} data-q={i} className="rounded-2xl border border-slate-200 bg-white p-4">
                {q?.passage && <div className="mb-3 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{q.passage}</div>}
                <div className="flex gap-2.5">
                  <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${a ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    {q?.text && <QuestionText text={q.text} />}
                    {q?.image && <img src={fileSrc(q.image)} alt="" onClick={() => setZoom(fileSrc(q.image!))} className="mt-2 h-auto max-w-full cursor-zoom-in rounded-lg border border-slate-200" />}
                  </div>
                </div>
                {isMultiQ(subject, i) && <p className="mt-2 text-xs font-semibold text-blue-700">2–3 дұрыс жауапты белгіле</p>}
                <div className="mt-3 grid gap-2">
                  {lettersFor(i).map((l, k) => (
                    <button
                      key={l}
                      onClick={() => pick(i, l)}
                      aria-label={`${i + 1}-сұрақ, ${l}`}
                      className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition ${instantCls(i, a, l) ?? (isOn(a, l) ? 'border-blue-600 bg-blue-50' : 'border-slate-200 active:border-blue-300')}`}
                    >
                      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${isOn(a, l) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{l}</span>
                      <span className="text-[15px]">{renderMath(q?.options?.[k] ?? '')}</span>
                      {subject.instant && checked[i] === l && a && <span className="ml-auto text-lg text-emerald-600">✓</span>}
                      {subject.instant && checked[i] && a === l && checked[i] !== l && <span className="ml-auto text-lg text-red-600">✗</span>}
                    </button>
                  ))}
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {!withText && !ws && (
      <ol className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {answers.map((a, i) => (
          <li
            key={i}
            className={`relative flex items-center gap-3 px-3 py-2 ${subject.multiFrom === i + 1 ? 'mt-9 border-t-2 border-blue-200' : ''} ${i % 5 === 4 ? 'border-b-2 border-slate-200' : 'border-b border-slate-100'} last:border-0`}
          >
            {subject.multiFrom === i + 1 && <span className="absolute -mt-9 text-xs font-bold text-blue-700">II бөлім · 2–3 жауап таңдалады</span>}
            <span className="w-7 text-right text-sm font-semibold tabular-nums text-slate-400">{i + 1}</span>
            <div className="flex flex-1 justify-between gap-2">
              {lettersFor(i).map((l) => (
                <button
                  key={l}
                  onClick={() => pick(i, l)}
                  aria-label={`${i + 1}-сұрақ, ${l}`}
                  className={`h-11 flex-1 rounded-full border-2 text-base font-bold transition ${
                    isOn(a, l)
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 text-slate-500 active:border-blue-300'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      )}
      <p className={`mt-3 text-center text-xs text-slate-400 ${ws ? 'hidden' : ''}`}>
        Белгіні алу үшін қайта бас. Жауаптар телефонда сақталып тұрады.
      </p>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-xl">
          <button
            disabled={!armed}
            onClick={() => setConfirm(true)}
            className="w-full rounded-xl bg-blue-600 py-3.5 text-base font-semibold text-white active:bg-blue-700 disabled:opacity-50"
          >
            Тапсыру
          </button>
        </div>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 sm:items-center" onClick={() => !sending && setConfirm(false)}>
          <div className="w-full max-w-xl rounded-t-3xl bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold">{subject.name}: тапсырасың ба?</h2>
            <p className="mt-2 text-slate-600">
              Тапсырғаннан кейін жауапты өзгерту мүмкін емес.
            </p>
            {blanks.length > 0 ? (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                {tr ? <><b>{blanks.length} сөйлем аударылмаған:</b> {blanks.join(', ')}</> : sb ? <><b>{blanks.length} сөйлем құрылмаған:</b> {blanks.join(', ')}</> : ws ? <b>Әлі {blanks.length} сөз табылмады.</b> : <><b>{blanks.length} сұрақ бос:</b> {blanks.join(', ')}</>}
              </p>
            ) : (
              <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Барлық сұрақ белгіленді.</p>
            )}
            {sure && <p className="mt-2 text-sm font-semibold text-rose-700">{blanks.length} {tr || sb ? 'сөйлем' : ws ? 'сөз' : 'сұрақ'} бос қалады, кейін қайтып келе алмайсың. Толтыру үшін «Қайту» бас.</p>}
            {filled === 0 && !timeUp && <p className="mt-2 text-sm font-semibold text-rose-700">Әлі ештеңе белгіленбеген, бос парақ жіберілмейді.</p>}
            {err && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3">
              {/* Орны бұрынғыдай: сол жақта ақ «Қайту», оң жақта көк «Тапсыру» (оқушылар осыған үйренген).
                  Байқаусыз басудан қорғаныс: батырма 1,5 секундтан кейін ғана басылады, бос сұрақ қалса — екі рет растау керек */}
              <button
                disabled={sending}
                onClick={() => {
                  setConfirm(false)
                  if (blanks.length && !ws) setTimeout(() => document.querySelector(`[data-q="${blanks[0] - 1}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80)
                }}
                className="rounded-xl border border-slate-300 py-3 font-semibold disabled:opacity-60"
              >
                Қайту
              </button>
              <button
                disabled={sending || !yesReady || (filled === 0 && !timeUp)}
                onClick={() => {
                  if (blanks.length && !timeUp && !sure) {
                    setSure(true)
                    setYesReady(false)
                    setTimeout(() => setYesReady(true), 1500)
                    return
                  }
                  submit()
                }}
                className={`rounded-xl px-2 py-3 font-semibold text-white disabled:opacity-40 ${sure ? 'bg-rose-600' : 'bg-blue-600'}`}
              >
                {sending ? 'Жіберілуде…' : sure ? 'Бәрібір тапсыру' : 'Иә, тапсыру'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
