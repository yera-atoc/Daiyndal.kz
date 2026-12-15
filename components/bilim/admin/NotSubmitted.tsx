'use client'

import { useState } from 'react'
import type { Exam } from '@/lib/bilimTest'
import { BRAND } from './shared'

// Тапсырмағандар: кім, қай пәнді тапсырмады; бір басумен ата-анаға WhatsApp хабары
export function waPhone(p: string): string | null {
  let d = p.replace(/\D/g, '')
  if (d.length === 11 && d.startsWith('8')) d = '7' + d.slice(1)
  if (d.length === 10) d = '7' + d
  return d.length === 11 && d.startsWith('7') ? d : null
}

export default function NotSubmitted({ exam, names, submittedBy, contacts }: { exam: Exam; names: string[]; submittedBy: Record<string, Set<string>>; contacts?: Record<string, { phone: string; parent?: string }> }) {
  const [open, setOpen] = useState(false)
  const rows = names
    .map((n) => ({ n, miss: exam.subjects.filter((s) => !submittedBy[n]?.has(s.id)) }))
    .filter((r) => r.miss.length)
  if (!rows.length) return <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">Барлығы тапсырды ✓</div>
  const none = rows.filter((r) => r.miss.length === exam.subjects.length).length
  return (
    <section className="mt-4 overflow-hidden rounded-2xl border bg-white" style={{ borderColor: '#FDE68A' }}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 bg-amber-50 px-4 py-3 text-left">
        <span className="min-w-0">
          <span className="block font-semibold text-amber-900">Тапсырмағандар · {rows.length}</span>
          <span className="block text-xs text-amber-800/80">{exam.subjects.length > 1 && none !== rows.length ? `${none} оқушы мүлде тапсырмаған · ` : ''}ата-анасына WhatsApp жіберуге болады</span>
        </span>
        <span className="text-sm font-semibold text-amber-700">{open ? 'Жасыру' : 'Көрсету'}</span>
      </button>
      {open && (
        <div className="divide-y" style={{ borderColor: BRAND.line }}>
          {rows.map(({ n, miss }) => {
            const c = contacts?.[n]
            const ph = c ? waPhone(c.phone) : null
            const what = miss.length === exam.subjects.length ? '' : ` (${miss.map((s) => s.name).join(', ')})`
            const text = `Сәлеметсіз бе! ${n} «${exam.title}»${what} тестін әлі тапсырмады. Кабинетке кіріп тапсыруын сұраймыз. Рақмет! Beles education`
            return (
              <div key={n} className="flex items-center gap-3 px-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{n}</div>
                  <div className="truncate text-xs" style={{ color: BRAND.muted }}>
                    {miss.length === exam.subjects.length ? 'ешбір пәнді тапсырмаған' : `тапсырмаған: ${miss.map((s) => s.name).join(', ')}`}
                  </div>
                </div>
                {ph ? (
                  <a href={`https://wa.me/${ph}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="shrink-0 rounded-lg bg-[#25D366] px-3 py-1.5 text-sm font-semibold text-white">
                    WhatsApp
                  </a>
                ) : (
                  <span className="shrink-0 text-xs" style={{ color: BRAND.muted }}>телефон жоқ</span>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
