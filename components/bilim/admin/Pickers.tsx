'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { CATS, examCat, type ExamCat } from '@/lib/examKind'
import { BRAND } from '@/components/bilim/admin/shared'

type ExamRow = { id: string; title: string; month: string; standalone?: boolean; practice?: boolean; created_at?: string | null }
type GroupRow = { id: string; name: string }

const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']
const monthLabel = (m: string) => {
  const [y, mm] = m.split('-').map(Number)
  return MONTHS[(mm || 1) - 1] ? `${MONTHS[mm - 1][0].toUpperCase()}${MONTHS[mm - 1].slice(1)} ${y}` : m
}
const dayOf = (id: string) => /(\d{4}-\d{2}-\d{2})$/.exec(id)?.[1] ?? ''
const sortKey = (e: ExamRow) => dayOf(e.id) || e.created_at?.slice(0, 10) || `${e.month}-01`

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    const o = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 md:items-start md:pt-16" onClick={onClose}>
      <div className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:max-w-2xl md:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b px-5 py-3.5" style={{ borderColor: BRAND.line }}>
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-slate-100" aria-label="Жабу"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="flex items-center gap-2 rounded-xl border px-3 py-2.5" style={{ borderColor: BRAND.line }}>
      <Search size={17} style={{ color: BRAND.muted }} />
      <input autoFocus value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-transparent text-[15px] outline-none" />
    </label>
  )
}

