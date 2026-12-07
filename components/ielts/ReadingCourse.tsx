'use client'
// IELTS Reading · толық талдау: сабақтар тізімі және сабақ беті (түсіндірме → мысал → тұзақтар → жаттығу).
import { useEffect, useState } from 'react'
import { IELTS_READING, checkText, type RItem, type RLesson } from '@/lib/ieltsReading'

const KEY = 'beles:ielts-reading'
type Prog = Record<string, { best: number; of: number }>
const load = (): Prog => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

export default function ReadingCourse() {
  const [prog, setProg] = useState<Prog>({})
  const [open, setOpen] = useState<RLesson | null>(null)
  useEffect(() => setProg(load()), [open])

  if (open)
    return (
      <LessonView
        l={open}
        onBack={() => setOpen(null)}
        onNext={() => {
          const i = IELTS_READING.findIndex((x) => x.id === open.id)
          setOpen(IELTS_READING[i + 1] ?? null)
          window.scrollTo({ top: 0 })
        }}
        hasNext={IELTS_READING[IELTS_READING.length - 1].id !== open.id}
      />
    )

  const done = IELTS_READING.filter((l) => prog[l.id] && prog[l.id].best === prog[l.id].of).length
  return (
    <div>
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-900 to-blue-700 p-5 text-white">
        <div className="text-xs font-bold uppercase tracking-widest text-yellow-300">IELTS Reading · толық талдау</div>
        <h2 className="mt-1 text-2xl font-extrabold leading-tight">Әр сұрақ түрі — бір сабақ</h2>
        <p className="mt-2 text-sm text-white/80">Түсіндірме, қадамдар, мысалды талдау, тұзақтар және бірден тексерілетін жаттығу.</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-yellow-300" style={{ width: `${Math.round((done / IELTS_READING.length) * 100)}%` }} />
        </div>
        <div className="mt-1 text-xs text-white/70">{done} / {IELTS_READING.length} сабақ толық өтті</div>
      </div>
      <div className="mt-4 space-y-2">
        {IELTS_READING.map((l) => {
          const p = prog[l.id]
          const full = p && p.best === p.of
          return (
            <button key={l.id} onClick={() => { setOpen(l); window.scrollTo({ top: 0 }) }} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm active:scale-[.99]">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${full ? 'bg-emerald-500 text-white' : 'bg-indigo-50 text-indigo-700'}`}>{full ? '✓' : l.n}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-tight">{l.title}</span>
                <span className="block truncate text-xs text-slate-500">{l.sub}</span>
              </span>
              <span className="shrink-0 text-right text-xs text-slate-500">
                {p ? <b className={full ? 'text-emerald-600' : 'text-amber-600'}>{p.best}/{p.of}</b> : `${l.min} мин`}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function LessonView({ l, onBack, onNext, hasNext }: { l: RLesson; onBack: () => void; onNext: () => void; hasNext: boolean }) {
  const [ans, setAns] = useState<Record<number, number | string>>({})
  const [checked, setChecked] = useState(false)
  const [showEx, setShowEx] = useState(false)
  useEffect(() => {
    setAns({})
    setChecked(false)
    setShowEx(false)
  }, [l.id])

  const ok = (it: RItem, i: number) => ('o' in it ? ans[i] === it.a : checkText(String(ans[i] ?? ''), it.text))
  const score = l.practice.items.filter((it, i) => ok(it, i)).length
  const check = () => {
    setChecked(true)
    const p = load()
    const of = l.practice.items.length
    p[l.id] = { best: Math.max(score, p[l.id]?.best ?? 0), of }
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {}
  }

  return (
    <div className="pb-10">
      <button onClick={onBack} className="mb-3 text-sm font-semibold text-indigo-600">← Барлық сабақтар</button>
      <div className="rounded-3xl bg-gradient-to-br from-indigo-900 to-blue-700 p-5 text-white">
        <div className="text-xs font-bold uppercase tracking-widest text-yellow-300">Сабақ {l.n} · ~{l.min} мин</div>
        <h2 className="mt-1 text-2xl font-extrabold leading-tight">{l.title}</h2>
        <p className="mt-1 text-sm text-white/80">{l.sub}</p>
      </div>

      <Section icon="🎯" title="Не тексереді">
        <p className="leading-relaxed">{l.what}</p>
      </Section>

      <Section icon="🪜" title="Қадамдар">
        <ol className="space-y-2">
          {l.steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-indigo-600 text-xs font-bold text-white">{i + 1}</span>
              <span className="leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </Section>

      {l.example && (
        <Section icon="🔍" title="Мысалды бірге талдаймыз">
          <p className="rounded-xl bg-slate-50 p-3 font-serif text-[15px] leading-relaxed">{l.example.passage}</p>
          <p className="mt-3 font-semibold">Сұрақ: {l.example.q}</p>
          {!showEx ? (
            <button onClick={() => setShowEx(true)} className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Өзің ойлап көр, сосын талдауды аш →</button>
          ) : (
            <div className="mt-3 space-y-1.5">
              {l.example.steps.map((s, i) => (
                <div key={i} className="flex gap-2 text-[15px]"><span className="text-indigo-600">→</span>{s}</div>
              ))}
              <div className="mt-2 inline-block rounded-lg bg-emerald-100 px-3 py-1 font-bold text-emerald-800">Жауап: {l.example.answer}</div>
            </div>
          )}
        </Section>
      )}

      <Section icon="🪤" title="Тұзақтар">
        <ul className="space-y-1.5">
          {l.traps.map((t, i) => (
            <li key={i} className="flex gap-2 leading-relaxed"><span className="text-rose-500">✕</span>{t}</li>
          ))}
        </ul>
      </Section>

      <Section icon="✍️" title="Жаттығу">
        {l.practice.title && <div className="mb-1 text-center font-serif text-lg font-bold">{l.practice.title}</div>}
        <div className="whitespace-pre-line rounded-xl bg-slate-50 p-3 font-serif text-[15px] leading-relaxed">{l.practice.passage}</div>
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">{l.practice.instr}</p>
        {l.practice.box && (
          <div className="mt-2 rounded-xl border border-slate-200 p-3 text-sm">
            {l.practice.box.map((b, i) => <div key={i}>{b}</div>)}
          </div>
        )}
        <div className="mt-3 space-y-3">
          {l.practice.items.map((it, i) => {
            const good = checked && ok(it, i)
            const bad = checked && !ok(it, i)
            return (
              <div key={i} className={`rounded-xl border p-3 ${good ? 'border-emerald-300 bg-emerald-50' : bad ? 'border-rose-300 bg-rose-50' : 'border-slate-200'}`}>
                <div className="font-semibold leading-snug"><span className="mr-1 text-slate-400">{i + 1}.</span>{it.q}</div>
                {'o' in it ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {it.o.map((o, j) => (
                      <button key={j} disabled={checked} onClick={() => setAns((a) => ({ ...a, [i]: j }))}
                        className={`rounded-lg border px-3 py-1.5 text-sm font-semibold ${ans[i] === j ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'} ${checked && j === it.a ? 'ring-2 ring-emerald-500' : ''}`}>
                        {o}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input disabled={checked} value={String(ans[i] ?? '')} onChange={(e) => setAns((a) => ({ ...a, [i]: e.target.value }))} placeholder="жауап"
                    className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-[15px]" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
                )}
                {checked && (
                  <div className="mt-2 text-sm leading-snug">
                    <b className={good ? 'text-emerald-700' : 'text-rose-700'}>{good ? 'Дұрыс.' : `Қате. Дұрыс жауап: ${'o' in it ? it.o[it.a] : it.text[0]}.`}</b> {it.why}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        {!checked ? (
          <button onClick={check} className="mt-4 w-full rounded-2xl bg-indigo-600 py-3.5 font-bold text-white">Тексеру</button>
        ) : (
          <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-center text-white">
            <div className="text-3xl font-extrabold">{score} / {l.practice.items.length}</div>
            <div className="mt-1 text-sm text-white/70">{score === l.practice.items.length ? 'Керемет! Сабақ толық өтті.' : 'Түсіндірмелерді оқып, қайта тырыс.'}</div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setAns({}); setChecked(false) }} className="flex-1 rounded-xl bg-white/15 py-2.5 font-semibold">↺ Қайта</button>
              {hasNext && <button onClick={onNext} className="flex-1 rounded-xl bg-yellow-300 py-2.5 font-bold text-slate-900">Келесі сабақ →</button>}
            </div>
          </div>
        )}
      </Section>

      <div className="mt-4 rounded-2xl bg-indigo-50 p-4 text-[15px] leading-relaxed text-indigo-950"><b>💡 Кеңес:</b> {l.tip}</div>
    </div>
  )
}

function Section({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-2 text-lg font-extrabold">{icon} {title}</h3>
      {children}
    </section>
  )
}
