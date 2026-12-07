'use client'

import ReadingCourse from '@/components/ielts/ReadingCourse'
import { useMemo, useState } from 'react'
import { lessonsFor, type Lesson } from '@/lib/lessons'
import { IRREGULAR_HTML, IRREGULAR_VERBS } from '@/lib/lessonIrregular'
import { fileSrc } from '@/lib/fileUrl'
import VocabGame from './VocabGame'

type Mat = { id: string; title: string; description: string | null; url: string | null; subject: string; created_at: string }

type Subj = { id: string; name: string; questions: number; options: number; minutes?: number; open: boolean; done: boolean }
type Exam = { id: string; title: string; subjects: Subj[] }

const GROUPS: Record<string, string> = {
  AAA: 'AAA — все три формы одинаковые',
  ABA: 'ABA / AAB — совпадают 1-я и 3-я (или 1-я и 2-я)',
  ABB: 'ABB — 2-я и 3-я формы одинаковые',
  ABC: 'ABC — все три формы разные',
}

export default function Lessons({
  groupName,
  materials = [],
  open,
  onOpen,
}: {
  groupName: string
  materials?: Mat[]
  open: Exam[]
  onOpen: (examId: string, s: Subj) => void
}) {
  const list = lessonsFor(groupName)
  const [cur, setCur] = useState<Lesson | null>(null)
  if (cur) return <LessonView l={cur} open={open} onOpen={onOpen} onBack={() => { setCur(null); window.scrollTo({ top: 0 }) }} />
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-3 text-xl font-bold">Сабақтар</h1>
      {materials.length > 0 && (
        <div className="mb-5">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-500">Мұғалімнен материалдар</h2>
          <div className="space-y-2">
            {materials.map((m) => (
              <div key={m.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold">📎 {m.title}</div>
                    {m.description && <p className="mt-0.5 whitespace-pre-line text-sm text-slate-600">{m.description}</p>}
                    <div className="mt-1 text-xs text-slate-400">{new Date(m.created_at).toLocaleDateString('ru-RU')}</div>
                  </div>
                  {m.url && (
                    <a href={fileSrc(m.url) ?? undefined} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">
                      Ашу →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {list.length > 0 && materials.length > 0 && <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-500">Сабақтар</h2>}
      <div className="space-y-2.5">
        {list.map((l) => {
          const ts = (l.tests ?? []).map((x) => open.find((e) => e.id.endsWith(x.suffix))).filter(Boolean) as Exam[]
          const doneN = ts.filter((t) => t.subjects.every((s) => s.done)).length
          return (
            <button
              key={l.id}
              onClick={() => { setCur(l); window.scrollTo({ top: 0 }) }}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-white p-4 text-left shadow-sm active:scale-[.99]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold">{l.kind === 'game' ? '🎮' : l.kind === 'ielts-reading' ? '📖' : '📘'} {l.title}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">{l.level}</span>
                </div>
                <div className="mt-0.5 text-sm text-slate-500">{l.subtitle}</div>
                {ts.length > 0 && <div className={`mt-1 text-xs font-semibold ${doneN === ts.length ? 'text-emerald-700' : 'text-blue-700'}`}>Тапсырмалар: {doneN} / {ts.length} орындалды{doneN === ts.length ? ' ✓' : ''}</div>}
              </div>
              <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Ашу →</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function LessonView({ l, open, onOpen, onBack }: { l: Lesson; open: Exam[]; onOpen: (examId: string, s: Subj) => void; onBack: () => void }) {
  const tests = (l.tests ?? []).map((x) => ({ ...x, e: open.find((e) => e.id.endsWith(x.suffix)) })).filter((x) => x.e && x.e.subjects[0]) as { suffix: string; label: string; e: Exam }[]
  if (l.kind === 'ielts-reading')
    return (
      <div className="mx-auto max-w-2xl">
        <button onClick={onBack} className="mb-3 text-sm font-semibold text-blue-600">← Сабақтар</button>
        <ReadingCourse />
      </div>
    )
  if (l.kind === 'game')
    return (
      <div className="mx-auto max-w-xl">
        <button onClick={onBack} className="mb-1 text-sm font-semibold text-blue-600">← Сабақтар</button>
        <h1 className="text-2xl font-extrabold text-blue-600">🎮 {l.title}</h1>
        <p className="text-sm text-slate-500">Тарауды таңда · 4 ойын · 3 жұлдыз жина!</p>
        <VocabGame />
      </div>
    )
  return (
    <div className="mx-auto max-w-2xl">
      <button onClick={onBack} className="mb-3 text-sm font-semibold text-blue-600">← Сабақтар</button>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-500">Сабақ · {l.level}</div>
        <h1 className="mt-1 text-2xl font-extrabold text-blue-600">{l.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{l.subtitle}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="#list" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700">Список глаголов ↓</a>
          {tests.length > 0 && <a href="#test" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700">Задания ↓</a>}
        </div>
        {l.kind === 'irregular' && <div className="lesson-body mt-4" dangerouslySetInnerHTML={{ __html: IRREGULAR_HTML }} />}
      </div>
      {l.kind === 'irregular' && <VerbList />}
      {tests.length > 0 && (
        <div id="test" className="mt-5 rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
          <div className="text-sm font-bold uppercase tracking-wider text-blue-700">Проверь себя</div>
          <div className="mt-2 space-y-2.5">
            {tests.map(({ suffix, label, e }, i) => {
              const subj = e.subjects[0]
              const can = subj.open && !subj.done
              return (
                <button
                  key={suffix}
                  disabled={!can}
                  onClick={() => onOpen(e.id, subj)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left ${can ? 'border-blue-200 bg-white shadow-sm active:scale-[.99]' : 'border-slate-200 bg-slate-100/60'}`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Задание {i + 1}</div>
                    <div className="text-lg font-semibold">{label}</div>
                    <div className="text-sm text-slate-500">{subj.questions} сұрақ{subj.minutes ? ` · ⏱ ${subj.minutes} мин` : ''}</div>
                  </div>
                  {subj.done ? (
                    <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">Тапсырылды ✓</span>
                  ) : subj.open ? (
                    <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Бастау →</span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-slate-200 px-3 py-1 text-sm text-slate-500">Жабық</span>
                  )}
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-sm text-slate-600">Нәтижелері «Нәтижелерім» бөлімінде.</p>
        </div>
      )}
    </div>
  )
}

function VerbList() {
  const [q, setQ] = useState('')
  const [hide, setHide] = useState(false)
  const [shown, setShown] = useState<Record<string, boolean>>({})
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    return IRREGULAR_VERBS.map((v, i) => ({ v, n: i + 1 })).filter(({ v }) => !s || v.slice(0, 5).some((x) => x.toLowerCase().includes(s)))
  }, [q])
  let cur = ''
  return (
    <div id="list" className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold">Список неправильных глаголов · 100</h2>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск: go, ушу, бару…" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button onClick={() => { setHide(!hide); setShown({}) }} className={`rounded-lg px-3 py-2 text-sm font-semibold ${hide ? 'bg-blue-600 text-white' : 'border border-slate-300 text-slate-700'}`}>
          {hide ? 'Показать всё' : 'Проверь себя: скрыть V2/V3'}
        </button>
      </div>
      {hide && <p className="mt-2 text-xs text-slate-500">Вспомни формы и нажми на строку, чтобы проверить.</p>}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-slate-900 text-left text-[11px] uppercase tracking-wider text-slate-500">
              <th className="py-1.5 pr-2">№</th><th className="pr-2">V1</th><th className="pr-2">V2</th><th className="pr-2">V3</th><th className="pr-2">Русский</th><th>Қазақша</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ v, n }) => {
              const head = !q && v[5] !== cur ? ((cur = v[5]), true) : false
              const open = !hide || shown[v[0]]
              return [
                head ? (
                  <tr key={'g' + v[5]}><td colSpan={6} className="bg-slate-900 px-2 py-1.5 text-xs font-bold tracking-wide text-white">{GROUPS[v[5]]}</td></tr>
                ) : null,
                <tr key={v[0]} onClick={() => hide && setShown((s) => ({ ...s, [v[0]]: !s[v[0]] }))} className={`border-b border-slate-100 ${hide ? 'cursor-pointer' : ''} ${n % 2 ? '' : 'bg-slate-50'}`}>
                  <td className="py-1.5 pr-2 text-xs text-slate-400">{n}</td>
                  <td className="pr-2 font-bold">{v[0]}</td>
                  <td className="pr-2 font-bold">{open ? v[1] : <span className="whitespace-nowrap text-slate-300">•••</span>}</td>
                  <td className="pr-2 font-bold">{open ? v[2] : <span className="whitespace-nowrap text-slate-300">•••</span>}</td>
                  <td className="pr-2 text-slate-600">{v[3]}</td>
                  <td className="text-slate-600">{v[4]}</td>
                </tr>,
              ]
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-4 text-center text-sm text-slate-500">Ничего не найдено</p>}
      </div>
    </div>
  )
}
