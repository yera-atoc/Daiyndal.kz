'use client'

import { useState } from 'react'
import { renderMath } from '@/components/bilim/MathText'
import { LIFEHACKS, PREP_KINDS, QUANT_GUIDE, topicsFor, type PrepKind } from '@/lib/prepTopics'

type PSubject = { id: string; name: string; questions: number; max: number; score: number | null; correct: number | null }
type P = { id: string; title: string; subjects: PSubject[] }

// НЗМ дайындық бөлімі (Математика / Сандық сипаттама / …): нұсқалар + тақырыптардың түсіндірмесі
export default function PrepSection({ kind, practice, onPractice }: { kind: PrepKind; practice: P[]; onPractice: (examId: string, subjectId: string) => void }) {
  const label = PREP_KINDS.find((k) => k.kind === kind)?.label ?? ''
  const topics = topicsFor(kind)
  const [open, setOpen] = useState<string | null>(null)
  const rows = practice.flatMap((e) => e.subjects.map((s) => ({ e, s })))
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{label}</h1>
        <p className="mt-1 text-sm text-slate-500">НЗМ форматындағы {practice.length} нұсқа. Тапсырған соң бірден тексеріледі: қатесін, дұрыс жауабын және тақырыптың түсіндірмесін көресің. Қайта тапсыруға болады.</p>
      </div>

      {kind === 'quant' && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm">
          <div className="mb-1.5 font-bold text-blue-900">Сандық сипаттама қалай шығарылады</div>
          <ul className="list-disc space-y-1 pl-5 text-slate-700">{QUANT_GUIDE.map((g) => <li key={g}>{g}</li>)}</ul>
        </div>
      )}

      <section>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Нұсқалар</h2>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {rows.map(({ e, s }, i) => {
            const p = s.score !== null ? s.score / s.max : 0
            return (
              <button key={e.id + s.id} onClick={() => onPractice(e.id, s.id)} className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50 ${i ? 'border-t border-slate-100' : ''}`}>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{e.title}</div>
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
                  <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">Қарау</span>
                ) : (
                  <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Бастау →</span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {LIFEHACKS[kind]?.length > 0 && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <h2 className="mb-2 font-bold text-emerald-900">⚡ Тестте балл жинау лайфхактары</h2>
          <ul className="space-y-1.5 text-[15px] text-slate-700">
            {LIFEHACKS[kind].map((l) => <li key={l} className="flex gap-2"><span className="text-emerald-600">✓</span><span>{renderMath(l)}</span></li>)}
          </ul>
        </section>
      )}

      {topics.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">{['kazakh', 'russian', 'english'].includes(kind) ? 'Мәтінмен жұмыс дағдылары' : 'Тақырыптар · формулалар мен ережелер'} · {topics.length}</h2>
          <div className="space-y-2">
            {topics.map(([t, n], i) => {
              const on = open === t
              return (
                <div key={t} className={`overflow-hidden rounded-2xl border bg-white ${on ? 'border-blue-200' : 'border-slate-200'}`}>
                  <button onClick={() => setOpen(on ? null : t)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${on ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{i + 1}</span>
                    <span className="flex-1 font-semibold">{t}</span>
                    <span className="text-slate-400">{on ? '−' : '+'}</span>
                  </button>
                  {on && (
                    <div className="space-y-2 border-t border-slate-100 px-4 pb-4 pt-3 text-[15px]">
                      <p className="leading-relaxed text-slate-700">{n.about}</p>
                      <p className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm font-semibold text-slate-900">{renderMath(n.rule)}</p>
                      <p className="text-slate-600"><b>Мысал:</b> {renderMath(n.ex)}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
