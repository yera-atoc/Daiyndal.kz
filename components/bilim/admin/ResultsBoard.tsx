'use client'

import { useMemo, useState } from 'react'
import { Download, FileText, RotateCw, Search } from 'lucide-react'
import { commonDelta, examMax, pct, ranking, rowTotal, sign, type Exam } from '@/lib/bilimTest'
import { BRAND, type Resp } from './shared'
import { exportResultsXlsx } from './exportExcel'
import NotSubmitted from './NotSubmitted'

type Filter = 'done' | 'all'

// Нәтижелер: жоғарыда қысқа қорытынды, сосын тек тапсырғандар (әдепкі). Телефонда — карточкалар, компьютерде — кесте.
export default function ResultsBoard({ data, exam, onOpen, onRefresh, at }: { data: Resp; exam: Exam; onOpen: (n: string) => void; onRefresh?: () => Promise<void>; at?: Date | null }) {
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const subs = useMemo(() => { const n = new Set(data.students.map((s) => s.full_name)); return data.submissions.filter((s) => n.has(s.student_name)) }, [data.students, data.submissions])
  const rk = useMemo(() => ranking(exam, subs), [exam, subs])
  const submittedBy = useMemo(() => {
    const m: Record<string, Set<string>> = {}
    for (const s of subs) (m[s.student_name] ??= new Set()).add(s.subject)
    return m
  }, [subs])
  const keyed = exam.subjects.filter((s) => (exam.answer_key[s.id] ?? []).some(Boolean))
  const prev = exam.practice || exam.standalone ? null : data.previous
  const max = examMax(exam)
  const names = data.students.map((s) => s.full_name)
  const nDone = names.filter((n) => submittedBy[n]).length
  const [filter, setFilter] = useState<Filter>(nDone ? 'done' : 'all')

  const rows = names
    .map((name) => ({ name, total: rowTotal(rk.scores[name]), delta: prev ? commonDelta(rk.scores[name], prev.scores[name]) : null, isNew: !!prev && rowTotal(rk.scores[name]) !== null && rowTotal(prev.scores[name]) === null, count: submittedBy[name]?.size ?? 0 }))
    .sort((a, b) => (b.total ?? -1) - (a.total ?? -1) || b.count - a.count || a.name.localeCompare(b.name))
  const query = q.trim().toLowerCase()
  const shown = rows.filter((r) => (filter === 'all' || r.count > 0) && (!query || r.name.toLowerCase().includes(query)))
  const totals = rows.map((r) => r.total).filter((t): t is number => t !== null)
  const avg = totals.length ? totals.reduce((p, c) => p + c, 0) / totals.length : null
  const best = rows.find((r) => r.total !== null)
  const pdf = (n: string) => `/admin/bilim-test/report?group=${exam.group_id}&exam=${exam.id}&student=${encodeURIComponent(n)}`
  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','))

  const refresh = async () => {
    if (!onRefresh) return
    setBusy(true)
    await onRefresh()
    setBusy(false)
  }

  return (
    <div className="space-y-4">
      {/* Қорытынды */}
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Тапсырды" value={`${nDone}/${names.length}`} sub={<Bar p={names.length ? nDone / names.length : 0} />} />
        <Stat label="Орташа" value={avg === null ? '—' : fmt(Math.round(avg * 10) / 10)} sub={avg === null ? `${max}-ден` : `${max}-ден · ${Math.round((avg / max) * 100)}%`} />
        <Stat label="Ең жоғары" value={best?.total ?? '—'} sub={best ? best.name.split(' ')[0] : 'әлі жоқ'} accent />
      </div>

      {keyed.length < exam.subjects.length && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          Жауап кілті {keyed.length}/{exam.subjects.length} пәнге ғана енгізілген — қалған пәндердің балы есептелмейді. «Тағы → Жауап кілті».
        </div>
      )}

      {!exam.practice && <NotSubmitted exam={exam} names={names} submittedBy={submittedBy} contacts={data.contacts} />}
      {exam.practice && <p className="text-xs" style={{ color: BRAND.muted }}>Дайындық нұсқасы: оқушы нәтижесін бірден көреді, айлық рейтингке кірмейді. Қайта тапсырса, соңғысы саналады.</p>}

      {/* Құралдар жолағы */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
          {([['done', `Тапсырғандар · ${nDone}`], ['all', `Барлығы · ${names.length}`]] as [Filter, string][]).map(([id, l]) => (
            <button key={id} onClick={() => setFilter(id)} className="whitespace-nowrap rounded-lg px-3 py-1.5" style={filter === id ? { background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.12)' } : { color: BRAND.muted }}>{l}</button>
          ))}
        </div>
        {names.length > 10 && (
          <label className="flex min-w-[9rem] flex-1 items-center gap-2 rounded-xl border bg-white px-3 py-1.5 sm:max-w-xs" style={{ borderColor: BRAND.line }}>
            <Search size={15} style={{ color: BRAND.muted }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Оқушы іздеу" className="w-full bg-transparent text-sm outline-none" />
          </label>
        )}
        <div className="ml-auto flex gap-2">
          <button onClick={() => exportResultsXlsx(data, exam).catch((e) => alert(e.message))} className="flex items-center gap-1.5 rounded-xl border bg-white px-3 py-2 text-sm font-semibold" style={{ borderColor: BRAND.line }} title="Excel файлын жүктеу">
            <Download size={16} /> <span className="hidden sm:inline">Excel</span>
          </button>
          {onRefresh && (
            <button disabled={busy} onClick={refresh} className="flex items-center gap-1.5 rounded-xl border bg-white px-3 py-2 text-sm font-semibold disabled:opacity-60" style={{ borderColor: BRAND.line }}
              title={at ? `Соңғы жаңарту ${at.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}. Бет өзі де жаңарып тұрады.` : 'Жаңарту'}>
              <RotateCw size={16} className={busy ? 'animate-spin' : ''} /> <span className="hidden sm:inline">Жаңарту</span>
            </button>
          )}
        </div>
      </div>

      {!shown.length && (
        <div className="rounded-2xl border-2 border-dashed bg-white p-8 text-center text-sm" style={{ borderColor: BRAND.line, color: BRAND.muted }}>
          {query ? 'Ешкім табылмады' : 'Әзірге ешкім тапсырмады'}
        </div>
      )}

      {/* Телефон: карточкалар */}
      {!!shown.length && (
        <div className="divide-y overflow-hidden rounded-2xl border bg-white md:hidden" style={{ borderColor: BRAND.line }}>
          {shown.map((r) => {
            const place = rk.place[r.name]
            return (
              <div key={r.name} className="flex items-center gap-3 px-3 py-2.5" style={{ opacity: r.count ? 1 : 0.5 }}>
                <span className="w-6 shrink-0 text-center text-sm font-semibold tabular-nums" style={{ color: place && place <= 3 ? BRAND.blue : BRAND.muted }}>{place ?? ''}</span>
                <button onClick={() => onOpen(r.name)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate font-semibold">{r.name}</span>
                  <span className="block truncate text-xs tabular-nums" style={{ color: BRAND.muted }}>
                    {r.count
                      ? exam.subjects.map((s) => { const v = rk.scores[r.name]?.[s.id]; return `${s.short} ${typeof v === 'number' ? v : submittedBy[r.name]?.has(s.id) ? '✓' : '—'}` }).join(' · ')
                      : 'тапсырмаған'}
                  </span>
                </button>
                {r.delta !== null && <span className={`shrink-0 text-xs font-semibold tabular-nums ${r.delta >= 0 ? 'text-blue-600' : 'text-red-600'}`}>{sign(r.delta)}</span>}
                {r.total !== null ? (
                  <span className="min-w-[2.75rem] shrink-0 rounded-lg px-2 py-1 text-center text-sm font-bold tabular-nums" style={{ background: totalBg(r.total, max) }}>{r.total}</span>
                ) : (
                  <span className="min-w-[2.75rem] shrink-0 text-center" style={{ color: '#CBD2DE' }}>—</span>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Компьютер: кесте */}
      {!!shown.length && (
        <div className="hidden overflow-x-auto rounded-2xl border bg-white md:block" style={{ borderColor: BRAND.line }}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-[11px] uppercase tracking-wide" style={{ borderColor: BRAND.line, color: BRAND.muted }}>
                <th className="w-10 px-3 py-2.5 text-center">№</th>
                <th className="sticky left-0 bg-white px-3 py-2.5">Аты-жөні</th>
                {exam.subjects.map((s) => (
                  <th key={s.id} className="px-3 py-2.5 text-right" title={s.name}>{s.short} <span className="font-normal normal-case">/{s.max}</span></th>
                ))}
                <th className="px-3 py-2.5 text-right">Жалпы /{max}</th>
                {prev && <th className="px-3 py-2.5 text-right" title={`${prev.title} сынағымен салыстыру`}>Өзгеріс</th>}
                <th className="w-16 px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.name} className="group border-b last:border-0 hover:bg-slate-50" style={{ borderColor: BRAND.line, opacity: r.count ? 1 : 0.5 }}>
                  <td className="px-3 py-2 text-center tabular-nums" style={{ color: BRAND.muted }}>{rk.place[r.name] ?? ''}</td>
                  <td className="sticky left-0 bg-white px-3 py-2 group-hover:bg-slate-50">
                    <button onClick={() => onOpen(r.name)} className="whitespace-nowrap text-left font-semibold hover:text-blue-600">{r.name}</button>
                  </td>
                  {exam.subjects.map((s) => {
                    const v = rk.scores[r.name]?.[s.id]
                    const low = typeof v === 'number' && pct(v, s.max) < 35
                    return (
                      <td key={s.id} className={`px-3 py-2 text-right tabular-nums ${low ? 'font-semibold text-red-600' : ''}`}>
                        {typeof v === 'number' ? v : submittedBy[r.name]?.has(s.id) ? <span className="text-xs" style={{ color: BRAND.muted }} title="Кілт енгізілмеген">✓</span> : <span style={{ color: '#CBD2DE' }}>—</span>}
                      </td>
                    )
                  })}
                  <td className="px-3 py-2 text-right">
                    {r.total !== null ? <span className="inline-block min-w-[3.25rem] rounded-lg px-2 py-0.5 text-center font-bold tabular-nums" style={{ background: totalBg(r.total, max) }}>{r.total}</span> : <span style={{ color: '#CBD2DE' }}>—</span>}
                  </td>
                  {prev && (
                    <td className={`px-3 py-2 text-right font-semibold tabular-nums ${r.delta === null ? '' : r.delta >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                      {r.delta !== null ? sign(r.delta) : r.isNew ? <span className="text-xs font-normal" style={{ color: BRAND.muted }}>жаңа</span> : <span style={{ color: '#CBD2DE' }}>—</span>}
                    </td>
                  )}
                  <td className="px-3 py-2 text-right">
                    {r.count > 0 && (
                      <a href={pdf(r.name)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-blue-600 opacity-70 hover:bg-blue-50 hover:opacity-100" title="Оқушының PDF есебі">
                        <FileText size={14} /> PDF
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs" style={{ color: BRAND.muted }}>
        Оқушыны басса — жауап парағы, PDF есебі, түзету. {prev ? `«Өзгеріс» — ${prev.title} сынағымен салыстыру. ` : ''}Қызыл — пәннің 35%-ынан төмен.
      </p>
    </div>
  )
}

function Stat({ label, value, sub, accent }: { label: string; value: React.ReactNode; sub?: React.ReactNode; accent?: boolean }) {
  return (
    <div className="min-w-0 rounded-2xl border bg-white px-3 py-2.5 md:px-4 md:py-3" style={{ borderColor: BRAND.line }}>
      <div className="truncate text-[11px] font-medium uppercase tracking-wide" style={{ color: BRAND.muted }}>{label}</div>
      <div className="font-display text-2xl leading-tight md:text-3xl" style={accent ? { color: BRAND.blue } : undefined}>{value}</div>
      {sub && <div className="truncate text-xs" style={{ color: BRAND.muted }}>{sub}</div>}
    </div>
  )
}

function Bar({ p }: { p: number }) {
  return (
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full" style={{ width: `${Math.round(p * 100)}%`, background: p >= 0.9 ? BRAND.green : BRAND.blue }} />
    </div>
  )
}

export function totalBg(t: number, max: number) {
  const p = Math.min(1, t / max)
  const a = 0.12 + p * 0.6
  return `rgba(22,163,74,${a.toFixed(2)})`
}
