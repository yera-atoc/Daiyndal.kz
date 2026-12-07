'use client'

import { useState } from 'react'
import { Eye, EyeOff, MessageCircle } from 'lucide-react'
import {
  BRAND,
  Badge,
  Empty,
  Kpi,
  Panel,
  btnDark,
  dmy,
  hhmm,
  monthTitle,
  payInfo,
  shiftDays,
  tg,
  waLink,
  weekday,
  type CStudent,
  type CrmData,
} from './core'

export default function Overview({
  data,
  onStudent,
  onPay,
  onAttendance,
  go,
}: {
  data: CrmData
  onStudent: (id: string) => void
  onPay: (id: string) => void
  onAttendance: (groupId: string | null) => void
  go: (view: string) => void
}) {
  // Сандар әдепкіде жасырын — бөгде адамдар (ата-аналар) экранды көрмесін
  const [hide, setHide] = useState(true)
  const H = (v: string) => (hide ? '•••' : v)
  const { today, students, payments, attendance, schedule, groups, teachers } = data
  const active = students.filter((s) => (s.status ?? 'active') === 'active')
  const month = today.slice(0, 7)
  const prevMonth = shiftDays(`${month}-01`, -1).slice(0, 7)
  const sumMonth = (ym: string) => payments.filter((p) => p.paid_on.startsWith(ym)).reduce((a, p) => a + (p.amount ?? 0), 0)
  const thisRev = sumMonth(month)
  const lastRev = sumMonth(prevMonth)
  const withPay = active.map((s) => ({ s, p: payInfo(s, today) }))
  const overdue = withPay.filter((x) => x.p.kind === 'overdue').sort((a, b) => (a.p.days ?? 0) - (b.p.days ?? 0))
  const soon = withPay.filter((x) => x.p.kind === 'today' || x.p.kind === 'soon').sort((a, b) => (a.p.days ?? 0) - (b.p.days ?? 0))
  const debt = overdue.reduce((a, x) => a + (x.s.payment_amount ?? 0), 0)
  const noPlan = withPay.filter((x) => x.p.kind === 'none').length

  const from30 = shiftDays(today, -30)
  const att30 = attendance.filter((a) => a.date >= from30 && a.date <= today && !a.excused)
  const attRate = att30.length ? att30.filter((a) => a.present).length / att30.length : null

  const todaySlots = schedule.filter((s) => s.day_of_week === weekday(today)).sort((a, b) => a.start_time.localeCompare(b.start_time))
  const markedToday = new Set(attendance.filter((a) => a.date === today).map((a) => a.student_id))

  // Соңғы 6 айдың түсімі
  const months: string[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(`${month}-01T00:00:00Z`)
    d.setUTCMonth(d.getUTCMonth() - i)
    months.push(d.toISOString().slice(0, 7))
  }
  const rev = months.map((m) => ({ m, v: sumMonth(m) }))
  const revMax = Math.max(1, ...rev.map((r) => r.v))

  const gName = (id: string | null) => groups.find((g) => g.id === id)?.name ?? '—'
  const tName = (id: string) => teachers.find((t) => t.id === id)?.name ?? '—'

  const remind = (s: CStudent, late: boolean) =>
    waLink(
      s.parent_phone || s.phone,
      late
        ? `Сәлеметсіз бе! Beles education оқу орталығынан жазып отырмыз. ${s.full_name} бойынша ${tg(s.payment_amount)} төлемнің мерзімі ${dmy(s.payment_deadline)} өтіп кетті. Төлем жасауыңызды сұраймыз. Рахмет!`
        : `Сәлеметсіз бе! Beles education: ${s.full_name} бойынша келесі төлем — ${dmy(s.payment_deadline)}, ${tg(s.payment_amount)}. Рахмет!`
    )

  if (!students.length) {
    return (
      <Panel title="Бастау">
        <p className="text-sm" style={{ color: BRAND.muted }}>
          CRM-де әзірге оқушы жоқ. «Оқушылар» бөлімінде қосыңыз немесе Білім тексеру тобынан көшіріп алыңыз.
        </p>
        <button onClick={() => go('students')} className={`${btnDark} mt-4`} style={{ background: BRAND.ink }}>Оқушылар бөліміне өту</button>
      </Panel>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button onClick={() => setHide((h) => !h)} className="flex items-center gap-2 rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold" style={{ borderColor: BRAND.line }}>
          {hide ? <Eye size={15} /> : <EyeOff size={15} />}
          {hide ? 'Сандарды көрсету' : 'Сандарды жасыру'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Оқып жүрген оқушылар" value={H(`${active.length}`)} sub={`${H(`${students.length - active.length}`)} үзілісте не кеткен`} />
        <Kpi
          label={`${monthTitle(month)} түсімі`}
          value={H(tg(thisRev))}
          sub={<>өткен айда {H(tg(lastRev))}</>}
          tone={BRAND.blue}
        />
        <Kpi label="Қарыз" value={H(tg(debt))} sub={`${H(`${overdue.length}`)} оқушының төлемі кешікті`} tone={overdue.length ? BRAND.red : BRAND.text} />
        <Kpi label="Қатысу, 30 күн" value={attRate !== null ? H(`${Math.round(attRate * 100)} %`) : '—'} sub={attRate !== null ? `${H(`${att30.length}`)} белгі` : 'Әзірге белгі жоқ'} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <Panel
          title="Төлем мерзімі өтті"
          note={overdue.length ? 'Ата-анаға WhatsApp арқылы еске салыңыз' : undefined}
        >
          {overdue.length === 0 ? (
            <Empty>Кешіккен төлем жоқ.</Empty>
          ) : (
            <ul className="divide-y" style={{ borderColor: BRAND.line }}>
              {overdue.slice(0, 8).map(({ s, p }) => {
                const wa = remind(s, true)
                return (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 py-2.5">
                    <button onClick={() => onStudent(s.id)} className="min-w-0 flex-1 text-left">
                      <div className="truncate text-sm font-semibold">{s.full_name}</div>
                      <div className="text-xs" style={{ color: BRAND.muted }}>{gName(s.group_id)} · {p.sub}</div>
                    </button>
                    <span className="text-sm font-semibold tabular-nums">{H(tg(s.payment_amount))}</span>
                    {wa && (
                      <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`${s.full_name}: WhatsApp`} className="rounded-lg border p-2" style={{ borderColor: BRAND.line, color: '#15803D' }}>
                        <MessageCircle size={16} />
                      </a>
                    )}
                    <button onClick={() => onPay(s.id)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: BRAND.ink }}>
                      Төлем қабылдау
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {overdue.length > 8 && (
            <button onClick={() => go('students')} className="mt-3 text-sm font-semibold" style={{ color: BRAND.blue }}>Тағы {overdue.length - 8} оқушы</button>
          )}
        </Panel>

        <Panel title="Бүгінгі сабақтар" note={dmy(today)}>
          {todaySlots.length === 0 ? (
            <Empty>Бүгін сабақ жоқ.</Empty>
          ) : (
            <ul className="space-y-2">
              {todaySlots.map((sl) => {
                const roster = active.filter((s) => sl.group_id && s.group_id === sl.group_id)
                const marked = roster.filter((s) => markedToday.has(s.id)).length
                return (
                  <li key={sl.id} className="flex items-center gap-3 rounded-xl border px-3 py-2.5" style={{ borderColor: BRAND.line }}>
                    <div className="font-display w-14 text-sm font-semibold tabular-nums">{hhmm(sl.start_time)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{sl.title || gName(sl.group_id)}</div>
                      <div className="truncate text-xs" style={{ color: BRAND.muted }}>
                        {tName(sl.teacher_id)}{sl.room ? ` · ${sl.room}` : ''}{sl.group_id && sl.title ? ` · ${gName(sl.group_id)}` : ''}
                      </div>
                    </div>
                    {sl.group_id && (
                      <button onClick={() => onAttendance(sl.group_id)} className="shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold" style={{ borderColor: BRAND.line }}>
                        {roster.length && marked === roster.length ? 'Белгіленді ✓' : `Қатысу ${marked}/${roster.length}`}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Жақын күндері төлейтіндер" note="3 күн ішінде">
          {soon.length === 0 ? (
            <Empty>Жақын күндері төлем жоқ.</Empty>
          ) : (
            <ul className="space-y-2">
              {soon.map(({ s, p }) => {
                const wa = remind(s, false)
                return (
                  <li key={s.id} className="flex items-center gap-2">
                    <button onClick={() => onStudent(s.id)} className="min-w-0 flex-1 truncate text-left text-sm font-medium">{s.full_name}</button>
                    <Badge bg={p.bg} fg={p.fg}>{p.sub}</Badge>
                    {wa && (
                      <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`${s.full_name}: WhatsApp`} style={{ color: '#15803D' }}>
                        <MessageCircle size={16} />
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Түсім, 6 ай" className="lg:col-span-2">
          <div className="flex h-44 items-end gap-3">
            {rev.map((r) => (
              <div key={r.m} className="flex h-full flex-1 flex-col items-center gap-1.5">
                <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[11px] font-semibold tabular-nums">{r.v ? H(`${Math.round(r.v / 1000)}к`) : ''}</span>
                  <div className="w-full max-w-[56px] rounded-t-md" style={{ height: hide ? '40%' : `${Math.max(2, (r.v / revMax) * 85)}%`, background: r.m === month ? BRAND.blue : BRAND.ink }} />
                </div>
                <span className="text-[11px]" style={{ color: BRAND.muted }}>{monthTitle(r.m).split(' ')[0].slice(0, 3)}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {noPlan > 0 && (
        <p className="text-sm" style={{ color: BRAND.muted }}>
          {noPlan} оқушыға төлем мерзімі мен сомасы белгіленбеген.{' '}
          <button onClick={() => go('payments')} className="font-semibold" style={{ color: BRAND.blue }}>Топ бойынша толтыру</button>
        </p>
      )}

      <Business data={data} H={H} />
    </div>
  )
}

/** Иесіне: топтардың экономикасы және оқушылар ағыны */
function Business({ data, H }: { data: CrmData; H: (v: string) => string }) {
  const { today, students, groups } = data
  const month = today.slice(0, 7)
  const active = students.filter((s) => (s.status ?? 'active') === 'active')
  const rows = groups
    .map((g) => {
      const list = active.filter((s) => s.group_id === g.id)
      const planned = list.reduce((a, s) => a + (s.payment_amount ?? 0), 0)
      const overdue = list.filter((s) => s.payment_deadline && s.payment_deadline < today).length
      const noInfo = list.filter((s) => !s.payment_deadline || !s.payment_amount).length
      return { id: g.id, name: g.name, n: list.length, planned, overdue, noInfo }
    })
    .filter((r) => r.n > 0)
    .sort((a, b) => b.planned - a.planned || b.n - a.n)
  const planned = rows.reduce((a, r) => a + r.planned, 0)
  const joined = students.filter((s) => (s.start_date ?? s.created_at?.slice(0, 10) ?? '').startsWith(month)).length
  const paused = students.filter((s) => s.status === 'paused').length
  const left = students.filter((s) => s.status === 'left').length
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel title="Оқушылар ағыны" note={monthTitle(month)}>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl p-3" style={{ background: BRAND.paper }}><div className="text-xl font-bold" style={{ color: '#15803D' }}>{H(`+${joined}`)}</div><div className="text-xs" style={{ color: BRAND.muted }}>осы айда келді</div></div>
          <div className="rounded-xl p-3" style={{ background: BRAND.paper }}><div className="text-xl font-bold" style={{ color: '#B45309' }}>{H(`${paused}`)}</div><div className="text-xs" style={{ color: BRAND.muted }}>үзілісте</div></div>
          <div className="rounded-xl p-3" style={{ background: BRAND.paper }}><div className="text-xl font-bold" style={{ color: BRAND.red }}>{H(`${left}`)}</div><div className="text-xs" style={{ color: BRAND.muted }}>кеткен</div></div>
        </div>
        <p className="mt-3 text-sm">Жоспарлы айлық түсім: <b>{H(tg(planned))}</b></p>
        <p className="text-xs" style={{ color: BRAND.muted }}>Белсенді оқушылардың айлық сомаларының қосындысы</p>
      </Panel>
      <Panel title="Топтар экономикасы" note="Оқушы саны, айлық жоспарлы түсім, кешіккен және мәліметі жоқ" className="lg:col-span-2">
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs" style={{ color: BRAND.muted }}><th className="py-1.5">Топ</th><th className="text-right">Оқушы</th><th className="text-right">Айына</th><th className="text-right">Кешікті</th><th className="text-right">Мәлімет жоқ</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t" style={{ borderColor: BRAND.line }}>
                  <td className="max-w-[220px] truncate py-1.5">{r.name}</td>
                  <td className="text-right tabular-nums">{r.n}</td>
                  <td className="text-right tabular-nums">{r.planned ? H(tg(r.planned)) : '—'}</td>
                  <td className="text-right tabular-nums" style={{ color: r.overdue ? BRAND.red : undefined }}>{r.overdue || ''}</td>
                  <td className="text-right tabular-nums" style={{ color: r.noInfo ? '#B45309' : undefined }}>{r.noInfo || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
