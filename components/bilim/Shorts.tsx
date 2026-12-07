'use client'
// «Shorts»: пәнді таңдайды → TikTok сияқты тік айналатын қысқа түсіндірме карточкалар.
import { useEffect, useMemo, useRef, useState } from 'react'
import { splitHl, type ShortCard, type ShortSubject } from '@/lib/shorts'

type Prog = { seen: number[]; ok: number[]; bad: number[]; likes: number[] }
const KEY = (id: string) => `beles:shorts:${id}`
function load(id: string): Prog {
  try {
    const p = JSON.parse(localStorage.getItem(KEY(id)) || '{}')
    return { seen: p.seen ?? [], ok: p.ok ?? [], bad: p.bad ?? [], likes: p.likes ?? [] }
  } catch {
    return { seen: [], ok: [], bad: [], likes: [] }
  }
}
function save(id: string, p: Prog) {
  try {
    localStorage.setItem(KEY(id), JSON.stringify(p))
  } catch {}
}

function Hl({ s, className }: { s: string; className?: string }) {
  return (
    <span className={className}>
      {splitHl(s).map((x, i) => (x.hl ? <span key={i} className="text-yellow-300">{x.t}</span> : <span key={i}>{x.t}</span>))}
    </span>
  )
}

export default function Shorts({ subjects }: { subjects: ShortSubject[] }) {
  const SHORTS = subjects
  const [open, setOpen] = useState<ShortSubject | null>(null)
  const [, setTick] = useState(0)
  const progs = useMemo(() => (typeof window === 'undefined' ? {} : Object.fromEntries(SHORTS.map((s) => [s.id, load(s.id)]))), [open]) // eslint-disable-line react-hooks/exhaustive-deps

  if (open)
    return (
      <Feed
        subject={open}
        onClose={() => { setOpen(null); setTick((t) => t + 1) }}
        hasNext={SHORTS.length > 1}
        onNext={() => {
          const i = SHORTS.findIndex((s) => s.id === open.id)
          setOpen(SHORTS[(i + 1) % SHORTS.length])
        }}
      />
    )

  return (
    <div>
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-900 to-violet-800 p-5 text-white">
        <div className="text-xs font-bold uppercase tracking-widest text-yellow-300">Shorts · {SHORTS.length > 1 ? 'НИШ дайындық' : SHORTS[0]?.name}</div>
        <h2 className="mt-1 text-2xl font-extrabold leading-tight">Бір карточка — бір ой.<br />Айналдыр да, түсін.</h2>
        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold">
          <span className="rounded-full bg-white/15 px-2 py-0.5">💡 Түсіндірме</span>
          <span className="rounded-full bg-fuchsia-500/80 px-2 py-0.5">🤯 Білесің бе?</span>
          <span className="rounded-full bg-yellow-300 px-2 py-0.5 text-slate-900">⚡ Сұрақ</span>
        </div>
        <p className="mt-2 text-sm text-white/75">{SHORTS.length > 1 ? 'Пәнді таңда. ' : ''}Әр 2–3 карточкадан кейін шағын сұрақ бар — жауап берсең, бірден түсіндіріледі.</p>
      </div>
      <div className={`mt-4 grid gap-3 ${SHORTS.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {SHORTS.map((s) => {
          const p = (progs as Record<string, Prog>)[s.id]
          const seen = p ? new Set(p.seen).size : 0
          const done = seen >= s.cards.length
          return (
            <button key={s.id} onClick={() => setOpen(s)} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.bg} p-4 text-left text-white shadow active:scale-[.98]`}>
              <div className="text-4xl drop-shadow">{s.icon}</div>
              <div className="mt-2 font-extrabold leading-tight">{s.name}</div>
              <div className="mt-1 text-xs text-white/70">{s.cards.length} карточка</div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-yellow-300" style={{ width: `${Math.round((seen / s.cards.length) * 100)}%` }} />
              </div>
              {done && <span className="absolute right-3 top-3 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-bold text-emerald-900">✓ ӨТТІ</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Feed({ subject, onClose, onNext, hasNext }: { subject: ShortSubject; onClose: () => void; onNext: () => void; hasNext: boolean }) {
  const [p, setP] = useState<Prog>(() => load(subject.id))
  const [cur, setCur] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const total = subject.cards.length + 1 // + соңғы «қорытынды» карточкасы

  useEffect(() => {
    setP(load(subject.id))
    setCur(0)
    box.current?.scrollTo({ top: 0 })
  }, [subject.id])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue
          const i = Number((e.target as HTMLElement).dataset.i)
          setCur(i)
          if (i < subject.cards.length)
            setP((old) => {
              if (old.seen.includes(i)) return old
              const n = { ...old, seen: [...old.seen, i] }
              save(subject.id, n)
              return n
            })
        }
      },
      { root: el, threshold: 0.6 }
    )
    el.querySelectorAll('[data-i]').forEach((c) => io.observe(c))
    return () => io.disconnect()
  }, [subject.id, subject.cards.length])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const upd = (f: (o: Prog) => Prog) => setP((o) => { const n = f(o); save(subject.id, n); return n })
  const quizN = subject.cards.filter((c) => c.k === 'quiz').length

  return (
    <div className="fixed inset-0 z-50 bg-black">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-3 pt-[max(env(safe-area-inset-top),10px)]">
        {total <= 15 ? (
          <div className="flex gap-1">
            {Array.from({ length: total }, (_, i) => (
              <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                <div className={`h-full bg-white transition-all ${i <= cur ? 'w-full' : 'w-0'}`} />
              </div>
            ))}
          </div>
        ) : (
          <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
            <div className="h-full rounded-full bg-white transition-all" style={{ width: `${Math.round(((cur + 1) / total) * 100)}%` }} />
          </div>
        )}
        <div className="mt-2 flex items-center justify-between">
          <span className="rounded-full bg-black/30 px-3 py-1 text-sm font-bold text-white backdrop-blur">{subject.icon} {subject.name}</span>
          <button onClick={onClose} className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full bg-black/40 text-lg text-white backdrop-blur" aria-label="Жабу">✕</button>
        </div>
      </div>

      <div ref={box} className="no-scrollbar h-[100dvh] snap-y snap-mandatory overflow-y-scroll overscroll-contain">
        {subject.cards.map((c, i) => (
          <section key={i} data-i={i} className={`relative flex h-[100dvh] snap-start snap-always flex-col justify-end overflow-hidden bg-gradient-to-b ${subject.bg} px-5 pt-24 pb-[max(env(safe-area-inset-bottom),28px)] text-white`}>
            <Art icon={c.icon} i={i} />
            <div className="relative z-[1] pr-14">
              {c.k === 'idea' ? <Idea c={c} /> : c.k === 'fact' ? <Fact c={c} ru={subject.lang === 'ru'} /> : <Quiz ru={subject.lang === 'ru'} c={c} state={p.ok.includes(i) ? 'ok' : p.bad.includes(i) ? 'bad' : null} onAnswer={(ok) => upd((o) => ({ ...o, ok: ok ? [...o.ok, i] : o.ok, bad: ok ? o.bad : [...o.bad, i] }))} />}
              {i === 0 && <div className="mt-6 animate-bounce text-center text-sm text-white/70">↑ жоғары айналдыр</div>}
            </div>
            <div className="absolute bottom-[max(env(safe-area-inset-bottom),28px)] right-3 z-[2] flex flex-col items-center gap-4">
              <button onClick={() => upd((o) => ({ ...o, likes: o.likes.includes(i) ? o.likes.filter((x) => x !== i) : [...o.likes, i] }))} className="flex flex-col items-center text-white" aria-label="Ұнады">
                <span className={`text-3xl drop-shadow transition ${p.likes.includes(i) ? 'scale-110' : 'opacity-90 grayscale'}`}>❤️</span>
                <span className="text-[11px] font-semibold">{subject.lang === 'ru' ? 'Нравится' : 'Ұнады'}</span>
              </button>
              <span className="flex flex-col items-center text-white">
                <span className="text-lg font-extrabold tabular-nums drop-shadow">{i + 1}/{subject.cards.length}</span>
              </span>
            </div>
          </section>
        ))}
        <section data-i={subject.cards.length} className="flex h-[100dvh] snap-start flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-indigo-900 px-6 text-center text-white">
          <div className="text-7xl">🏁</div>
          <h2 className="mt-4 text-3xl font-extrabold">Жарайсың!</h2>
          <p className="mt-2 text-white/80">«{subject.name}» бітті.</p>
          {quizN > 0 && (
            <p className="mt-4 rounded-2xl bg-white/10 px-5 py-3 text-lg">
              Сұрақтар: <b className="text-emerald-300">{subject.cards.filter((c, i) => c.k === 'quiz' && p.ok.includes(i)).length}</b> / {quizN} дұрыс
            </p>
          )}
          <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
            {hasNext && <button onClick={onNext} className="rounded-2xl bg-yellow-300 py-3.5 font-bold text-slate-900">Келесі пән →</button>}
            <button onClick={() => { upd((o) => ({ ...o, ok: [], bad: [] })); box.current?.scrollTo({ top: 0, behavior: 'smooth' }) }} className="rounded-2xl bg-white/15 py-3.5 font-semibold">↺ Қайта қарау</button>
            <button onClick={onClose} className="py-2 text-sm text-white/70">Пәндерге оралу</button>
          </div>
        </section>
      </div>
    </div>
  )
}

