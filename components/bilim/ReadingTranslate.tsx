'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { trFull, trJudge, trParts, type TrLang } from '@/lib/readingTr'

// «Reading Translation» (AtoC): мәтінді оқып, әр сөйлемді сөз тіркестерінен қазақшаға не орысшаға аударады.
type Q = { text: string; passage: string; options: string[]; ru?: string[] }
const LANG_KEY = 'bt_tr_lang'
const T = {
  kz: { read: 'Мәтінді оқы', hide: 'Жасыру', show: 'Көрсету', n: (i: number, n: number) => `${i}-сөйлем, барлығы ${n}`, hint: 'Аудармасын төмендегі сөздерден құра. Артық сөздер де бар.', saved: 'Жауап сақталған', check: 'Тексеру', ok: 'Дұрыс!', bad: 'Қате. Дұрыс аудармасын оқып ал:', next: 'Келесі сөйлем', end: (a: number, n: number) => `Мәтін толық аударылды: ${a}/${n} дұрыс. Енді төмендегі «Тапсыру» батырмасын бас.`, sum: (d: number, n: number, a: number) => `Аударылды: ${d}/${n}. Дұрыс: ${a}` },
  ru: { read: 'Прочитай текст', hide: 'Скрыть', show: 'Показать', n: (i: number, n: number) => `Предложение ${i} из ${n}`, hint: 'Собери перевод из слов ниже. Есть лишние слова.', saved: 'Ответ сохранён', check: 'Проверить', ok: 'Верно!', bad: 'Ошибка. Прочитай правильный перевод:', next: 'Следующее предложение', end: (a: number, n: number) => `Текст переведён: верно ${a} из ${n}. Теперь нажми «Тапсыру» внизу.`, sum: (d: number, n: number, a: number) => `Переведено: ${d}/${n}. Верно: ${a}` },
}

function shuffledIdx(n: number, seed: number) {
  let s = (seed + 1) * 9301 + 49297
  const idx = Array.from({ length: n }, (_, k) => k)
  for (let r = 0; r < 3; r++)
    for (let k = n - 1; k > 0; k--) {
      s = (s * 9301 + 49297) % 233280
      const j = Math.floor((s / 233280) * (k + 1))
      ;[idx[k], idx[j]] = [idx[j], idx[k]]
    }
  return idx
}

