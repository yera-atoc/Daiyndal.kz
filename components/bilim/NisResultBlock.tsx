'use client'

// НЗМ сынағының нәтижесі NIS «жеке есебі» форматында — сайттың өзінде (оқушы кабинеті мен админка).
// Әр пән: балл, деңгей, қайталау тақырыптары; әр сұрақ: тақырыбы, нәтижесі (дұрыс/қате/бос) және жұмсалған уақыты.
import { useState } from 'react'
import { gradeSubject, qTopic, topicStats, weakTopics, type Exam, type Submission } from '@/lib/bilimTest'
import { level, mmss } from './NisReport'

const NAMES: Record<string, string> = {
  math: 'Математика',
  quant: 'Сандық сипаттамалар',
  science: 'Жаратылыстану',
  kazakh: 'Қазақ тілі',
  russian: 'Орыс тілі',
  english: 'Ағылшын тілі',
}
const FAST = 20 // секунд: бұдан жылдам жауап — болжап белгілеуге ұқсайды

/** НЗМ (NIS) форматындағы сынақ па: математика, сандық сипаттама және жаратылыстану бар */
export const isNisExam = (exam: Pick<Exam, 'subjects'>) => ['math', 'quant', 'science'].every((id) => exam.subjects.some((s) => s.id === id))

