'use client'

import { useEffect, useMemo, useState } from 'react'
import { BRAND } from './shared'

type Cell = { pct: number; correct: number; total: number; at: string }
type Data = {
  today: string
  days: string[]
  overview: { id: string; name: string; total: number; done: number; avg: number | null }[]
  group: { id: string; name: string } | null
  students: string[]
  cells: Record<string, Record<string, Cell>>
  error?: string
}

const MON = ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел']
const WD = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб']
const label = (d: string) => `${Number(d.slice(8, 10))} ${MON[Number(d.slice(5, 7)) - 1]}`
const wd = (d: string) => WD[new Date(d + 'T00:00:00Z').getUTCDay()]
const tone = (p: number) => (p >= 85 ? { bg: '#DCFCE7', fg: '#15803D' } : p >= 60 ? { bg: '#FEF3C7', fg: '#B45309' } : { bg: '#FEE2E2', fg: '#B91C1C' })
const time = (iso: string) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Almaty' })

/** Күнделікті сөздік (100 сөз) нәтижелері: барлық топтар · бүгін және таңдалған топ · оқушы × күн */
export default function VocabResults({ groupId, onGroup }: { groupId?: string; onGroup: (id: string) => void }) {
  const [days, setDays] = useState(14)
  const [kind, setKind] = useState<'day' | 'evening'>('day')
  const [data, setData] = useState<Data | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let off = false
    setLoading(true)
    fetch(`/api/bilim-test/admin/vocab?days=${days}${kind === 'evening' ? '&kind=evening' : ''}${groupId ? `&group=${encodeURIComponent(groupId)}` : ''}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => !off && setData(j))
      .catch((e) => !off && setData({ error: String(e) } as Data))
      .finally(() => !off && setLoading(false))
    return () => {
      off = true
    }
  }, [groupId, days, kind])

  const rows = useMemo(() => {
    if (!data?.group) return []
    return data.students
      .map((name) => {
        const r = data.cells[name] ?? {}
        const vals = Object.values(r)
        return { name, r, count: vals.length, avg: vals.length ? Math.round(vals.reduce((a, c) => a + c.pct, 0) / vals.length) : null }
      })
      .sort((a, b) => b.count - a.count || (b.avg ?? -1) - (a.avg ?? -1) || a.name.localeCompare(b.name))
  }, [data])

  if (!data) return <p className="py-10 text-center text-sm" style={{ color: BRAND.muted }}>Жүктелуде…</p>
  if (data.error) return <p className="py-10 text-center text-sm" style={{ color: BRAND.red }}>{data.error}</p>

  const todayDone = data.overview.reduce((a, g) => a + g.done, 0)
  const todayTotal = data.overview.reduce((a, g) => a + g.total, 0)
  const selected = data.group?.id

  const tabs = (
    <div className="flex gap-1 rounded-xl p-1" style={{ background: BRAND.line }}>
      {([['day', 'Күндізгі · 100 сөз'], ['evening', 'Кешкі · Evening English 19:00–23:00']] as const).map(([k, l]) => (
        <button key={k} onClick={() => setKind(k)} className="flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold" style={kind === k ? { background: '#fff', color: BRAND.text } : { color: BRAND.muted }}>
          {l}
        </button>
      ))}
    </div>
  )

  return (
    <div className="space-y-6">
      {tabs}
      <section>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h2 className="font-semibold">Бүгін · {label(data.today)}</h2>
          <span className="text-sm" style={{ color: BRAND.muted }}>
            {todayDone} / {todayTotal} оқушы тапсырды
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {data.overview.map((g) => {
            const share = g.total ? g.done / g.total : 0
            return (
              <button
                key={g.id}
                onClick={() => onGroup(g.id)}
                className="rounded-xl border bg-white p-3 text-left transition hover:shadow-sm"
                style={{ borderColor: g.id === selected ? BRAND.blue : BRAND.line, boxShadow: g.id === selected ? `0 0 0 1px ${BRAND.blue}` : undefined }}
              >
                <div className="truncate text-sm font-semibold">{g.name}</div>
                <div className="mt-1 flex items-baseline justify-between text-xs" style={{ color: BRAND.muted }}>
                  <span>
                    <b className="text-base" style={{ color: BRAND.text }}>{g.done}</b> / {g.total} тапсырды
                  </span>
                  {g.avg !== null && <span>орташа <b style={{ color: tone(g.avg).fg }}>{g.avg}%</b></span>}
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: BRAND.line }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.round(share * 100)}%`, background: share >= 0.7 ? BRAND.green : share >= 0.4 ? '#F59E0B' : BRAND.red }} />
                </div>
              </button>
            )
          })}
          {!data.overview.length && <p className="text-sm" style={{ color: BRAND.muted }}>{kind === 'evening' ? 'Кешкі тест қосылған топ жоқ.' : 'Күнделікті сөздік қосылған топ жоқ.'}</p>}
        </div>
      </section>

      {data.group ? (
        <section className="rounded-2xl border bg-white" style={{ borderColor: BRAND.line }}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3" style={{ borderColor: BRAND.line }}>
            <div>
              <h2 className="font-semibold">{data.group.name}</h2>
              <p className="text-xs" style={{ color: BRAND.muted }}>
                {kind === 'evening' ? 'Әр кештегі 50 сұрақтың дұрыс пайызы (A2–B1–B2, 19:00–23:00).' : 'Әр күнгі 100 сөздің дұрыс пайызы. Оқушы бірнеше рет тапсырса — ең жақсысы.'} {loading && '· жаңартылуда…'}
              </p>
            </div>
            <div className="flex gap-1">
              {[7, 14, 30].map((n) => (
                <button key={n} onClick={() => setDays(n)} className="rounded-full px-3 py-1 text-xs font-semibold" style={days === n ? { background: BRAND.ink, color: '#fff' } : { border: `1px solid ${BRAND.line}` }}>
                  {n} күн
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-xs" style={{ color: BRAND.muted }}>
                  <th className="sticky left-0 z-10 bg-white px-3 py-2 text-left font-medium">Оқушы</th>
                  <th className="px-2 py-2 text-center font-medium">Күн</th>
                  <th className="px-2 py-2 text-center font-medium">Орташа</th>
                  {data.days.map((d) => (
                    <th key={d} className="whitespace-nowrap px-1 py-2 text-center font-medium" style={d === data.today ? { color: BRAND.blue } : undefined}>
                      <div>{label(d)}</div>
                      <div className="text-[10px]">{wd(d)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.name} className="border-t" style={{ borderColor: BRAND.line }}>
                    <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-3 py-1.5 font-medium">{r.name}</td>
                    <td className="px-2 text-center tabular-nums" style={{ color: r.count ? BRAND.text : BRAND.red }}>
                      {r.count}/{data.days.length}
                    </td>
                    <td className="px-2 text-center font-semibold tabular-nums" style={{ color: r.avg === null ? BRAND.muted : tone(r.avg).fg }}>
                      {r.avg === null ? '—' : `${r.avg}%`}
                    </td>
                    {data.days.map((d) => {
                      const c = r.r[d]
                      if (!c) return <td key={d} className="px-1 py-1 text-center text-xs" style={{ color: '#CBD2E0' }}>·</td>
                      const t = tone(c.pct)
                      return (
                        <td key={d} className="px-1 py-1 text-center">
                          <span title={`${c.correct}/${c.total} дұрыс · ${time(c.at)}`} className="inline-block min-w-[38px] rounded-md px-1 py-0.5 text-xs font-semibold tabular-nums" style={{ background: t.bg, color: t.fg }}>
                            {c.pct}
                          </span>
                        </td>
                      )
                    })}
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan={3 + data.days.length} className="px-3 py-6 text-center text-sm" style={{ color: BRAND.muted }}>
                      Бұл топта оқушы жоқ.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <p className="text-sm" style={{ color: BRAND.muted }}>Жоғарыдан күнделікті сөздігі бар топты таңдаңыз.</p>
      )}
    </div>
  )
}