function Art({ icon, i }: { icon: string; i: number }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute left-1/2 top-[30%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-200/25 blur-3xl" />
      <div className="absolute -right-10 top-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className={`absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 select-none text-[9rem] leading-none drop-shadow-[0_10px_30px_rgba(0,0,0,.45)] ${i % 2 ? 'animate-[shortsFloat_5s_ease-in-out_infinite]' : 'animate-[shortsFloat_6s_ease-in-out_infinite_reverse]'}`}>{icon}</div>
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
      <style>{`@keyframes shortsFloat{0%,100%{transform:translate(-50%,-50%) rotate(-4deg)}50%{transform:translate(-50%,-58%) rotate(4deg)}}`}</style>
    </div>
  )
}

function Idea({ c }: { c: Extract<ShortCard, { k: 'idea' }> }) {
  return (
    <>
      <h3 className="text-[1.7rem] font-black uppercase leading-[1.1] tracking-tight [text-shadow:0_2px_0_#000,0_4px_14px_rgba(0,0,0,.6)]"><Hl s={c.h} /></h3>
      {c.b && <p className="mt-3 text-[1.05rem] leading-snug text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,.7)]">{c.b}</p>}
      {c.f && <div className="mt-3 inline-block rounded-xl border border-yellow-300/60 bg-black/40 px-3 py-2 font-mono text-[0.95rem] text-yellow-200 backdrop-blur">{c.f}</div>}
    </>
  )
}

