'use client'

import { useCallback, useEffect, useState } from 'react'

export type TGroup = { id: string; name: string; students: number }
export type Assigned = { examId: string; testId: string; groupId: string; groupName: string; groupSize: number; title: string; open: boolean; results: { name: string; correct: number; total: number; at: string }[] }
export type AssignData = { groups: TGroup[]; assigned: Assigned[]; materials: Record<string, string[]> | null; migration: boolean }

export function useAssignData() {
  const [data, setData] = useState<AssignData | null>(null)
  const reload = useCallback(async () => {
    const r = await fetch('/api/teacher/assign', { cache: 'no-store' })
    if (r.ok) setData(await r.json())
  }, [])
  useEffect(() => {
    reload()
  }, [reload])
  return { data, reload }
}

async function post(body: any) {
  const r = await fetch('/api/teacher/assign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Қате шықты')
  return j
}

function GroupPicker({ groups, value, onChange }: { groups: TGroup[]; value: string[]; onChange: (v: string[]) => void }) {
  if (!groups.length) return <p className="text-sm text-zinc-500">Сізге бекітілген топ табылмады. Әкімші «Оқушыларды мұғалімдерге бөлу» бетінде топ берсін.</p>
  return (
    <div className="flex flex-wrap gap-1.5">
      {groups.map((g) => {
        const on = value.includes(g.id)
        return (
          <button
            key={g.id}
            type="button"
            onClick={() => onChange(on ? value.filter((x) => x !== g.id) : [...value, g.id])}
            className={`rounded-full border px-3 py-1.5 text-sm ${on ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-300 bg-white text-zinc-700'}`}
          >
            {on ? '✓ ' : ''}
            {g.name} <span className="opacity-60">· {g.students}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Тест қатары астында: қай топтарға берілген, нәтижелері, жаңа топқа беру */
export function TestAssign({ testId, data, reload }: { testId: string; data: AssignData | null; reload: () => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [sel, setSel] = useState<string[]>([])
  const [minutes, setMinutes] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [show, setShow] = useState<string | null>(null)
  if (!data) return null
  const list = data.assigned.filter((a) => a.testId === testId)
  const given = new Set(list.map((a) => a.groupId))
  const go = async () => {
    setBusy(true)
    setErr('')
    try {
      await post({ action: 'assignTest', testId, groupIds: sel, minutes: Number(minutes) || null })
      setOpen(false)
      setSel([])
      await reload()
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  const remove = async (examId: string) => {
    if (!confirm('Тестті бұл топтан алу керек пе? Тапсырғандар болса — тест тек жабылады, нәтижелер сақталады.')) return
    try {
      await post({ action: 'unassignTest', examId })
      await reload()
    } catch (e: any) {
      alert(e.message)
    }
  }
  return (
    <div className="mt-2 space-y-1.5">
      {list.map((a) => {
        const avg = a.results.length ? Math.round((100 * a.results.reduce((s, r) => s + r.correct / (r.total || 1), 0)) / a.results.length) : null
        return (
          <div key={a.examId} className="rounded-xl bg-zinc-50 px-3 py-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                <b>{a.groupName}</b> · {a.results.length}/{a.groupSize} тапсырды{avg != null ? ` · орташа ${avg}%` : ''} {!a.open && <span className="text-zinc-400">· жабық</span>}
              </span>
              <span className="flex gap-3">
                {a.results.length > 0 && (
                  <button onClick={() => setShow(show === a.examId ? null : a.examId)} className="text-sky-700 hover:underline">
                    {show === a.examId ? 'Жасыру' : 'Нәтижелер'}
                  </button>
                )}
                {a.open && (
                  <button onClick={() => remove(a.examId)} className="text-red-600 hover:underline">
                    Алу
                  </button>
                )}
              </span>
            </div>
            {show === a.examId && (
              <ol className="mt-1.5 divide-y divide-zinc-200 rounded-lg bg-white">
                {a.results.map((r, i) => (
                  <li key={r.name} className="flex justify-between px-3 py-1.5">
                    <span>
                      {i + 1}. {r.name}
                    </span>
                    <b className={r.correct / (r.total || 1) < 0.5 ? 'text-red-600' : 'text-emerald-700'}>
                      {r.correct}/{r.total}
                    </b>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )
      })}
      {!open ? (
        <button onClick={() => setOpen(true)} className="rounded-lg border border-zinc-900 px-3 py-1.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100">
          + Оқушыларға беру
        </button>
      ) : (
        <div className="space-y-2 rounded-xl border border-zinc-200 p-3">
          <p className="text-sm font-semibold">Қай топқа береміз?</p>
          <GroupPicker groups={data.groups.filter((g) => !given.has(g.id))} value={sel} onChange={setSel} />
          <label className="flex items-center gap-2 text-sm text-zinc-600">
            Таймер (минут, міндетті емес):
            <input value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ''))} inputMode="numeric" className="w-20 rounded-lg border border-zinc-300 px-2 py-1" placeholder="—" />
          </label>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <div className="flex gap-2">
            <button disabled={!sel.length || busy} onClick={go} className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {busy ? 'Берілуде…' : `Беру${sel.length ? ` (${sel.length} топ)` : ''}`}
            </button>
            <button onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-zinc-600">
              Болдырмау
            </button>
          </div>
          <p className="text-xs text-zinc-500">Оқушылар тестті өз кабинетінде («Білім тексеру» → «Сынақ») бірден көреді. Нәтижесін тапсырған соң бірден біледі.</p>
        </div>
      )}
    </div>
  )
}

/** Материал қатары астында: қай топтарға көрінеді */
export function MaterialAssign({ materialId, data, reload }: { materialId: string; data: AssignData | null; reload: () => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [sel, setSel] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  if (!data) return null
  if (data.migration) return <p className="mt-1 text-xs text-amber-700">Оқушыларға беру әзірге қосылмаған (әкімші SQL-ды іске қосуы керек).</p>
  const cur = data.materials?.[materialId] ?? []
  const names = cur.map((id) => data.groups.find((g) => g.id === id)?.name ?? id)
  const save = async () => {
    setBusy(true)
    setErr('')
    try {
      await post({ action: 'assignMaterial', materialId, groupIds: sel })
      setOpen(false)
      await reload()
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mt-1.5">
      {!open ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className={names.length ? 'text-emerald-700' : 'text-zinc-400'}>{names.length ? `Оқушыларға көрінеді: ${names.join(', ')}` : 'Оқушыларға әлі берілмеген'}</span>
          <button onClick={() => { setSel(cur); setOpen(true) }} className="font-semibold text-zinc-900 underline">
            {names.length ? 'Өзгерту' : 'Оқушыларға беру'}
          </button>
        </div>
      ) : (
        <div className="mt-1 space-y-2 rounded-xl border border-zinc-200 p-3">
          <GroupPicker groups={data.groups} value={sel} onChange={setSel} />
          {err && <p className="text-sm text-red-600">{err}</p>}
          <div className="flex gap-2">
            <button disabled={busy} onClick={save} className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {busy ? 'Сақталуда…' : 'Сақтау'}
            </button>
            <button onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-zinc-600">
              Болдырмау
            </button>
          </div>
          <p className="text-xs text-zinc-500">Оқушы материалды өз кабинетінде «Сабақтар» бөлімінде көреді.</p>
        </div>
      )}
    </div>
  )
}

/** «Менің топтарым» — оқушылар бетінің басында */
export function MyGroups({ data }: { data: AssignData | null }) {
  if (!data || !data.groups.length) return null
  return (
    <section className="mb-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <h3 className="text-base font-bold">Менің топтарым · Білім тексеру платформасында</h3>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {data.groups.map((g) => (
          <span key={g.id} className="rounded-full bg-zinc-100 px-3 py-1 text-sm">
            {g.name} <span className="text-zinc-500">· {g.students} оқушы</span>
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-zinc-500">Тест пен материалды осы топтарға «Материалдар» бөлімінен бересіз.</p>
    </section>
  )
}
