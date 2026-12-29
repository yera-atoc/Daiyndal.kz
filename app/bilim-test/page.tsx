'use client'

import Lessons from '@/components/bilim/Lessons'
import AutoPlan, { type PlanItem } from '@/components/planner/AutoPlan'
import { QuestBoard, useQuests } from '@/components/planner/Quests'
import { plannerEnabled } from '@/lib/planner'
import { lessonsFor, isLessonTest } from '@/lib/lessons'
import { useCallback, useEffect, useState } from 'react'
import { StudentCrosswords } from '@/components/teacher/Crossword'
import { crosswordsFor } from '@/lib/crosswordAssign'
import { BarChart3, CalendarCheck, ClipboardCheck, Flag, Trophy } from 'lucide-react'
import { popupBefore, popupFor } from '@/lib/popups'
import PhysFormulas from '@/components/bilim/PhysFormulas'
import { formulasAllowed } from '@/lib/physFormulas'
import MathFormulas from '@/components/bilim/MathFormulas'
import PrepSection from '@/components/bilim/PrepSection'
import { PREP_KINDS, prepKind, type PrepKind } from '@/lib/prepTopics'
import { eventsFor, type CabinetEvent } from '@/lib/events'
import AnswerSheet, { type SheetSubject } from '@/components/bilim/AnswerSheet'
import {
  examMax,
  fmtPct,
  gradeSubject,
  pct,
  sign,
  commonDelta,
  rowTotal,
  isManualExam,
  qTopic,
  topicStats,
  weakTopics,
} from '@/lib/bilimTest'
import type { StudentResult } from '@/lib/bilimTestResults'
import ProgressChart, { type ChartPoint } from '@/components/bilim/ProgressChart'
import QuoteCard from '@/components/bilim/QuoteCard'
import FestiveBanner, { Garland, Snowfall } from '@/components/bilim/Festive'
import { buildForecast } from '@/lib/bilimTestForecast'
import { UbtTrend } from '@/components/ielts/UbtGrowth'
import { monthName } from '@/lib/bilimTest'
import PracticeRunner from '@/components/bilim/PracticeRunner'
import { ExamCountdown, SeasonMatrix, SeasonStrip } from '@/components/bilim/Season'
import { seasonFor, type SeasonView } from '@/lib/bilimSeason'
import { GrantPanel } from '@/components/bilim/Grant'
import InstallApp from '@/components/pwa/InstallApp'
import FullAnalysis from '@/components/bilim/FullAnalysis'
import NisResultBlock, { isNisExam } from '@/components/bilim/NisResultBlock'
import { mmss } from '@/components/bilim/NisReport'
import MistakeDrill, { mistakeCount } from '@/components/bilim/MistakeDrill'
import { DailyCard, DailyParts, DailyRunner, useDaily, type DailyData } from '@/components/bilim/Daily'
import { ReadingCard, ReadingView, useReading } from '@/components/bilim/Reading'
import { RoleModels, RoleModelsCard } from '@/components/bilim/RoleModels'
import { StudyMethods, StudyMethodsCard } from '@/components/bilim/StudyMethods'
import { LevelBanner, LevelUpTab, invalidateLevelUp } from '@/components/bilim/LevelUp'
import ChampionPath from '@/components/bilim/ChampionPath'
import DubaraPath from '@/components/bilim/DubaraPath'
import { isNishGroup } from '@/lib/levelUp'
import { ATOC_COURSE_NAMES, ATOC_GO, atocCourse, type AtocCourse } from '@/lib/atoc'
import { coachAllowed } from '@/lib/coach'
import Coach from '@/components/bilim/Coach'
import { dailyTrack } from '@/lib/daily'
import { grantGroup } from '@/lib/nisGrant'
import { fileSrc } from '@/lib/fileUrl'
import { isWeeklyId } from '@/lib/weeklyTest'
import { isLevelTestId } from '@/lib/cefr'
import { shortsFor } from '@/lib/shorts'
import Shorts from '@/components/bilim/Shorts'
import CefrCard from '@/components/bilim/CefrCard'
import Watermark from '@/components/Watermark'
import VocabHub, { VocabDailyBanner, useVocab } from '@/components/bilim/VocabHub'
import { vocabLevelEnabled } from '@/lib/vocabLevel'
import AtocxTab, { AtocxBanner, useAtocx } from '@/components/atocx/AtocxTab'
import { isReadingTrId } from '@/lib/readingTr'
import { atocxEnabled } from '@/lib/atocx/groups'
import { platformLocked } from '@/lib/platformLock'

type OpenExam = { id: string; title: string; shuffle?: boolean; standalone?: boolean; weekly?: boolean; subjects: (SheetSubject & { open: boolean; done: boolean })[] }
type Summary = {
  examId: string
  title: string
  taken: number
  subjects: number
  correct: number
  wrong: number
  blank: number
  score: number | null
  max: number
  place: number | null
  of: number
  // Сайтқа дейінгі ай (Excel баллдары): жауап парағы жоқ, тек пән баллдары мен топ рейтингі
  legacy?: boolean
  // Жеке ресми тест (сөздік тест т.б.): айлық өсу графигіне кірмейді
  standalone?: boolean
  month?: string
  rows?: { id: string; name: string; short: string; score: number | null; max: number }[]
  table?: { place: number; name: string; me: boolean; scores: Record<string, number>; total: number; tag?: string }[]
}
type Practice = {
  id: string
  title: string
  month: string
  subjects: { id: string; name: string; questions: number; max: number; score: number | null; correct: number | null }[]
}
type Upcoming = { id: string; weekly?: boolean; title: string; opens_at: string; subjects: string[] }
type TMaterial = { id: string; title: string; description: string | null; url: string | null; subject: string; created_at: string }
type Me = { student: { id: string; name: string }; group: { id: string; name: string; subjects?: string[] }; open: OpenExam[]; upcoming?: Upcoming[]; waiting?: { id: string; title: string; reveal_at: string }[]; now?: number; results: Summary[]; practice?: Practice[]; season?: SeasonView | null; materials?: TMaterial[] }
type Tab = 'path' | 'atocx' | 'crossword' | 'tests' | 'formulas' | 'prep' | 'weekly' | 'level' | 'coach' | 'english' | 'lessons' | 'plan' | 'shorts' | 'results' | 'rating'
// Сөздік тесттер «Ағылшын тілі» бөліміне шығады
const isVocab = (e: { id: string; title: string }) => /сөздік/i.test(e.title) || /_sozdik-v|vocab/i.test(e.id)
/** Сөздік тесттің нәтижесі «Нәтижелерім»-де емес, «Ағылшын тілі» бөлімінде тұрады */
const isVocabResult = (r: { examId: string; title: string }) => isVocab({ id: r.examId, title: r.title })

async function api<T>(url: string, body?: unknown): Promise<T> {
  const r = await fetch(url, {
    method: body ? 'POST' : 'GET',
    cache: 'no-store',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(j.error || 'Қате'), { status: r.status })
  return j as T
}

export default function BilimTestPage() {
  const [me, setMe] = useState<Me | null>(null)
  const [state, setState] = useState<'loading' | 'login' | 'in'>('loading')
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      setMe(await api<Me>('/api/bilim-test/me'))
      setState('in')
      setError('')
    } catch (e: any) {
      if (e.status === 401) setState('login')
      else setError(e.message)
    }
  }, [])

  useEffect(() => {
    refresh()
    // Мұғалім пәнді ашқанда / нәтижені жариялағанда бет өзі жаңарсын
    // Тек бет ашық тұрғанда, минутына бір рет (Supabase трафигін үнемдеу)
    const t = setInterval(() => document.visibilityState === 'visible' && refresh(), 60000)
    const onVis = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [refresh])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {error && <p className="mx-auto mt-4 max-w-xl rounded-xl bg-rose-50 p-4 text-rose-700">Қате: {error}</p>}
      {state === 'loading' && <p className="py-24 text-center text-slate-400">Жүктелуде…</p>}
      {state === 'login' && <Login onDone={refresh} />}
      {state === 'in' && me && (
        <Cabinet
          me={me}
          refresh={refresh}
          onLogout={async () => {
            await api('/api/bilim-test/logout', {})
            setMe(null)
            setState('login')
          }}
        />
      )}
    </div>
  )
}

function Logo() {
  return (
    <a href="/" aria-label="Басты бет">
      <img src="/beles-logo.png" alt="Beles education" className="h-8 w-auto" />
    </a>
  )
}

// ── Кіру: топ → аты → PIN ────────────────────────────────


function Login({ onDone }: { onDone: () => void }) {
  const [login, setLogin] = useState('')
  const [pin, setPin] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (code: string) => {
    if (!login.trim()) return setErr('Аты-жөніңді жаз')
    if (code.length !== 4) return
    setBusy(true)
    setErr('')
    try {
      await api('/api/bilim-test/login', { login: login.trim(), pin: code })
      try {
        localStorage.setItem('bt_login', login.trim())
      } catch {}
      onDone()
    } catch (e: any) {
      setErr(e.message)
      setPin('')
      setBusy(false)
    }
  }

  useEffect(() => {
    try {
      setLogin(localStorage.getItem('bt_login') ?? '')
    } catch {}
  }, [])

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-blue-600 sm:inline">Білім тексеру</span>
            <a href="/login" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-medium text-slate-600 active:bg-slate-100">← Кабинеттер</a>
            <a href="/" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-medium text-slate-600 active:bg-slate-100">Басты бет</a>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-sm px-4 pb-16 pt-8">
        <h1 className="text-2xl font-bold">Кабинетке кіру</h1>
        <p className="mt-1 text-slate-500">Логин — өз аты-жөнің, PIN — мұғалім берген 4 сан.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(pin)
          }}
          className="mt-6 space-y-4"
        >
          <label className="block">
            <span className="text-sm font-medium text-slate-600">Логин (аты-жөнің)</span>
            <input
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              autoComplete="username"
              autoCapitalize="words"
              placeholder="Мысалы: Айтбек Ақжол"
              disabled={busy}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-600">PIN</span>
            <input
              inputMode="numeric"
              autoComplete="current-password"
              type="password"
              maxLength={4}
              value={pin}
              disabled={busy}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 4)
                setPin(v)
                if (v.length === 4 && login.trim()) submit(v)
              }}
              className="mt-1 w-full rounded-xl border-2 border-slate-300 bg-white py-3 text-center font-mono text-3xl tracking-[.5em] outline-none focus:border-blue-500"
              placeholder="••••"
            />
          </label>
          {err && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
          <button disabled={busy || !login.trim() || pin.length !== 4} className="w-full rounded-xl bg-blue-600 py-3 text-base font-semibold text-white disabled:opacity-50">
            {busy ? 'Тексерілуде…' : 'Кіру'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">Логинің не PIN-ің есіңде жоқ па? Мұғаліміңнен сұра.</p>
        <InstallApp className="mt-6" />
      </main>
    </>
  )
}

// ── Кабинет ──────────────────────────────────────────────