// ——— Топ таңдау: іздеу + соңғы ашылған топтар
export function GroupPicker({ groups, current, onPick }: { groups: GroupRow[]; current: GroupRow | null; onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [recent, setRecent] = useState<string[]>([])
  useEffect(() => {
    try { setRecent(JSON.parse(localStorage.getItem('bt_admin_recent_groups') || '[]')) } catch { /* */ }
  }, [])
  useEffect(() => {
    if (!current) return
    setRecent((r) => {
      const n = [current.id, ...r.filter((x) => x !== current.id)].slice(0, 5)
      try { localStorage.setItem('bt_admin_recent_groups', JSON.stringify(n)) } catch { /* */ }
      return n
    })
  }, [current?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const list = groups.filter((g) => g.name.toLowerCase().includes(q.trim().toLowerCase()))
  const chips = recent.map((id) => groups.find((g) => g.id === id)).filter((g): g is GroupRow => !!g && g.id !== current?.id).slice(0, 3)
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <button onClick={() => setOpen(true)} className="flex min-w-0 max-w-full items-center gap-2 rounded-xl px-3.5 py-2 text-[15px] font-semibold text-white" style={{ background: BRAND.blue }}>
        <span className="truncate">{current?.name ?? 'Топ таңдау'}</span>
        <ChevronDown size={17} className="shrink-0" />
      </button>
      {chips.map((g) => (
        <button key={g.id} onClick={() => onPick(g.id)} className="hidden max-w-[220px] truncate rounded-full border px-3 py-1.5 text-sm md:block" style={{ borderColor: BRAND.line }} title="Соңғы ашылған топ">
          {g.name}
        </button>
      ))}
      {open && (
        <Sheet title={`Топ таңдау · ${groups.length}`} onClose={() => setOpen(false)}>
          <div className="p-4"><SearchBox value={q} onChange={setQ} placeholder="Топ атауы: НЗМ, IELTS, физика…" /></div>
          <div className="grid gap-1.5 overflow-y-auto px-4 pb-5 sm:grid-cols-2">
            {list.map((g) => (
              <button key={g.id} onClick={() => { setOpen(false); setQ(''); onPick(g.id) }}
                className="rounded-xl border px-3.5 py-3 text-left text-[15px] font-medium transition hover:border-blue-400"
                style={g.id === current?.id ? { background: BRAND.blue, color: '#fff', borderColor: BRAND.blue } : { borderColor: BRAND.line }}>
                {g.name}
              </button>
            ))}
            {!list.length && <p className="py-6 text-center text-sm" style={{ color: BRAND.muted }}>Ештеңе табылмады</p>}
          </div>
        </Sheet>
      )}
    </div>
  )
}

// ——— Сынақ таңдау: түрлері (айлық, апталық, сөздік…), іздеу, айлар бойынша топтау
export function ExamPicker({ exams, current, onPick }: { exams: ExamRow[]; current: ExamRow | null; onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<ExamCat | 'all'>('all')
  const rows = useMemo(() => exams.map((e) => ({ ...e, cat: examCat(e), key: sortKey(e) })).sort((a, b) => b.key.localeCompare(a.key) || b.id.localeCompare(a.id)), [exams])
  const counts = useMemo(() => Object.fromEntries(CATS.map((c) => [c.id, rows.filter((r) => r.cat === c.id).length])), [rows])
  const shown = rows.filter((r) => (cat === 'all' || r.cat === cat) && r.title.toLowerCase().includes(q.trim().toLowerCase()))
  const byMonth = new Map<string, typeof shown>()
  for (const r of shown) { const m = r.key.slice(0, 7); byMonth.set(m, [...(byMonth.get(m) ?? []), r]) }
  // Жылдам батырмалар: соңғы айлық және апталық сынақтар
  const quick = rows.filter((r) => (r.cat === 'month' || r.cat === 'week') && r.id !== current?.id).slice(0, 3)
  const cc = current ? CATS.find((c) => c.id === examCat(current)) : null
  if (!exams.length) return null
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <button onClick={() => setOpen(true)} className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-[15px] font-semibold" style={{ borderColor: BRAND.ink }}>
        {cc && <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: cc.color }} />}
        <span className="truncate">{current?.title ?? 'Сынақ таңдау'}</span>
        <span className="shrink-0 rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-500">{exams.length}</span>
        <ChevronDown size={17} className="shrink-0" />
      </button>
      {quick.map((r) => (
        <button key={r.id} onClick={() => onPick(r.id)} className="hidden max-w-[260px] items-center gap-1.5 truncate rounded-full border px-3 py-1.5 text-sm lg:flex" style={{ borderColor: BRAND.line }}>
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: CATS.find((c) => c.id === r.cat)!.color }} />
          <span className="truncate">{r.title}</span>
        </button>
      ))}
      {open && (
        <Sheet title="Сынақ таңдау" onClose={() => setOpen(false)}>
          <div className="space-y-3 p-4">
            <SearchBox value={q} onChange={setQ} placeholder="Іздеу: апталық, 13.12, vocabulary…" />
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => setCat('all')} className="rounded-full px-3 py-1.5 text-sm font-medium" style={cat === 'all' ? { background: BRAND.ink, color: '#fff' } : { border: `1px solid ${BRAND.line}` }}>Барлығы · {rows.length}</button>
              {CATS.filter((c) => counts[c.id] > 0).map((c) => (
                <button key={c.id} onClick={() => setCat(c.id)} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium" style={cat === c.id ? { background: c.color, color: '#fff' } : { border: `1px solid ${BRAND.line}` }}>
                  <span className="h-2 w-2 rounded-full" style={{ background: cat === c.id ? '#fff' : c.color }} />{c.label} · {counts[c.id]}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-y-auto px-4 pb-5">
            {Array.from(byMonth.entries()).map(([m, list]) => (
              <section key={m} className="mb-4">
                <h3 className="sticky top-0 bg-white py-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: BRAND.muted }}>{monthLabel(m)}</h3>
                <div className="space-y-1.5">
                  {list.map((r) => {
                    const c = CATS.find((x) => x.id === r.cat)!
                    const on = r.id === current?.id
                    return (
                      <button key={r.id} onClick={() => { setOpen(false); setQ(''); onPick(r.id) }}
                        className="flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition hover:border-blue-400"
                        style={on ? { borderColor: BRAND.blue, background: '#EFF6FF' } : { borderColor: BRAND.line }}>
                        <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: c.color }} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold">{r.title}</span>
                          <span className="text-xs" style={{ color: c.color }}>{c.label}{dayOf(r.id) ? ` · ${dayOf(r.id).split('-').reverse().join('.')}` : ''}</span>
                        </span>
                        {on && <span className="text-xs font-semibold" style={{ color: BRAND.blue }}>ашық</span>}
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
            {!shown.length && <p className="py-6 text-center text-sm" style={{ color: BRAND.muted }}>Ештеңе табылмады</p>}
          </div>
        </Sheet>
      )}
    </div>
  )
}
