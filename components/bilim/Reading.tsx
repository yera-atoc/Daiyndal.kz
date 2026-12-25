'use client'

// «BELES Journal» · Күннің мақаласы: кабинеттің басындағы карточка және оқу беті (мақала → 3 сұрақ → «Білесің бе?» → мұрағат)
import { useEffect, useState } from 'react'

type Lang = 'kz' | 'ru' | 'en'
export type ReadingData = {
  day: string
  today: string
  article: { lang: Lang; rubric: string; emoji: string; title: string; lead: string; body: string[]; words: [string, string][]; minutes: number; fact?: string; think?: string }
  questions: { id: string; text: string; options: string[] }[]
  result: { answers: string[]; correct: number; key: string[]; explain: string[] } | null
  list: { day: string; title: string; emoji: string; lang: Lang; rubric: string; done: boolean; correct: number | null }[]
  read: number
  streak: number
}

const LANG: Record<Lang, string> = { kz: 'Қазақша', ru: 'Орысша', en: 'English' }
const L = ['A', 'B', 'C', 'D']
const UI = {
  kz: { q: 'Түсіндің бе? 3 сұрақ', send: 'Тексеру', fact: 'Білесің бе?', think: 'Ойлан', words: 'Сөздік' },
  ru: { q: 'Понял? 3 вопроса', send: 'Проверить', fact: 'А знаешь ли ты?', think: 'Подумай', words: 'Словарик' },
  en: { q: 'Did you get it? 3 questions', send: 'Check', fact: 'Did you know?', think: 'Think about it', words: 'Glossary' },
}
const dm = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}`

export function useReading(enabled: boolean) {
  const [data, setData] = useState<ReadingData | null>(null)
  const load = (day?: string) =>
    fetch(`/api/bilim-test/reading${day ? `?day=${day}` : ''}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => setData(null))
  useEffect(() => {
    if (enabled) load()
  }, [enabled])
  return { data, setData, load }
}

export function ReadingCard({ data, onOpen }: { data: ReadingData; onOpen: () => void }) {
  const today = data.list[0]
  if (!today) return null
  const a = data.day === data.today ? data.article : null
  return (
    <button onClick={onOpen} className="mb-4 block w-full overflow-hidden rounded-[22px] border border-[#E7DFCF] bg-[#FFFCF5] text-left shadow-[0_10px_28px_-18px_rgba(80,60,20,.45)] active:scale-[.995]">
      <div className="flex items-center justify-between border-b border-[#E7DFCF] px-4 py-2">
        <span className="font-serif text-[15px] font-black tracking-tight text-[#2B2416]">BELES Journal</span>
        <span className="text-xs text-[#8A7D63]">Күннің мақаласы · {dm(today.day)}</span>
      </div>
      <div className="flex gap-3.5 p-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#F3EAD7] text-3xl">{today.emoji}</span>
        <span className="min-w-0 flex-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B4561F]">{today.rubric} · {LANG[today.lang]}</span>
          <span className="mt-0.5 block font-serif text-[19px] font-bold leading-snug text-[#2B2416]">{today.title}</span>
          {a && <span className="mt-1 line-clamp-2 block text-sm text-[#5E5440]">{a.lead}</span>}
        </span>
      </div>
      <div className="flex items-center justify-between border-t border-[#E7DFCF] px-4 py-2.5 text-sm">
        <span className="text-[#8A7D63]">📚 {data.read} мақала оқыдың{data.streak > 1 ? ` · 🔥 ${data.streak} күн` : ''}</span>
        {today.done ? (
          <span className="font-semibold text-emerald-700">✓ {today.correct}/3</span>
        ) : (
          <span className="rounded-full bg-[#2B2416] px-3 py-1 font-semibold text-[#FFFCF5]">Оқу →</span>
        )}
      </div>
    </button>
  )
}

