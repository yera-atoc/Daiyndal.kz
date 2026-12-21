'use client'

import F67PdfButton from '@/components/bilim/F67PdfButton'
import MathFormulas from '@/components/bilim/MathFormulas'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  BarChart3,
  BookOpenCheck,
  ListChecks,
  FileQuestion,
  KeyRound,
  Layers,
  LayoutDashboard,
  MoreHorizontal,
  GraduationCap,
  Plus,
  Settings2,
  Trophy,
  Users,
} from 'lucide-react'
import { ranking, type Exam, type Group } from '@/lib/bilimTest'
import Dashboard from '@/components/bilim/admin/Dashboard'
import StudentProfile from '@/components/bilim/admin/StudentProfile'
import { ExamImport, GroupModal, WeeklyImport, KeyEditor, QuestionsEditor, Results, Settings, StudentsTab } from '@/components/bilim/admin/Editors'
import { BRAND, post, type Resp } from '@/components/bilim/admin/shared'
import { ExamCountdown, SeasonMatrix } from '@/components/bilim/Season'
import { seasonFor } from '@/lib/bilimSeason'
import { GrantTable } from '@/components/bilim/Grant'
import VocabResults from '@/components/bilim/admin/Vocab'
import EnglishResults from '@/components/bilim/admin/EnglishResults'
import StaffPlanner from '@/components/planner/StaffPlanner'
import { grantGroup } from '@/lib/nisGrant'
import { ExamPicker, GroupPicker, Sheet } from '@/components/bilim/admin/Pickers'
import PrepResults from '@/components/bilim/admin/PrepResults'
import NisEnglishResults from '@/components/bilim/admin/NisEnglishResults'
import { isNishGroup as isNishG } from '@/lib/levelUp'
import { PREP_KINDS, prepKind } from '@/lib/prepTopics'
import { ChevronDown, FileText } from 'lucide-react'
import WeekSummary from '@/components/bilim/admin/WeekSummary'

type View = 'overview' | 'rating' | 'english' | 'vocab' | 'plans' | 'prep' | 'f67' | 'results' | 'key' | 'questions' | 'settings' | 'students' | 'groups'

// Телефонда төменгі жолақтағы негізгі 4 бөлім; қалғаны «Тағы» ішінде
const MOBILE_MAIN: View[] = ['overview', 'results', 'rating', 'students']

const NAV: { id: View; label: string; icon: typeof LayoutDashboard; needsExam?: boolean }[] = [
  { id: 'overview', label: 'Шолу', icon: LayoutDashboard, needsExam: true },
  { id: 'rating', label: 'Рейтинг', icon: Trophy },
  { id: 'english', label: 'Ағылшын тілі', icon: BookOpenCheck },
  { id: 'vocab', label: 'Күнделікті сөздік', icon: BookOpenCheck },
  { id: 'prep', label: 'Дайындық нұсқалары', icon: GraduationCap },
  { id: 'plans', label: 'Апталық жоспарлар', icon: ListChecks },
  { id: 'results', label: 'Нәтижелер', icon: BarChart3, needsExam: true },
  { id: 'key', label: 'Жауап кілті', icon: KeyRound, needsExam: true },
  { id: 'questions', label: 'Сұрақтар', icon: FileQuestion, needsExam: true },
  { id: 'settings', label: 'Сынақты басқару', icon: Settings2, needsExam: true },
  { id: 'students', label: 'Оқушылар', icon: Users },
  { id: 'groups', label: 'Топтар', icon: Layers },
]

function thisMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function Admin() {
  const sp = useSearchParams()
  const router = useRouter()
  const groupId = sp.get('group') ?? ''
  const examId = sp.get('exam') ?? ''
  const view = (sp.get('view') as View) || 'overview'
  const [data, setData] = useState<Resp | null>(null)
  const [draft, setDraft] = useState<Exam | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [newMonth, setNewMonth] = useState(thisMonth())
  const [profile, setProfile] = useState<string | null>(null)
  const [groupModal, setGroupModal] = useState<Group | 'new' | null>(null)
  const [more, setMore] = useState(false)
  const [newOpen, setNewOpen] = useState(false)

  const load = useCallback(async () => {
    const q = new URLSearchParams()
    if (groupId) q.set('group', groupId)
    if (examId) q.set('exam', examId)
    const r = await fetch(`/api/bilim-test/admin?${q}`, { cache: 'no-store' })
    const j: Resp = await r.json()
    setData(j)
    setDraft(j.exam ? structuredClone(j.exam) : null)
  }, [groupId, examId])

  useEffect(() => {
    load()
  }, [load])

  // Нәтижелерді жаңарту: жаңа тапсырулар мен белгілер. Өңделіп жатқан (сақталмаған) кілт пен сұрақтарға тимейді.
  const dataRef = useRef<Resp | null>(null)
  dataRef.current = data
  const [at, setAt] = useState<Date | null>(null)
  const refresh = useCallback(async () => {
    const q = new URLSearchParams()
    if (groupId) q.set('group', groupId)
    if (examId) q.set('exam', examId)
    const r = await fetch(`/api/bilim-test/admin?${q}`, { cache: 'no-store' })
    if (!r.ok) return
    const j: Resp = await r.json()
    const old = dataRef.current?.exam
    setData(j)
    setDraft((d) => (!d || !old || JSON.stringify(d) === JSON.stringify(old) ? (j.exam ? structuredClone(j.exam) : null) : d))
    setAt(new Date())
  }, [groupId, examId])
  useEffect(() => {
    setAt(new Date())
    const t = setInterval(() => document.visibilityState === 'visible' && refresh(), 45000)
    return () => clearInterval(t)
  }, [refresh])

  const nav = (patch: Partial<Record<'group' | 'exam' | 'view', string>>) => {
    const q = new URLSearchParams(sp.toString())
    for (const [k, v] of Object.entries(patch)) v ? q.set(k, v) : q.delete(k)
    if (patch.group) q.delete('exam')
    router.push(`/admin/bilim-test?${q}`)
  }

  const flash = (m: string) => {
    setMsg(m)
    setTimeout(() => setMsg(''), 2500)
  }

  const save = async (e: Exam, note = 'Сақталды') => {
    setBusy(true)
    try {
      await post({ action: 'save', exam: e })
      await load()
      flash(note)
    } catch (err: any) {
      flash(err.message)
    } finally {
      setBusy(false)
    }
  }

  const rk = useMemo(() => {
    if (!data?.exam) return null
    const n = new Set(data.students.map((s) => s.full_name))
    return ranking(data.exam, data.submissions.filter((s) => n.has(s.student_name)))
  }, [data])

  if (!data) return <p className="p-10 text-center" style={{ color: BRAND.muted }}>Жүктелуде…</p>
  if (data.error) return <p className="p-10 text-center" style={{ color: BRAND.red }}>{data.error}</p>

  const group = data.group
  const exam = data.exam
  const dirty = !!exam && !!draft && JSON.stringify(exam) !== JSON.stringify(draft)
  const current = !exam && NAV.find((n) => n.id === view)?.needsExam ? 'students' : view
  const examView = !!exam && (current === 'overview' || current === 'results')
  const examTitle = exam ? (/_prep-[a-z]+-v\d+$/.test(exam.id) ? `${PREP_KINDS.find((k) => k.kind === prepKind(exam.id))?.label ?? 'Дайындық'} · ${exam.title}` : exam.title) : ''
  const TITLES: Partial<Record<View, string>> = { groups: 'Топтар', students: 'Оқушылар', rating: 'Рейтинг', vocab: 'Күнделікті сөздік', plans: 'Апталық жоспарлар', f67: '67 формула', prep: 'Дайындық нұсқалары' }
  const title = TITLES[current] ?? (exam ? examTitle : group?.name ?? '')
  const hasPrep = data.exams.some((e) => /_prep-[a-z]+-v\d+$/.test(e.id))
  const navItems = NAV.filter((n) => n.id !== 'prep' || hasPrep || current === 'prep' || current === 'f67')

  const createMonth = async () => {
    if (!group) return
    setBusy(true)
    try {
      const j = await post({ action: 'create', group: group.id, month: newMonth })
      setNewOpen(false)
      nav({ exam: j.id, view: 'settings' })
    } catch (err: any) {
      flash(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen overflow-x-clip md:grid md:grid-cols-[232px_minmax(0,1fr)]" style={{ background: BRAND.paper, color: BRAND.text }}>
      {/* Бүйір мәзір */}
      <aside className="border-b bg-white md:sticky md:top-0 md:h-screen md:overflow-y-auto md:border-b-0 md:border-r" style={{ borderColor: BRAND.line }}>
        <div className="flex items-center justify-between px-3 py-2 md:block md:px-5 md:py-4">
          <a href="/admin" aria-label="Админ панель">
            <img src="/beles-logo.png" alt="Beles education" className="h-7 w-auto md:h-9" />
          </a>
          <div className="text-xs md:mt-3" style={{ color: BRAND.muted }}>Білім тексеру</div>
        </div>
        <nav className="hidden md:block md:space-y-0.5 md:pb-3 md:px-3" aria-label="Бөлімдер">
          {navItems.map(({ id, label, icon: Icon, needsExam }) => {
            const disabled = needsExam && !exam
            const active = current === id
            return (
              <button
                key={id}
                disabled={disabled}
                onClick={() => nav({ view: id })}
                className="relative flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors disabled:opacity-35"
                style={{ background: active ? BRAND.ink : 'transparent', color: active ? '#fff' : BRAND.text }}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={16} strokeWidth={2} className="shrink-0" />
                <span className="truncate">{label}</span>
                {id === 'settings' && exam && dirty && <span className="ml-auto h-2 w-2 rounded-full" style={{ background: BRAND.red }} />}
              </button>
            )
          })}
        </nav>
        <div className="hidden px-5 pt-6 md:block">
          {/* Логотиптегі штрих — бөлгіш */}
          <div className="flex h-6 items-stretch gap-[3px]" aria-hidden>
            {[3, 1, 2, 1, 3, 1, 1, 2].map((w, i) => <span key={i} style={{ width: w * 2, background: i % 3 === 2 ? BRAND.blue : BRAND.ink }} />)}
          </div>
          <a href="/admin" className="mt-4 block text-sm" style={{ color: BRAND.muted }}>← Негізгі админ</a>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Жоғарғы жолақ: топ және ай */}
        <header className="z-20 border-b bg-white/90 backdrop-blur md:sticky md:top-0" style={{ borderColor: BRAND.line }}>
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 md:px-5 md:py-3 lg:px-8">
            <GroupPicker groups={data.groups} current={group} onPick={(id) => nav({ group: id })} />
            <ExamPicker
              exams={data.exams}
              current={exam && current !== 'prep' ? data.exams.find((e) => e.id === exam.id) ?? { id: exam.id, title: exam.title, month: exam.month } : null}
              onPick={(id) => nav({ exam: id, view: current === 'prep' || !NAV.find((n) => n.id === current)?.needsExam ? 'results' : current })}
              onPrepAll={() => nav({ view: 'prep' })}
              onFormulas={() => nav({ view: 'f67' })}
              placeholder={current === 'prep' ? 'Дайындық · жиынтық' : undefined}
            />
            <button disabled={!group} onClick={() => setNewOpen(true)} className="ml-auto flex shrink-0 items-center gap-1 rounded-xl border px-3 py-2 text-sm font-semibold disabled:opacity-40" style={{ borderColor: BRAND.line }} title="Жаңа айлық БТС ашу">
              <Plus size={16} /> <span className="hidden sm:inline">Жаңа БТС</span>
            </button>
          </div>
        </header>

        <main className="px-3 pb-28 pt-4 md:px-5 md:py-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 md:mb-6">
            <div className="min-w-0">
              <h1 className="text-[26px] leading-tight md:text-[34px]">{title}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" style={{ color: BRAND.muted }}>
                <span>{current === 'groups' ? `${data.groups.length} топ` : `${group?.name ?? ''} · ${data.students.length} оқушы`}</span>
                {examView && exam && (
                  <span className="rounded-full px-2 py-0.5 text-xs font-semibold" style={exam.practice ? { background: '#ECFDF5', color: '#047857' } : exam.published ? { background: '#DCFCE7', color: '#15803D' } : { background: '#FEF3C7', color: '#B45309' }}>
                    {exam.practice ? 'Дайындық · оқушы бірден көреді' : exam.published ? 'Оқушыларға жарияланған' : 'Оқушыларға әлі жарияланбаған'}
                  </span>
                )}
              </div>
            </div>
            {examView && exam && (
              <div className="flex shrink-0 items-center gap-2">
                {!exam.practice && (
                  <button
                    disabled={busy}
                    onClick={() => {
                      const msg = exam.published
                        ? 'Нәтижені оқушылардан жасырасыз ба? Олар балын, жауаптарын және рейтингті көрмейді.'
                        : 'Нәтижені оқушыларға жариялайсыз ба? Олар балын, дұрыс/қате жауаптарын және рейтингті көреді.'
                      if (!confirm(msg)) return
                      save({ ...exam, published: !exam.published }, exam.published ? 'Жариялау тоқтатылды' : 'Нәтиже жарияланды')
                    }}
                    className="whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition hover:opacity-85 disabled:opacity-50"
                    style={exam.published ? { background: '#fff', color: BRAND.text, border: `1px solid ${BRAND.line}` } : { background: BRAND.green, color: '#fff' }}
                  >
                    {exam.published ? 'Жасыру' : 'Жариялау'}
                  </button>
                )}
                <ReportsMenu exam={exam} />
              </div>
            )}
          </div>

          {!group && <Empty text="Әзірге топ жоқ." action="Топ қосу" onAction={() => setGroupModal('new')} />}

          {group && current === 'rating' && (
            <div className="space-y-4">
              {seasonFor(group.id, group.name) && <ExamCountdown cfg={seasonFor(group.id, group.name)!} />}
              {data.season ? (
                <>
                  <p className="text-sm" style={{ color: BRAND.muted }}>
                    Айлар бойынша жалпы балл және топтағы орын (#). Жарияланбаған айлар оқушыларға әлі көрінбейді — «Сынақты басқару» бөлімінен жариялайсыз.
                  </p>
                  <SeasonMatrix season={data.season} admin />
                  {grantGroup(group.id) && <GrantTable season={data.season} />}
                </>
              ) : (
                <Empty text="Бұл топта әзірге нәтиже жоқ." />
              )}
            </div>
          )}

          {current === 'plans' && <StaffPlanner />}
          {current === 'f67' && <Formulas67 />}
          {current === 'prep' && (
            <button onClick={() => nav({ view: 'f67' })} className="mb-4 flex w-full items-center gap-4 rounded-2xl bg-gradient-to-br from-indigo-700 via-blue-700 to-sky-500 p-4 text-left text-white shadow">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/15 text-3xl font-black ring-1 ring-white/30">67</span>
              <span><span className="block text-lg font-extrabold">67 формула</span><span className="block text-sm text-blue-50/90">НЗМ, БИЛ, РФМШ · ашу және PDF жасау</span></span>
            </button>
          )}
          {group && current === 'prep' && <PrepResults group={group.id} onOpenExam={(id) => nav({ exam: id, view: 'results' })} />}
          {group && current === 'prep' && isNishG(group.id, group.name) && <NisEnglishResults group={group.id} />}
          {current === 'english' && (group ? <EnglishResults group={group.id} /> : <p className="text-sm text-slate-500">Жоғарыдан топ таңдаңыз.</p>)}
          {current === 'vocab' && <VocabResults groupId={group?.id} onGroup={(id) => nav({ group: id, view: 'vocab' })} />}

          {group && !exam && current !== 'students' && current !== 'groups' && current !== 'rating' && current !== 'english' && current !== 'vocab' && current !== 'plans' && current !== 'f67' && current !== 'prep' && (
            <Empty text="Бұл топта әзірге сынақ жоқ. Жоғарыдан айды таңдап, «Ай ашу» басыңыз." />
          )}

          {group && exam && draft && rk && current !== 'english' && current !== 'vocab' && current !== 'plans' && current !== 'f67' && current !== 'prep' && (
            <>
              {current === 'overview' && seasonFor(group.id, group.name) && <div className="mb-5"><ExamCountdown cfg={seasonFor(group.id, group.name)!} compact /></div>}
              {current === 'overview' && <WeekSummary group={group.id} />}
              {current === 'overview' && <Dashboard data={data} exam={exam} onOpenStudent={setProfile} />}
              {current === 'results' && <Results data={data} exam={exam} onOpen={setProfile} onRefresh={async () => { await refresh(); flash('Нәтижелер жаңартылды') }} at={at} />}
              {current === 'key' && <KeyEditor draft={draft} setDraft={setDraft} />}
              {current === 'questions' && <QuestionsEditor draft={draft} setDraft={setDraft} flash={flash} />}
              {current === 'settings' && (
                <Settings exam={exam} draft={draft} setDraft={setDraft} hasSubs={data.submissions.length > 0} onInstant={(e, note) => save(e, note)} busy={busy} />
              )}
              {current === 'settings' && (
                <div className="mt-6 rounded-2xl border bg-white p-4" style={{ borderColor: BRAND.line }}>
                  <h3 className="font-bold">Басқа топқа көшіру</h3>
                  <p className="mt-1 text-sm" style={{ color: BRAND.muted }}>«{exam.title}» сынағының пәндері, сұрақтары мен кілті таңдалған топқа көшіріледі. Нәтижелер көшірілмейді.</p>
                  <select
                    defaultValue=""
                    disabled={busy}
                    onChange={async (ev) => {
                      const to = ev.target.value
                      ev.target.value = ''
                      const g = data.groups.find((x) => x.id === to)
                      if (!g || !confirm(`«${exam.title}» сынағын «${g.name}» тобына көшіру керек пе?`)) return
                      setBusy(true)
                      try {
                        const j = await post<{ id: string }>({ action: 'copy-exam', exam: exam.id, to_group: to })
                        flash('Көшірілді')
                        nav({ group: to, exam: j.id, view: 'settings' })
                      } catch (err: any) {
                        flash(err.message)
                      } finally {
                        setBusy(false)
                      }
                    }}
                    className="mt-3 rounded-lg border px-3 py-2 text-sm"
                    style={{ borderColor: BRAND.line }}
                  >
                    <option value="">Топты таңдаңыз…</option>
                    {data.groups.filter((g) => g.id !== group.id).map((g) => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>
              )}
              {current === 'settings' && <WeeklyImport groupName={group.name} run={(p) => post({ group: group.id, ...p }).then(async (j: any) => { await refresh(); return j })} />}
              {current === 'settings' && <ExamImport draft={draft} setDraft={setDraft} flash={flash} subs={data.submissions.length} />}
              {current === 'settings' && data.submissions.length > 0 && (
                <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4">
                  <h3 className="font-bold text-red-700">Қауіпті аймақ</h3>
                  <p className="mt-1 text-sm text-slate-600">«{group.name} · {exam.title}»: барлық оқушының жауап парағы ({data.submissions.length}) мен нәтижесі өшіріледі. Сұрақтар мен кілт сақталады. Қайтару мүмкін емес.</p>
                  <button
                    disabled={busy}
                    onClick={async () => {
                      if (!confirm(`«${group.name} · ${exam.title}» сынағының ${data.submissions.length} жауап парағы біржола өшіріледі. Қайтару мүмкін емес. Жалғастырасыз ба?`)) return
                      if (!confirm('Соңғы растау: барлық нәтиже өшсін бе?')) return
                      const j = await post<{ removed: number }>({ action: 'clear-exam-results', exam: exam.id, confirm: true })
                      await refresh()
                      flash(`${j.removed} жауап парағы өшірілді`)
                    }}
                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    Барлық нәтижені өшіру
                  </button>
                </div>
              )}
            </>
          )}

          {group && current === 'students' && <StudentsTab group={group} students={data.students} reload={load} flash={flash} />}

          {current === 'groups' && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.groups.map((g) => (
                <div key={g.id} className="rounded-2xl border bg-white p-5" style={{ borderColor: g.id === group?.id ? BRAND.blue : BRAND.line }}>
                  <div className="font-display text-lg font-semibold tracking-tight">{g.name}</div>
                  <ol className="mt-3 space-y-1 text-sm" style={{ color: BRAND.muted }}>
                    {g.subjects.map((s, i) => (
                      <li key={s.id}>{i + 1}. {s.name} <span className="text-xs">· {s.questions} сұрақ · {s.max} балл</span></li>
                    ))}
                  </ol>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => nav({ group: g.id, view: 'overview' })} className="rounded-lg px-3 py-1.5 text-sm font-semibold text-white" style={{ background: BRAND.ink }}>Ашу</button>
                    <button onClick={() => setGroupModal(g)} className="rounded-lg border px-3 py-1.5 text-sm" style={{ borderColor: BRAND.line }}>Баптау</button>
                  </div>
                </div>
              ))}
              <button onClick={() => setGroupModal('new')} className="flex min-h-[10rem] items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-sm font-semibold" style={{ borderColor: BRAND.line, color: BRAND.muted }}>
                <Plus size={16} /> Топ қосу
              </button>
            </div>
          )}

          {dirty && (current === 'key' || current === 'questions' || current === 'settings') && exam && (
            <div className="sticky bottom-20 z-30 mt-6 flex md:bottom-4 items-center justify-end gap-3 rounded-xl border bg-white p-3 shadow-lg" style={{ borderColor: BRAND.line }}>
              <span className="text-sm" style={{ color: BRAND.muted }}>Сақталмаған өзгерістер бар</span>
              <button onClick={() => setDraft(structuredClone(exam))} className="rounded-lg px-3 py-2 text-sm">Болдырмау</button>
              <button disabled={busy} onClick={() => save(draft!)} className="rounded-lg px-4 py-2 text-sm font-semibold text-white" style={{ background: BRAND.blue }}>
                Сақтау
              </button>
            </div>
          )}
        </main>
      </div>

      {profile && exam && rk && (
        <StudentProfile
          student={data.students.find((s) => s.full_name === profile)}
          exam={exam}
          subs={data.submissions.filter((s) => s.student_name === profile)}
          history={data.histories?.[profile] ?? []}
          place={rk.place[profile] ?? null}
          of={rk.of}
          onClose={() => setProfile(null)}
          onDelete={async (id) => {
            await post({ action: 'delete-submission', id })
            await refresh()
            flash('Парақ өшірілді')
          }}
          onSave={async (subject, answers) => {
            await post({ action: 'set-submission', exam: exam.id, student: profile, subject, answers })
            await refresh()
            flash('Жауап парағы сақталды, нәтиже жаңарды')
          }}
        />
      )}

      {/* Телефон: төменгі навигация */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" style={{ borderColor: BRAND.line }} aria-label="Бөлімдер">
        <div className="grid grid-cols-5">
          {MOBILE_MAIN.map((id) => {
            const n = NAV.find((x) => x.id === id)!
            const Icon = n.icon
            const disabled = n.needsExam && !exam
            const on = current === id
            return (
              <button key={id} disabled={disabled} onClick={() => nav({ view: id })} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold disabled:opacity-35" style={{ color: on ? BRAND.blue : BRAND.muted }} aria-current={on ? 'page' : undefined}>
                <Icon size={21} strokeWidth={on ? 2.4 : 2} />
                {n.id === 'overview' ? 'Шолу' : n.id === 'results' ? 'Нәтиже' : n.label}
              </button>
            )
          })}
          <button onClick={() => setMore(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold" style={{ color: !MOBILE_MAIN.includes(current) ? BRAND.blue : BRAND.muted }}>
            <MoreHorizontal size={21} />
            Тағы
          </button>
        </div>
      </nav>

      {more && (
        <Sheet title="Бөлімдер" onClose={() => setMore(false)}>
          <div className="grid min-h-0 grid-cols-2 gap-2 overflow-y-auto p-4">
            {navItems.filter((n) => !MOBILE_MAIN.includes(n.id)).map(({ id, label, icon: Icon, needsExam }) => {
              const on = current === id
              return (
                <button key={id} disabled={needsExam && !exam} onClick={() => { setMore(false); nav({ view: id }) }}
                  className="flex min-h-[64px] items-center gap-2.5 rounded-2xl border px-3 py-3 text-left text-sm font-semibold disabled:opacity-35"
                  style={on ? { background: BRAND.ink, color: '#fff', borderColor: BRAND.ink } : { borderColor: BRAND.line }}>
                  <Icon size={20} className="shrink-0" /> {label}
                </button>
              )
            })}
            <a href="/admin" className="col-span-2 mt-1 rounded-2xl px-3 py-3 text-center text-sm" style={{ color: BRAND.muted }}>← Негізгі админ</a>
          </div>
        </Sheet>
      )}

      {newOpen && group && (
        <Sheet title="Жаңа айлық БТС" onClose={() => setNewOpen(false)}>
          <div className="space-y-3 p-5">
            <p className="text-sm" style={{ color: BRAND.muted }}>«{group.name}» тобына жаңа ай ашылады. Сұрақтар мен кілтті кейін «Сынақты басқару» бөлімінде енгізесіз.</p>
            <input type="month" value={newMonth} onChange={(e) => setNewMonth(e.target.value)} className="w-full rounded-xl border bg-white px-3 py-2.5" style={{ borderColor: BRAND.line }} aria-label="Ай" />
            <button disabled={busy} onClick={createMonth} className="w-full rounded-xl py-3 font-semibold text-white disabled:opacity-50" style={{ background: BRAND.ink }}>Ай ашу</button>
          </div>
        </Sheet>
      )}

      {groupModal && (
        <GroupModal
          group={groupModal === 'new' ? null : groupModal}
          onClose={() => setGroupModal(null)}
          onSaved={async (id, note) => {
            setGroupModal(null)
            flash(note)
            if (id && id !== group?.id) nav({ group: id, view: 'students' })
            else await load()
          }}
        />
      )}

      {msg && <div className="fixed bottom-24 left-1/2 md:bottom-6 z-50 -translate-x-1/2 rounded-lg px-4 py-2 text-sm text-white" style={{ background: BRAND.ink }} role="status">{msg}</div>}
    </div>
  )
}

// «Есептер» мәзірі: сырт жерді басса жабылады
function ReportsMenu({ exam }: { exam: Exam }) {
  const [open, setOpen] = useState(false)
  const items = [
    { href: `/admin/bilim-test/report?group=${exam.group_id}&exam=${exam.id}`, label: 'Топтың PDF есебі', hint: 'Барлық оқушы бір файлда' },
    ...(!exam.practice && !exam.standalone ? [{ href: `/admin/bilim-test/month?month=${exam.month}`, label: 'Айдың барлық топтары', hint: 'PDF / Excel' }] : []),
    { href: '/admin/bilim-test/formulas', label: '67 формула PDF', hint: 'Суретті, тек әкімшіге' },
    ...(!exam.practice ? [{ href: `/admin/bilim-test/certificates?exam=${exam.id}`, label: 'Мадақтамалар', hint: 'Үздіктерге' }] : []),
  ]
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border bg-white px-3.5 py-2 text-sm font-semibold" style={{ borderColor: BRAND.line }} aria-expanded={open}>
        <FileText size={16} /> Есептер <ChevronDown size={15} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-40 mt-1.5 w-64 overflow-hidden rounded-2xl border bg-white shadow-xl" style={{ borderColor: BRAND.line }}>
            {items.map((it, i) => (
              <a key={it.href} href={it.href} className={`block px-4 py-3 hover:bg-slate-50 ${i ? 'border-t' : ''}`} style={{ borderColor: BRAND.line }}>
                <span className="block text-sm font-semibold">{it.label}</span>
                <span className="block text-xs" style={{ color: BRAND.muted }}>{it.hint}</span>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function Empty({ text, action, onAction }: { text: string; action?: string; onAction?: () => void }) {
  return (
    <div className="rounded-2xl border-2 border-dashed bg-white p-10 text-center" style={{ borderColor: BRAND.line }}>
      <p style={{ color: BRAND.muted }}>{text}</p>
      {action && <button onClick={onAction} className="mt-4 rounded-lg px-4 py-2 text-sm font-semibold text-white" style={{ background: BRAND.ink }}>{action}</button>}
    </div>
  )
}

export default function Page() {
  return (
    <>
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    </>
  )
}

// 67 формула: оқушыдағыдай толық бет + PDF жүктеу түймесі (әкімшіге)
function Formulas67() {
  return (
    <div>
      <a href="/admin/bilim-test?view=prep" className="mb-3 block text-sm font-semibold text-blue-600">← Дайындық нұсқалары</a>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4" style={{ borderColor: BRAND.line }}>
        <div>
          <div className="text-lg font-extrabold">Математика 67 формула</div>
          <div className="text-sm" style={{ color: BRAND.muted }}>Оқушының «Дайындық» бөліміндегі бет. НЗМ, БИЛ, РФМШ үшін ортақ.</div>
        </div>
        <F67PdfButton />
      </div>
      <MathFormulas />
    </div>
  )
}
