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
  | { kind: 'week'; key: string; name: string; total: number | null; max: number; place: number | null; of: number }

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
      steps.push({ kind: 'week', key: w.examId, name: `${w.title.replace(/\s*·.*$/, '')} · ${dayLabel(w.date).slice(0, 5)}`, total: w.score, max: w.max, place: w.place, of: w.of })
    }
  }
  return steps
}

export default function ChampionPath({ season, cfg, results, nish }: { season: SeasonView; cfg: SeasonConfig; results: WeeklyResult[]; nish: boolean }) {
  const steps = useMemo(() => buildPath(season, results), [season, results])
  const [lu, setLu] = useState<LU | null>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!nish) return
    loadLevelUp()
      .then((r) => setLu((r.data as unknown as LU) ?? null))
      .catch(() => setLu(null))
  }, [nish])
  const [goal, setGoal] = useState<number>(0)
  const [saving, setSaving] = useState(false)
  useEffect(() => setGoal(lu?.points?.goal ?? 0), [lu?.points?.goal])
  const pickGoal = async (g: number) => {
    setSaving(true)
    try {
      const r = await fetch('/api/bilim-test/levelup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'goal', goal: g }) })
      const j = await r.json()
      if (r.ok && j.data) {
        invalidateLevelUp()
        setLu(j.data as LU)
      }
    } finally {
      setSaving(false)
    }
  }
  const auto = !goal
  const days = countdown(new Date(), new Date(cfg.examDate)).totalDays
  const done = steps.filter((s) => s.kind === 'month' && s.state === 'done').length
  const months = steps.filter((s) => s.kind === 'month').length
  const shown = open ? steps : steps.filter((s) => s.kind === 'month')

  // НИШ емес маусым топтары (БИЛ): соңғы айдағы пән баллдарынан ең әлсіз 2 пән
  const me = season.rows.find((r) => r.me)
  const lastMonth = [...season.months].reverse().find((m) => me?.cells[m.month])
  const lastCell = lastMonth ? me!.cells[lastMonth.month]! : null
  const simpleWeak = lastMonth && lastCell
    ? lastMonth.subjects
        .map((s) => ({ name: s.short, p: pct(Number(lastCell.scores?.[s.id] ?? 0), s.max) }))
        .sort((a, b) => a.p - b.p)
        .slice(0, 2)
    : []

  return (
    <section className="mb-5 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white">
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div>
          <h3 className="text-lg font-extrabold">🏆 Чемпион жолы</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {months} кезеңнің {done}-і өтті · {cfg.examName} ({cfg.examLabel}) — {days} күн қалды
          </p>
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700">
          {open ? 'Апталықтарды жасыру' : 'Апталықтармен'}
        </button>
      </div>

      <ol className="relative mx-4 mt-4 border-l-2 border-dashed border-amber-300 pb-1 pl-5">
        {shown.map((s) =>
          s.kind === 'month' ? (
            <li key={s.key} className="relative mb-3">
              <span
                className={`absolute -left-[31px] top-1 grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold ${
                  s.state === 'done' ? 'bg-blue-600 text-white' : s.state === 'wait' ? 'bg-amber-400 text-white' : 'border-2 border-slate-300 bg-white text-slate-400'
                }`}
              >
                {s.state === 'done' ? '✓' : ''}
              </span>
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-bold ${s.state === 'soon' ? 'text-slate-400' : ''}`}>{s.name}</span>
                {s.total !== null && s.max ? (
                  <span className="tabular-nums">
                    <b>{s.total}</b>
                    <span className="text-xs text-slate-400"> / {s.max}</span>
                    {s.delta !== null && s.delta !== 0 && (
                      <span className={`ml-2 text-xs font-semibold ${s.delta > 0 ? 'text-emerald-600' : 'text-red-600'}`}>{s.delta > 0 ? '▲' : '▼'} {Math.abs(s.delta)}%</span>
                    )}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">{s.state === 'wait' ? 'Нәтиже күтілуде' : 'Алда'}</span>
                )}
              </div>
              {s.total !== null && s.max ? (
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct(s.total, s.max)}%` }} />
                  </div>
                  <span className="text-[11px] text-slate-500">{s.place ? `${s.place}-орын / ${s.of}` : ''}</span>
                </div>
              ) : null}
            </li>
          ) : (
            <li key={s.key} className="relative mb-2 ml-2">
              <span className="absolute -left-[33px] top-1.5 h-2.5 w-2.5 rounded-full bg-amber-400" />
              <div className="flex items-baseline justify-between gap-2 text-sm text-slate-600">
                <span>{s.name}</span>
                {s.total !== null ? (
                  <span className="tabular-nums">
                    {s.total}
                    <span className="text-xs text-slate-400"> / {s.max}</span>
                    {s.place ? <span className="ml-1 text-[11px] text-slate-400">· {s.place}-орын</span> : null}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">күтілуде</span>
                )}
              </div>
            </li>
          )
        )}
        <li className="relative">
          <span className="absolute -left-[35px] top-0 text-2xl">🏆</span>
          <div className="font-extrabold text-amber-700">{cfg.examName}</div>
          <div className="text-xs text-slate-500">{cfg.examLabel}</div>
          {lu?.target && (
            <div className="mt-1 text-sm">
              Мақсат:{' '}
              <select
                aria-label="Мақсат мектебі"
                value={goal}
                disabled={saving}
                onChange={(e) => pickGoal(Number(e.target.value))}
                className="rounded-md border border-amber-300 bg-white px-1.5 py-0.5 text-sm font-bold"
              >
                <option value={0}>{auto && lu.target ? `${lu.target.name} (автоматты)` : 'Автоматты — ең жақын шек'}</option>
                {NIS_GRANT_2026.map((x, i) => ({ ...x, i: i + 1 }))
                  .sort((a, b) => b.min - a.min)
                  .map((x) => (
                    <option key={x.i} value={x.i}>{x.name} — {x.min}</option>
                  ))}
              </select>{' '}
              — {lu.target.min} балл.{' '}
              {lu.target.gap > 0 ? (
                <>Қазір <b>{lu.total}</b>, жетпейтіні: <b className="text-red-600">{lu.target.gap}</b> балл.</>
              ) : (
                <span className="font-semibold text-emerald-600">Мақсатқа жеттің! Енді ұстап тұр.</span>
              )}
            </div>
          )}
        </li>
      </ol>

      {(lu?.growth?.length || simpleWeak.length) ? (
        <div className="mt-3 border-t border-amber-100 bg-white px-4 py-3">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Жолды қысқарту үшін не тарту керек</div>
          {lu?.growth?.length ? (
            <ul className="space-y-1.5">
              {lu.growth.map((g) => (
                <li key={g.id} className="flex items-start gap-2 text-sm">
                  <span className="mt-0.5 rounded-md bg-emerald-50 px-1.5 text-xs font-bold text-emerald-700">+{g.gain}</span>
                  <span>
                    <b>{g.name}</b>
                    {g.topic ? <> — «{g.topic}» тақырыбын қайтала</> : <> — қатемен жұмыс жаса</>}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="space-y-1.5">
              {simpleWeak.map((w) => (
                <li key={w.name} className="text-sm">
                  <b>{w.name}</b> — соңғы сынақта {w.p}%. Осы пәннен қатемен жұмыс жаса.
                </li>
              ))}
            </ul>
          )}
          {lu?.skills?.some((k) => k.level <= 2) && (
            <p className="mt-2 text-xs text-slate-500">
              Ең әлсіз тақырыптар:{' '}
              {lu.skills
                .filter((k) => k.level <= 2)
                .slice(0, 3)
                .map((k) => `${k.topic} (${k.pct}%)`)
                .join(', ')}
            </p>
          )}
          {lu?.tip?.text && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
              💡 <b>{lu.tip.subjectName}:</b> {lu.tip.text}
            </p>
          )}
        </div>
      ) : null}
    </section>
  )
}
