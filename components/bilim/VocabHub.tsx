'use client'

// «Vocabulary»: деңгейім, Daily Vocabulary (күн сайын 20 сөз), өзім тест жасау (деңгей → тақырып → сөз саны),
// лига рейтингі (4–6 / 8–11 сыныптар) және 19:00-дегі еске салу (телефонға хабар).
import { useCallback, useEffect, useState } from 'react'
import { CEFR, type Cefr } from '@/lib/cefr'
import { VOCAB_TOPICS } from '@/lib/vocabCefrTopics'
import { LEVEL_WEIGHT, PICK_COUNTS, PICK_DAY_CAP, PROMOTE_PASS, type League, type LevelState } from '@/lib/vocabLevel'

type Hist = { examId: string; kind: 'day' | 'pick'; level: Cefr; title: string; day: string; correct: number | null; total: number }
type Row = { place: number; name: string; me: boolean; level: Cefr | null; points: number; days: number; words: number }
export type VocabData = {
  enabled: true
  league: { id: League; title: string }
  level: LevelState
  today: { examId: string; level: Cefr; done: boolean; correct: number | null; total: number }
  streak: number
  month: { points: number; words: number; days: number }
  history: Hist[]
  picksToday: number
  rating: Row[]
}

let cache: VocabData | null = null
export function useVocab(on: boolean) {
  const [data, setData] = useState<VocabData | null>(cache)
  const load = useCallback(async () => {
    if (!on) return
    const r = await fetch('/api/bilim-test/vocab', { cache: 'no-store' }).catch(() => null)
    const j = r?.ok ? await r.json() : null
    if (j?.enabled) setData((cache = j))
  }, [on])
  useEffect(() => {
    load()
  }, [load])
  return { data, reload: load }
}

const LEVEL_COLOR: Record<Cefr, string> = {
  A1: 'bg-emerald-500',
  A2: 'bg-teal-500',
  B1: 'bg-sky-500',
  B2: 'bg-blue-600',
  C1: 'bg-violet-600',
  C2: 'bg-fuchsia-600',
}
const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']
const dayLbl = (d: string) => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`

/** «Сынақ» бетіндегі шағын еске салғыш: бүгінгі 20 сөз әлі тапсырылмаса */
export function VocabDailyBanner({ data, onOpen }: { data: VocabData | null; onOpen: () => void }) {
  if (!data || data.today.done) return null
  return (
    <button onClick={onOpen} className="mx-auto mb-4 flex w-full max-w-xl items-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 p-4 text-left text-white shadow-sm active:scale-[.99]">
      <span className="text-3xl">📚</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">Daily Vocabulary · {data.today.level}</span>
        <span className="block text-sm text-white/85">Бүгінгі {data.today.total} сөз сені күтіп тұр{data.streak ? ` · 🔥 ${data.streak} күн қатарынан` : ''}</span>
      </span>
      <span className="shrink-0 rounded-full bg-white px-3 py-1 text-sm font-bold text-blue-700">Бастау →</span>
    </button>
  )
}

export default function VocabHub({ data, onPractice }: { data: VocabData | null; onPractice: (examId: string, subjectId: string) => void }) {
  const [view, setView] = useState<'home' | 'rating'>('home')
  if (!data) return <div className="mb-6 h-40 animate-pulse rounded-3xl bg-slate-100" />
  return (
    <div className="mb-8">
      <div className="mb-4 flex rounded-2xl bg-slate-100 p-1 text-sm font-bold">
        {([['home', '📚 Vocabulary'], ['rating', `🏆 Рейтинг · ${data.league.title}`]] as const).map(([v, l]) => (
          <button key={v} onClick={() => setView(v)} className={`flex-1 rounded-xl px-3 py-2 ${view === v ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}>
            {l}
          </button>
        ))}
      </div>
      {view === 'home' ? <Home data={data} onPractice={onPractice} /> : <Rating data={data} />}
    </div>
  )
}

