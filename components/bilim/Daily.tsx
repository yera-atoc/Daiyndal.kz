'use client'

// Күннің 5 сұрағы: кабинеттегі карточка және шешу беті (тапсырған соң — шешімдері мен топ рейтингі)
import { useEffect, useState } from 'react'
import { LETTERS } from '@/lib/bilimTest'
import { fileSrc } from '@/lib/fileUrl'
import { useProctor } from '@/components/useProctor'

export type DailyData = {
  day: string
  part?: string
  trackName: string
  questions: { id: number | string; text: string; options: string[]; topic: string | null; section?: string | null; image?: string | null; passage?: string | null }[]
  result: { answers: string[]; correct: number; key: string[]; explain: string[] } | null
  streak: number
  board: { name: string; me: boolean; days: number; correct: number }[]
}

const draftKey = (day: string, part?: string) => `bt_daily:${day}${part && part !== 'main' ? `:${part}` : ''}`
const partQs = (part?: string) => (part && part !== 'main' ? `?part=${part}` : '')

export function useDaily(enabled: boolean, part = 'main') {
  const [data, setData] = useState<DailyData | null>(null)
  const load = () =>
    fetch(`/api/bilim-test/daily${partQs(part)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => setData(null))
  useEffect(() => {
    if (enabled) load()
  }, [enabled, part])
  return { data, setData, reload: load }
}

export function DailyCard({ data, onOpen }: { data: DailyData; onOpen: () => void }) {
  if (!data.questions.length) return null
  const done = !!data.result
  return (
    <button onClick={onOpen} className="mb-4 flex w-full items-center gap-3.5 rounded-2xl bg-gradient-to-r from-[#0E1424] to-[#1F2A4A] p-4 text-left text-white active:opacity-90">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-center">
        <span>
          <span className="block text-lg font-extrabold leading-none">{data.streak}</span>
          <span className="block text-[9px] uppercase tracking-wider text-white/60">күн</span>
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{data.questions.length > 5 ? `Күннің сұрақтары · ${data.questions.length}` : 'Күннің 5 сұрағы'}</span>
        <span className="block text-sm text-white/70">
          {done ? `Бүгін: ${data.result!.correct} / ${data.questions.length} · ертең жаңа сұрақтар` : `${data.trackName} · 5–10 минут`}
        </span>
      </span>
      <span className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold ${done ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white text-[#0E1424]'}`}>{done ? 'Орындалды ✓' : 'Бастау'}</span>
    </button>
  )
}

