'use client'

// Төлем мәліметі (сомасы, күні) жоқ оқушылар: топ бойынша бір рет толтыру
import { useMemo, useState } from 'react'
import { BRAND, Panel, api, tg, type CrmData } from './core'

export default function PaymentSetup({ data, reload, flash }: { data: CrmData; reload: () => Promise<void> | void; flash: (m: string) => void }) {
  const rows = useMemo(() => {
    const active = data.students.filter((s) => (s.status ?? 'active') === 'active' && !s.payment_deadline)
    const by = new Map<string, typeof active>()
    for (const s of active) {
      const k = s.group_id ?? ''
      by.set(k, [...(by.get(k) ?? []), s])
    }
    return Array.from(by.entries())
      .map(([gid, list]) => {
        const g = data.groups.find((x) => x.id === gid)
        // Сол топтағы басқа оқушылардың ең жиі сомасы — ұсыныс ретінде
        const amounts = data.students.filter((s) => s.group_id === gid && s.payment_amount).map((s) => s.payment_amount!)
        const freq = new Map<number, number>()
        amounts.forEach((a) => freq.set(a, (freq.get(a) ?? 0) + 1))
        const hint = g?.monthly_fee ?? Array.from(freq.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
        return { gid, name: g?.name ?? 'Топсыз', list, hint }
      })
      .sort((a, b) => b.list.length - a.list.length)
  }, [data])
  const total = rows.reduce((a, r) => a + r.list.length, 0)
  const [open, setOpen] = useState(false)
  if (!total) return null
  return (
    <Panel
      title={`Төлем мәліметі жоқ оқушылар · ${total}`}
      note="Бұл оқушылар кешігулерге де, есептерге де кірмейді. Әр топқа айлық соманы және төлем күнін (айдың нешесі) бір рет жазыңыз."
      action={<button onClick={() => setOpen(!open)} className="rounded-lg border bg-white px-3 py-1.5 text-sm font-semibold" style={{ borderColor: BRAND.line }}>{open ? 'Жасыру' : 'Толтыру'}</button>}
      className="mb-5"
    >
      {open && (
        <div className="divide-y" style={{ borderColor: BRAND.line }}>
          {rows.map((r) => (r.gid ? <GroupRow key={r.gid} r={r} reload={reload} flash={flash} /> : (
            <div key="none" className="py-3 text-sm" style={{ color: BRAND.muted }}>Топсыз {r.list.length} оқушы: {r.list.map((s) => s.full_name).join(', ')} — алдымен «Оқушылар» бетінде топқа қосыңыз.</div>
          )))}
        </div>
      )}
    </Panel>
  )
}

function GroupRow({ r, reload, flash }: { r: { gid: string; name: string; list: { full_name: string }[]; hint: number | null }; reload: () => Promise<void> | void; flash: (m: string) => void }) {
  const [amount, setAmount] = useState(r.hint ? String(r.hint) : '')
  const [day, setDay] = useState('10')
  const [busy, setBusy] = useState(false)
  const save = async () => {
    setBusy(true)
    try {
      const j = await api<{ updated: number; deadline: string }>('/api/payments', 'POST', { action: 'setupGroup', groupId: r.gid, amount: Number(amount.replace(/\D/g, '')), day: Number(day) })
      flash(`${r.name}: ${j.updated} оқушыға ${tg(Number(amount.replace(/\D/g, '')))}, келесі төлем ${j.deadline}`)
      await reload()
    } catch (e: any) {
      flash(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2 py-3">
      <div className="min-w-[180px] flex-1">
        <div className="text-sm font-semibold">{r.name} · {r.list.length}</div>
        <div className="truncate text-xs" style={{ color: BRAND.muted }}>{r.list.map((s) => s.full_name).join(', ')}</div>
      </div>
      <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Айлық сома" className="w-28 rounded-lg border px-2 py-1.5 text-right text-sm" style={{ borderColor: BRAND.line }} />
      <label className="flex items-center gap-1 text-xs" style={{ color: BRAND.muted }}>
        күні
        <select value={day} onChange={(e) => setDay(e.target.value)} className="rounded-lg border px-2 py-1.5 text-sm" style={{ borderColor: BRAND.line }}>
          {Array.from({ length: 28 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
        </select>
      </label>
      <button onClick={save} disabled={busy || !Number(amount.replace(/\D/g, ''))} className="rounded-lg px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50" style={{ background: '#15803D' }}>{busy ? '…' : 'Сақтау'}</button>
    </div>
  )
}