function Home({ data, onPractice }: { data: VocabData; onPractice: (examId: string, subjectId: string) => void }) {
  const lv = data.level
  const t = data.today
  const p = t.correct !== null ? t.correct / t.total : 0
  return (
    <>
      {/* Деңгейім */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-2xl font-black text-white ${LEVEL_COLOR[lv.level]}`}>{lv.level}</div>
          <div className="min-w-0 flex-1">
            <div className="text-sm text-slate-500">Сөздік қорың</div>
            <div className="text-xl font-extrabold">{lv.level} деңгейі</div>
            <div className="text-xs text-slate-500">{lv.fromTest ? `Деңгей тесті бойынша: ${lv.base}` : `Бастапқы деңгей: ${lv.base}`}</div>
          </div>
        </div>
        {/* Деңгейлер сатысы */}
        <div className="mt-4 flex gap-1">
          {CEFR.map((l) => (
            <div key={l} className="flex-1 text-center">
              <div className={`h-2 rounded-full ${CEFR.indexOf(l) <= CEFR.indexOf(lv.level) ? LEVEL_COLOR[l] : 'bg-slate-100'}`} />
              <div className={`mt-1 text-[11px] font-bold ${l === lv.level ? 'text-slate-900' : 'text-slate-400'}`}>{l}</div>
            </div>
          ))}
        </div>
        {!lv.top ? (
          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {CEFR[CEFR.indexOf(lv.level) + 1]} деңгейіне өту: Daily Vocabulary-де <b>{Math.round(PROMOTE_PASS * 100)}%+</b> нәтиже <b>{lv.passes}/{lv.need}</b> рет
          </p>
        ) : (
          <p className="mt-3 rounded-xl bg-fuchsia-50 px-3 py-2 text-sm text-fuchsia-800">Ең жоғары деңгей — C2! 👑</p>
        )}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Stat v={`🔥 ${data.streak}`} l="күн қатарынан" />
          <Stat v={data.month.words} l="сөз · осы ай" />
          <Stat v={data.month.points} l="ұпай · осы ай" />
        </div>
      </section>

      {/* Бүгінгі тест */}
      <section className="mt-4 rounded-3xl bg-gradient-to-br from-blue-600 to-violet-600 p-5 text-white shadow-sm">
        <div className="text-sm font-semibold text-white/80">Daily Vocabulary · {dayLbl(data.history.find((h) => h.examId === t.examId)?.day ?? '')}</div>
        <div className="mt-1 text-2xl font-extrabold">
          {t.level} · {t.total} сөз
        </div>
        {t.done ? (
          <>
            <div className="mt-3 flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-white" style={{ width: `${p * 100}%` }} />
              </div>
              <b className="tabular-nums">{t.correct}/{t.total}</b>
            </div>
            <p className="mt-2 text-sm text-white/85">{p >= PROMOTE_PASS ? 'Керемет! Бүгін есептелді ✓' : `Бүгін тапсырылды. Деңгей өсуі үшін ${Math.round(PROMOTE_PASS * 100)}%+ керек — ертең тағы!`}</p>
            <button onClick={() => onPractice(t.examId, 'english')} className="mt-3 rounded-full bg-white/15 px-4 py-2 text-sm font-bold">Қатені көру / қайта →</button>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-white/85">Ағылшын сөзін көріп, аудармасын таңда. ⏱ {Math.max(2, Math.ceil(t.total / 6))} мин</p>
            <button onClick={() => onPractice(t.examId, 'english')} className="mt-4 w-full rounded-2xl bg-white py-3 text-lg font-extrabold text-blue-700 active:scale-[.99]">Бастау →</button>
          </>
        )}
      </section>

      <PushToggle />
      <Builder data={data} onPractice={onPractice} />
      <History data={data} onPractice={onPractice} />
    </>
  )
}

function Stat({ v, l }: { v: string | number; l: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-2 py-2">
      <div className="text-lg font-extrabold tabular-nums">{v}</div>
      <div className="text-[11px] text-slate-500">{l}</div>
    </div>
  )
}

function Builder({ data, onPractice }: { data: VocabData; onPractice: (examId: string, subjectId: string) => void }) {
  const [level, setLevel] = useState<Cefr>(data.level.level)
  const [topic, setTopic] = useState(0)
  const [count, setCount] = useState<number>(20)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const topics = VOCAB_TOPICS[level]
  const make = async () => {
    setBusy(true)
    setErr(null)
    try {
      const r = await fetch('/api/bilim-test/vocab', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ level, topic, count }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || 'Қате шықты')
      onPractice(j.examId, j.subjectId)
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-extrabold">Өзің тест жаса</h2>
      <p className="text-sm text-slate-500">Деңгей → тақырып → сөз саны. Әр жолы жаңа сөздер мен нұсқалар.</p>

      <div className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-400">1 · Деңгей</div>
      <div className="mt-2 grid grid-cols-6 gap-1.5">
        {CEFR.map((l) => (
          <button
            key={l}
            onClick={() => { setLevel(l); setTopic(0) }}
            className={`rounded-xl py-2 text-sm font-extrabold ${level === l ? `${LEVEL_COLOR[l]} text-white` : 'bg-slate-100 text-slate-600'}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-400">2 · Тақырып</div>
      <select value={topic} onChange={(e) => setTopic(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-[15px]">
        <option value={0}>🎲 Барлық тақырып (аралас)</option>
        {topics.map((t, i) => (
          <option key={i} value={i + 1}>
            {i + 1}. {t[0]} — {t[1]}
          </option>
        ))}
      </select>

      <div className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-400">3 · Сөз саны</div>
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {PICK_COUNTS.map((n) => (
          <button key={n} onClick={() => setCount(n)} className={`rounded-xl py-2 text-sm font-extrabold ${count === n ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {n}
          </button>
        ))}
      </div>

      {err && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <button disabled={busy} onClick={make} className="mt-4 w-full rounded-2xl bg-blue-600 py-3 text-lg font-extrabold text-white disabled:opacity-60 active:scale-[.99]">
        {busy ? 'Дайындалуда…' : `Тестті бастау · ${count} сөз →`}
      </button>
      <p className="mt-2 text-center text-xs text-slate-400">
        Рейтингке: дұрыс сөз × {LEVEL_WEIGHT[level]} ({level}) ÷ 2 · күніне ең көбі {PICK_DAY_CAP} ұпай
      </p>
    </section>
  )
}

function History({ data, onPractice }: { data: VocabData; onPractice: (examId: string, subjectId: string) => void }) {
  const list = data.history.filter((h) => h.examId !== data.today.examId).slice(0, 15)
  if (!list.length) return null
  return (
    <section className="mt-4">
      <h2 className="text-lg font-extrabold">Менің тесттерім</h2>
      <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {list.map((h, i) => {
          const p = h.correct !== null ? h.correct / h.total : 0
          return (
            <button key={h.examId} onClick={() => onPractice(h.examId, 'english')} className={`flex w-full items-center gap-3 px-4 py-3 text-left active:bg-slate-50 ${i ? 'border-t border-slate-100' : ''}`}>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-black text-white ${LEVEL_COLOR[h.level]}`}>{h.level}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{h.kind === 'day' ? `Daily · ${dayLbl(h.day)}` : h.title.replace(/^(A1|A2|B1|B2|C1|C2) · /, '')}</span>
                {h.correct !== null ? (
                  <span className="mt-1 flex items-center gap-2">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <span className={`block h-full rounded-full ${p >= 0.85 ? 'bg-emerald-500' : p >= 0.6 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${p * 100}%` }} />
                    </span>
                    <span className="text-xs tabular-nums text-slate-500">{h.correct}/{h.total}</span>
                  </span>
                ) : (
                  <span className="text-xs text-slate-500">{h.total} сөз · тапсырылмаған</span>
                )}
              </span>
              <span className="shrink-0 text-sm font-semibold text-blue-600">{h.correct !== null ? 'Қайта' : 'Бастау'} →</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Rating({ data }: { data: VocabData }) {
  const rows = data.rating
  const mine = rows.find((r) => r.me)
  const medal = (p: number) => (p === 1 ? '🥇' : p === 2 ? '🥈' : p === 3 ? '🥉' : String(p))
  return (
    <section>
      <div className="rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-white shadow-sm">
        <div className="text-sm font-semibold text-white/85">Vocabulary лигасы · {data.league.title} · {MONTHS[Number(new Date(Date.now() + 5 * 3600e3).toISOString().slice(5, 7)) - 1]}</div>
        <div className="mt-1 text-2xl font-extrabold">{mine ? `Сен ${mine.place}-орындасың` : 'Рейтингке кір!'}</div>
        <div className="text-sm text-white/90">{mine ? `${mine.points} ұпай · ${mine.days} күн` : 'Бүгінгі Daily Vocabulary-ді тапсыр — ұпай жинала бастайды'}</div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Ұпай = дұрыс сөз × деңгей (A1 ×1 … C2 ×6). Daily Vocabulary — өз күні тапсырылса толық; өзің жасаған тесттер — жартысы, күніне ең көбі {PICK_DAY_CAP}. Ай басында рейтинг жаңарады.
      </p>
      {rows.length ? (
        <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {rows.slice(0, 50).map((r, i) => (
            <div key={i} className={`flex items-center gap-3 px-4 py-2.5 ${i ? 'border-t border-slate-100' : ''} ${r.me ? 'bg-blue-50' : ''}`}>
              <span className="w-7 shrink-0 text-center text-lg font-extrabold tabular-nums">{medal(r.place)}</span>
              <span className="min-w-0 flex-1 truncate font-semibold">
                {r.name}
                {r.me && <span className="ml-1 text-xs text-blue-600">(сен)</span>}
              </span>
              {r.level && <span className={`shrink-0 rounded-lg px-1.5 py-0.5 text-[11px] font-black text-white ${LEVEL_COLOR[r.level]}`}>{r.level}</span>}
              <span className="w-14 shrink-0 text-right font-extrabold tabular-nums">{r.points}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-center text-slate-500">Бұл айда әлі ешкім ұпай жинаған жоқ. Бірінші бол! 🚀</p>
      )}
    </section>
  )
}

// ─── Еске салу (Web Push) ───
const b64 = (s: string) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4)
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}
const isIos = () => typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)
const standalone = () => typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true)

function PushToggle() {
  const [st, setSt] = useState<'loading' | 'on' | 'off' | 'denied' | 'unsupported' | 'ios-install'>('loading')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    ;(async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        setSt(isIos() && !standalone() ? 'ios-install' : 'unsupported')
        return
      }
      if (Notification.permission === 'denied') return setSt('denied')
      const reg = await navigator.serviceWorker.getRegistration().catch(() => undefined)
      const sub = await reg?.pushManager.getSubscription().catch(() => null)
      setSt(sub && Notification.permission === 'granted' ? 'on' : 'off')
    })()
  }, [])
  const enable = async () => {
    setBusy(true)
    try {
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') return setSt(perm === 'denied' ? 'denied' : 'off')
      const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register('/sw.js'))
      await navigator.serviceWorker.ready
      const { key } = await fetch('/api/bilim-test/push', { cache: 'no-store' }).then((r) => r.json())
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) }))
      const r = await fetch('/api/bilim-test/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription: sub.toJSON() }) })
      setSt(r.ok ? 'on' : 'off')
    } catch {
      setSt('off')
    } finally {
      setBusy(false)
    }
  }
  const disable = async () => {
    setBusy(true)
    try {
      const reg = await navigator.serviceWorker.getRegistration()
      const sub = await reg?.pushManager.getSubscription()
      await fetch('/api/bilim-test/push', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub?.endpoint }) })
      await sub?.unsubscribe()
      setSt('off')
    } finally {
      setBusy(false)
    }
  }
  if (st === 'loading' || st === 'unsupported') return null
  return (
    <section className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <span className="text-2xl">{st === 'on' ? '🔔' : '🔕'}</span>
      <div className="min-w-0 flex-1 text-sm">
        <div className="font-bold">Күнделікті еске салу · 19:00</div>
        <div className="text-slate-500">
          {st === 'on'
            ? 'Қосулы: тапсырмаған күні телефоныңа хабар келеді'
            : st === 'denied'
              ? 'Хабарламаға тыйым салынған. Телефон баптауларынан осы сайтқа рұқсат бер.'
              : st === 'ios-install'
                ? 'iPhone-да: «Бөлісу» → «Басты экранға қосу», сосын сол белгішеден кіріп, осында қос.'
                : 'Тапсырмаған күні телефоныңа хабар келеді'}
        </div>
      </div>
      {st === 'on' ? (
        <button disabled={busy} onClick={disable} className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600">Өшіру</button>
      ) : st === 'off' ? (
        <button disabled={busy} onClick={enable} className="shrink-0 rounded-full bg-blue-600 px-3 py-1.5 text-sm font-bold text-white">{busy ? '…' : 'Қосу'}</button>
      ) : null}
    </section>
  )
}