export function DailyRunner({ data, onBack, onDone }: { data: DailyData; onBack: () => void; onDone: (d: DailyData) => void }) {
  const k = draftKey(data.day, data.part)
  const [ans, setAns] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(k) || '[]')
    } catch {
      return []
    }
  })
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const pr = useProctor({ kind: 'daily', ref: data.day, title: `Күннің сұрақтары${data.part && data.part !== 'main' ? ` · ${data.trackName}` : ''} · ${data.day}`, questions: data.questions.length }, !data.result)
  useEffect(() => {
    try {
      localStorage.setItem(k, JSON.stringify(ans))
    } catch {}
  }, [k, ans])

  const r = data.result
  // Қатемен жұмыс: тек қате/бос сұрақтарды көрсету және оларды қайта шешу (нәтижеге әсер етпейді)
  const wrongIdx = r ? data.questions.map((_, i) => i).filter((i) => r.answers[i] !== r.key[i]) : []
  const [mode, setMode] = useState<'all' | 'wrong' | 'retry'>('all')
  const [rAns, setRAns] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState(false)
  const fixed = wrongIdx.filter((i) => rAns[i] && rAns[i] === r?.key[i]).length
  const startRetry = (only?: number[]) => {
    setRAns((p) => (only ? Object.fromEntries(Object.entries(p).filter(([i]) => !only.includes(Number(i)))) : {}))
    setChecked(false)
    setMode('retry')
    window.scrollTo({ top: 0 })
  }
  // Пәндер бойынша бөлімдер (формулалар, математика, ағылшын…) және әр бөлімдегі нәтиже
  const sections: { name: string; from: number; to: number }[] = []
  data.questions.forEach((q, i) => {
    const name = q.section || ''
    const last = sections[sections.length - 1]
    if (last && last.name === name) last.to = i
    else sections.push({ name, from: i, to: i })
  })
  const filled = data.questions.filter((_, i) => ans[i]).length
  const submit = async () => {
    setSending(true)
    setErr('')
    try {
      const res = await fetch(`/api/bilim-test/daily${partQs(data.part)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers: ans }) })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error)
      try {
        localStorage.removeItem(k)
      } catch {}
      pr.report()
      onDone(j)
      window.scrollTo({ top: 0 })
    } catch (e: any) {
      setErr(e.message || 'Жіберілмеді')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {!r && pr.ui}
      <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-blue-600 active:bg-blue-50">← Кабинет</button>
      <div className="mt-1 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{data.part && data.part !== 'main' ? `${data.trackName} · күнделікті тест` : data.questions.length > 5 ? 'Күннің сұрақтары' : 'Күннің 5 сұрағы'}</h1>
          <p className="text-sm text-slate-500">{sections.length > 1 ? sections.map((x) => x.name).join(' · ') : data.trackName} · күн сайын жаңа сұрақтар</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold tabular-nums">{data.streak}</div>
          <div className="text-xs text-slate-500">күн қатарынан</div>
        </div>
      </div>

      {r && (
        <div className={`mt-4 rounded-2xl p-4 ${r.correct >= data.questions.length * 0.8 ? 'bg-emerald-50' : r.correct >= data.questions.length * 0.4 ? 'bg-blue-50' : 'bg-amber-50'}`}>
          <div className="text-3xl font-extrabold tabular-nums">{r.correct}<span className="text-lg text-slate-400"> / {data.questions.length}</span></div>
          <p className="text-sm text-slate-600">{r.correct === data.questions.length ? 'Керемет! Бәрі дұрыс.' : 'Төменде әр сұрақтың шешімі бар — қатені қарап шық.'} Ертең жаңа сұрақтар.</p>
          {wrongIdx.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => startRetry()} className="rounded-xl bg-[#0E1424] px-4 py-2 text-sm font-semibold text-white">✍️ Қатемен жұмыс ({wrongIdx.length})</button>
              <button onClick={() => { setMode(mode === 'wrong' ? 'all' : 'wrong'); setChecked(false) }} className={`rounded-xl border px-4 py-2 text-sm font-semibold ${mode === 'wrong' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>
                {mode === 'wrong' ? 'Барлық сұрақтар' : 'Тек қателерді көрсету'}
              </button>
            </div>
          )}
        </div>
      )}

      {r && mode === 'retry' && (
        <div className="mt-3 rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/60 p-4 text-sm text-slate-700">
          <div className="flex items-center justify-between gap-2">
            <b className="text-base text-slate-900">Қатемен жұмыс</b>
            <button onClick={() => setMode('all')} className="text-blue-600">Жабу ✕</button>
          </div>
          <p className="mt-1">Қате кеткен {wrongIdx.length} сұрақты қайта шеш. Жауаптар көрсетілмейді — алдымен өзің ойлан, сосын «Тексеру» бас. Бұл бүгінгі нәтижеге әсер етпейді.</p>
          {checked && (
            <p className="mt-2 font-semibold">
              Түзетілді: <span className="text-emerald-700">{fixed}</span> / {wrongIdx.length}
              {fixed === wrongIdx.length ? ' — керемет, барлық қате түзелді! 🎉' : ''}
            </p>
          )}
        </div>
      )}

      {sections.length > 1 && (
        <nav className="sticky top-0 z-10 -mx-4 mt-4 flex gap-1.5 overflow-x-auto bg-[#F6F7F9]/95 px-4 py-2 backdrop-blur">
          {sections.map((sec) => {
            const n = sec.to - sec.from + 1
            const got = r ? r.key.slice(sec.from, sec.to + 1).filter((k, j) => r.answers[sec.from + j] === k).length : ans.slice(sec.from, sec.to + 1).filter(Boolean).length
            return (
              <a key={sec.name} href={`#sec-${sec.from}`} className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${r ? 'border-slate-200 bg-white' : got === n ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-600'}`}>
                {sec.name || 'Сұрақтар'} {got}/{n}
              </a>
            )
          })}
        </nav>
      )}

      <ol className="mt-4 space-y-3">
        {data.questions.map((q, i) => {
          if (r && mode !== 'all' && !wrongIdx.includes(i)) return null
          const retry = !!r && mode === 'retry'
          const a = retry ? rAns[i] : r ? r.answers[i] : ans[i]
          const sec = mode === 'all' ? sections.find((x) => x.from === i) : undefined
          return (
            <li key={q.id} className="rounded-2xl border border-slate-200 bg-white p-4" style={{ scrollMarginTop: 56 }} id={sec ? `sec-${i}` : undefined}>
              {sec && sections.length > 1 && <div className="-mt-1 mb-3 text-xs font-bold uppercase tracking-wider text-blue-600">{sec.name}</div>}
              {q.passage && (
                <details className="mb-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                  <summary className="cursor-pointer font-semibold text-slate-600">Мәтінді оқу</summary>
                  <p className="mt-2 whitespace-pre-line">{q.passage}</p>
                </details>
              )}
              <div className="flex gap-2.5">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="whitespace-pre-line font-semibold leading-snug">{q.text}</p>
                  {q.topic && <p className="mt-0.5 text-xs text-slate-400">{q.topic}</p>}
                  {q.image && <img src={fileSrc(q.image)} alt="" className="mt-2 max-h-80 w-auto max-w-full rounded-lg border border-slate-200" loading="lazy" />}
                </div>
              </div>
              <div className="mt-3 grid gap-2">
                {q.options.map((o, j) => {
                  const l = LETTERS[j]
                  const key = r?.key[i]
                  const reveal = !!r && (!retry || checked) // нәтиже/қатемен жұмыста «Тексеру»-ден кейін ғана дұрыс жауап көрінеді
                  const pickable = !r || (retry && !checked)
                  const tone = reveal
                    ? l === key ? 'border-emerald-500 bg-emerald-50' : l === a ? 'border-red-500 bg-red-50' : 'border-slate-200 opacity-60'
                    : a === l ? 'border-blue-600 bg-blue-50' : 'border-slate-200 active:border-blue-300'
                  const pick = () => {
                    if (retry) return setRAns((p) => ({ ...p, [i]: p[i] === l ? '' : l }))
                    pr.mark(i)
                    setAns((p) => { const n = [...p]; n[i] = n[i] === l ? '' : l; return n })
                  }
                  return (
                    <button key={l} disabled={!pickable} onClick={pick} className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition ${tone}`}>
                      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${reveal && l === key ? 'bg-emerald-500 text-white' : reveal && l === a ? 'bg-red-500 text-white' : !reveal && a === l ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{l}</span>
                      <span className="text-[15px]">{o}</span>
                    </button>
                  )
                })}
              </div>
              {retry && checked && <p className={`mt-2 text-sm font-semibold ${a === r!.key[i] ? 'text-emerald-700' : 'text-red-600'}`}>{a === r!.key[i] ? '✓ Түзеттің!' : a ? '✗ Тағы қате' : '— Жауап берілмеді'}</p>}
              {r && r.explain[i] && (!retry || checked) && <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><b>Шешімі:</b> {r.explain[i]}</p>}
            </li>
          )
        })}
      </ol>

      {r && mode === 'retry' && (
        <div className="sticky bottom-3 mt-4 flex gap-2">
          {!checked ? (
            <button onClick={() => { setChecked(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="flex-1 rounded-2xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg">
              Тексеру ({wrongIdx.filter((i) => rAns[i]).length} / {wrongIdx.length})
            </button>
          ) : fixed < wrongIdx.length ? (
            <button onClick={() => startRetry(wrongIdx.filter((i) => rAns[i] !== r.key[i]))} className="flex-1 rounded-2xl bg-[#0E1424] py-3.5 font-semibold text-white shadow-lg">
              Қалған {wrongIdx.length - fixed} қатені қайта шешу
            </button>
          ) : (
            <button onClick={() => setMode('all')} className="flex-1 rounded-2xl bg-emerald-600 py-3.5 font-semibold text-white shadow-lg">Дайын ✓</button>
          )}
        </div>
      )}

      {r && data.board.length > 0 && (
        <section className="mt-6">
          <h2 className="font-bold">Топ рейтингі · осы ай</h2>
          <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {data.board.map((b, i) => (
              <div key={b.name} className={`flex items-center gap-3 border-b border-slate-100 px-3 py-2 text-sm last:border-0 ${b.me ? 'bg-blue-50 font-semibold' : ''}`}>
                <span className="w-6 text-right tabular-nums text-slate-400">{i + 1}</span>
                <span className="flex-1 truncate">{b.name}</span>
                <span className="tabular-nums text-slate-500">{b.days} күн</span>
                <span className="w-14 text-right font-bold tabular-nums">{b.correct} ✓</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {!r && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-4 backdrop-blur">
          <div className="mx-auto max-w-xl">
            {err && <p className="mb-2 rounded-xl bg-rose-50 p-2 text-sm text-rose-700">{err}</p>}
            <button onClick={submit} disabled={sending || filled === 0} className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white disabled:opacity-50">
              {sending ? 'Тексерілуде…' : `Тексеру (${filled} / ${data.questions.length})`}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

/** Пән бойынша күнделікті тесттер (НИШ): әр пән — бір жол, нәтижесі қасында */
const PART_ICON: Record<string, string> = { sci: '🔬', kz: '🇰🇿', ru: '📘', en: '🇬🇧', main: '➗' }
export function DailyParts({ items, onOpen, title = 'Күнделікті тесттер' }: { items: DailyData[]; onOpen: (d: DailyData) => void; title?: string }) {
  const list = items.filter((d) => d.questions.length)
  if (!list.length) return null
  return (
    <section className="mb-4">
      <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-slate-400">{title} · {list.filter((d) => d.result).length}/{list.length}</h2>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {list.map((d, i) => {
          const r = d.result
          const n = d.questions.length
          const p = r ? r.correct / n : 0
          return (
            <button key={d.part ?? i} onClick={() => onOpen(d)} className={`flex w-full items-center gap-3 px-4 py-3 text-left active:bg-slate-50 ${i ? 'border-t border-slate-100' : ''}`}>
              <span className="text-2xl">{PART_ICON[d.part ?? 'main'] ?? '📝'}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{d.trackName}</span>
                {r ? (
                  <span className="mt-1 flex items-center gap-2">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <span className={`block h-full rounded-full ${p >= 0.7 ? 'bg-emerald-500' : p >= 0.4 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${p * 100}%` }} />
                    </span>
                    <span className="text-xs text-slate-500">ертең жаңа</span>
                  </span>
                ) : (
                  <span className="block text-sm text-slate-500">{n} сұрақ · бүгінгі</span>
                )}
              </span>
              {r ? (
                <span className="shrink-0 text-right text-sm"><b className="text-base tabular-nums">{r.correct}</b><span className="text-slate-400"> / {n}</span></span>
              ) : (
                <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">Бастау →</span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
