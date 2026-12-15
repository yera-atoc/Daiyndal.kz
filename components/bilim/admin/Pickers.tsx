'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { CATS, examCat, examSection, examSubject, type ExamSection } from '@/lib/examKind'
import { BRAND } from '@/components/bilim/admin/shared'

type ExamRow = { id: string; title: string; month: string; standalone?: boolean; practice?: boolean; created_at?: string | null; subjects?: string[] }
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

// ——— Сынақ таңдау: үш бөлім — Пәндер · Апталық тест · БТС
const SECTIONS: { id: ExamSection; label: string }[] = [
  { id: 'subjects', label: 'Пәндер' },
  { id: 'week', label: 'Апталық тест' },
  { id: 'month', label: 'БТС' },
]

export function ExamPicker({ exams, current, onPick }: { exams: ExamRow[]; current: ExamRow | null; onPick: (id: string) => void }) {
  const rows = useMemo(
    () => exams.map((e) => ({ ...e, cat: examCat(e), sec: examSection(e), subj: examSubject(e), key: sortKey(e) })).sort((a, b) => b.key.localeCompare(a.key) || b.id.localeCompare(a.id)),
    [exams]
  )
  const cur = current ? rows.find((r) => r.id === current.id) : undefined
  const [open, setOpen] = useState(false)
  const [sec, setSec] = useState<ExamSection>(cur?.sec ?? 'month')
  const [subj, setSubj] = useState<string | null>(cur?.sec === 'subjects' ? cur.subj : null)
  const [q, setQ] = useState('')
  useEffect(() => {
    if (!open || !cur) return
    setSec(cur.sec)
    setSubj(cur.sec === 'subjects' ? cur.subj : null)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!exams.length) return null

  const count = (s: ExamSection) => rows.filter((r) => r.sec === s).length
  const subjects = Array.from(new Set(rows.filter((r) => r.sec === 'subjects').map((r) => r.subj)))
  const query = q.trim().toLowerCase()
  const list = query
    ? rows.filter((r) => `${r.title} ${r.subj} ${dayOf(r.id).split('-').reverse().join('.')}`.toLowerCase().includes(query))
    : sec === 'subjects'
      ? subj ? rows.filter((r) => r.sec === 'subjects' && r.subj === subj) : []
      : rows.filter((r) => r.sec === sec)
  const pick = (id: string) => { setOpen(false); setQ(''); onPick(id) }
  const label = (r: (typeof rows)[number]) => (r.sec === 'month' && !r.standalone ? `БТС · ${monthLabel(r.month)}` : r.title)
  const sub = (r: (typeof rows)[number]) => {
    const c = CATS.find((x) => x.id === r.cat)!
    const d = dayOf(r.id)
    return [r.sec === 'subjects' ? c.label : r.sec === 'month' ? r.title : '', d ? d.split('-').reverse().join('.') : ''].filter(Boolean).join(' · ')
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <button onClick={() => setOpen(true)} className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-[15px] font-semibold" style={{ borderColor: BRAND.ink }}>
        {cur && <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold uppercase text-slate-500">{cur.sec === 'subjects' ? cur.subj : SECTIONS.find((x) => x.id === cur.sec)!.label}</span>}
        <span className="truncate">{cur ? label(cur) : 'Сынақ таңдау'}</span>
        <ChevronDown size={17} className="shrink-0" />
      </button>
      {open && (
        <Sheet title="Нәтижелерді таңдау" onClose={() => setOpen(false)}>
          <div className="space-y-3 p-4">
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
              {SECTIONS.map((x) => (
                <button key={x.id} onClick={() => { setSec(x.id); setSubj(null); setQ('') }} className="whitespace-nowrap rounded-lg px-1 py-2 text-[13px] font-semibold transition sm:px-2 sm:text-sm"
                  style={sec === x.id && !query ? { background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.12)' } : { color: BRAND.muted }}>
                  {x.label} <span className="font-normal opacity-60">{count(x.id)}</span>
                </button>
              ))}
            </div>
            <SearchBox value={q} onChange={setQ} placeholder="Іздеу: 13.12, қараша, vocabulary…" />
          </div>
          <div className="overflow-y-auto px-4 pb-5">
            {!query && sec === 'subjects' && !subj && (
              <div className="grid grid-cols-2 gap-2">
                {subjects.map((s) => (
                  <button key={s} onClick={() => setSubj(s)} className="rounded-xl border px-3.5 py-3 text-left transition hover:border-blue-400" style={{ borderColor: BRAND.line }}>
                    <div className="font-semibold">{s}</div>
                    <div className="text-xs" style={{ color: BRAND.muted }}>{rows.filter((r) => r.sec === 'subjects' && r.subj === s).length} тест</div>
                  </button>
                ))}
                {!subjects.length && <p className="col-span-2 py-6 text-center text-sm" style={{ color: BRAND.muted }}>Пән бойынша тест жоқ</p>}
              </div>
            )}
            {!query && sec === 'subjects' && subj && (
              <button onClick={() => setSubj(null)} className="mb-2 text-sm font-semibold" style={{ color: BRAND.blue }}>← Пәндер · {subj}</button>
            )}
            <div className="space-y-1.5">
              {list.map((r) => {
                const c = CATS.find((x) => x.id === r.cat)!
                const on = r.id === current?.id
                return (
                  <button key={r.id} onClick={() => pick(r.id)} className="flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition hover:border-blue-400"
                    style={on ? { borderColor: BRAND.blue, background: '#EFF6FF' } : { borderColor: BRAND.line }}>
                    <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: c.color }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{label(r)}</span>
                      {sub(r) && <span className="block truncate text-xs" style={{ color: BRAND.muted }}>{sub(r)}</span>}
                    </span>
                    {on && <span className="text-xs font-semibold" style={{ color: BRAND.blue }}>ашық</span>}
                  </button>
                )
              })}
              {(query || sec !== 'subjects' || subj) && !list.length && <p className="py-6 text-center text-sm" style={{ color: BRAND.muted }}>Ештеңе табылмады</p>}
            </div>
          </div>
        </Sheet>
      )}
    </div>
  )
}