export default function ReadingTranslate({ qs, answers, onAnswer, disabled, storeKey }: { qs: Q[]; answers: string[]; onAnswer: (i: number, v: string) => void; disabled?: boolean; storeKey: string }) {
  const [cur, setCur] = useState(() => Math.max(0, answers.findIndex((a) => !a)))
  const [picked, setPicked] = useState<number[]>([])
  const [showText, setShowText] = useState(true)
  const card = useRef<HTMLDivElement>(null)
  const [langSel, setLangSel] = useState<TrLang>('kz')
  useEffect(() => {
    try { if (localStorage.getItem(LANG_KEY) === 'ru') setLangSel('ru') } catch {}
  }, [])
  const q = qs[cur]
  const hasRu = qs.every((x) => !!x.ru?.length)
  const lang: TrLang = hasRu ? langSel : 'kz'
  const t = T[lang]
  const opts = lang === 'ru' ? q?.ru : q?.options
  const { right, extra } = useMemo(() => trParts(opts), [opts])
  const pickLang = (l: TrLang) => {
    setLangSel(l)
    try { localStorage.setItem(LANG_KEY, l) } catch {}
  }
  const tiles = useMemo(() => [...right, ...extra], [right, extra])
  const order = useMemo(() => shuffledIdx(tiles.length, cur * 7 + tiles.length), [tiles, cur])
  const val = answers[cur] ?? ''
  const locked = !!val || !!disabled
  const sk = `${storeKey}:tr${cur}${lang === 'ru' ? 'r' : ''}`
  useEffect(() => {
    let p: number[] = []
    try {
      const v = JSON.parse(localStorage.getItem(sk) ?? '[]')
      if (Array.isArray(v) && v.every((x) => Number.isInteger(x) && x >= 0 && x < tiles.length)) p = v
    } catch {}
    setPicked(p)
  }, [sk, tiles.length])
  const set = (p: number[]) => {
    setPicked(p)
    try { localStorage.setItem(sk, JSON.stringify(p)) } catch {}
  }
  const go = (i: number) => {
    setCur(i)
    setTimeout(() => card.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60)
  }
  if (!q) return null
  const doneN = answers.filter(Boolean).length
  const okN = answers.filter((a) => a === 'A').length
  const next = (() => {
    for (let k = 1; k < qs.length; k++) if (!answers[(cur + k) % qs.length]) return (cur + k) % qs.length
    return -1
  })()

  return (
    <div className="mt-4 space-y-3 pb-24">
      {hasRu && (
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1" role="group" aria-label="Аударма тілі / Язык перевода">
          {([['kz', 'Қазақша аудару'], ['ru', 'Перевод на русский']] as const).map(([l, name]) => (
            <button key={l} onClick={() => pickLang(l)} aria-pressed={lang === l} className={`rounded-lg px-2 py-2.5 text-sm font-semibold ${lang === l ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}>{name}</button>
          ))}
        </div>
      )}
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <button onClick={() => setShowText((v) => !v)} className="flex w-full items-center justify-between text-left" aria-expanded={showText}>
          <span className="font-bold">{t.read}</span>
          <span className="text-sm font-semibold text-blue-600">{showText ? t.hide : t.show}</span>
        </button>
        {showText && (
          <p className="mt-2 text-[16px] leading-relaxed text-slate-800" lang="en">
            {qs.map((x, i) => (
              <span key={i}>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={() => go(i)}
                  onKeyDown={(e) => e.key === 'Enter' && go(i)}
                  className={`cursor-pointer rounded px-0.5 ${i === cur ? 'bg-amber-200' : answers[i] === 'A' ? 'bg-emerald-100' : answers[i] === 'B' ? 'bg-rose-100' : ''}`}
                >
                  {x.text}
                </span>{' '}
              </span>
            ))}
          </p>
        )}
      </section>

      <section ref={card} className="scroll-mt-20 rounded-2xl border-2 border-blue-200 bg-white p-4">
        <div className="text-sm font-semibold text-slate-500">{t.n(cur + 1, qs.length)}</div>
        <p className="mt-1 text-lg font-bold leading-snug" lang="en">{q.text}</p>
        <div className={`mt-3 min-h-[60px] rounded-xl border-2 border-dashed p-2 ${val === 'A' ? 'border-emerald-400 bg-emerald-50' : val === 'B' ? 'border-rose-300 bg-rose-50' : 'border-slate-300 bg-slate-50'}`}>
          <div className="flex flex-wrap gap-1.5">
            {picked.map((k, n) => (
              <button key={n} disabled={locked} onClick={() => set(picked.filter((_, j) => j !== n))} className={`rounded-lg px-2.5 py-2 text-[15px] font-semibold text-white ${val === 'A' ? 'bg-emerald-600' : val === 'B' ? 'bg-rose-500' : 'bg-blue-600'}`}>
                {tiles[k]}
              </button>
            ))}
            {!picked.length && <span className="px-1 py-2 text-sm text-slate-500">{val ? t.saved : t.hint}</span>}
          </div>
        </div>
        {!val && (
          <>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {order.map((k) =>
                picked.includes(k) ? (
                  <span key={k} aria-hidden className="rounded-lg border-2 border-transparent bg-slate-100 px-2.5 py-2 text-[15px] font-semibold text-transparent">{tiles[k]}</span>
                ) : (
                  <button key={k} disabled={locked} onClick={() => set([...picked, k])} className="rounded-lg border-2 border-slate-200 bg-white px-2.5 py-2 text-[15px] font-semibold shadow-sm active:scale-95">
                    {tiles[k]}
                  </button>
                )
              )}
            </div>
            <button
              disabled={locked || picked.length < 2}
              onClick={() => onAnswer(cur, trJudge(picked.map((k) => tiles[k]), right, lang) ? 'A' : 'B')}
              className="mt-4 w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500"
            >
              {t.check}
            </button>
          </>
        )}
        {val && (
          <div className="mt-3">
            <p className={`font-bold ${val === 'A' ? 'text-emerald-700' : 'text-rose-700'}`}>{val === 'A' ? t.ok : t.bad}</p>
            <p className="mt-1 text-[16px] leading-snug text-slate-800">{trFull({ text: q.text, options: opts })}</p>
            {next >= 0 ? (
              <button onClick={() => go(next)} disabled={disabled} className="mt-4 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white">{t.next}</button>
            ) : (
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm font-semibold text-blue-900">{t.end(okN, qs.length)}</p>
            )}
          </div>
        )}
      </section>
      <p className="text-center text-sm text-slate-500">{t.sum(doneN, qs.length, okN)}</p>
    </div>
  )
}
