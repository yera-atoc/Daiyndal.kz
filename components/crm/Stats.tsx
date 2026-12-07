'use client'

// Апталық статистика: әр топ бойынша сынақ балы, өзгеріс, әлсіз тақырыптар, белсенділік және назар керек оқушылар
import { useEffect, useMemo, useState } from 'react'
import { BRAND, Badge, Kpi, Panel, selCls } from './core'
import type { StatGroup } from '@/lib/weeklyStats'

const tone = (v: number | null) => (v == null ? BRAND.muted : v >= 80 ? '#15803D' : v >= 60 ? '#B45309' : '#B91C1C')
const signed = (n: number | null, suf = '') => (n == null ? '—' : n > 0 ? `+${n}${suf}` : `${n}${suf}`)

export default function Stats() {
  const [d, setD] = useState<{ groups: StatGroup[]; journalEmpty: boolean } | null>(null)
  const [err, setErr] = useState('')
  const [gid, setGid] = useState('')
  const [onlyFlag, setOnlyFlag] = useState(false)
  useEffect(() => {
    fetch('/api/admin/stats', { cache: 'no-store' })
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error || 'Жүктелмеді')
        setD(j)
      })
      .catch((e) => setErr(e.message))
  }, [])
  const groups = d?.groups ?? []
  const g = groups.find((x) => x.id === gid)
  const flagged = useMemo(() => groups.flatMap((x) => x.students.filter((s) => s.flags.length).map((s) => ({ ...s, group: x.name }))), [groups])

  if (err) return <p className="text-sm" style={{ color: BRAND.red }}>{err}</p>
  if (!d) return <p className="text-sm" style={{ color: BRAND.muted }}>Есептелуде… (барлық топтың сынақтары, 10–20 секунд)</p>

  const all = groups.flatMap((x) => x.students)
  const scored = all.filter((s) => s.pct != null)
  const active = all.filter((s) => s.week > 0).length
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <Kpi label="Оқушы (Білім тексеру)" value={String(all.length)} sub={`${groups.length} топ`} />
        <Kpi label="Орташа балл, соңғы сынақ" value={scored.length ? `${Math.round(scored.reduce((a, s) => a + s.pct!, 0) / scored.length)}%` : '—'} />
        <Kpi label="Осы аптада белсенді" value={`${active} / ${all.length}`} sub="кемі бір жұмыс тапсырған" />
        <Kpi label="Назар керек" value={String(flagged.length)} tone={flagged.length ? BRAND.red : undefined} sub="балл түскен, белсенділігі тоқтаған" />
      </div>
      {d.journalEmpty && (
        <p className="rounded-xl px-4 py-3 text-sm" style={{ background: '#FFFBEB', color: '#92400E' }}>
          Қатысу мен үй жұмысы бағаналары бос: сабақ журналы әлі толтырылмаған. Мұғалімдер немесе әкімші белгілей бастағанда өзі толады.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <select value={gid} onChange={(e) => setGid(e.target.value)} className={selCls}>
          <option value="">Барлық топтар — шолу</option>
          {groups.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.students.length})</option>)}
        </select>
        {g && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyFlag} onChange={(e) => setOnlyFlag(e.target.checked)} /> Тек назар керектер
          </label>
        )}
      </div>

      {!g && (
        <>
          <Panel title="Топтар" note="Соңғы жарияланған айлық сынақ бойынша. Топты басып, оқушыларын көріңіз.">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs" style={{ color: BRAND.muted }}>
                    <th className="py-1.5">Топ</th><th>Сынақ</th><th className="text-right">Орташа</th><th className="text-right">Өзгеріс</th><th className="text-right">Белсенді</th><th className="text-right">Назар</th><th>Әлсіз тақырыптар</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((x) => (
                    <tr key={x.id} onClick={() => setGid(x.id)} className="cursor-pointer border-t hover:bg-slate-50" style={{ borderColor: BRAND.line }}>
                      <td className="py-2 font-medium">{x.name}</td>
                      <td className="text-xs" style={{ color: BRAND.muted }}>{x.exam?.title ?? 'жарияланған сынақ жоқ'}</td>
                      <td className="text-right font-semibold tabular-nums" style={{ color: tone(x.avg) }}>{x.avg != null ? `${x.avg}%` : '—'}</td>
                      <td className="text-right tabular-nums" style={{ color: (x.avgDelta ?? 0) < 0 ? BRAND.red : '#15803D' }}>{signed(x.avgDelta, ' п.')}</td>
                      <td className="text-right tabular-nums">{x.active7}/{x.students.length}</td>
                      <td className="text-right tabular-nums" style={{ color: BRAND.red }}>{x.students.filter((s) => s.flags.length).length || ''}</td>
                      <td className="max-w-[280px] truncate text-xs">{x.weak.slice(0, 3).map((t) => `${t.topic} (${t.pct}%)`).join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          {flagged.length > 0 && (
            <Panel title={`Назар керек оқушылар · ${flagged.length}`} note="Балл түскен, 40%-дан төмен, осы аптада ештеңе тапсырмаған, сынақты тапсырмаған">
              <div className="divide-y" style={{ borderColor: BRAND.line }}>
                {flagged.slice(0, 80).map((s) => (
                  <div key={s.group + s.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                    <span className="min-w-[160px] flex-1 font-medium">{s.name} <span className="font-normal" style={{ color: BRAND.muted }}>· {s.group}</span></span>
                    {s.flags.map((f) => <Badge key={f} bg="#FEF2F2" fg="#B91C1C">{f}</Badge>)}
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </>
      )}

      {g && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Kpi label="Орташа балл" value={g.avg != null ? `${g.avg}%` : '—'} sub={g.exam ? g.exam.title : 'сынақ жоқ'} tone={tone(g.avg)} />
            <Kpi label="Алдыңғы сынақпен" value={signed(g.avgDelta, ' п.')} sub={g.prevTitle ?? '—'} />
            <Kpi label="Осы аптада белсенді" value={`${g.active7} / ${g.students.length}`} />
          </div>
          {g.weak.length > 0 && (
            <Panel title="Топтың әлсіз тақырыптары" note="Соңғы сынақта 70%-дан төмен орындалған тақырыптар — келесі аптаның сабақтарына қосыңыз">
              <div className="flex flex-wrap gap-2">
                {g.weak.map((t) => <Badge key={t.topic} bg="#FEF3C7" fg="#92400E">{t.topic} · {t.pct}%</Badge>)}
              </div>
            </Panel>
          )}
          <Panel title="Оқушылар">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs" style={{ color: BRAND.muted }}>
                    <th className="py-1.5">Оқушы</th><th className="text-right">Балл</th><th className="text-right">Өзгеріс</th><th className="text-right">Орын</th><th className="text-right">7 күн</th><th className="text-right">Қатысу</th><th className="text-right">ҮЖ</th><th>Әлсіз тақырыптар</th><th>Назар</th>
                  </tr>
                </thead>
                <tbody>
                  {g.students.filter((s) => !onlyFlag || s.flags.length).map((s) => (
                    <tr key={s.id} className="border-t align-top" style={{ borderColor: BRAND.line }}>
                      <td className="py-2 font-medium">{s.name}</td>
                      <td className="text-right tabular-nums" style={{ color: tone(s.pct) }}>{s.total != null ? `${s.total}/${s.max}` : '—'}</td>
                      <td className="text-right tabular-nums" style={{ color: (s.delta ?? 0) < 0 ? BRAND.red : '#15803D' }}>{signed(s.delta)}</td>
                      <td className="text-right tabular-nums">{s.place ? `${s.place}/${s.of}` : '—'}</td>
                      <td className="text-right tabular-nums">{s.week}</td>
                      <td className="text-right tabular-nums">{s.att != null ? `${s.att}%` : '—'}</td>
                      <td className="text-right tabular-nums">{s.hw != null ? `${s.hw}%` : '—'}</td>
                      <td className="max-w-[220px] text-xs">{s.weak.join(', ')}</td>
                      <td className="max-w-[220px] text-xs" style={{ color: BRAND.red }}>{s.flags.join(' · ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}
    </div>
  )
}
