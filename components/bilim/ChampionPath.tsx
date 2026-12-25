'use client'

// «Чемпион жолы»: оқушының қыркүйектен емтиханға дейінгі жолы — айлық Білім тексеру сынақтары,
// арасындағы апталық тесттер, соңында нағыз емтихан. Астында — әр оқушыға жеке «нені тарту керек».
import { useEffect, useMemo, useState } from 'react'
import { countdown, type SeasonConfig, type SeasonView } from '@/lib/bilimSeason'
import { isWeeklyId, dayLabel } from '@/lib/weeklyTest'
import { loadLevelUp, invalidateLevelUp } from '@/components/bilim/LevelUp'
import { NIS_GRANT_2026 } from '@/lib/nisGrant'

type WeeklyResult = { examId: string; title: string; score: number | null; max: number; place: number | null; of: number }
type Growth = { id: string; name: string; topic: string | null; gain: number }
type Skill = { subject: string; topic: string; level: number; pct: number }
type LU = {
  total: number
  max: number
  target: { name: string; min: number; gap: number }
  points?: { goal?: number }
  growth: Growth[]
  skills: Skill[]
  subjects: { id: string; name: string; score: number; max: number; pct: number; delta: number | null }[]
  tip: { subjectName: string; text: string }
}

type Step =
  | { kind: 'month'; key: string; name: string; total: number | null; max: number | null; place: number | null; of: number; delta: number | null; state: 'done' | 'wait' | 'soon' }
  | { kind: 'week'; key: string; name: string; total: number | null; max: number; place: number | null; of: number; date: string }

const weekDate = (id: string) => id.match(/_w-(\d{4}-\d{2}-\d{2})/)?.[1] ?? ''
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)