export function ReadingView({ data, onBack, onData, load }: { data: ReadingData; onBack: () => void; onData: (d: ReadingData) => void; load: (day?: string) => Promise<void> }) {
  const a = data.article
  const t = UI[a.lang]
  const [ans, setAns] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  useEffect(() => setAns([]), [data.day])
  const r = data.result
  const send = async () => {
    setBusy(true)
    setErr('')
    try {
      const res = await fetch('/api/bilim-test/reading', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ day: data.day, answers: ans }) })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error)
      onData(j)
    } catch (e: any) {
      setErr(e.message || 'Жіберілмеді')
    } finally {
      setBusy(false)
    }
  }
  // Сөздіктегі сөздер мәтінде астын сызып белгіленеді
  const mark = (p: string) => {
    const words = a.words.map((w) => w[0]).filter(Boolean)
    if (!words.length) return p
    const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
    return p.split(re).map((part, i) =>
      words.some((w) => w.toLowerCase() === part.toLowerCase()) ? (
        <span key={i} className="underline decoration-[#B4561F] decoration-dotted decoration-2 underline-offset-4">{part}</span>
      ) : (
        part
      ),
    )
  }
  return (
    <div className="mx-auto max-w-xl" style={{ color: '#2B2416' }}>
      <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-blue-600 active:bg-blue-50">← Кабинет</button>
      <article className="mt-2 overflow-hidden rounded-[24px] border border-[#E7DFCF] bg-[#FFFCF5]">
        <div className="flex items-center justify-between border-b border-[#E7DFCF] px-5 py-2.5">
          <span className="font-serif text-lg font-black tracking-tight">BELES Journal</span>
          <span className="text-xs text-[#8A7D63]">{dm(data.day)} · ⏱ {a.minutes} мин</span>
        </div>
        <div className="px-5 pb-6 pt-5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#B4561F]">{a.emoji} {a.rubric} · {LANG[a.lang]}</div>
          <h1 className="mt-2 font-serif text-[28px] font-bold leading-tight">{a.title}</h1>
          <p className="mt-3 font-serif text-[18px] italic leading-relaxed text-[#5E5440]">{a.lead}</p>
          <div className="mt-5 space-y-4 font-serif text-[18px] leading-[1.75]">
            {a.body.map((p, i) => (
              <p key={i} className={i === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-5xl first-letter:font-black first-letter:leading-[.85] first-letter:text-[#B4561F]' : ''}>{mark(p)}</p>
            ))}
          </div>
          {a.words.length > 0 && (
            <div className="mt-6 rounded-2xl bg-[#F3EAD7] p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#8A6B3A]">📖 {t.words}</div>
              <ul className="mt-2 space-y-1 text-[15px]">
                {a.words.map(([w, m]) => <li key={w}><b>{w}</b> — {m}</li>)}
              </ul>
            </div>
          )}
        </div>
      </article>

      <section className="mt-4 rounded-[22px] border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-extrabold">🧐 {t.q}</h2>
        <div className="mt-3 space-y-5">
          {data.questions.map((q, i) => (
            <div key={q.id}>
              <p className="font-semibold">{i + 1}. {q.text}</p>
              <div className="mt-2 grid gap-2">
                {q.options.map((o, k) => {
                  const l = L[k]
                  const picked = (r ? r.answers[i] : ans[i]) === l
                  const right = r && r.key[i] === l
                  const cls = r
                    ? right
                      ? 'border-emerald-500 bg-emerald-50'
                      : picked
                        ? 'border-red-400 bg-red-50'
                        : 'border-slate-200 opacity-70'
                    : picked
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-slate-200 active:bg-slate-50'
                  return (
                    <button key={k} disabled={!!r} onClick={() => setAns((x) => { const n = [...x]; n[i] = l; return n })} className={`flex items-start gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-[15px] ${cls}`}>
                      <b className="w-5 shrink-0">{l}</b>
                      <span>{o}</span>
                    </button>
                  )
                })}
              </div>
              {r && <p className="mt-1.5 whitespace-pre-line text-sm text-slate-600">{r.explain[i]}</p>}
            </div>
          ))}
        </div>
        {err && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
        {!r ? (
          <button disabled={busy || ans.filter(Boolean).length < data.questions.length} onClick={send} className="mt-5 w-full rounded-2xl bg-[#2B2416] py-3.5 text-lg font-extrabold text-[#FFFCF5] disabled:opacity-40">
            {busy ? '…' : t.send}
          </button>
        ) : (
          <div className={`mt-5 rounded-2xl p-4 text-center ${r.correct === 3 ? 'bg-emerald-50' : 'bg-amber-50'}`}>
            <div className="text-3xl font-extrabold">{r.correct} / 3</div>
            <p className="text-sm text-slate-600">{r.correct === 3 ? 'Керемет! Мәтінді толық түсіндің.' : 'Жақсы! Мәтінге қайта көз жүгіртіп, қатесін қара.'}</p>
          </div>
        )}
      </section>

      {r && a.fact && (
        <section className="mt-4 rounded-[22px] bg-[#0E1424] p-5 text-white">
          <div className="text-xs font-bold uppercase tracking-wider text-white/60">💡 {t.fact}</div>
          <p className="mt-2 text-[17px] leading-relaxed">{a.fact}</p>
          {a.think && (
            <>
              <div className="mt-4 text-xs font-bold uppercase tracking-wider text-white/60">💭 {t.think}</div>
              <p className="mt-1 text-[16px] leading-relaxed text-white/90">{a.think}</p>
            </>
          )}
        </section>
      )}

      {data.list.length > 1 && (
        <section className="mt-6">
          <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-slate-400">Журнал мұрағаты</h2>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {data.list.map((x, i) => (
              <button key={x.day} onClick={() => { load(x.day); window.scrollTo({ top: 0 }) }} className={`flex w-full items-center gap-3 px-4 py-3 text-left active:bg-slate-50 ${i ? 'border-t border-slate-100' : ''} ${x.day === data.day ? 'bg-amber-50/60' : ''}`}>
                <span className="text-2xl">{x.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{x.title}</span>
                  <span className="block text-xs text-slate-500">{dm(x.day)} · {x.rubric} · {LANG[x.lang]}</span>
                </span>
                {x.done ? <span className="shrink-0 text-sm font-semibold text-emerald-700">✓ {x.correct}/3</span> : <span className="shrink-0 text-sm font-semibold text-blue-600">Оқу</span>}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
