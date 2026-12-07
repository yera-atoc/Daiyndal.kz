'use client'

// Сайттан түскен өтінімдер: жазылу формасы және тегін сынақ нәтижелері
import { useCallback, useEffect, useState } from 'react'
import { BRAND, Badge, Empty, Kpi, Panel, api, btnLine, selCls, waLink, type CGroup } from './core'
import { leadOverdue } from '@/lib/leadsShared'

const when = (iso: string) =>
  new Date(iso).toLocaleString('ru-RU', { timeZone: 'Asia/Almaty', day: 'numeric', month: '2-digit', hour: '2-digit', minute: '2-digit' })

type Lead = {
  id: string
  created_at: string
  source: 'form' | 'trial'
  child_name: string
  grade: string | null
  phone: string
  parent_name: string | null
  direction: string | null
  comment: string | null
  trial: { title: string; correct: number; total: number; level: string; weak?: string[] } | null
  status: 'new' | 'called' | 'trial' | 'enrolled' | 'declined'
  note: string | null
}

const ST: Record<Lead['status'], { label: string; bg: string; fg: string }> = {
  new: { label: 'Жаңа', bg: '#DBEAFE', fg: '#1D4ED8' },
  called: { label: 'Хабарластық', bg: '#FEF3C7', fg: '#B45309' },
  trial: { label: 'Сынаққа келді', bg: '#EDE9FE', fg: '#6D28D9' },
  enrolled: { label: 'Жазылды', bg: '#DCFCE7', fg: '#15803D' },
  declined: { label: 'Бас тартты', bg: '#F1F5F9', fg: '#64748B' },
}

