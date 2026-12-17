'use client'

import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Search, X } from 'lucide-react'
import { CATS, examCat, examSection, examSubject, type ExamSection } from '@/lib/examKind'
import { BRAND } from '@/components/bilim/admin/shared'
import { PREP_KINDS, prepKind } from '@/lib/prepTopics'

type ExamRow = { id: string; title: string; month: string; standalone?: boolean; practice?: boolean; created_at?: string | null; subjects?: string[] }
type GroupRow = { id: string; name: string }

const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']
const monthLabel = (m: string) => {
  const [y, mm] = m.split('-').map(Number)
  return MONTHS[(mm || 1) - 1] ? `${MONTHS[mm - 1][0].toUpperCase()}${MONTHS[mm - 1].slice(1)} ${y}` : m
}
const dayOf = (id: string) => /(\d{4}-\d{2}-\d{2})$/.exec(id)?.[1] ?? ''
const sortKey = (e: ExamRow) => dayOf(e.id) || e.created_at?.slice(0, 10) || `${e.month}-01`

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    const o = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [onClose])
  // body-ға шығарамыз: backdrop-blur бар жоғарғы жолақтың ішінде fixed терезе экраннан тыс шығып кететін (iPhone-да тізім жоғарыға кесіліп қалатын)
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className="beles-type fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 md:items-start md:pt-16" style={{ color: BRAND.text }} onClick={onClose}>
      <div className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl md:max-h-[80vh] md:max-w-2xl md:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-slate-200 md:hidden" aria-hidden />
        <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: BRAND.line }}>
          <h2 className="text-xl">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-slate-100" aria-label="Жабу"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  )
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  // Телефонда пернетақта өзі ашылмасын: тізім жабылып, бет жылжып кетеді
  const [fine] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches)
  return (
    <label className="flex items-center gap-2 rounded-xl border px-3 py-2.5" style={{ borderColor: BRAND.line }}>
      <Search size={17} style={{ color: BRAND.muted }} />
      <input autoFocus={fine} type="search" enterKeyHint="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-transparent text-[15px] outline-none" />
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
          <div className="shrink-0 p-4"><SearchBox value={q} onChange={setQ} placeholder="Топ атауы: НЗМ, IELTS, физика…" /></div>
          <div className="grid min-h-0 gap-1.5 overflow-y-auto overscroll-contain px-4 pb-5 sm:grid-cols-2">
            {list.map((g) => (
              <button key={g.id} onClick={() => { setOpen(false); setQ(''); onPick(g.id) }}
                className="min-h-[48px] rounded-xl border px-3.5 py-3 text-left text-[15px] font-medium transition active:scale-[.99] hover:border-blue-400"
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

// ——— Сынақ таңдау: Пәндер · Апталық · БТС · Дайындық (НЗМ нұсқалары)
const SECTIONS: { id: ExamSection; label: string }[] = [
  { id: 'month', label: 'БТС' },
  { id: 'week', label: 'Апталық' },
  { id: 'subjects', label: 'Пәндер' },
  { id: 'prep', label: 'Дайындық' },
]
const prepLabel = (id: string) => PREP_KINDS.find((k) => k.kind === prepKind(id))?.label ?? 'Дайындық'
const variantNo = (id: string) => Number(/-v(\d+)$/.exec(id)?.[1] ?? 0)

export function ExamPicker({ exams, current, onPick, onPrepAll, onFormulas, placeholder }: { exams: ExamRow[]; current: ExamRow | null; onPick: (id: string) => void; onPrepAll?: () => void; onFormulas?: () => void; placeholder?: string }) {
  const rows = useMemo(
    () =>
      exams
        .map((e) => { const sec = examSection(e); return { ...e, cat: examCat(e), sec, subj: sec === 'prep' ? prepLabel(e.id) : examSubject(e), key: sortKey(e) } })
        .sort((a, b) => (a.sec === 'prep' && b.sec === 'prep' ? variantNo(a.id) - variantNo(b.id) : b.key.localeCompare(a.key) || b.id.localeCompare(a.id))),
    [exams]
  )
  const cur = current ? rows.find((r) => r.id === current.id) : undefined
  const [open, setOpen] = useState(false)
  const [sec, setSec] = useState<ExamSection>(cur?.sec ?? 'month')
  const [subj, setSubj] = useState<string | null>(cur?.sec === 'subjects' || cur?.sec === 'prep' ? cur.subj : null)
  const [q, setQ] = useState('')
  useEffect(() => {
    if (!open || !cur) return
    setSec(cur.sec)
    setSubj(cur.sec === 'subjects' || cur.sec === 'prep' ? cur.subj : null)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!exams.length) return null

  const count = (s: ExamSection) => rows.filter((r) => r.sec === s).length
  const nested = sec === 'subjects' || sec === 'prep'
  const sections = SECTIONS.filter((x) => x.id !== 'prep' || count('prep') > 0)
  const subjects = sec === 'prep'
    ? PREP_KINDS.map((k) => k.label).filter((l) => rows.some((r) => r.sec === 'prep' && r.subj === l))
    : Array.from(new Set(rows.filter((r) => r.sec === 'subjects').map((r) => r.subj)))
  const query = q.trim().toLowerCase()
  const list = query
    ? rows.filter((r) => `${r.title} ${r.subj} ${dayOf(r.id).split('-').reverse().join('.')}`.toLowerCase().includes(query))
    : nested
      ? subj ? rows.filter((r) => r.sec === sec && r.subj === subj) : []
      : rows.filter((r) => r.sec === sec)
  const pick = (id: string) => { setOpen(false); setQ(''); onPick(id) }
  const label = (r: (typeof rows)[number]) =>
    r.sec === 'month' && !r.standalone ? `БТС · ${monthLabel(r.month)}` : r.sec === 'prep' ? `${variantNo(r.id)}-нұсқа` : r.title
  const sub = (r: (typeof rows)[number]) => {
    const c = CATS.find((x) => x.id === r.cat)!
    const d = dayOf(r.id)
    if (r.sec === 'prep') return r.subj
    return [r.sec === 'subjects' ? c.label : r.sec === 'month' ? r.title : '', d ? d.split('-').reverse().join('.') : ''].filter(Boolean).join(' · ')
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <button onClick={() => setOpen(true)} className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-[15px] font-semibold" style={{ borderColor: BRAND.ink }}>
        {cur && <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold uppercase text-slate-500">{cur.sec === 'subjects' || cur.sec === 'prep' ? cur.subj : SECTIONS.find((x) => x.id === cur.sec)!.label}</span>}
        <span className="truncate">{cur ? label(cur) : placeholder ?? 'Сынақ таңдау'}</span>
        <ChevronDown size={17} className="shrink-0" />
      </button>
      {open && (
        <Sheet title="Нәтижелерді таңдау" onClose={() => setOpen(false)}>
          <div className="shrink-0 space-y-3 p-4">
            <div className="grid gap-1 rounded-xl bg-slate-100 p-1" style={{ gridTemplateColumns: `repeat(${sections.length}, minmax(0,1fr))` }}>
              {sections.map((x) => (
                <button key={x.id} onClick={() => { setSec(x.id); setSubj(null); setQ('') }} className="min-w-0 truncate rounded-lg px-1 py-2 text-[13px] font-semibold transition sm:px-2 sm:text-sm"
                  style={sec === x.id && !query ? { background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.12)' } : { color: BRAND.muted }}>
                  {x.label} <span className="hidden font-normal opacity-60 min-[400px]:inline">{count(x.id)}</span>
                </button>
              ))}
            </div>
            <SearchBox value={q} onChange={setQ} placeholder="Іздеу: 13.12, қараша, vocabulary…" />
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-5">
            {!query && sec === 'prep' && !subj && onPrepAll && (
              <button onClick={() => { setOpen(false); onPrepAll() }} className="mb-2 flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-white" style={{ background: '#059669' }}>
                <span><span className="block font-semibold">Барлық нұсқалар · жиынтық кесте</span><span className="block text-xs opacity-80">Әр пән бойынша 1–5 нұсқа, оқушы × нұсқа</span></span>
                <span aria-hidden>→</span>
              </button>
            )}
            {!query && sec === 'prep' && !subj && (
              <div className="mb-2 flex items-center gap-2 text-sm font-bold"><img src="/prep/nis.png" alt="" className="h-7 w-auto object-contain" />НЗМ дайындық</div>
            )}
            {!query && nested && !subj && (
              <div className="grid grid-cols-2 gap-2">
                {subjects.map((s) => (
                  <button key={s} onClick={() => setSubj(s)} className="rounded-xl border px-3.5 py-3 text-left transition hover:border-blue-400" style={{ borderColor: BRAND.line }}>
                    <div className="font-semibold">{s}</div>
                    <div className="text-xs" style={{ color: BRAND.muted }}>{rows.filter((r) => r.sec === sec && r.subj === s).length} {sec === 'prep' ? 'нұсқа' : 'тест'}</div>
                  </button>
                ))}
                {!subjects.length && <p className="col-span-2 py-6 text-center text-sm" style={{ color: BRAND.muted }}>Пән бойынша тест жоқ</p>}
              </div>
            )}
            {!query && sec === 'prep' && !subj && (
              <div className="mt-3 space-y-2">
                {([['bil', 'БИЛ дайындық'], ['rfmsh', 'РФМШ дайындық']] as const).map(([id, l]) => (
                  <div key={id} className="flex items-center gap-3 rounded-xl border px-3.5 py-2.5" style={{ borderColor: BRAND.line }}>
                    <img src={`/prep/${id}.png`} alt="" className="h-10 w-12 shrink-0 object-contain" />
                    <div><div className="font-semibold">{l}</div><div className="text-xs" style={{ color: BRAND.muted }}>Жақында</div></div>
                  </div>
                ))}
                {onFormulas && (
                  <button onClick={() => { setOpen(false); onFormulas() }} className="flex w-full items-center gap-3 rounded-xl bg-gradient-to-br from-indigo-700 via-blue-700 to-sky-500 px-3.5 py-3 text-left text-white">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xl font-black ring-1 ring-white/30">67</span>
                    <span><span className="block font-bold">67 формула</span><span className="block text-xs opacity-90">НЗМ · БИЛ · РФМШ · ашу және PDF</span></span>
                  </button>
                )}
              </div>
            )}
            {!query && nested && subj && (
              <button onClick={() => setSubj(null)} className="mb-2 text-sm font-semibold" style={{ color: BRAND.blue }}>← {sec === 'prep' ? 'Дайындық' : 'Пәндер'} · {subj}</button>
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
              {(query || !nested || subj) && !list.length && <p className="py-6 text-center text-sm" style={{ color: BRAND.muted }}>Ештеңе табылмады</p>}
            </div>
          </div>
        </Sheet>
      )}
    </div>
  )
}