export function buildPath(season: SeasonView, results: WeeklyResult[]): Step[] {
  const me = season.rows.find((r) => r.me)
  const weeks = results
    .filter((r) => isWeeklyId(r.examId) || !!(r as { weekDate?: string }).weekDate)
    .map((r) => ({ ...r, date: (r as { weekDate?: string }).weekDate || weekDate(r.examId) }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const steps: Step[] = []
  let prev: number | null = null
  let prevMax: number | null = null
  const nowMonth = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7)
  for (const m of season.months) {
    const cell = me?.cells[m.month] ?? null
    const state: 'done' | 'wait' | 'soon' = cell ? 'done' : m.month <= nowMonth && (m.kind !== 'none' || season.mine?.[m.month]) ? 'wait' : 'soon'
    // Ұпайлар максимумы әр айда әртүрлі болуы мүмкін — өзгерісті пайызбен салыстырамыз
    const delta = cell && prev !== null && prevMax ? pct(cell.total, cell.max) - pct(prev, prevMax) : null
    steps.push({ kind: 'month', key: m.month, name: m.name, total: cell?.total ?? null, max: cell?.max ?? m.max, place: cell?.place ?? null, of: m.of, delta, state })
    if (cell) {
      prev = cell.total
      prevMax = cell.max
    }
    for (const w of weeks.filter((x) => x.date.slice(0, 7) === m.month)) {
      steps.push({ kind: 'week', key: w.examId, date: w.date, name: `${w.title.replace(/\s*·.*$/, '')} · ${dayLabel(w.date).slice(0, 5)}`, total: w.score, max: w.max, place: w.place, of: w.of })
    }
  }
  return steps
}

const fmtD = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}`
const round5 = (x: number) => Math.round(x / 5) * 5

export default function ChampionPath({ season, cfg, results, nish }: { season: SeasonView; cfg: SeasonConfig; results: WeeklyResult[]; nish: boolean }) {
  const steps = useMemo(() => buildPath(season, results), [season, results])
  const [lu, setLu] = useState<LU | null>(null)
  const [goal, setGoal] = useState(0)
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState('')
  const [all, setAll] = useState(false)
  const lsKey = `bt_goal_score:${season.months[0]?.month ?? ''}`
  useEffect(() => {
    if (!nish) {
      try { setGoal(Number(localStorage.getItem(lsKey)) || 0) } catch {}
      return
    }
    loadLevelUp()
      .then((r) => { setLu((r.data as unknown as LU) ?? null); setGoal(r.goalScore ?? 0) })
      .catch(() => setLu(null))
  }, [nish, lsKey])

  // Шкала: айлық сынақтың толық баллы (НИШ — 1500)
  const me = season.rows.find((r) => r.me)
  const lastMonth = [...season.months].reverse().find((m) => me?.cells[m.month])
  const lastCell = lastMonth ? me!.cells[lastMonth.month]! : null
  const M = lastCell?.max || season.months.find((m) => m.max)?.max || 1500
  const pts = steps
    .filter((s) => s.total !== null && s.max)
    .map((s) => ({ key: s.key, kind: s.kind, name: s.name, date: s.kind === 'week' ? s.date : `${s.key}-28`, v: Math.round((s.total! / s.max!) * M), place: s.place, of: s.of }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const last = pts[pts.length - 1] ?? null
  const best = pts.reduce((m, p) => Math.max(m, p.v), 0)
  const days = countdown(new Date(), new Date(cfg.examDate)).totalDays
  const weeks = Math.max(1, Math.ceil(days / 7))

  const save = async (v: number) => {
    const g = Math.max(0, Math.min(M, Math.round(v)))
    setGoal(g)
    setEdit(false)
    if (!nish) { try { localStorage.setItem(lsKey, String(g)) } catch {}; return }
    await fetch('/api/bilim-test/levelup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'goalScore', score: g }) }).catch(() => null)
    invalidateLevelUp()
  }

  // Мақсатқа жету жоспары: жетпейтін балл пәндерге «өсу қоры» бойынша бөлінеді
  const subj = (lu?.subjects?.length
    ? lu.subjects.map((x) => ({ id: x.id, name: x.name, score: x.score, max: x.max }))
    : lastMonth && lastCell
      ? lastMonth.subjects.map((x) => ({ id: x.id, name: x.short, score: Number(lastCell.scores?.[x.id] ?? 0), max: x.max }))
      : []
  ).filter((x) => x.max > 0)
  const base = lu?.total ?? lastCell?.total ?? last?.v ?? 0
  const gap = goal ? goal - base : 0
  const room = subj.reduce((a, x) => a + Math.max(0, x.max - x.score), 0)
  const plan = gap > 0 && room > 0
    ? subj
        .map((x) => {
          const r = Math.max(0, x.max - x.score)
          // әлсіз пәнге көбірек: өсу қоры × (1 + әлсіздік)
          return { ...x, w: r * (1 + r / x.max) }
        })
        .map((x, _, arr) => {
          const W = arr.reduce((a, y) => a + y.w, 0)
          return { ...x, add: Math.min(x.max - x.score, round5((gap * x.w) / W)) }
        })
        .sort((a, b) => b.add - a.add || a.score / a.max - b.score / b.max)
    : []
  const schools = goal ? NIS_GRANT_2026.filter((x) => goal >= x.min).length : 0
  const topicFor = (id: string) => lu?.growth?.find((g) => g.id === id)?.topic ?? lu?.skills?.find((k) => k.subject === id && k.level <= 2)?.topic ?? null

  // ─── Сызба ───
  const W = 340, H = 180, PL = 34, PR = 14, PT = 14, PB = 26
  const lo = Math.max(0, Math.floor((Math.min(goal || M, ...pts.map((p) => p.v), M) - 150) / 100) * 100)
  const hi = M
  const n = pts.length + 1 // соңғы орын — емтихан
  const X = (i: number) => PL + (n <= 1 ? 0 : (i * (W - PL - PR)) / (n - 1))
  const Y = (v: number) => PT + (1 - (v - lo) / Math.max(1, hi - lo)) * (H - PT - PB)
  const grid = [lo, lo + (hi - lo) / 2, hi].map((v) => Math.round(v))

  return (
    <section className="mb-5 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white">
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div>
          <h3 className="text-lg font-extrabold">🏆 Чемпион жолы</h3>
          <p className="mt-0.5 text-xs text-slate-500">{cfg.examName} ({cfg.examLabel}) — {days} күн қалды · {M} баллдан</p>
        </div>
        <button type="button" onClick={() => { setDraft(String(goal || '')); setEdit(true) }} className="shrink-0 rounded-xl bg-amber-500 px-3 py-1.5 text-center text-white">
          <span className="block text-[10px] font-semibold uppercase leading-none opacity-80">Мақсатым</span>
          <span className="block text-lg font-black leading-tight tabular-nums">{goal || '—'}</span>
        </button>
      </div>

      {(edit || !goal) && (
        <div className="mx-4 mt-3 rounded-xl border border-amber-300 bg-white p-3">
          <p className="text-sm font-semibold">Емтиханда қанша балл алғың келеді? (ең көбі {M})</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[1200, 1300, 1400, 1450, 1500].filter((v) => v <= M).map((v) => (
              <button key={v} onClick={() => save(v)} className={`rounded-lg px-3 py-1.5 text-sm font-bold ${goal === v ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-800'}`}>{v}</button>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="Өз балың, мыс. 1420" className="min-w-0 flex-1 rounded-lg border-2 border-slate-200 px-3 py-1.5 text-base outline-none focus:border-amber-500" />
            <button disabled={!draft} onClick={() => save(Number(draft))} className="rounded-lg bg-slate-900 px-3 text-sm font-semibold text-white disabled:opacity-40">Сақтау</button>
            {goal > 0 && <button onClick={() => setEdit(false)} className="px-2 text-sm text-slate-500">✕</button>}
          </div>
        </div>
      )}

      {pts.length > 0 ? (
        <div className="px-2 pt-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Нәтижелердің өсу сызығы">
            {grid.map((g) => (
              <g key={g}>
                <line x1={PL} x2={W - PR} y1={Y(g)} y2={Y(g)} stroke="#E8E2D0" strokeWidth="1" />
                <text x={PL - 4} y={Y(g) + 3} textAnchor="end" fontSize="9" fill="#9A8F75">{g}</text>
              </g>
            ))}
            {goal > 0 && (
              <g>
                <line x1={PL} x2={W - PR} y1={Y(goal)} y2={Y(goal)} stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="5 4" />
                <text x={W - PR} y={Y(goal) - 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#B45309">мақсат {goal}</text>
              </g>
            )}
            {last && goal > 0 && (
              <line x1={X(pts.length - 1)} y1={Y(last.v)} x2={X(n - 1)} y2={Y(goal)} stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="2 4" />
            )}
            <polyline points={pts.map((p, i) => `${X(i)},${Y(p.v)}`).join(' ')} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((p, i) => (
              <circle key={p.key} cx={X(i)} cy={Y(p.v)} r={p.kind === 'month' ? 4.5 : 3} fill={p.kind === 'month' ? '#2563EB' : '#fff'} stroke="#2563EB" strokeWidth="2" />
            ))}
            {last && (
              <text x={X(pts.length - 1)} y={Y(last.v) - 9} textAnchor={pts.length > 1 ? 'middle' : 'start'} fontSize="11" fontWeight="800" fill="#1E3A8A">{last.v}</text>
            )}
            <text x={X(n - 1)} y={H - 8} textAnchor="end" fontSize="10" fontWeight="700" fill="#B45309">🏆 емтихан</text>
            {pts.map((p, i) => (i === 0 || i === pts.length - 1 || p.kind === 'month') && X(i) < W - PR - 62 && (
              <text key={'l' + p.key} x={X(i)} y={H - 8} textAnchor="middle" fontSize="9" fill="#9A8F75">{p.kind === 'month' ? p.name.slice(0, 3) : fmtD(p.date)}</text>
            ))}
          </svg>
          <p className="px-2 text-[11px] text-slate-500">● айлық сынақ · ○ апталық тест{best ? ` · ең жоғарғы: ${best}` : ''}</p>
        </div>
      ) : (
        <p className="px-4 pt-3 text-sm text-slate-500">Бірінші сынақтан кейін мұнда сенің өсу сызығың шығады.</p>
      )}

      {goal > 0 && (
        <div className="mt-3 border-t border-amber-100 bg-white px-4 py-3">
          {gap > 0 ? (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-extrabold">Мақсатқа жету жолы</span>
                <span className="text-sm">қазір <b className="tabular-nums">{base}</b> → <b className="tabular-nums text-amber-700">{goal}</b></span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Тағы <b className="text-red-600">{gap}</b> балл керек: {weeks} аптада — <b>аптасына ~{Math.ceil(gap / weeks)} балл</b>.
                {schools > 0 && <> Бұл балл <b>{schools}</b> НЗМ-нің грант шегінен асады.</>}
              </p>
              {plan.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {plan.map((x) => {
                    const t = topicFor(x.id)
                    return (
                      <li key={x.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
                        <div className="flex items-baseline justify-between gap-2">
                          <b>{x.name}</b>
                          {x.add > 0 ? (
                            <span className="tabular-nums text-slate-600">{x.score} → {x.score + x.add} <b className="text-emerald-700">+{x.add}</b></span>
                          ) : (
                            <span className="tabular-nums text-slate-600">{x.score} / {x.max}</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {x.score >= x.max ? '✓ Толық балл — осы деңгейді ұстап тұр' : x.add > 0 ? `${t ? `«${t}» тақырыбынан бастап, ` : ''}күнделікті тест + қатемен жұмыс` : 'Жақсы деңгей — апталық тесттерде тұрақтылықты сақта'}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                💡 Ең көп балл <b>{plan.find((x) => x.add > 0)?.name ?? 'әлсіз пәннен'}</b> келеді. Күн сайын осы пәннің күнделікті тестін тапсыр, әр апталық тесттен кейін қатеңді талда.
              </p>
            </>
          ) : (
            <p className="text-sm font-semibold text-emerald-700">🎉 Мақсатыңа жеттің ({base} / {goal})! Енді жоғарырақ мақсат қой немесе нәтижені ұстап тұр.</p>
          )}
        </div>
      )}

      {pts.length > 0 && (
        <div className="border-t border-amber-100 bg-white px-4 py-2">
          <button onClick={() => setAll((v) => !v)} className="w-full py-1 text-center text-xs font-semibold text-amber-700">{all ? 'Жасыру' : `Барлық нәтиже (${pts.length})`}</button>
          {all && (
            <ul className="mt-1 divide-y divide-slate-100 text-sm">
              {[...pts].reverse().map((p) => (
                <li key={p.key} className="flex items-baseline justify-between gap-2 py-1.5">
                  <span className={p.kind === 'month' ? 'font-semibold' : 'text-slate-600'}>{p.kind === 'month' ? `${p.name} · айлық` : `Апталық · ${fmtD(p.date)}`}</span>
                  <span className="tabular-nums"><b>{p.v}</b>{p.place ? <span className="ml-1 text-xs text-slate-400">· {p.place}/{p.of}</span> : null}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
