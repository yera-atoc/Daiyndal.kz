'use client'

import { useState } from 'react'
import { PHYS_TOPICS, type Example } from '@/lib/physFormulas'

// ҰБТ физика: «Формулалар» бөлімі — тақырып → түсіндірме, формулалар, 2 шешілген мысал
export default function PhysFormulas() {
  const [open, setOpen] = useState<string | null>(PHYS_TOPICS[0].id)
  const parts = Array.from(new Set(PHYS_TOPICS.map((t) => t.part)))
  let n = 0
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Формулалар</h1>
        <p className="mt-1 text-sm text-slate-500">ҰБТ физика · {PHYS_TOPICS.length} тақырып. Әр тақырыпта қысқа түсіндірме, негізгі формулалар және 2 шешілген мысал. g = 10 м/с².</p>
      </div>
      {parts.map((p) => (
        <section key={p}>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">{p}</h2>
          <div className="space-y-2.5">
            {PHYS_TOPICS.filter((t) => t.part === p).map((t) => {
              n++
              const on = open === t.id
              return (
                <div key={t.id} className={`overflow-hidden rounded-2xl border bg-white ${on ? 'border-blue-200 shadow-sm' : 'border-slate-200'}`}>
                  <button onClick={() => setOpen(on ? null : t.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${on ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{n}</span>
                    <span className="flex-1 font-semibold leading-snug">{t.title}</span>
                    <span className="text-slate-400">{on ? '−' : '+'}</span>
                  </button>
                  {on && (
                    <div className="space-y-4 border-t border-slate-100 px-4 pb-5 pt-4">
                      <p className="leading-relaxed text-slate-700">{t.about}</p>
                      <div>
                        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-600">Формулалар</div>
                        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                          {t.formulas.map(([f, d]) => (
                            <div key={f} className="px-3 py-2.5">
                              <div className="font-mono text-[15px] font-semibold text-slate-900">{f}</div>
                              <div className="mt-0.5 text-sm text-slate-500">{d}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-600">Мысалдар</div>
                        <div className="space-y-2.5">
                          {t.examples.map((e, i) => <ExampleCard key={i} n={i + 1} e={e} />)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

function ExampleCard({ n, e }: { n: number; e: Example }) {
  const [show, setShow] = useState(false)
  return (
    <div className="rounded-xl bg-slate-50 p-3.5">
      <p className="leading-snug"><b>{n}.</b> {e.q}</p>
      {show ? (
        <div className="mt-2.5 space-y-1.5 border-t border-slate-200 pt-2.5 text-sm">
          <div className="font-mono text-slate-700">{e.s}</div>
          <div className="font-semibold text-emerald-700">Жауабы: {e.a}</div>
        </div>
      ) : (
        <button onClick={() => setShow(true)} className="mt-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-blue-600">Шешуін көрсету</button>
      )}
    </div>
  )
}
