'use client'

import { useEffect, useState } from 'react'

// Мұғалімге: AtoC English — оқушылардың деңгейі (4 дағды), әлсіз тақырыптары, қателермен жұмысы
type Lv = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
type Row = {
  id: string
  name: string
  result: { overall: Lv; label: string; skills: Record<string, { level: Lv | null; label: string; correct: number; total: number }> } | null
  at: string | null
  first: Lv | null
  inProgress: boolean
  due: number
  learning: number
  mastered: number
  weak: { skill: string; level: Lv; topic: string; n: number }[]
  lastActive: string | null
  goal: { exam: string; target: number; date: string | null; est: number | null } | null
  planDays7: number
}
const LC: Record<Lv, string> = { A1: 'bg-emerald-500', A2: 'bg-teal-500', B1: 'bg-sky-500', B2: 'bg-blue-600', C1: 'bg-violet-600', C2: 'bg-fuchsia-600' }
const SK: [string, string][] = [['vocab', 'Vocab'], ['grammar', 'Grammar'], ['reading', 'Reading'], ['listening', 'Listening'], ['sentence', 'Сөйлем']]
const Badge = ({ l }: { l: Lv | null }) => (l ? <span className={`inline-block rounded-md px-1.5 py-0.5 text-xs font-black text-white ${LC[l]}`}>{l}</span> : <span className="text-slate-300">—</span>)
const day = (s: string | null) => (s ? new Date(s).toLocaleDateString('kk-KZ', { day: 'numeric', month: 'short' }) : '—')

export default function AtocxAdmin() {
  const [groups, setGroups] = useState<{ id: string; name: string }[] | null>(null)
  const [sel, setSel] = useState('')
  const [rows, setRows] = useState<Row[] | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    fetch('/api/admin/atocx', { cache: 'no-store' })
      .then(async (r) => { if (r.status === 403) { location.href = '/admin/login'; return null } return r.json() })
      .then((j) => { if (!j) return; setGroups(j.groups ?? []); setSel(j.groups?.[0]?.id ?? '') })
      .catch(() => setErr('Жүктелмеді'))
  }, [])
  useEffect(() => {
    if (!sel) return
    setRows(null)
    fetch(`/api/admin/atocx?group=${encodeURIComponent(sel)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => setRows(j.students ?? []))
      .catch(() => setErr('Жүктелмеді'))
  }, [sel])
  const tested = rows?.filter((r) => r.result).length ?? 0
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-6 pb-24">
      <a href="/admin" className="text-sm font-semibold text-blue-600">← Әкімші</a>
      <h1 className="mt-3 text-2xl font-extrabold">🎯 AtoC English · деңгей және қателермен жұмыс</h1>
      <p className="text-sm text-slate-500">Оқушы кабинеттегі «AtoC English» бөлімінде деңгей тестін тапсырады (Vocabulary, Grammar, Reading, сөйлем құрау). Қателері аралықпен қайталауға түседі: 1, 3, 7 күн, 3 рет қатарынан дұрыс — меңгерілді.</p>
      {err && <p className="mt-4 text-red-600">{err}</p>}
      {groups && (
        <select value={sel} onChange={(e) => setSel(e.target.value)} className="mt-4 rounded-xl border border-slate-300 bg-white px-3 py-2">
          {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      )}
      {rows === null ? (
        <p className="mt-6 text-slate-500">Жүктелуде…</p>
      ) : (
        <>
          <p className="mt-3 text-sm text-slate-600">Тест тапсырғаны: <b>{tested}</b> / {rows.length}</p>
          <div className="mt-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[1000px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2.5">Оқушы</th>
                  <th className="px-2 py-2.5">Мақсат</th>
                  <th className="px-2 py-2.5">Жалпы</th>
                  {SK.map(([k, n]) => <th key={k} className="px-2 py-2.5">{n}</th>)}
                  <th className="px-2 py-2.5 text-right">Бүгін / үйренуде / меңгерілді</th>
                  <th className="px-3 py-2.5">Әлсіз тақырыптар</th>
                  <th className="px-2 py-2.5">Соңғы</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 align-top last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 font-semibold">{r.name}{r.inProgress && <span className="ml-1 text-xs text-amber-600">· тест жүріп жатыр</span>}</td>
                    <td className="whitespace-nowrap px-2 py-2 text-xs">
                      {r.goal ? (<><b>{r.goal.exam} {r.goal.target}</b>{r.goal.est !== null && <div className="text-slate-500">қазір ≈ {r.goal.est}</div>}{r.goal.date && <div className="text-slate-400">{day(r.goal.date)}</div>}</>) : <span className="text-slate-300">—</span>}
                      <div className="text-[11px] text-slate-400">жоспар: {r.planDays7}/7 күн</div>
                    </td>
                    <td className="whitespace-nowrap px-2 py-2">
                      {r.first && r.result && r.first !== r.result.overall && <><Badge l={r.first} /><span className="mx-1 text-slate-300">→</span></>}
                      <Badge l={r.result?.overall ?? null} />
                      {r.at && <div className="text-[11px] text-slate-400">{day(r.at)}</div>}
                    </td>
                    {SK.map(([k]) => <td key={k} className="px-2 py-2"><Badge l={r.result?.skills?.[k]?.level ?? null} /></td>)}
                    <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums">{r.due} / {r.learning} / <b className="text-emerald-600">{r.mastered}</b></td>
                    <td className="px-3 py-2">
                      {r.weak.length ? r.weak.map((w, i) => (
                        <div key={i} className="text-xs"><Badge l={w.level} /> {w.topic} <span className="text-slate-400">· {w.n}</span></div>
                      )) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-xs text-slate-500">{day(r.lastActive)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  )
}
