'use client'

// Кабинет: БТС бойынша барлық пәннің толық талдауы (PDF-тің 3-бетімен бірдей мазмұн), бір экранда.
// Сұрақтарға енгізілген тақырыптар бойынша: әр пән, ең әлсіз тақырыптар, қате сұрақ нөмірлері.
import { fmtPct, gradeSubject, pct, topicStats, weakTopics, type Exam } from '@/lib/bilimTest'

type Sub = { subject: string; answers: string[] }

const tone = (p: number) => (p >= 0.7 ? 'bg-emerald-500' : p >= 0.4 ? 'bg-amber-400' : 'bg-red-500')

export default function FullAnalysis({ exam, subs }: { exam: Exam; subs: Sub[] }) {
  const rows = exam.subjects.map((s) => {
    const sub = subs.find((x) => x.subject === s.id)
    const key = exam.answer_key[s.id] ?? []
    const g = sub ? gradeSubject(s, key, sub.answers) : null
    const stats = sub && g ? topicStats(s, key, sub.answers, exam.questions?.[s.id] ?? []) : []
    return { s, sub, key, g, stats, weak: weakTopics(stats) }
  })
  if (!rows.some((r) => r.g)) return null

  // Барлық пәндегі ең әлсіз тақырыптар: аз пайыз бірінші, тең болса қатесі көп бірінші
  const weakest = rows
    .flatMap((r) => r.stats.map((t) => ({ subject: r.s.name, ...t })))
    .filter((t) => t.correct / t.total < 0.7)
    .sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - b.correct - (a.total - a.correct))
    .slice(0, 6)

  return (
    <section className="mt-5">
      <h2 className="text-xl font-bold">Пәндер бойынша толық талдау</h2>
      <p className="mt-0.5 text-sm text-slate-500">Әр пәннің қате және бос қалдырылған сұрақтары, тақырыптар бойынша нәтиже.</p>

      {weakest.length > 0 && (
        <div className="mt-3 rounded-2xl border border-red-100 bg-red-50 p-4">
          <h3 className="font-bold text-red-700">Бірінші кезекте қайталайтын тақырыптар</h3>
          <ol className="mt-2 space-y-1.5">
            {weakest.map((t, i) => (
              <li key={`${t.subject}-${t.topic}`} className="flex items-baseline gap-2 text-sm">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-600 text-[11px] font-bold text-white">{i + 1}</span>
                <span className="min-w-0 flex-1"><b>{t.topic}</b> <span className="text-slate-500">· {t.subject}</span></span>
                <span className="shrink-0 font-semibold tabular-nums text-red-700">{t.correct}/{t.total}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-3 space-y-3">
        {rows.map(({ s, sub, key, g, stats, weak }) => (
          <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <h3 className="text-base font-bold">{s.name}</h3>
              {g ? (
                <span className="text-sm text-slate-500">
                  <b className="text-xl text-slate-900">{g.score}</b> / {s.max} · {g.correct}/{s.questions} дұрыс · {fmtPct(pct(g.score, s.max))}
                </span>
              ) : (
                <span className="text-sm text-slate-400">{sub ? 'кілт енгізілмеген' : 'тапсырылмаған'}</span>
              )}
            </div>
            {g && sub && (
              <>
                <div className="mt-3 flex flex-wrap gap-1">
                  {Array.from({ length: s.questions }, (_, i) => {
                    const n = i + 1
                    const cls = g.wrong.includes(n) ? 'bg-red-500' : g.blank.includes(n) ? 'bg-amber-400' : key[i] ? 'bg-emerald-500' : 'bg-slate-300'
                    return <span key={n} className={`grid h-6 w-7 place-items-center rounded text-[11px] font-bold text-white ${cls}`}>{n}</span>
                  })}
                </div>
                <div className="mt-2.5 space-y-0.5 text-sm">
                  <p><b className="text-red-600">Қате:</b> {g.wrong.length ? g.wrong.join(', ') : 'жоқ'}</p>
                  {g.blank.length > 0 && <p><b className="text-amber-600">Бос:</b> {g.blank.join(', ')}</p>}
                </div>
                {stats.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {[...stats].sort((a, b) => a.correct / a.total - b.correct / b.total).map((t) => {
                      const p = t.correct / t.total
                      return (
                        <div key={t.topic} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,15rem)_1fr_auto]">
                          <span className="text-sm">{t.topic}</span>
                          <span className="text-sm font-semibold tabular-nums sm:order-last">{t.correct}/{t.total}</span>
                          <div className="col-span-2 h-2 overflow-hidden rounded-full bg-slate-100 sm:col-span-1">
                            <div className={`h-full rounded-full ${tone(p)}`} style={{ width: `${p * 100}%` }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-400">Бұл пәннің сұрақтарына тақырып енгізілмеген.</p>
                )}
                {weak.length > 0 && <p className="mt-3 rounded-xl bg-red-50 p-2.5 text-sm"><b className="text-red-700">Қайталау керек:</b> {weak.join(' · ')}</p>}
              </>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 text-xs text-slate-500">
        <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500 align-middle" />дұрыс</span>
        <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-red-500 align-middle" />қате</span>
        <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-amber-400 align-middle" />бос</span>
      </div>
    </section>
  )
}