function Fact({ c, ru }: { c: Extract<ShortCard, { k: 'fact' }>; ru: boolean }) {
  return (
    <>
      <div className="mb-2 inline-block rounded-full bg-fuchsia-500 px-3 py-1 text-xs font-black uppercase tracking-wider text-white shadow">🤯 {ru ? 'А ты знал?' : 'Білесің бе?'}</div>
      {c.n && <div className={`break-words font-black ${c.n.length > 12 ? 'text-[1.9rem]' : 'text-[2.6rem]'}`} style={{ lineHeight: 1 }}><span className="text-yellow-300 [text-shadow:0_3px_0_#000,0_6px_20px_rgba(0,0,0,.6)]">{c.n}</span></div>}
      <h3 className="mt-2 text-[1.5rem] font-black uppercase leading-[1.1] tracking-tight [text-shadow:0_2px_0_#000,0_4px_14px_rgba(0,0,0,.6)]"><Hl s={c.h} /></h3>
      {c.b && <p className="mt-3 text-[1.05rem] leading-snug text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,.7)]">{c.b}</p>}
    </>
  )
}

function Quiz({ c, state, onAnswer, ru }: { c: Extract<ShortCard, { k: 'quiz' }>; state: 'ok' | 'bad' | null; onAnswer: (ok: boolean) => void; ru?: boolean }) {
  const [pick, setPick] = useState<number | null>(null)
  const shown = pick !== null || state !== null
  return (
    <>
      <div className="mb-2 inline-block rounded-full bg-yellow-300 px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-900">{c.p ? (ru ? '📖 Прочитай текст' : '📖 Мәтінді оқы') : ru ? '⚡ Проверь себя' : '⚡ Тексеріп көр'}</div>
      {c.p && <p className="mb-3 max-h-[34dvh] overflow-y-auto rounded-2xl bg-white/95 p-3.5 text-[0.98rem] leading-relaxed text-slate-900 shadow-lg">{c.p}</p>}
      <h3 className="text-[1.35rem] font-extrabold leading-snug [text-shadow:0_2px_10px_rgba(0,0,0,.7)]"><Hl s={c.q} /></h3>
      <div className="mt-4 space-y-2">
        {c.o.map((o, j) => {
          const right = j === c.a
          const tone = !shown ? 'bg-white/15 active:bg-white/25' : right ? 'bg-emerald-500 text-white' : j === pick ? 'bg-rose-500 text-white' : 'bg-white/10 text-white/60'
          return (
            <button key={j} disabled={shown} onClick={() => { setPick(j); onAnswer(right) }} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[1.05rem] font-semibold backdrop-blur transition ${tone}`}>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-black/25 text-sm">{'ABCD'[j]}</span>
              {o}
              {shown && right && <span className="ml-auto">✓</span>}
            </button>
          )
        })}
      </div>
      {shown && (
        <div className={`mt-3 rounded-2xl p-3 text-[0.98rem] leading-snug backdrop-blur ${(pick ?? -1) === c.a || (pick === null && state === 'ok') ? 'bg-emerald-900/70' : 'bg-rose-900/70'}`}>
          <b>{(pick ?? -1) === c.a || (pick === null && state === 'ok') ? (ru ? 'Верно! ' : 'Дұрыс! ') : ru ? 'Неверно. ' : 'Қате. '}</b>
          {c.why}
        </div>
      )}
    </>
  )
}