export default function Leads({ flash, groups = [] }: { flash: (m: string) => void; groups?: CGroup[] }) {
  const [enroll, setEnroll] = useState<Lead | null>(null)
  const [list, setList] = useState<Lead[] | null>(null)
  const [err, setErr] = useState('')
  const [filter, setFilter] = useState<'all' | Lead['status']>('all')
  const load = useCallback(async () => {
    try {
      const j = await api<{ leads: Lead[] }>('/api/admin/leads', 'GET')
      setList(j.leads)
    } catch (e: any) {
      setErr(e.message)
    }
  }, [])
  useEffect(() => {
    load()
  }, [load])

  const patch = async (id: string, body: Partial<Lead>) => {
    try {
      await api('/api/admin/leads', 'PATCH', { id, ...body })
      setList((l) => l?.map((x) => (x.id === id ? { ...x, ...body } : x)) ?? null)
      flash('Сақталды')
    } catch (e: any) {
      flash(e.message)
    }
  }
  const remove = async (id: string) => {
    if (!confirm('Өтінімді өшіру керек пе?')) return
    await api(`/api/admin/leads?id=${id}`, 'DELETE').catch((e) => flash(e.message))
    setList((l) => l?.filter((x) => x.id !== id) ?? null)
  }

  if (err)
    return (
      <div className="rounded-2xl border p-4 text-sm" style={{ borderColor: '#FCA5A5', background: '#FEF2F2', color: '#991B1B' }}>
        {err}. Supabase → SQL Editor ішінде <code>supabase/migrations/20261101_01_site_features.sql</code> файлын іске қосыңыз.
      </div>
    )
  if (!list) return <p style={{ color: BRAND.muted }}>Жүктелуде…</p>

  // Кешіккен жаңа өтінімдер (24 сағаттан асқан) — ең жоғарыда
  const shown = list
    .filter((x) => filter === 'all' || x.status === filter)
    .sort((a, b) => Number(leadOverdue(b.created_at, b.status)) - Number(leadOverdue(a.created_at, a.status)))
  const late = list.filter((x) => leadOverdue(x.created_at, x.status)).length
  const month = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Almaty' }).slice(0, 7)
  const monthList = list.filter((x) => new Date(x.created_at).toLocaleDateString('sv-SE', { timeZone: 'Asia/Almaty' }).startsWith(month))
  const monthEnrolled = monthList.filter((x) => x.status === 'enrolled').length
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <Kpi label="Жаңа өтінім" value={String(list.filter((x) => x.status === 'new').length)} tone={BRAND.blue} />
        <Kpi label="24 сағаттан асқан" value={String(late)} tone={late ? '#B91C1C' : undefined} />
        <Kpi label="Осы айда өтінім" value={String(monthList.length)} />
        <Kpi label="Осы айда жазылды" value={monthList.length ? `${monthEnrolled} · ${Math.round((monthEnrolled / monthList.length) * 100)}%` : '0'} tone="#15803D" />
      </div>
      <Panel
        title="Сайттан түскен өтінімдер"
        note="«Онлайн жазылу» формасы мен «Тегін сынақ» беті. Хабарласқан соң күйін өзгертіңіз."
        action={
          <select value={filter} onChange={(e) => setFilter(e.target.value as any)} className={selCls}>
            <option value="all">Барлығы ({list.length})</option>
            {(Object.keys(ST) as Lead['status'][]).map((k) => <option key={k} value={k}>{ST[k].label} ({list.filter((x) => x.status === k).length})</option>)}
          </select>
        }
      >
        {shown.length === 0 ? (
          <Empty>Әзірге өтінім жоқ. Сайттағы «Онлайн жазылу» және «Тегін сынақ» беттерінен түседі.</Empty>
        ) : (
          <div className="divide-y" style={{ borderColor: BRAND.line }}>
            {shown.map((x) => {
              const wa = waLink(x.phone, `Сәлеметсіз бе! Beles education орталығынан хабарласып отырмыз. ${x.child_name} бойынша өтініміңізді алдық.`)
              return (
                <div key={x.id} className="grid gap-3 py-4 lg:grid-cols-[1.3fr_1fr_auto]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <b className="text-[15px]">{x.child_name}</b>
                      {x.grade && <span className="text-sm" style={{ color: BRAND.muted }}>{x.grade}-сынып</span>}
                      <Badge bg={ST[x.status].bg} fg={ST[x.status].fg}>{ST[x.status].label}</Badge>
                      {leadOverdue(x.created_at, x.status) && <Badge bg="#FEE2E2" fg="#B91C1C">24 сағаттан асты — хабарласыңыз</Badge>}
                      <Badge bg={x.source === 'trial' ? '#EDE9FE' : '#F1F5F9'} fg={x.source === 'trial' ? '#6D28D9' : '#475569'}>{x.source === 'trial' ? 'Тегін сынақ' : 'Жазылу формасы'}</Badge>
                    </div>
                    <div className="mt-1 text-sm" style={{ color: BRAND.muted }}>
                      {when(x.created_at)} · {x.direction ?? 'бағыт көрсетілмеген'}{x.parent_name ? ` · ата-анасы: ${x.parent_name}` : ''}
                    </div>
                    {x.trial && (
                      <div className="mt-2 rounded-lg px-3 py-2 text-sm" style={{ background: BRAND.paper }}>
                        <b>{x.trial.correct} / {x.trial.total}</b> · {x.trial.level}
                        {x.trial.weak && x.trial.weak.length > 0 && <span style={{ color: BRAND.muted }}> · әлсіз: {x.trial.weak.slice(0, 4).join(', ')}</span>}
                      </div>
                    )}
                    {x.comment && <p className="mt-2 text-sm">«{x.comment}»</p>}
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <a href={`tel:${x.phone}`} className={btnLine}>{x.phone}</a>
                      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-lg px-3.5 py-2 text-sm font-semibold text-white" style={{ background: '#16A34A' }}>WhatsApp</a>}
                    </div>
                    <input
                      defaultValue={x.note ?? ''}
                      placeholder="Ескертпе (мысалы: сенбіге сынақ сабақ)"
                      onBlur={(e) => e.target.value !== (x.note ?? '') && patch(x.id, { note: e.target.value })}
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#2B6BF3]"
                      style={{ borderColor: BRAND.line }}
                    />
                  </div>
                  <div className="flex items-start gap-2 lg:flex-col lg:items-end">
                    <select value={x.status} onChange={(e) => patch(x.id, { status: e.target.value as Lead['status'] })} className={selCls}>
                      {(Object.keys(ST) as Lead['status'][]).map((k) => <option key={k} value={k}>{ST[k].label}</option>)}
                    </select>
                    {!(x.note ?? '').includes('CRM-ге қосылды') && x.status !== 'declined' && (
                      <button onClick={() => setEnroll(x)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-white" style={{ background: '#15803D' }}>Оқушы ретінде қосу</button>
                    )}
                    <button onClick={() => remove(x.id)} className="text-xs" style={{ color: BRAND.muted }}>Өшіру</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Panel>
      {enroll && (
        <Enroll
          lead={enroll}
          groups={groups}
          onClose={() => setEnroll(null)}
          onDone={() => {
            setEnroll(null)
            flash(`${enroll.child_name} CRM-ге қосылды`)
            load()
          }}
        />
      )}
    </div>
  )
}

function Enroll({ lead, groups, onClose, onDone }: { lead: Lead; groups: CGroup[]; onClose: () => void; onDone: () => void }) {
  const [groupId, setGroupId] = useState('')
  const [amount, setAmount] = useState('')
  const [deadline, setDeadline] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const go = async () => {
    setBusy(true)
    setErr('')
    try {
      await api('/api/admin/leads', 'POST', { action: 'enroll', id: lead.id, groupId, paymentAmount: Number(amount.replace(/\D/g, '')) || null, paymentDeadline: deadline || null })
      onDone()
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 sm:items-center" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold">Оқушы ретінде қосу</h3>
        <p className="text-sm" style={{ color: BRAND.muted }}>{lead.child_name}{lead.grade ? ` · ${lead.grade}-сынып` : ''} · {lead.phone}</p>
        <label className="mt-4 block text-sm">Топ
          <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className={selCls + ' mt-1 w-full'}>
            <option value="">— кейін таңдаймын —</option>
            {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-sm">Айлық төлем
            <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="36000" className="mt-1 w-full rounded-lg border px-3 py-2" style={{ borderColor: BRAND.line }} />
          </label>
          <label className="block text-sm">Төлем күні
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" style={{ borderColor: BRAND.line }} />
          </label>
        </div>
        <p className="mt-2 text-xs" style={{ color: BRAND.muted }}>Ата-ана аты мен телефоны өтінімнен алынады. Өтінім «Жазылды» болып белгіленеді.</p>
        {err && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className={btnLine + ' flex-1'}>Бас тарту</button>
          <button onClick={go} disabled={busy} className="flex-1 rounded-lg py-2.5 text-sm font-semibold text-white disabled:opacity-60" style={{ background: '#15803D' }}>{busy ? '…' : 'Қосу'}</button>
        </div>
      </div>
    </div>
  )
}
