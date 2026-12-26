'use client'

import { useEffect, useState } from 'react'

// «Сөздерді ретке қой» (AtoC-тағыдай). Сұрақ: passage = 'SB', text = қазақша мағынасы,
// options = дұрыс ретпен тұрған сөздер (соңғысында . не ? болуы мүмкін).
// Оқушыға сөздер араластырылып көрсетіледі. Толық құрса: дұрыс → 'A', қате → 'B'.
type Q = { text: string; passage: string; options: string[] }

export const isSentenceBuild = (qs: { passage?: string }[] | null | undefined) => !!qs?.[0]?.passage?.startsWith('SB')

const END = /[.?!]$/
function tilesOf(q: Q, i: number) {
  // бас әріп сақталады — сөйлемнің басы қай сөз екені анық (On Sundays… / We… сияқты екі нұсқа болмайды)
  const words = q.options.map((w) => w.replace(END, ''))
  // тұрақты араластыру (әр сұраққа өз реті), бастапқы ретпен сәйкес келмесін
  let s = (i + 1) * 9301 + 49297
  const idx = words.map((_, k) => k)
  for (let tries = 0; tries < 5; tries++) {
    for (let k = idx.length - 1; k > 0; k--) {
      s = (s * 9301 + 49297) % 233280
      const j = Math.floor((s / 233280) * (k + 1))
      ;[idx[k], idx[j]] = [idx[j], idx[k]]
    }
    if (idx.some((v, k) => v !== k)) break
  }
  return { words, order: idx, end: (q.options[q.options.length - 1].match(END) ?? ['.'])[0] }
}

function Card({ q, i, value, onChange, locked, storeKey }: { q: Q; i: number; value: string; onChange: (v: string) => void; locked?: boolean; storeKey: string }) {
  const { words, order, end } = tilesOf(q, i)
  const sk = `${storeKey}:sb${i}`
  const [picked, setPicked] = useState<number[]>([])
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(sk) ?? '[]')
      if (Array.isArray(p) && p.every((x) => typeof x === 'number' && x >= 0 && x < words.length)) setPicked(p)
    } catch {}
  }, [sk]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (p: number[]) => {
    setPicked(p)
    try { localStorage.setItem(sk, JSON.stringify(p)) } catch {}
    if (p.length === words.length) onChange(p.every((v, k) => words[v] === words[k]) ? 'A' : 'B')
    else onChange('')
  }
  const done = picked.length === words.length
  const sentence = picked.map((k) => words[k]).join(' ')
  return (
    <div className={`rounded-2xl border-2 bg-white p-3 ${done ? 'border-blue-300' : 'border-slate-200'}`}>
      <div className="flex items-start gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold">{i + 1}</span>
        <div className="pt-0.5 text-sm text-slate-500">{q.text}</div>
      </div>
      <div className="mt-2 min-h-[52px] rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-2">
        <div className="flex flex-wrap gap-1.5">
          {picked.map((k, n) => (
            <button key={n} disabled={locked} onClick={() => set(picked.filter((_, j) => j !== n))} className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-[15px] font-semibold text-white">
              {words[k]}
            </button>
          ))}
          {done && <span className="self-end pb-1 text-lg font-bold">{end}</span>}
          {!picked.length && <span className="px-1 py-1.5 text-sm text-slate-400">Сөздерді дұрыс ретпен бас</span>}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {order.map((k) =>
          picked.includes(k) ? (
            <span key={k} className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[15px] text-transparent">{words[k]}</span>
          ) : (
            <button key={k} disabled={locked} onClick={() => set([...picked, k])} className="rounded-lg border-2 border-slate-200 bg-white px-2.5 py-1.5 text-[15px] font-semibold shadow-sm active:scale-95">
              {words[k]}
            </button>
          )
        )}
      </div>
      {done && <div className="mt-2 text-sm text-slate-600">✏️ {sentence}{end} {value ? <span className="text-blue-600">· жауап сақталды</span> : null}</div>}
    </div>
  )
}

export default function SentenceBuild({ qs, answers, onAnswer, disabled, storeKey }: { qs: Q[]; answers: string[]; onAnswer: (i: number, v: string) => void; disabled?: boolean; storeKey: string }) {
  return (
    <div className="mt-4 space-y-3">
      <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Сөздерді басып, дұрыс сөйлем құра. Қате басса — көк сөзді қайта бас, ол орнына қайтады.</p>
      {qs.map((q, i) => (
        <Card key={i} q={q} i={i} value={answers[i] ?? ''} onChange={(v) => onAnswer(i, v)} locked={disabled} storeKey={storeKey} />
      ))}
    </div>
  )
}