export default function NisResultBlock({ exam, subs, cohort }: { exam: Exam; subs: Submission[]; cohort?: { min: number; max: number } | null }) {
  const rows = exam.subjects.map((s) => {
    const sub = subs.find((x) => x.subject === s.id)
    const g = sub ? gradeSubject(s, exam.answer_key[s.id], sub.answers) : null
    const score = g?.score ?? 0
    return { s, sub, g, score, pct: s.max ? Math.round((score / s.max) * 100) : 0 }
  })
  const done = rows.filter((r) => r.sub)
  const [open, setOpen] = useState<string | null>(() => [...done].filter((r) => !r.s.manual).sort((a, b) => a.pct - b.pct)[0]?.s.id ?? null)
  if (!done.length) return null
  const total = done.reduce((a, r) => a + r.score, 0)
  const max = rows.reduce((a, r) => a + r.s.max, 0)
  const tp = max ? Math.round((total / max) * 100) : 0
  const pos = (v: number) => `${Math.max(0, Math.min(100, (v / (max || 1)) * 100))}%`

  return (
    <section className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-4 text-white">
        <div className="text-[11px] font-bold uppercase tracking-wider text-blue-100">NIS форматындағы талдау</div>
        <div className="mt-1 flex items-end gap-2">
          <span className="text-4xl font-extrabold leading-none">{total}</span>
          <span className="pb-0.5 text-blue-100">/ {max} балл · {tp}%</span>
        </div>
        {cohort && cohort.max > 0 && (
          <div className="mt-5 pb-5">
            <div className="relative h-1.5 rounded-full bg-white/30">
              <div className="absolute inset-y-0 rounded-full bg-white/60" style={{ left: pos(cohort.min), right: `calc(100% - ${pos(cohort.max)})` }} />
              <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-700 bg-white" style={{ left: pos(total) }} />
              <span className="absolute top-3 -translate-x-1/2 whitespace-nowrap text-[11px] text-blue-100" style={{ left: pos(cohort.min) }}>мин {cohort.min}</span>
              <span className="absolute top-3 -translate-x-1/2 whitespace-nowrap text-[11px] text-blue-100" style={{ left: pos(cohort.max) }}>макс {cohort.max}</span>
            </div>
          </div>
        )}
        <p className="mt-1 text-xs text-blue-100">{cohort && cohort.max > 0 ? 'Топтағы ең төмен және ең жоғары баллмен салыстыру.' : ''}</p>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 border-b border-slate-100 px-4 py-2.5 text-[11px] text-slate-500">
        {[['Жақсы 90–100%', '#16A34A'], ['Жеткілікті 70–89%', '#2563EB'], ['Орташа 50–69%', '#CA8A04'], ['Назар аудару қажет 0–49%', '#C2410C']].map(([t, c]) => (
          <span key={t} className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full" style={{ background: c }} />{t}</span>
        ))}
      </div>

      <div className="divide-y divide-slate-100">
        {rows.map(({ s, sub, g, score, pct }) => {
          const lv = level(pct)
          const isOpen = open === s.id && !!sub && !s.manual
          const key = exam.answer_key[s.id] ?? []
          const qs = exam.questions?.[s.id] ?? []
          const stats = sub ? topicStats(s, key, sub.answers, qs) : []
          const weak = weakTopics(stats)
          const times = sub?.times && sub.times.length === s.questions ? sub.times : null
          const spent = times ? times.reduce((a, x) => a + x, 0) : 0
          const top = times ? Math.max(60, ...times) : 60
          const fast = times ? times.filter((t, i) => t > 0 && t < FAST && sub!.answers[i]).length : 0
          return (
            <div key={s.id}>
              <button onClick={() => setOpen(isOpen ? null : s.id)} disabled={!sub || s.manual} className={`flex w-full items-center gap-3 px-4 py-3 text-left ${sub ? '' : 'disabled:opacity-60'}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{NAMES[s.id] ?? s.name}</span>
                    {sub && <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ color: lv.c, background: lv.bg }}>{lv.name}</span>}
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${sub ? pct : 0}%`, background: lv.c }} />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold leading-none" style={{ color: sub ? lv.c : '#94A3B8' }}>{sub ? `${pct}%` : '—'}</div>
                  <div className="text-[11px] text-slate-500">{sub ? `${score} / ${s.max}` : 'тапсырмаған'}</div>
                </div>
                {sub && !s.manual && <span className={`text-slate-400 transition ${isOpen ? 'rotate-90' : ''}`}>›</span>}
              </button>

              {isOpen && sub && (
                <div className="space-y-4 bg-slate-50/60 px-4 pb-4 pt-1">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl bg-white p-2"><div className="text-lg font-bold text-emerald-600">{g?.correct ?? 0}</div>дұрыс</div>
                    <div className="rounded-xl bg-white p-2"><div className="text-lg font-bold text-red-600">{g?.wrong.length ?? 0}</div>қате</div>
                    <div className="rounded-xl bg-white p-2"><div className="text-lg font-bold text-amber-500">{g?.blank.length ?? 0}</div>бос</div>
                  </div>

                  {s.id === 'quant' ? (
                    <p className="rounded-xl bg-white p-3 text-xs text-slate-500">«Сандық сипаттамалар» логикалық және аналитикалық ойлауды бағалайды: сандармен жұмыс, шамаларды салыстыру, деректерден қорытынды жасау. NIS бұл бөлімге тақырып бойынша кері байланыс бермейді.</p>
                  ) : weak.length > 0 ? (
                    <div className="rounded-xl bg-white p-3">
                      <div className="text-sm font-semibold">Қайталау ұсынылатын тақырыптар / дағдылар</div>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        {stats.filter((t) => weak.includes(t.topic)).sort((a, b) => a.correct / a.total - b.correct / b.total).map((t) => (
                          <li key={t.topic} className="flex items-start justify-between gap-3">
                            <span>• {t.topic}<span className="block pl-3 text-[11px] text-slate-400">қате/бос: {t.wrong.join(', ')}-сұрақ</span></span>
                            <span className="shrink-0 font-semibold tabular-nums text-slate-600">{t.correct}/{t.total}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : stats.length > 0 ? (
                    <p className="rounded-xl bg-white p-3 text-sm text-emerald-700">Барлық тақырып 70%-дан жоғары орындалған.</p>
                  ) : null}

                  <div className="rounded-xl bg-white p-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold">Әр сұрақ: нәтиже және уақыт</span>
                      {times && <span className="text-xs text-slate-500">Барлығы <b className="text-slate-700">{mmss(spent)}</b>{s.minutes ? ` / ${s.minutes} мин` : ''} · орташа <b className="text-slate-700">{mmss(spent / s.questions)}</b></span>}
                    </div>
                    <div className="mt-1 flex gap-3 text-[10px] text-slate-500">
                      <span className="flex items-center gap-1"><i className="inline-block h-2 w-3 rounded-sm bg-emerald-500" />дұрыс</span>
                      <span className="flex items-center gap-1"><i className="inline-block h-2 w-3 rounded-sm bg-red-500" />қате</span>
                      <span className="flex items-center gap-1"><i className="inline-block h-2 w-3 rounded-sm bg-amber-400" />бос</span>
                    </div>
                    <div className="mt-2 space-y-1">
                      {Array.from({ length: s.questions }, (_, i) => {
                        const a = sub.answers[i]
                        const st = !key[i] ? 'none' : !a ? 'blank' : a === key[i] ? 'ok' : 'bad'
                        const c = st === 'ok' ? 'bg-emerald-500' : st === 'bad' ? 'bg-red-500' : st === 'blank' ? 'bg-amber-400' : 'bg-slate-300'
                        const t = times?.[i] ?? 0
                        const topic = s.id === 'quant' ? '' : qTopic(qs[i])
                        return (
                          <div key={i} className="grid grid-cols-[2rem_minmax(0,1fr)_2.6rem] items-center gap-2 text-xs">
                            <span className="font-semibold tabular-nums text-slate-500">№{i + 1}</span>
                            <div className="min-w-0">
                              {times ? (
                                <div className="h-2.5 rounded-full bg-slate-100"><div className={`h-full rounded-full ${c}`} style={{ width: `${Math.max(3, (t / top) * 100)}%` }} /></div>
                              ) : (
                                <div className={`h-2.5 w-full rounded-full ${c}`} />
                              )}
                              {(topic || st === 'bad') && (
                                <div className="mt-0.5 truncate text-[10px] text-slate-400">
                                  {st === 'bad' && <span className="font-semibold text-red-500">{a} → {key[i]} · </span>}
                                  {st === 'blank' && <span className="font-semibold text-amber-600">бос → {key[i]} · </span>}
                                  {topic}
                                </div>
                              )}
                            </div>
                            <span className={`text-right font-semibold tabular-nums ${times && t > 0 && t < FAST && a ? 'text-amber-600' : 'text-slate-600'}`}>{times ? mmss(t) : ''}</span>
                          </div>
                        )
                      })}
                    </div>
                    {times && fast > 0 && <p className="mt-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">{fast} сұраққа {FAST} секундтан аз уақыт кеткен — бұл болжап белгілеуге ұқсайды. Ұзақ сұрақты белгілеп өтіп, соңында қайта оралған дұрыс.</p>}
                    {!times && <p className="mt-2 text-[11px] text-slate-400">Бұл тестте әр сұраққа жұмсалған уақыт жазылмаған.</p>}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