function Cabinet({ me, refresh, onLogout }: { me: Me; refresh: () => Promise<void>; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>('tests')
  const [prepSel, setPrepSel] = useState<PrepKind | null>(null)
  const [prepSchool, setPrepSchool] = useState<'nis' | 'bil' | 'rfmsh' | 'f67' | null>(null)
  const [sheet, setSheet] = useState<{ examId: string; subject: SheetSubject } | null>(null)
  // Уақыты шектелген пән: ашпас бұрын ескерту көрсетеміз
  const [gate, setGate] = useState<{ examId: string; subject: SheetSubject } | null>(null)
  const [detail, setDetail] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [drill, setDrill] = useState<{ examId: string; subjectId: string } | null>(null)
  const [daily, setDaily] = useState(false)
  const [popup, setPopup] = useState<string | null>(null)
  // Пәнді бастар алдында шығатын хабар
  const opening = gate ?? sheet
  useEffect(() => {
    if (!opening) return
    const pp = popupBefore(me.student.name, opening.examId, opening.subject.id)
    if (pp) setPopup(pp.text)
  }, [opening?.examId, opening?.subject.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const dq = useDaily(!!dailyTrack(me.group.id, me.group.name))
  // НИШ: пән бойынша бөлек күнделікті тесттер (жаратылыстану 25, қазақ 10, орыс 10; ағылшын — «Ағылшын тілі» бөлімінде)
  const nishDaily = dailyTrack(me.group.id, me.group.name) === 'nzm' && isNishGroup(me.group.id, me.group.name)
  const dSci = useDaily(nishDaily, 'sci')
  const dKz = useDaily(nishDaily, 'kz')
  const dRu = useDaily(nishDaily, 'ru')
  const dEn = useDaily(nishDaily, 'en')
  const parts: Record<string, ReturnType<typeof useDaily>> = { sci: dSci, kz: dKz, ru: dRu, en: dEn }
  const [partOpen, setPartOpen] = useState<string | null>(null)
  // «BELES Journal»: күннің мақаласы (НИШ топтары)
  const rd = useReading(isNishGroup(me.group.id, me.group.name))
  const [reading, setReading] = useState(false)
  const [heroes, setHeroes] = useState(false)
  const [road, setRoad] = useState<'champ' | 'dubara'>('champ')
  const [methods, setMethods] = useState(false)
  const overlay = reading || heroes || methods || !!partOpen
  const hasPath = !!(me.season && seasonFor(me.group.id, me.group.name)) || isNishGroup(me.group.id, me.group.name)
  const vocabOn = vocabLevelEnabled(me.group.id)
  const vq = useVocab(vocabOn)
  const atocxOn = atocxEnabled(me.group.id, me.group.name)
  const ax = useAtocx(atocxOn)
  // Хабарламадан ашылса (?tab=english) — бірден «Ағылшын тілі» бөлімі
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('tab')
    if (vocabOn && t === 'english') setTab('english')
    if (atocxOn && t === 'atocx') setTab('atocx')
  }, [vocabOn, atocxOn])
  const nish = isNishGroup(me.group.id, me.group.name)
  const coach = coachAllowed(me.group.id, me.group.name)

  const mainResults = me.results.filter((r) => !isVocabResult(r))
  const vocabResults = me.results.filter(isVocabResult)
  const hasWeekly = me.open.some((e) => e.weekly) || (me.upcoming ?? []).some((u) => u.weekly) || me.results.some((r) => isWeeklyId(r.examId) || !!(r as { weekDate?: string }).weekDate)
  const hasVocab = !!me && (vocabOn || (me.practice ?? []).some(isVocab) || me.open.some(isVocab) || vocabResults.length > 0)
  const hasLessons = lessonsFor(me.group.name).length > 0 || (me.materials ?? []).length > 0
  const hasPlan = plannerEnabled(me.group.name, me.group.id)
  const shorts = shortsFor(me.student.name, me.group.name, me.group.id)
  const hasShorts = shorts.length > 0
  const hasFormulas = formulasAllowed(me.group.id, me.group.name)
  // «Жоспар»: бүгінгі тапсырмалар — сайт өзі жинайды, орындалғанын өзі белгілейді
  const planItems: PlanItem[] = []
  const openTab = (t: Tab) => { setTab(t); window.scrollTo({ top: 0 }) }
  if (rd.data?.list[0]) {
    const a = rd.data.list[0]
    planItems.push({ id: 'read', icon: '📰', title: 'Күннің мақаласы', sub: a.title, minutes: 5, done: a.done, go: () => { if (rd.data?.day !== a.day) rd.load(); setTab('path'); setReading(true); window.scrollTo({ top: 0 }) } })
  }
  if (dq.data?.questions.length) planItems.push({ id: 'daily', icon: '➗', title: nishDaily ? 'Математика · күнделікті тест' : 'Күннің сұрақтары', sub: `${dq.data.questions.length} сұрақ`, minutes: Math.max(5, Math.round(dq.data.questions.length * 0.8)), done: !!dq.data.result, go: () => { setTab('tests'); setDaily(true); window.scrollTo({ top: 0 }) } })
  for (const [k, icon, h] of [['sci', '🔬', dSci], ['kz', '🇰🇿', dKz], ['ru', '📘', dRu], ['en', '🇬🇧', dEn]] as const) {
    const d = h.data
    if (d?.questions.length) planItems.push({ id: k, icon, title: `${d.trackName} · күнделікті тест`, sub: `${d.questions.length} сұрақ`, minutes: Math.max(5, Math.round(d.questions.length * 0.8)), done: !!d.result, go: () => { setTab(k === 'en' ? 'english' : 'tests'); setPartOpen(k); window.scrollTo({ top: 0 }) } })
  }
  if (vq.data?.today) planItems.push({ id: 'vocab', icon: '📚', title: `Daily Vocabulary · ${vq.data.today.level}`, sub: `${vq.data.today.total} сөз`, minutes: 5, done: !!vq.data.today.done, go: () => openTab('english') })
  for (const e of me.open.filter((x) => !isVocab(x) && !isLessonTest(x.id, me.group.name))) {
    const left = e.subjects.filter((x) => x.open && !x.done)
    if (!left.length) continue
    planItems.push({ id: `exam:${e.id}`, icon: e.weekly ? '🗓️' : '📝', title: e.title, sub: `${left.length} пән тапсырылмаған: ${left.map((x) => x.name).join(', ')}`, minutes: left.reduce((a, x) => a + (x.minutes || 20), 0), done: false, go: () => openTab(e.weekly ? 'weekly' : 'tests') })
  }
  const crosswords = crosswordsFor(me.group.id)
  const prepTabs = PREP_KINDS.filter((k) => (me.practice ?? []).some((e) => prepKind(e.id) === k.kind))
  const go = (t: Tab) => {
    setTab(t)
    setPrepSel(null)
    setPrepSchool(null)
    setSheet(null)
    invalidateLevelUp()
    setDrill(null)
    setDaily(false)
    setPartOpen(null)
    setReading(false)
    setHeroes(false)
    setMethods(false)
    setDetail(null)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <Watermark name={me.student.name} />
      {!sheet && <Snowfall />}
      {popup && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-900/60 p-6">
          <div className="w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="text-3xl font-extrabold">{popup}</div>
            <button onClick={() => setPopup(null)} className="mt-5 w-full rounded-2xl bg-blue-600 py-3 font-bold text-white">ОК</button>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <Logo />
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0 text-right leading-tight">
              <div className="truncate text-sm font-semibold">{me.student.name}</div>
              <div className="truncate text-xs text-slate-500">{me.group.name}</div>
            </div>
            <button
              onClick={() => confirm('Кабинеттен шығасың ба?') && onLogout()}
              className="shrink-0 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-medium text-slate-600 active:bg-slate-100"
            >
              Шығу
            </button>
          </div>
        </div>
        {!sheet && !drill && !daily && (
          <nav className="no-scrollbar mx-auto flex max-w-3xl gap-1 overflow-x-auto px-2">
            {([
              ['tests', 'Сынақ'],
              ...(hasPath ? [['path', '🏆 Чемпион жолы']] : []),
              ...(hasShorts ? [['shorts', '▶ Shorts']] : []),
              ...(hasFormulas ? [['formulas', 'Формулалар']] : []),
              ...(hasPlan ? [['plan', 'Жоспар']] : []),
              ...(hasWeekly ? [['weekly', 'Апталық тест']] : []),
              ...(nish ? [['level', 'Деңгей']] : []),
              ...(coach ? [['coach', 'Көмекші']] : []),
              ...(atocxOn ? [['atocx', 'AtoC English']] : []),
              ...(hasVocab ? [['english', 'Ағылшын тілі']] : []),
              ...(crosswords.length ? [['crossword', '🧩 Сканворд']] : []),
              ...(prepTabs.length ? [['prep', 'Дайындық']] : []),
              ...(hasLessons ? [['lessons', 'Сабақтар']] : []),
              ['results', 'Нәтижелерім'],
              ['rating', 'Рейтинг'],
            ] as [Tab, string][]).map(([t, l]) => (
              <button
                key={t}
                onClick={() => go(t)}
                className={`flex-1 shrink-0 whitespace-nowrap border-b-[3px] px-3 py-3 text-[15px] font-bold ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'}`}
              >
                {l}
                {t === 'results' && mainResults.length > 0 && <span className="ml-1 rounded-full bg-blue-100 px-1.5 text-xs text-blue-700">{mainResults.length}</span>}
              </button>
            ))}
          </nav>
        )}
        <Garland />
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-10 pt-5 md:pb-32">
        {!sheet && !drill && !daily && !overlay && !detail && !gate && tab === 'path' && <FestiveBanner name={me.student.name} />}
        {!sheet && !drill && !daily && !overlay && !detail && !gate && tab === 'path' && nish && (
          <div className="mb-4">
            <LevelBanner onOpen={() => { setTab('level'); window.scrollTo({ top: 0 }) }} />
          </div>
        )}
        {!sheet && !drill && !daily && !overlay && !detail && seasonFor(me.group.id, me.group.name) && (
          <div className="mb-5">
            <ExamCountdown cfg={seasonFor(me.group.id, me.group.name)!} compact />
          </div>
        )}
        {!sheet && !drill && !daily && !overlay && !detail && !gate && tab === 'path' && me.season && seasonFor(me.group.id, me.group.name) && (
          <>
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 text-sm font-bold">
              <button onClick={() => setRoad('champ')} className={`rounded-xl py-2.5 ${road === 'champ' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-500'}`}>🏆 Чемпион жолы</button>
              <button onClick={() => setRoad('dubara')} className={`rounded-xl py-2.5 ${road === 'dubara' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500'}`}>📉 Регресс жолы</button>
            </div>
            {road === 'champ' ? (
              <ChampionPath season={me.season} cfg={seasonFor(me.group.id, me.group.name)!} results={mainResults} nish={nish} />
            ) : (
              <DubaraPath season={me.season} cfg={seasonFor(me.group.id, me.group.name)!} results={mainResults} todayLeft={planItems.filter((x) => !x.done).length} todayAll={planItems.length} onChampion={() => { setRoad('champ'); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
            )}
          </>
        )}
        {!sheet && !drill && !daily && !overlay && !detail && tab === 'path' && (
          <div className="mb-5">
            <QuoteCard seed={me.student.name} />
          </div>
        )}
        {gate && (
          <StartGate
            examId={gate.examId}
            subject={gate.subject}
            onCancel={() => setGate(null)}
            onStart={() => { setSheet(gate); setGate(null); window.scrollTo({ top: 0 }) }}
          />
        )}
        {sheet ? (
          <div className="mx-auto max-w-xl">
            <AnswerSheet
              examId={sheet.examId}
              student={me.student.name}
              subject={sheet.subject}
              onBack={() => setSheet(null)}
              onSubmitted={async () => {
                const id = sheet.examId
                const pp = popupFor(me.student.name, id, sheet.subject.id)
                if (pp) setPopup(pp.text)
                setDone(sheet.subject.name)
                setSheet(null)
                await refresh()
                // Сөздік деңгей тесті: нәтиже мен деңгей бірден ашылады
                if (isLevelTestId(id)) {
                  setTab('results')
                  setDetail(id)
                }
                window.scrollTo({ top: 0 })
              }}
            />
          </div>
        ) : drill ? (
          <div className="mx-auto max-w-xl">
            <PracticeRunner
              examId={drill.examId}
              subjectId={drill.subjectId}
              onBack={() => { invalidateLevelUp(); setDrill(null); vq.reload(); window.scrollTo({ top: 0 }) }}
              onChanged={() => { refresh(); vq.reload() }}
            />
          </div>
        ) : methods ? (
          <StudyMethods onBack={() => { setMethods(false); window.scrollTo({ top: 0 }) }} />
        ) : heroes ? (
          <RoleModels onBack={() => { setHeroes(false); window.scrollTo({ top: 0 }) }} />
        ) : reading && rd.data ? (
          <ReadingView data={rd.data} onBack={() => { invalidateLevelUp(); setReading(false); rd.load(); window.scrollTo({ top: 0 }) }} onData={rd.setData} load={rd.load} />
        ) : partOpen && parts[partOpen]?.data ? (
          <div className="mx-auto max-w-xl">
            <DailyRunner data={parts[partOpen].data!} onBack={() => { invalidateLevelUp(); setPartOpen(null); window.scrollTo({ top: 0 }) }} onDone={parts[partOpen].setData} />
          </div>
        ) : daily && dq.data ? (
          <div className="mx-auto max-w-xl">
            <DailyRunner data={dq.data} onBack={() => { invalidateLevelUp(); setDaily(false); window.scrollTo({ top: 0 }) }} onDone={dq.setData} />
          </div>
        ) : tab === 'path' ? (
          <div className="mx-auto max-w-xl">
            {rd.data && <ReadingCard data={rd.data} onOpen={() => { setReading(true); window.scrollTo({ top: 0 }) }} />}
            <StudyMethodsCard onOpen={() => { setMethods(true); window.scrollTo({ top: 0 }) }} />
            {nish && <RoleModelsCard onOpen={() => { setHeroes(true); window.scrollTo({ top: 0 }) }} />}
          </div>
        ) : tab === 'tests' ? (
          <>
          {atocxOn && <AtocxBanner data={ax.data} onOpen={() => go('atocx')} />}
          {vocabOn && <VocabDailyBanner data={vq.data} onOpen={() => go('english')} />}
          {dq.data && <DailyCard data={dq.data} onOpen={() => { setDaily(true); window.scrollTo({ top: 0 }) }} />}
          {nishDaily && (
            <div className="mx-auto max-w-xl">
              <DailyParts items={[dSci.data, dKz.data, dRu.data].filter(Boolean) as DailyData[]} onOpen={(d) => { setPartOpen(d.part ?? null); window.scrollTo({ top: 0 }) }} />
            </div>
          )}
          <Tests
            me={me}
            done={done}
            onOpen={(examId, subject) => { setDone(null); if (subject.minutes) setGate({ examId, subject }); else setSheet({ examId, subject }) }}
            onPractice={(examId, subjectId) => { setDone(null); setDrill({ examId, subjectId }); window.scrollTo({ top: 0 }) }}
            onRefresh={refresh}
          />
          </>
        ) : tab === 'weekly' ? (
          <>
          <Tests
            me={me}
            done={done}
            weekly
            onOpen={(examId, subject) => { setDone(null); if (subject.minutes) setGate({ examId, subject }); else setSheet({ examId, subject }) }}
            onPractice={() => {}}
            onRefresh={refresh}
          />
          <WeeklyResults list={mainResults} onOpen={setDetail} />
          </>
        ) : tab === 'level' ? (
          <LevelUpTab name={me.student.name} />
        ) : tab === 'coach' ? (
          <Coach name={me.student.name} />
        ) : tab === 'atocx' ? (
          <AtocxTab data={ax.data} reload={ax.reload} onVocab={() => go('english')} />
        ) : tab === 'english' ? (
          <>
          {nishDaily && dEn.data && (
            <div className="mx-auto max-w-xl">
              <DailyParts title="Күнделікті тест" items={[dEn.data]} onOpen={() => { setPartOpen('en'); window.scrollTo({ top: 0 }) }} />
            </div>
          )}
          {vocabOn && (
            <div className="mx-auto max-w-xl">
              <VocabHub data={vq.data} onPractice={(examId, subjectId) => { setDone(null); setDrill({ examId, subjectId }); window.scrollTo({ top: 0 }) }} />
            </div>
          )}
          <Tests
            me={me}
            done={done}
            english
            hub={vocabOn}
            vocabResults={vocabResults}
            onResult={setDetail}
            onOpen={(examId, subject) => { setDone(null); if (subject.minutes) setGate({ examId, subject }); else setSheet({ examId, subject }) }}
            onPractice={(examId, subjectId) => { setDone(null); setDrill({ examId, subjectId }); window.scrollTo({ top: 0 }) }}
          />
          </>
        ) : tab === 'prep' ? (
          prepSchool === 'nis' && prepSel && prepTabs.some((k) => k.kind === prepSel) ? (
            <>
              <button onClick={() => { setPrepSel(null); window.scrollTo({ top: 0 }) }} className="mb-3 text-sm font-semibold text-blue-600">← НЗМ дайындық · пәндер</button>
              {prepSel === 'science' && <DiStudyCard />}
              {(prepSel === 'math' || prepSel === 'quant') && <ZholtayCard locked={platformLocked(me.group.id)} />}
              {prepSel === 'english' && (atocCourse(me.group.id, me.group.name) ? <PlatformLinks atoc={atocCourse(me.group.id, me.group.name)} locked={platformLocked(me.group.id)} /> : <NisEnglishCard />)}
              <PrepSection
                kind={prepSel}
                practice={(me.practice ?? []).filter((e) => prepKind(e.id) === prepSel)}
                onPractice={(examId, subjectId) => { setDone(null); setDrill({ examId, subjectId }); window.scrollTo({ top: 0 }) }}
              />
            </>
          ) : prepSchool === 'nis' ? (
            <div>
              <button onClick={() => { setPrepSchool(null); window.scrollTo({ top: 0 }) }} className="mb-3 text-sm font-semibold text-blue-600">← Дайындық</button>
              <h2 className="mb-3 text-xl font-extrabold">НЗМ дайындық</h2>
              <PlatformLinks math english={!atocCourse(me.group.id, me.group.name)} atoc={atocCourse(me.group.id, me.group.name)} science={hasBioScience(me.group.subjects)} locked={platformLocked(me.group.id)} />
              <div className="grid grid-cols-2 gap-3">
                {prepTabs.map((k) => {
                  const n = (me.practice ?? []).filter((e) => prepKind(e.id) === k.kind).length
                  return (
                    <button key={k.kind} onClick={() => { setPrepSel(k.kind); window.scrollTo({ top: 0 }) }} className="flex min-h-[6.5rem] flex-col justify-center rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm active:bg-slate-50">
                      <span className="text-lg font-bold leading-tight">{k.label}</span>
                      <span className="mt-1 text-sm text-slate-500">{n} нұсқа</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : prepSchool === 'f67' ? (
            <div>
              <button onClick={() => { setPrepSchool(null); window.scrollTo({ top: 0 }) }} className="mb-3 text-sm font-semibold text-blue-600">← Дайындық</button>
              <MathFormulas />
            </div>
          ) : prepSchool ? (
            <div>
              <button onClick={() => { setPrepSchool(null); window.scrollTo({ top: 0 }) }} className="mb-3 text-sm font-semibold text-blue-600">← Дайындық</button>
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <img src={`/prep/${prepSchool}.png`} alt="" className="mx-auto h-24 w-auto object-contain" />
                <div className="mt-4 text-lg font-bold">{prepSchool === 'bil' ? 'БИЛ дайындық' : 'РФМШ дайындық'}</div>
                <p className="mt-1 text-sm text-slate-500">Нұсқалар жақында қосылады.</p>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="mb-3 text-xl font-extrabold">Дайындық</h2>
              <div className="space-y-3">
                {([
                  ['nis', 'НЗМ дайындық', 'Математика, сандық сипаттама, тілдер · 5 нұсқа', prepTabs.length > 0],
                  ['bil', 'БИЛ дайындық', 'Жақында', false],
                  ['rfmsh', 'РФМШ дайындық', 'Жақында', false],
                ] as const).map(([id, label, sub, ready]) => (
                  <button key={id} onClick={() => { setPrepSchool(id); window.scrollTo({ top: 0 }) }} className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm active:bg-slate-50">
                    <span className="grid h-20 w-24 shrink-0 place-items-center"><img src={`/prep/${id}.png`} alt="" className="max-h-20 max-w-full object-contain" /></span>
                    <span className="min-w-0">
                      <span className="block text-lg font-extrabold leading-tight">{label}</span>
                      <span className={`mt-1 block text-sm ${ready ? 'text-slate-500' : 'text-slate-400'}`}>{sub}</span>
                    </span>
                  </button>
                ))}
                <button onClick={() => { setPrepSchool('f67'); window.scrollTo({ top: 0 }) }} className="relative block w-full overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-blue-700 to-sky-500 p-5 text-left text-white shadow-lg active:scale-[0.99]">
                  <span aria-hidden className="pointer-events-none absolute -right-3 -top-4 select-none text-[120px] font-black leading-none text-white/10">Ж</span>
                  <span aria-hidden className="pointer-events-none absolute bottom-1 right-24 select-none text-5xl font-black text-white/10">π</span>
                  <span aria-hidden className="pointer-events-none absolute right-4 bottom-3 select-none text-4xl font-black text-white/15">√</span>
                  <span aria-hidden className="pointer-events-none absolute left-1/2 top-2 select-none text-3xl font-black text-white/10">a²</span>
                  <span className="relative flex items-center gap-4">
                    <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-5xl font-black tracking-tight ring-1 ring-white/30 backdrop-blur">67</span>
                    <span className="min-w-0">
                      <span className="block text-xl font-extrabold leading-tight">67 формула</span>
                      <span className="mt-1 block text-sm text-blue-50/90">Суреттер, анимация, мысалдар · іздеу бар</span>
                    </span>
                  </span>
                  <span className="relative mt-3 flex flex-wrap gap-1.5">
                    {['НЗМ', 'БИЛ', 'РФМШ'].map((t) => <span key={t} className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold tracking-wide ring-1 ring-white/30">{t}</span>)}
                    <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-amber-950">Бәріне ортақ</span>
                  </span>
                </button>
              </div>
            </div>
          )
        ) : tab === 'crossword' && crosswords.length ? (
          <StudentCrosswords ids={crosswords} student={me.student.id} />
        ) : tab === 'formulas' && hasFormulas ? (
          <PhysFormulas />
        ) : tab === 'shorts' && hasShorts ? (
          <Shorts subjects={shorts} />
        ) : tab === 'plan' ? (
          <AutoPlan items={planItems} name={me.student.name} />
        ) : tab === 'lessons' ? (
          <Lessons
            groupName={me.group.name}
            materials={me.materials ?? []}
            open={me.open}
            onOpen={(examId, subject) => { setDone(null); if (subject.minutes) setGate({ examId, subject }); else setSheet({ examId, subject }) }}
          />
        ) : tab === 'results' ? (
          detail ? (
            <ResultDetail key={detail} examId={detail.replace(/#mistakes$/, '')} startMistakes={detail.endsWith('#mistakes')} onBack={() => { setDetail(null); window.scrollTo({ top: 0 }) }} />
          ) : (
            <Results list={mainResults} onOpen={setDetail} season={me.season ?? null} drills={(me.practice ?? []).length > 0} grant={grantGroup(me.group.id)} />
          )
        ) : (
          <>
            {hasPlan && <QuestRating />}
            <Rating list={mainResults} season={me.season ?? null} />
          </>
        )}
      </main>
      {/* Телефон: негізгі бөлімдер төменде — бір басумен (жоғарғы толық мәзір де орнында) */}
      {!sheet && !drill && !daily && !gate && (
        <nav className="sticky bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Негізгі бөлімдер">
          <div className="mx-auto flex max-w-3xl">
            {([
              ['tests', 'Сынақ', ClipboardCheck],
              ...(hasPath ? [['path', 'Жолым', Flag]] : []),
              ...(hasWeekly ? [['weekly', 'Апталық', CalendarCheck]] : []),
              ['results', 'Нәтижелерім', BarChart3],
              ['rating', 'Рейтинг', Trophy],
            ] as [Tab, string, typeof Trophy][]).map(([t, l, Icon]) => {
              const on = tab === t && !detail
              return (
                <button key={t} onClick={() => go(t)} className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${on ? 'text-blue-600' : 'text-slate-500'}`} aria-current={on ? 'page' : undefined}>
                  <Icon size={21} strokeWidth={on ? 2.4 : 2} />
                  {l}
                  {t === 'results' && mainResults.length > 0 && <span className="absolute right-[22%] top-1 min-w-[16px] rounded-full bg-blue-600 px-1 text-[10px] leading-4 text-white">{mainResults.length}</span>}
                </button>
              )
            })}
          </div>
        </nav>
      )}
    </>
  )
}

// Кейбір браузерде kk-KZ айлары жоқ («M12 19» болып шығады) — өзіміз жазамыз
const KZ_MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']
function kzWhen(iso: string | number | Date) {
  const d = new Date(new Date(iso).getTime() + 5 * 3600_000) // Алматы уақыты (UTC+5)
  return `${d.getUTCDate()} ${KZ_MONTHS[d.getUTCMonth()]}, ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1 text-slate-500">{text}</p>
    </div>
  )
}

// Кесте бойынша ашылатын сынаққа кері санақ. Уақыт келгенде бет өзі жаңарады (сервер уақытымен есептеледі).
// Уақыты шектелген пәнді бастау алдындағы ескерту
function StartGate({ examId, subject, onCancel, onStart }: { examId: string; subject: SheetSubject; onCancel: () => void; onStart: () => void }) {
  const [info, setInfo] = useState<{ started: boolean; left: number | null } | null>(null)
  useEffect(() => {
    fetch(`/api/bilim-test/me/timer?peek=1&exam=${encodeURIComponent(examId)}&subject=${encodeURIComponent(subject.id)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { timer: null }))
      .then((j) => setInfo(j.timer ? { started: !!j.timer.started, left: j.timer.left } : { started: false, left: null }))
      .catch(() => setInfo({ started: false, left: null }))
  }, [examId, subject.id])
  const m = subject.minutes ?? 0
  const fmt = (sec: number) => `${Math.floor(sec / 60)} мин ${String(sec % 60).padStart(2, '0')} с`
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 sm:items-center" onClick={onCancel}>
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-100 text-2xl">⏱</span>
          <div>
            <div className="text-sm font-semibold uppercase tracking-wide text-amber-600">Назар аударыңыз!</div>
            <h2 className="text-xl font-bold">{subject.name}</h2>
          </div>
        </div>
        {info?.started ? (
          <div className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
            Бұл пән басталған, таймер жүріп тұр. Қалған уақыт: <b>{info.left !== null ? fmt(info.left) : '—'}</b>.
          </div>
        ) : (
          <ul className="mt-4 space-y-2 text-[15px] leading-snug text-slate-700">
            <li>• {isReadingTrId(examId) ? 'Бұл мәтінге' : 'Бұл пәнге'} <b>{m} минут</b> беріледі ({subject.questions} {isReadingTrId(examId) ? 'сөйлем' : 'сұрақ'}).</li>
            <li>• <b>«Бастау»</b> басқан сәттен таймер қосылады. Оны тоқтату не қайта бастау мүмкін емес — бетті жапсаң да, уақыт жүре береді.</li>
            <li>• Уақыт біткенде белгілеген жауаптарың <b>автоматты түрде тапсырылады</b>.</li>
            {subject.penalty ? <li>• Бағалау: дұрыс жауап <b>+{+(subject.per ?? 0).toFixed(2)}</b>, қате жауап <b>−{subject.penalty}</b>, бос қалдырылса <b>0</b>. Білмесең — бос қалдырған тиімді.</li> : null}
            <li>• Дайын болсаң ғана баста: телефон қуатын, интернетті тексер.</li>
          </ul>
        )}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button onClick={onCancel} className="rounded-xl border border-slate-200 py-3 font-semibold text-slate-600">Кейінірек</button>
          <button disabled={!info} onClick={onStart} className="rounded-xl bg-blue-600 py-3 font-semibold text-white disabled:opacity-50">
            {info?.started ? 'Жалғастыру →' : `Бастау · ${m} мин`}
          </button>
        </div>
      </div>
    </div>
  )
}

// Жаратылыстану / Биология топтарына: DiStudy курсына (презентациялар, тесттер, үй жұмысы) сілтеме
const DISTUDY_URL = '/api/distudy' // логинсіз кіру: DiStudy-ге оқушының сессиясымен өтеді
const hasBioScience = (subjects?: string[]) => !!subjects?.some((x) => /жаратылыстану|биология|science|biology/i.test(x))
function DiStudyCard() {
  return (
    <a href={DISTUDY_URL} target="_blank" rel="noopener" className="mb-4 flex items-center gap-4 rounded-2xl p-4 text-white shadow-sm transition active:scale-[.99]" style={{ background: 'linear-gradient(135deg,#0B2F36,#1B998B)' }}>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15 text-2xl">🧬</span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold leading-tight">DiStudy · Жаратылыстану және Биология</span>
        <span className="block text-sm text-white/80">Презентациялар, тақырып тесттері, үй жұмысы</span>
      </span>
      <span className="shrink-0 rounded-xl bg-[#F29E4C] px-3 py-2 text-sm font-bold text-[#1b1b1b]">Өту →</span>
    </a>
  )
}

// Физика тобы (phys1–6 т.б.): Asan.physics сайтына сілтеме
function isPhysicsGroup(g: { id: string; name?: string; subjects?: any[] } | null | undefined): boolean {
  if (!g) return false
  if (/^phys/i.test(g.id) || /физика|physics/i.test(g.name ?? '')) return true
  return (g.subjects ?? []).some((s: any) => /физика|physics/i.test(typeof s === 'string' ? s : (s?.name ?? s?.id ?? '')))
}

// НЗМ дайындық · Математика / Сандық сипаттама: Zholtay.Math платформасына сілтеме
const ZHOLTAY_URL = 'https://zholtaymath.vercel.app'
const hasMathQuant = (subjects?: string[]) => !!subjects?.some((x) => /математика|сандық|math|quant/i.test(x))
function ZholtayCard({ locked }: { locked?: boolean }) {
  if (locked)
    return (
      <div className="mb-4 flex items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-[28px] font-black leading-none text-white opacity-60" style={{ background: 'linear-gradient(135deg,#4a3fd2,#2a52d8)' }}>Ж</span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-extrabold leading-tight text-slate-500">Математика · Zholtay.Math</span>
          <span className="block text-xs text-slate-500">Әзірге жабық. Мұғалім ашқанда осы жерден кіре аласың.</span>
        </span>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">🔒 Жабық</span>
      </div>
    )
  return (
    <a href={ZHOLTAY_URL} target="_blank" rel="noopener" className="relative mb-4 block overflow-hidden rounded-3xl p-4 text-white shadow-md shadow-blue-900/20 transition active:scale-[.99]" style={{ background: 'linear-gradient(135deg,#4a3fd2 0%,#2a52d8 50%,#2f68f2 100%)' }}>
      <span aria-hidden className="pointer-events-none absolute -bottom-9 -right-1 select-none text-[130px] font-black leading-none text-white/10">Ж</span>
      <span aria-hidden className="pointer-events-none absolute -top-3 right-16 select-none font-serif text-[64px] italic leading-none text-white/10">√</span>
      <span className="relative flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20 text-[28px] font-black leading-none ring-1 ring-white/30">Ж</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-widest text-white/70">Zholtay.Math</span>
          <span className="block text-lg font-extrabold leading-tight">Математика және сандық сипаттама</span>
        </span>
      </span>
      <span className="relative mt-3 flex items-center justify-between gap-3">
        <span className="min-w-0 text-[13px] font-medium leading-snug text-white/85">Диагностика · сынақ · 67 формула</span>
        <span className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#2a4fd5]">Өту →</span>
      </span>
    </a>
  )
}

// НЗМ топтарына: Daiyndal.English курсы (оқу сауаттылығы, аптасына 3 сабақ, наурызға дейін)
// Белес логинімен кіру: /api/nis-english/go токен жасап, сайтқа жібереді (прогресс мұғалімге көрінеді)
const NIS_ENGLISH_URL = '/api/nis-english/go'
function NisEnglishCard() {
  return (
    <a href={NIS_ENGLISH_URL} target="_blank" rel="noopener" className="relative mb-4 flex items-center gap-4 overflow-hidden rounded-2xl p-4 text-white shadow-sm transition active:scale-[.99]" style={{ background: 'linear-gradient(135deg,#5a0f1c,#9b1c31 60%,#c2414f)' }}>
      <span aria-hidden className="pointer-events-none absolute -right-1 -top-4 select-none font-serif text-[80px] italic leading-none text-white/10">Aa</span>
      <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15 text-2xl ring-1 ring-white/25">📖</span>
      <span className="relative min-w-0 flex-1">
        <span className="block text-lg font-bold leading-tight">Daiyndal.English · НЗМ ағылшын тілі</span>
        <span className="block text-sm text-white/80">Оқу сауаттылығы: аптасына 3 сабақ, сынақтар</span>
      </span>
      <span className="relative shrink-0 rounded-xl bg-white px-3 py-2 text-sm font-bold text-[#9b1c31]">Өту →</span>
    </a>
  )
}

/** Серіктес платформалар: бір қатарда шағын плиткалар (үлкен карточкалар бірінің астына бірі тізілмейді) */
function PlatformLinks({ science, math, english, atoc, physics, locked }: { science?: boolean; math?: boolean; english?: boolean; atoc?: AtocCourse | null; physics?: boolean; locked?: boolean }) {
  const [note, setNote] = useState(false)
  const items = [
    atoc && { href: ATOC_GO, icon: 'A→C', name: `AtoC · ${ATOC_COURSE_NAMES[atoc]}`, sub: 'Ағылшын тілі · 64 сабақ, ай сайын сынақ', bg: 'linear-gradient(135deg,#05070f,#1f4fe0)' },
    english && { href: NIS_ENGLISH_URL, icon: '📖', name: 'Ағылшын тілі', sub: 'Daiyndal.English · 42 сабақ, 6 сынақ', bg: 'linear-gradient(135deg,#5a0f1c,#9b1c31)' },
    math && { href: ZHOLTAY_URL, icon: '📐', name: 'Математика', sub: 'Zholtay.Math · сандық сипаттама', bg: 'linear-gradient(135deg,#4a3fd2,#2a52d8)' },
    science && { href: DISTUDY_URL, icon: '🧬', name: 'Жаратылыстану', sub: 'DiStudy · биология', bg: 'linear-gradient(135deg,#0B2F36,#1B998B)' },
    physics && { href: '/api/asan', icon: '⚛', name: 'Физика', sub: 'Asan.physics · Асан ағаймен физика', bg: 'linear-gradient(135deg,#0B1736,#1C2F60)' },
  ].filter(Boolean) as { href: string; icon: string; name: string; sub: string; bg: string }[]
  if (!items.length) return null
  return (
    <div className="mb-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Дайындық платформалары</p>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {items.map((x, i) => {
          const inner = (
            <>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white ${x.icon.length > 2 ? 'text-[11px] font-extrabold' : 'text-lg'} ${locked ? 'opacity-60 grayscale-[.4]' : ''}`} style={{ background: x.bg }}>{x.icon}</span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[15px] font-bold leading-tight ${locked ? 'text-slate-500' : ''}`}>{x.name}</span>
                <span className="block text-xs text-slate-500">{x.sub}</span>
              </span>
              {locked ? <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">🔒 Жабық</span> : <span className="shrink-0 text-sm font-semibold text-blue-600">Өту →</span>}
            </>
          )
          const cls = `flex w-full items-center gap-3 px-3 py-2.5 text-left ${i ? 'border-t border-slate-100' : ''}`
          return locked ? (
            <button key={x.sub} type="button" onClick={() => setNote(true)} className={cls}>{inner}</button>
          ) : (
            <a key={x.sub} href={x.href} target="_blank" rel="noopener" className={`${cls} active:bg-slate-50`}>{inner}</a>
          )
        })}
      </div>
      {locked && note && <p className="mt-2 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-600">Бұл платформа әзірге жабық. Мұғалім ашқанда осы жерден кіре аласың.</p>}
    </div>
  )
}

function EventCountdown({ ev }: { ev: CabinetEvent }) {
  const target = Date.parse(ev.at)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const left = Math.max(0, Math.floor((target - now) / 1000))
  const d = Math.floor(left / 86400), h = Math.floor((left % 86400) / 3600), m = Math.floor((left % 3600) / 60), sec = left % 60
  const when = kzWhen(target)
  const cell = (v: number, l: string) => (
    <div className="flex min-w-[64px] flex-col items-center rounded-xl bg-white/15 px-2 py-2">
      <span className="text-3xl font-bold tabular-nums">{String(v).padStart(2, '0')}</span>
      <span className="text-xs opacity-80">{l}</span>
    </div>
  )
  return (
    <section className="mb-6 rounded-2xl bg-gradient-to-br from-rose-600 to-orange-500 p-5 text-white shadow-sm">
      <div className="text-sm font-semibold uppercase tracking-wide opacity-90">📍 {ev.place} · кері санақ</div>
      <h1 className="mt-1 text-2xl font-bold">{ev.title}</h1>
      <p className="mt-1 text-sm opacity-90">{when}</p>
      {left > 0 ? (
        <div className="mt-3 flex gap-2">
          {cell(d, 'күн')}
          {cell(h, 'сағат')}
          {cell(m, 'минут')}
          {cell(sec, 'секунд')}
        </div>
      ) : (
        <p className="mt-3 text-lg font-semibold">Сынақ басталды. Сәттілік! 🍀</p>
      )}
      {ev.note && <p className="mt-3 text-sm opacity-90">{ev.note}</p>}
    </section>
  )
}

function UpcomingRow({ u, skew }: { u: Upcoming; skew: number }) {
  const [now, setNow] = useState(() => Date.now() + skew)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + skew), 60_000)
    return () => clearInterval(t)
  }, [skew])
  const left = Math.max(0, Math.floor((Date.parse(u.opens_at) - now) / 60_000))
  const d = Math.floor(left / 1440), h = Math.floor((left % 1440) / 60), m = left % 60
  return (
    <li className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="min-w-0">
        <span className="block font-medium text-slate-800">{u.title}</span>
        <span className="text-xs text-slate-500">{kzWhen(Date.parse(u.opens_at))}</span>
      </span>
      <span className="shrink-0 rounded-lg bg-blue-50 px-2 py-1 text-xs font-semibold tabular-nums text-blue-700">
        {d > 0 ? `${d} күн ${h} сағ` : `${h} сағ ${m} мин`}
      </span>
    </li>
  )
}

function Countdown({ u, skew, onDue }: { u: Upcoming; skew: number; onDue: () => void }) {
  const target = Date.parse(u.opens_at)
  const [now, setNow] = useState(() => Date.now() + skew)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + skew), 1000)
    return () => clearInterval(t)
  }, [skew])
  const left = Math.max(0, Math.floor((target - now) / 1000))
  useEffect(() => {
    if (left > 0) return
    onDue()
    const t = setInterval(onDue, 5000)
    return () => clearInterval(t)
  }, [left > 0]) // eslint-disable-line react-hooks/exhaustive-deps
  const d = Math.floor(left / 86400), h = Math.floor((left % 86400) / 3600), m = Math.floor((left % 3600) / 60), sec = left % 60
  const when = kzWhen(target)
  const cell = (v: number, l: string) => (
    <div className="flex min-w-[64px] flex-col items-center rounded-xl bg-white/15 px-2 py-2">
      <span className="text-3xl font-bold tabular-nums">{String(v).padStart(2, '0')}</span>
      <span className="text-xs opacity-80">{l}</span>
    </div>
  )
  return (
    <section className="mb-6 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-5 text-white shadow-sm">
      <div className="text-sm font-semibold uppercase tracking-wide opacity-80">Алдағы сынақ</div>
      <h1 className="mt-1 text-2xl font-bold">{u.title}</h1>
      {left > 0 ? (
        <>
          <p className="mt-1 text-sm opacity-90">Ашылуына қалды:</p>
          <div className="mt-3 flex gap-2">
            {d > 0 && cell(d, 'күн')}
            {cell(h, 'сағат')}
            {cell(m, 'минут')}
            {cell(sec, 'секунд')}
          </div>
          <p className="mt-3 text-sm opacity-90">Сынақ {when}-де ашылады. Бет өзі жаңарады.</p>
        </>
      ) : (
        <p className="mt-3 text-lg font-semibold">Сынақ ашылып жатыр…</p>
      )}
      <p className="mt-3 text-xs opacity-80">{u.subjects.join(' · ')}</p>
    </section>
  )
}

function Tests({
  me,
  done,
  onOpen,
  onPractice,
  onRefresh,
  english = false,
  weekly = false,
  hub = false,
  vocabResults = [],
  onResult,
}: {
  me: Me
  done: string | null
  onRefresh?: () => void
  english?: boolean
  hub?: boolean
  weekly?: boolean
  vocabResults?: Summary[]
  onResult?: (examId: string) => void
  onOpen: (examId: string, s: SheetSubject) => void
  onPractice: (examId: string, subjectId: string) => void
}) {
  // Сынақ бөлімі — сөздік тесттерсіз; «Ағылшын тілі» бөлімі — тек сөздік тесттер
  const practice = weekly ? [] : (me.practice ?? []).filter((e) => isVocab(e) === english && !prepKind(e.id))
  const openList = me.open.filter((e) => isVocab(e) === english && !!e.weekly === weekly && !isLessonTest(e.id, me.group.name))
  const upcomingList = (me.upcoming ?? []).filter((u) => !!u.weekly === weekly).sort((a, b) => a.opens_at.localeCompare(b.opens_at))
  const waitingList = weekly ? [] : me.waiting ?? []
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  if (english) return <Vocab open={openList} practice={practice} done={done} hub={hub} onOpen={onOpen} onPractice={onPractice} results={vocabResults} onResult={onResult} />
  return (
    <div className="mx-auto max-w-xl">
      {done && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <b>{done}</b> жауаптары қабылданды. Жарайсың!
        </div>
      )}
      {!weekly && eventsFor(me.group.id, me.group.name).map((ev) => <EventCountdown key={ev.id} ev={ev} />)}
      {!weekly && <PlatformLinks physics={isPhysicsGroup(me.group)} science={hasBioScience(me.group.subjects)} math={hasMathQuant(me.group.subjects)} english={isNishGroup(me.group.id, me.group.name) && !atocCourse(me.group.id, me.group.name)} atoc={atocCourse(me.group.id, me.group.name)} locked={platformLocked(me.group.id)} />}
      {waitingList.map((w) => (
        <div key={w.id} className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <div className="font-semibold">{w.title}</div>
          <p className="mt-1 text-sm">Жауаптарың қабылданды. Нәтиже {kzWhen(Date.parse(w.reveal_at))} шығады.</p>
        </div>
      ))}
      {upcomingList.slice(0, 1).map((u) => (
        <Countdown key={u.id} u={u} skew={me.now ? me.now - Date.now() : 0} onDue={() => onRefresh?.()} />
      ))}
      {upcomingList.length > 1 && (
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-sm font-semibold text-slate-500">Келесі сынақтар</div>
          <ul className="mt-2 divide-y divide-slate-100">
            {upcomingList.slice(1).map((u) => (
              <UpcomingRow key={u.id} u={u} skew={me.now ? me.now - Date.now() : 0} />
            ))}
          </ul>
        </section>
      )}
      {openList.length === 0 && !upcomingList.length && (
        <Empty
          title={weekly ? 'Қазір ашық апталық тест жоқ' : 'Қазір ашық сынақ жоқ'}
          text={weekly ? 'Мұғалім апталық тестті ашқанда осында пайда болады.' : practice.length ? 'Мұғалім сынақты ашқанда осында пайда болады. Әзірге төмендегі дайындық сынағын тапсырып көр.' : 'Мұғалім сынақты ашқанда осында пайда болады.'}
        />
      )}
      {/* Сынақтар жинақы: әр сынақ — бір жол. Басса, пәндері ашылады. Тапсырылмаған пәні бар сынақ өзі ашық тұрады */}
      {[...openList].sort((a, b) => +b.subjects.some((x) => x.open && !x.done) - +a.subjects.some((x) => x.open && !x.done)).map((e) => {
        const doneN = e.subjects.filter((x) => x.done).length
        const pending = e.subjects.some((x) => x.open && !x.done)
        const isOpen = expanded[e.id] ?? pending
        return (
          <section key={e.id} className="mb-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <button onClick={() => setExpanded((m) => ({ ...m, [e.id]: !isOpen }))} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50" aria-expanded={isOpen}>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[17px] font-bold">{e.title}</div>
                <div className="mt-0.5 text-sm text-slate-500">
                  {e.subjects.length} {isReadingTrId(e.id) ? 'мәтін' : 'пән'} · {doneN === e.subjects.length ? <span className="font-semibold text-emerald-700">бәрі тапсырылды ✓</span> : `${doneN}/${e.subjects.length} тапсырылды`}
                </div>
              </div>
              {pending && !isOpen && <span className="shrink-0 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">Тапсыру керек</span>}
              <span className={`shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}>▾</span>
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-3 pb-3 pt-2">
                {e.shuffle && (
                  <p className="mb-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
                    <b>Жеке нұсқа.</b> Әр оқушының сұрақтары мен жауаптарының реті әртүрлі. Жауапты <b>өз парағыңдағы</b> нөмір мен әріп бойынша белгіле.
                  </p>
                )}
                <div className="space-y-2">
                  {e.subjects.map((s) => {
                    const can = s.open && !s.done
                    return (
                      <button
                        key={s.id}
                        disabled={!can}
                        onClick={() => onOpen(e.id, s)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left ${can ? 'border-blue-200 bg-white active:scale-[.99]' : 'border-transparent bg-slate-50'}`}
                      >
                        <div className="min-w-0">
                          <div className={`font-semibold ${can ? '' : 'text-slate-600'}`}>{s.name}</div>
                          <div className="text-xs text-slate-500">{s.questions} {isReadingTrId(e.id) ? 'сөйлем' : 'сұрақ'}{s.minutes ? ` · ⏱ ${s.minutes} мин` : ''}{s.penalty ? ` · дұрыс +${+(s.per ?? 0).toFixed(2)}, қате −${s.penalty}` : ''}</div>
                        </div>
                        {s.done ? (
                          <span className="shrink-0 text-sm font-semibold text-emerald-600">✓</span>
                        ) : s.open ? (
                          <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Бастау →</span>
                        ) : (
                          <span className="shrink-0 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs text-slate-500">Жабық</span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </section>
        )
      })}

      {practice.length > 0 && <h2 className="mb-2 mt-6 px-1 text-sm font-semibold uppercase tracking-wide text-slate-400">Дайындық сынақтары</h2>}
      {practice.map((e) => {
        const doneN = e.subjects.filter((s) => s.score !== null).length
        return (
          <section key={e.id} className="mb-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <button onClick={() => setExpanded((m) => ({ ...m, [e.id]: !m[e.id] }))} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50" aria-expanded={!!expanded[e.id]}>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[17px] font-bold">Дайындық: {e.title.replace(/ \d{4}$/, '')}</div>
                <div className="mt-0.5 text-sm text-slate-500">Өткен айдың сынағы · өзіңді тексер · {doneN}/{e.subjects.length}</div>
              </div>
              <span className={`shrink-0 text-slate-400 transition-transform ${expanded[e.id] ? 'rotate-180' : ''}`}>▾</span>
            </button>
            {expanded[e.id] && <div className="border-t border-slate-100">
              {e.subjects.map((s, i) => {
                const p = s.score !== null ? s.score / s.max : 0
                return (
                  <button
                    key={s.id}
                    onClick={() => onPractice(e.id, s.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50 ${i ? 'border-t border-slate-100' : ''}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{s.name}</div>
                      {s.score !== null ? (
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div className={`h-full rounded-full ${p >= 0.7 ? 'bg-emerald-500' : p >= 0.4 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${p * 100}%` }} />
                          </div>
                          <span className="text-xs tabular-nums text-slate-500">{s.correct}/{s.questions}</span>
                        </div>
                      ) : (
                        <div className="text-sm text-slate-500">{s.questions} сұрақ</div>
                      )}
                    </div>
                    {s.score !== null ? (
                      <span className="shrink-0 text-right text-sm"><b className="text-base tabular-nums">{s.score}</b><span className="text-slate-400"> / {s.max}</span></span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Бастау →</span>
                    )}
                  </button>
                )
              })}
            </div>}
          </section>
        )
      })}
    </div>
  )
}
function Vocab({
  open,
  practice,
  done,
  hub = false,
  onOpen,
  onPractice,
  results = [],
  onResult,
}: {
  open: OpenExam[]
  practice: Practice[]
  done: string | null
  hub?: boolean
  onOpen: (examId: string, s: SheetSubject) => void
  onPractice: (examId: string, subjectId: string) => void
  results?: Summary[]
  onResult?: (examId: string) => void
}) {
  const resBy = new Map(results.map((r) => [r.examId, r]))
  const openIds = new Set(open.map((e) => e.id))
  const pastRes = results.filter((r) => !openIds.has(r.examId))
  const rows = practice.flatMap((e) => e.subjects.map((s) => ({ e, s })))
  const doneN = rows.filter((r) => r.s.score !== null).length
  return (
    <div className="mx-auto max-w-xl">
      {done && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <b>{done}</b> жауаптары қабылданды. Жарайсың!
        </div>
      )}
      {open.map((e) => (
        <section key={e.id} className="mb-6">
          <h1 className="text-xl font-bold">{e.title}</h1>
          <div className="mt-3 space-y-2.5">
            {e.subjects.map((s) => {
              const can = s.open && !s.done
              const res = s.done && e.subjects.length === 1 ? resBy.get(e.id) : undefined
              if (res && onResult)
                return (
                  <button key={s.id} onClick={() => onResult(e.id)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white p-4 text-left active:scale-[.99]">
                    <div className="min-w-0">
                      <div className="text-lg font-semibold">{s.name}</div>
                      <div className="text-sm text-slate-500">Дұрыс {res.correct} · Қате {res.wrong}{res.blank ? ` · Бос ${res.blank}` : ''}{res.place ? ` · ${res.place}/${res.of} орын` : ''}</div>
                    </div>
                    <span className="shrink-0 text-right">
                      <b className="text-xl tabular-nums">{res.score ?? '—'}</b><span className="text-sm text-slate-400"> / {res.max}</span>
                      <span className="block text-xs font-semibold text-blue-600">Нәтиже →</span>
                    </span>
                  </button>
                )
              return (
                <button
                  key={s.id}
                  disabled={!can}
                  onClick={() => onOpen(e.id, s)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left ${can ? 'border-blue-200 bg-white shadow-sm active:scale-[.99]' : 'border-slate-200 bg-slate-100/60'}`}
                >
                  <div>
                    <div className={`text-lg font-semibold ${can ? '' : 'text-slate-500'}`}>{s.name}</div>
                    <div className="text-sm text-slate-500">{s.questions} сұрақ{s.minutes ? ` · ⏱ ${s.minutes} мин` : ""}{s.penalty ? ` · дұрыс +${+(s.per ?? 0).toFixed(2)}, қате −${s.penalty}` : ""}</div>
                  </div>
                  {s.done ? (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">Тапсырылды ✓</span>
                  ) : s.open ? (
                    <span className="rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Бастау →</span>
                  ) : (
                    <span className="rounded-full bg-slate-200 px-3 py-1 text-sm text-slate-500">Жабық</span>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      ))}
      {rows.length > 0 && (
        <section className="mb-6">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="text-xl font-bold">Сөздік тесттер</h1>
            <span className="shrink-0 text-sm text-slate-500">{doneN}/{rows.length}</span>
          </div>
          <p className="mt-1 text-sm text-slate-500">Сөздерді жаттап, өзіңді тексер: нәтиже бірден шығады, қатесін көресің. Қайта-қайта тапсыруға болады, ресми нәтижеге кірмейді.</p>
          <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {rows.map(({ e, s }, i) => {
              const p = s.score !== null ? s.score / s.max : 0
              return (
                <button
                  key={e.id + s.id}
                  onClick={() => onPractice(e.id, s.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50 ${i ? 'border-t border-slate-100' : ''}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">
                      {s.name.replace(/^Сөздік · /, '')}
                      {new RegExp(`_vocab-day[kpb]?-${new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10)}(-v\\d+)?$`).test(e.id) && (
                        <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">Бүгін · жаңа</span>
                      )}
                    </div>
                    {s.score !== null ? (
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div className={`h-full rounded-full ${p >= 0.7 ? 'bg-emerald-500' : p >= 0.4 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${p * 100}%` }} />
                        </div>
                        <span className="text-xs tabular-nums text-slate-500">{s.correct}/{s.questions}</span>
                      </div>
                    ) : (
                      <div className="text-sm text-slate-500">{s.questions} сөз</div>
                    )}
                  </div>
                  {s.score !== null ? (
                    <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">Қайта →</span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Бастау →</span>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      )}
      {pastRes.length > 0 && onResult && (
        <section className="mb-6">
          <h2 className="text-xl font-bold">Сөздік тесттерінің нәтижелері</h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {pastRes.map((r, i) => {
              const p = r.score !== null && r.max ? r.score / r.max : 0
              return (
                <button key={r.examId} onClick={() => onResult(r.examId)} className={`flex w-full items-center gap-3 px-4 py-3 text-left active:bg-slate-50 ${i ? 'border-t border-slate-100' : ''}`}>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{r.title}</div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${p >= 0.7 ? 'bg-emerald-500' : p >= 0.4 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${p * 100}%` }} />
                      </div>
                      {r.place ? <span className="text-xs tabular-nums text-slate-500">{r.place}/{r.of} орын</span> : null}
                    </div>
                  </div>
                  <span className="shrink-0 text-right text-sm"><b className="text-base tabular-nums">{r.score ?? '—'}</b><span className="text-slate-400"> / {r.max}</span></span>
                </button>
              )
            })}
          </div>
        </section>
      )}
      {!open.length && !rows.length && !hub && <Empty title="Сөздік тест әлі жоқ" text="Мұғалім қосқанда осында пайда болады." />}
    </div>
  )
}

/** «Апталық» бөлімі: барлық өткен апталық тесттердің нәтижелері (жаңасы жоғарыда) */
function WeeklyResults({ list, onOpen }: { list: Summary[]; onOpen: (id: string) => void }) {
  const weeks = list
    .map((r) => ({ r, date: (r as { weekDate?: string }).weekDate || (/_w-(\d{4}-\d{2}-\d{2})/.exec(r.examId)?.[1] ?? '') }))
    .filter((x) => x.date)
    .sort((a, b) => b.date.localeCompare(a.date))
  if (!weeks.length) return null
  return (
    <section className="mx-auto mt-6 max-w-xl">
      <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-slate-400">Апталық тесттердің нәтижелері</h2>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {weeks.map(({ r, date }, i) => {
          const p = r.score !== null && r.max ? r.score / r.max : 0
          return (
            <button key={r.examId} onClick={() => onOpen(r.examId)} className={`flex w-full items-center gap-3 px-4 py-3 text-left active:bg-slate-50 ${i ? 'border-t border-slate-100' : ''}`}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-center leading-none">
                <span><b className="block text-base">{date.slice(8, 10)}</b><span className="text-[10px] text-amber-700">{date.slice(5, 7)}-ай</span></span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{r.title}</span>
                <span className="mt-1 flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-blue-600" style={{ width: `${p * 100}%` }} /></span>
                  {r.place ? <span className="text-xs tabular-nums text-slate-500">{r.place}/{r.of} орын</span> : null}
                </span>
              </span>
              <span className="shrink-0 text-right text-sm"><b className="text-base tabular-nums">{r.score ?? '—'}</b><span className="text-slate-400"> / {r.max}</span></span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Results({ list, onOpen, season, drills, grant = false }: { list: Summary[]; onOpen: (id: string) => void; season: SeasonView | null; drills: boolean; grant?: boolean }) {
  if (!list.length && !season) return <Empty title="Нәтиже әлі жоқ" text="Мұғалім нәтижені жариялағанда осында шығады." />
  const scored = list.filter((r) => r.score !== null && !r.standalone)
  return (
    <>
    {season && (
      <SeasonStrip
        season={season}
        onOpen={(id) => {
          // Қағаздағы ай: төмендегі картасына апарып, белгілеп көрсету
          if (!id.startsWith('legacy:')) return onOpen(id)
          const el = document.getElementById(`res-${id}`)
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          el?.classList.add('ring-2', 'ring-blue-500')
          setTimeout(() => el?.classList.remove('ring-2', 'ring-blue-500'), 1800)
        }}
      />
    )}
    {season && grant && <GrantPanel season={season} />}
    {scored.length > 0 && (
      <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <h3 className="mb-3 font-bold">Менің өсуім</h3>
        <UbtTrend points={[...scored].reverse().slice(-8).map((r) => ({ label: r.title, total: r.score!, max: r.max }))} compact />
        <p className="mt-3 text-xs text-slate-400">Әр айдың нәтижесін ашсаң – тақырыптар бойынша талдау және келесі айға жоспар шығады.</p>
      </div>
    )}
    <div className="grid gap-4 sm:grid-cols-2">
      {list.map((r) => (
        <div key={r.examId} id={`res-${r.examId}`} className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow">
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-sm font-semibold">{r.legacy && r.month ? `${monthName(r.month)} айының нәтижесі` : `Білім тексеру · ${r.title}`}</div>
          <div className="space-y-1.5 p-4 text-sm">
            <div className="flex items-baseline justify-between">
              <span className="text-slate-500">Балл</span>
              <span><b className="text-2xl">{r.score ?? '—'}</b> <span className="text-slate-400">/ {r.max}</span></span>
            </div>
            <div className="flex justify-between"><span className="text-slate-500">Топтағы орны</span><b>{r.place ?? '—'} / {r.of}</b></div>
            {r.legacy ? (
              <div className="space-y-1.5 pt-1">
                {r.rows?.map((x) => (
                  <div key={x.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 text-[13px]">
                    <span className="text-slate-600">{x.name}</span>
                    {x.score === null ? (
                      <span className="text-xs text-slate-400">Тапсырмаған · 0 / {x.max}</span>
                    ) : (
                      <span className="tabular-nums"><b>{x.score}</b><span className="text-slate-400"> / {x.max}</span></span>
                    )}
                    <div className="col-span-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, ((x.score ?? 0) / x.max) * 100)}%` }} /></div>
                  </div>
                ))}
              </div>
            ) : (
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700">Дұрыс {r.correct}</span>
              <span className="rounded-md bg-red-50 px-2 py-0.5 text-red-600">Қате {r.wrong}</span>
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-amber-700">Бос {r.blank}</span>
            </div>
            )}
            {r.taken < r.subjects && <p className="text-xs text-slate-400">{r.subjects - r.taken} пән тапсырылмаған</p>}
          </div>
          <div className="px-4 pb-4">
            {r.legacy ? (
              <p className="rounded-xl bg-slate-50 px-3 py-2.5 text-center text-xs text-slate-500">Қағаз түрінде тапсырылған.{drills && ' Сұрақтарын «Сынақ» бетіндегі «Дайындық» бөлімінен қайта тапсырып көруге болады.'}</p>
            ) : (
              <div className="grid gap-2">
                <button onClick={() => onOpen(r.examId)} className="w-full rounded-xl bg-blue-600 py-2.5 font-semibold text-white active:bg-blue-700">Толық нәтиже</button>
                {r.wrong + r.blank > 0 && (
                  <button onClick={() => onOpen(r.examId + '#mistakes')} className="w-full rounded-xl border border-blue-200 py-2.5 font-semibold text-blue-600 active:bg-blue-50">Қатемен жұмыс</button>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
    </>
  )
}

function useResult(examId: string | null) {
  const [data, setData] = useState<StudentResult | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    setData(null)
    if (!examId) return
    api<StudentResult>(`/api/bilim-test/me/result?exam=${encodeURIComponent(examId)}`).then(setData, (e) => setErr(e.message))
  }, [examId])
  return { data, err }
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`mt-1 text-2xl font-extrabold ${tone ?? ''}`}>{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  )
}

function ResultDetail({ examId, onBack, startMistakes = false }: { examId: string; onBack: () => void; startMistakes?: boolean }) {
  const { data, err } = useResult(examId)
  const [subj, setSubj] = useState<string | null>(null)
  const [q, setQ] = useState<number | null>(null)
  const [mist, setMist] = useState(startMistakes)
  const [award, setAward] = useState<{ kind: string; place?: number; delta?: number; total?: number } | null>(null)
  useEffect(() => {
    fetch(`/api/bilim-test/awards?exam=${encodeURIComponent(examId)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setAward(j?.awards?.[0] ?? null))
      .catch(() => {})
  }, [examId])

  if (err) return <p className="rounded-xl bg-rose-50 p-4 text-rose-700">{err}</p>
  if (!data) return <p className="py-20 text-center text-slate-400">Жүктелуде…</p>
  if (mist) return <div className="mx-auto max-w-xl"><MistakeDrill data={data} onBack={() => (startMistakes ? onBack() : setMist(false))} /></div>
  const nMist = mistakeCount(data)

  const { exam, subs, rank, prev } = data
  const graded = exam.subjects.map((s) => {
    const sub = subs.find((x) => x.subject === s.id)
    return { s, sub, g: sub ? gradeSubject(s, exam.answer_key[s.id], sub.answers) : null }
  })
  const total = graded.some((x) => x.g) ? graded.reduce((a, x) => a + (x.g?.score ?? 0), 0) : null
  const correct = graded.reduce((a, x) => a + (x.g?.correct ?? 0), 0)
  const wrong = graded.reduce((a, x) => a + (x.g?.wrong.length ?? 0), 0)
  const blank = graded.reduce((a, x) => a + (x.g?.blank.length ?? 0), 0)
  const max = examMax(exam)
  const nowRow = Object.fromEntries(graded.map((x) => [x.s.id, x.g?.score ?? null]))
  const delta = commonDelta(nowRow, prev?.row)
  const cur = graded.find((x) => x.s.id === subj) ?? graded.find((x) => x.sub) ?? graded[0]
  const key = exam.answer_key[cur.s.id] ?? []
  const qs = exam.questions?.[cur.s.id] ?? []
  const stats = cur.sub ? topicStats(cur.s, key, cur.sub.answers, qs) : []
  const weak = weakTopics(stats)

  // Сыртқы сынақ (тек балл енгізілген): жауап парағы жоқ — пәндер бойынша балл ғана
  if (isManualExam(exam)) {
    const totals = data.table.map((r) => r.total).filter((x): x is number => typeof x === 'number')
    return (
      <>
        <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-blue-600">← Нәтижелерім</button>
        <h1 className="mt-2 text-2xl font-bold">{exam.title}</h1>
        <p className="mt-1 text-sm text-slate-500">Сыртқы сынақ: жауап парағы жоқ, тек балдар енгізілген.</p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Stat label="Балл" value={total !== null ? `${total}` : '—'} sub={total !== null ? `${max}-ден · ${fmtPct(pct(total, max))}` : ''} />
          <Stat label="Топтағы орны" value={rank ? `${rank.place} / ${rank.of}` : '—'} sub={delta !== null ? `${monthName(prev!.month)}мен салыстырғанда: ${sign(delta)}` : ''} />
        </div>
        <NisResultBlock exam={exam} subs={subs.filter((x) => x.student_name === data.student)} cohort={totals.length > 1 ? { min: Math.min(...totals), max: Math.max(...totals) } : null} />
      </>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-blue-600">← Нәтижелерім</button>
        <a href={`/bilim-test/report?exam=${encodeURIComponent(exam.id)}`} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-semibold text-blue-600">PDF жүктеу</a>
      </div>
      <h1 className="mt-2 text-2xl font-bold">{exam.standalone ? exam.title : `${exam.title}: Білім тексеру`}</h1>

      <div className="mt-4 grid grid-cols-6 gap-2.5 sm:grid-cols-5 [&>*:nth-child(-n+2)]:col-span-3 [&>*]:col-span-2 sm:[&>*]:col-span-1 sm:[&>*:nth-child(-n+2)]:col-span-1">
        <Stat label="Балл" value={total !== null ? `${total}` : '—'} sub={total !== null ? `${max}-ден · ${fmtPct(pct(total, max))}` : ''} />
        <Stat label="Топтағы орны" value={rank ? `${rank.place} / ${rank.of}` : '—'} sub={delta !== null ? `${monthName(prev!.month)}мен салыстырғанда: ${sign(delta)}` : ''} />
        <Stat label="Дұрыс" value={`${correct}`} tone="text-emerald-600" />
        <Stat label="Қате" value={`${wrong}`} tone="text-red-600" />
        <Stat label="Бос" value={`${blank}`} tone="text-amber-600" />
      </div>

      {isNisExam(exam) && (() => {
        const totals = data.table.map((r) => r.total).filter((x): x is number => typeof x === 'number')
        return <NisResultBlock exam={exam} subs={subs.filter((x) => x.student_name === data.student)} cohort={totals.length > 1 ? { min: Math.min(...totals), max: Math.max(...totals) } : null} />
      })()}

      {cur.sub && <CefrCard stats={stats} />}

      {award && (
        <a href={`/bilim-test/certificate?exam=${encodeURIComponent(exam.id)}`} className="mt-4 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 active:bg-amber-100">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-500 text-xl text-white">★</span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">Құттықтаймыз! Саған мадақтама</span>
            <span className="block text-sm text-slate-600">{award.kind === 'place' ? `${award.place}-орын` : award.kind === 'score' ? `1000+ балл: ${award.total}` : `Ең үлкен өсу: +${award.delta} балл`} · PDF жүктеп, басып шығар</span>
          </span>
          <span className="text-amber-600">→</span>
        </a>
      )}
      {nMist > 0 && (
        <button onClick={() => { setMist(true); window.scrollTo({ top: 0 }) }} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-left active:bg-blue-100">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-600 text-lg font-bold text-white">{nMist}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">Қатемен жұмыс</span>
            <span className="block text-sm text-slate-600">Қате және бос сұрақтарыңды қайта шеш — жауабы бірден тексеріледі</span>
          </span>
          <span className="text-blue-600">→</span>
        </button>
      )}

      {!exam.standalone && (() => {
        const fc = buildForecast(exam, nowRow, data.history)
        const pts: ChartPoint[] = [
          ...data.history.filter((h) => h.month < exam.month && h.total !== null).map((h) => ({ month: h.month, value: h.total!, max: h.max || max, kind: 'actual' as const })),
          ...(total !== null ? [{ month: exam.month, value: total, max: fc?.max ?? max, kind: 'actual' as const }] : []),
          ...(fc ? fc.months.map((m, i) => ({ month: m, value: fc.totals[i], max: fc.max, kind: 'forecast' as const })) : []),
        ]
        if (pts.length < 2) return null
        const end = fc?.totals.at(-1)
        return (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-bold">Динамика және болжам</h3>
              {fc && end !== undefined && total !== null && (
                <span className="text-sm text-slate-500">
                  {monthName(fc.months.at(-1)!)}ға дейін: <b className="text-blue-600">{end}</b> (+{end - total})
                </span>
              )}
            </div>
            <ProgressChart points={pts} target={end} />
            <p className="text-xs text-slate-400">Тұтас сызық — нақты нәтиже, үзік сызық — жүйелі дайындық жалғасқандағы болжам.</p>
          </div>
        )
      })()}

      {(() => {
        // Келесі айға жоспар: әр пән бойынша мақсат және қайталайтын тақырыптар
        const fc = buildForecast(exam, nowRow, data.history)
        if (!fc) return null
        const rows = graded
          .filter((x) => x.g && fc.perSubject[x.s.id])
          .map((x) => {
            const next = fc.perSubject[x.s.id][0]
            const st = x.sub ? topicStats(x.s, exam.answer_key[x.s.id] ?? [], x.sub.answers, exam.questions?.[x.s.id] ?? []) : []
            return { id: x.s.id, name: x.s.name, now: x.g!.score, next, max: x.s.max, weak: weakTopics(st).slice(0, 3) }
          })
          .sort((a, b) => b.next - b.now - (a.next - a.now))
        if (!rows.length) return null
        const month = monthName(fc.months[0])
        return (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-bold">Келесі айға жоспар</h3>
              <span className="text-sm text-slate-500">{month}: <b className="text-blue-600">{fc.totals[0]}</b> балл мақсат</span>
            </div>
            <div className="mt-3 space-y-3.5">
              {rows.map((r) => (
                <div key={r.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium">{r.name}</span>
                    <span className="tabular-nums"><b>{r.now}</b>{r.next > r.now && <span className="text-blue-600"> → {r.next} (+{r.next - r.now})</span>}<span className="text-slate-400"> / {r.max}</span></span>
                  </div>
                  <div className="relative mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="absolute inset-y-0 left-0 rounded-full bg-blue-200" style={{ width: `${(r.next / r.max) * 100}%` }} />
                    <div className="absolute inset-y-0 left-0 rounded-full bg-blue-600" style={{ width: `${(r.now / r.max) * 100}%` }} />
                  </div>
                  {r.weak.length > 0 && <p className="mt-1 text-xs text-slate-500">Қайталау: {r.weak.join(', ')}</p>}
                </div>
              ))}
            </div>
          </div>
        )
      })()}

      <FullAnalysis exam={exam} subs={subs} />

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {graded.map((x) => (
          <button
            key={x.s.id}
            onClick={() => { setSubj(x.s.id); setQ(null) }}
            className={`shrink-0 rounded-xl border px-3 py-2 text-left text-sm ${x.s.id === cur.s.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white'}`}
          >
            <div className="font-semibold">{x.s.name}</div>
            <div className={x.s.id === cur.s.id ? 'text-blue-100' : 'text-slate-500'}>{x.g ? `${x.g.score} / ${x.s.max}` : x.sub ? 'тексерілмеген' : 'тапсырмаған'}</div>
          </button>
        ))}
      </div>

      {!cur.sub ? (
        <div className="mt-4"><Empty title="Бұл пән тапсырылмаған" text="" /></div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded bg-emerald-500 px-2 py-0.5 text-white">дұрыс</span>
              <span className="rounded bg-red-500 px-2 py-0.5 text-white">қате</span>
              <span className="rounded bg-amber-400 px-2 py-0.5 text-white">бос</span>
              <span className="text-slate-500">Нөмірді бас — сұрақ ашылады</span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
              {Array.from({ length: cur.s.questions }, (_, i) => {
                const a = cur.sub!.answers[i]
                const ok = key[i] && a === key[i]
                const cls = !key[i] ? 'bg-slate-200 text-slate-500' : !a ? 'bg-amber-400 text-white' : ok ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                return (
                  <button key={i} onClick={() => { setQ(i); setTimeout(() => document.getElementById('bt-q')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50) }} className={`h-10 rounded-lg text-sm font-bold ${cls} ${q === i ? 'ring-2 ring-blue-600 ring-offset-2' : ''}`}>
                    {i + 1}
                  </button>
                )
              })}
            </div>
          </div>

          <div id="bt-q" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-4">
            {q === null ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Сұрақтың нөмірін таңда.</p>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">{q + 1}-сұрақ</h3>
                  <span className="flex items-center gap-1.5">
                    {cur.sub.times?.[q] ? <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">⏱ {mmss(cur.sub.times[q])}</span> : null}
                    {qTopic(qs[q]) && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">{qTopic(qs[q])}</span>}
                  </span>
                </div>
                {qs[q]?.text && <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed">{qs[q]!.text}</p>}
                {qs[q]?.image && <img src={fileSrc(qs[q]!.image)} alt={`${q + 1}-сұрақ`} className="mt-3 max-h-[420px] w-full rounded-lg border border-slate-100 object-contain" />}
                {!qs[q]?.text && !qs[q]?.image && <p className="mt-3 text-sm text-slate-400">Сұрақтың мәтіні енгізілмеген.</p>}
                <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                  <div className={`rounded-xl p-3 ${!cur.sub.answers[q] ? 'bg-amber-50' : cur.sub.answers[q] === key[q] ? 'bg-emerald-50' : 'bg-red-50'}`}>
                    <div className="text-xs text-slate-500">Сенің жауабың</div>
                    <div className="text-xl font-bold">{isReadingTrId(exam.id) ? (cur.sub.answers[q] === 'A' ? 'Дұрыс' : cur.sub.answers[q] ? 'Қате' : 'Аударылмаған') : cur.sub.answers[q] || '—'}</div>
                  </div>
                  <div className={`${isReadingTrId(exam.id) ? 'hidden ' : ''}rounded-xl bg-emerald-50 p-3`}>
                    <div className="text-xs text-slate-500">Дұрыс жауап</div>
                    <div className="text-xl font-bold text-emerald-700">{key[q] || '—'}</div>
                  </div>
                </div>
              </>
            )}
          </div>

          {stats.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-2">
              <h3 className="font-bold">Тақырыптар бойынша</h3>
              <div className="mt-3 space-y-2.5">
                {[...stats].sort((a, b) => a.correct / a.total - b.correct / b.total).map((t) => {
                  const p = t.correct / t.total
                  return (
                    <div key={t.topic} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,14rem)_1fr_auto]">
                      <span className="text-sm">{t.topic}</span>
                      <span className="text-sm font-semibold tabular-nums sm:order-last">{t.correct}/{t.total}</span>
                      <div className="col-span-2 h-2 overflow-hidden rounded-full bg-slate-100 sm:col-span-1">
                        <div className={`h-full rounded-full ${p >= 0.7 ? 'bg-emerald-500' : p >= 0.4 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${p * 100}%` }} />
                      </div>
                      {t.wrong.length > 0 && (
                        <span className="col-span-2 -mt-0.5 text-xs text-red-600 sm:col-span-3">Қате / бос сұрақтар: {t.wrong.join(', ')}</span>
                      )}
                    </div>
                  )
                })}
              </div>
              {weak.length > 0 && (
                <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm">
                  <b className="text-red-700">Қайталау керек тақырыптар:</b> {weak.join(' · ')}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}

// НЗМ квест ұпайлары бойынша топ рейтингі
function QuestRating() {
  const { d } = useQuests()
  if (!d || d.error || !d.board?.length) return null
  return <div className="mb-6"><QuestBoard board={d.board} title="🏅 Квест рейтингі (жоспар → квесттер)" /></div>
}

function Rating({ list, season }: { list: Summary[]; season: SeasonView | null }) {
  return (
    <>
      {season && (
        <section className="mb-8">
          <h1 className="text-xl font-bold">Айлар бойынша рейтинг</h1>
          <p className="mb-3 mt-0.5 text-sm text-slate-500">Әр айдағы жалпы балл және топтағы орын (#). Келесі айлардың нәтижесі сынақтан кейін толады.</p>
          <SeasonMatrix season={season} />
        </section>
      )}
      {(list.length > 0 || !season) && <MonthRating list={list} />}
    </>
  )
}

function MonthRating({ list }: { list: Summary[] }) {
  const [examId, setExamId] = useState<string | null>(list[0]?.examId ?? null)
  const leg = list.find((r) => r.examId === examId && r.legacy)
  const { data: live, err } = useResult(leg ? null : examId)
  // Сайтқа дейінгі ай: кесте кабинет деректерінде дайын
  const data0 = leg
    ? { exam: { subjects: (leg.rows ?? []).map((x) => ({ id: x.id, short: x.short })) }, table: leg.table ?? [] }
    : live
  // Жеке пәндері бар ай (мыс. A1 және A2 тест): барлық бағанды көрсетеміз, атының қасында — тест деңгейі
  const data = data0 && (data0 as any).allSubjects ? { ...data0, exam: { ...data0.exam, subjects: (data0 as any).allSubjects as { id: string; short: string }[] } } : data0
  if (!list.length) return <Empty title="Рейтинг әлі жоқ" text="Мұғалім нәтижені жариялағанда осында шығады." />
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Ай рейтингі: пәндер бойынша</h2>
        <select value={examId ?? ''} onChange={(e) => setExamId(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2">
          {list.map((r) => <option key={r.examId} value={r.examId}>{r.title}</option>)}
        </select>
      </div>
      {err && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-rose-700">{err}</p>}
      {!data && !err && <p className="py-16 text-center text-slate-400">Жүктелуде…</p>}
      {data && (
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">№</th>
                <th className="px-3 py-2.5">Оқушы</th>
                {data.exam.subjects.map((s) => <th key={s.id} className="px-2 py-2.5 text-right">{s.short}</th>)}
                <th className="px-3 py-2.5 text-right">Жалпы</th>
              </tr>
            </thead>
            <tbody>
              {data.table.map((r, i) => (
                <tr key={i} className={`border-b border-slate-100 last:border-0 ${r.me ? 'bg-blue-50 font-semibold' : ''}`}>
                  <td className="px-3 py-2 tabular-nums text-slate-500">{r.place}</td>
                  <td className="whitespace-nowrap px-3 py-2">{r.name}{(r as any).tag && <span className="ml-1.5 rounded bg-amber-100 px-1.5 text-xs font-bold text-amber-800">{(r as any).tag} тест</span>}{r.me && <span className="ml-1.5 rounded bg-blue-600 px-1.5 text-xs text-white">сен</span>}</td>
                  {data.exam.subjects.map((s) => <td key={s.id} className="px-2 py-2 text-right tabular-nums">{r.scores[s.id] ?? '—'}</td>)}
                  <td className="px-3 py-2 text-right font-bold tabular-nums">{r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
