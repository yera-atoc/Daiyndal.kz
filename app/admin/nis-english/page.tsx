'use client'

import { useEffect, useState } from 'react'
import NisEnglishResults from '@/components/bilim/admin/NisEnglishResults'

// Әкімші/мұғалім: Daiyndal.English курсындағы барлық НЗМ топтарының прогресі бір бетте
export default function NisEnglishAdminPage() {
  const [groups, setGroups] = useState<{ id: string; name: string }[] | null>(null)
  const [sel, setSel] = useState<string>('')
  const [err, setErr] = useState('')
  useEffect(() => {
    fetch('/api/nis-english/report?groups=1', { cache: 'no-store' })
      .then(async (r) => { if (r.status === 403) { location.href = '/admin/login'; return null } return r.json() })
      .then((j) => { if (!j) return; setGroups(j.groups ?? []); setSel((j.groups ?? [])[0]?.id ?? '') })
      .catch(() => setErr('Жүктелмеді'))
  }, [])

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-6 pb-24">
      <a href="/admin" className="text-sm font-semibold text-blue-600">← Әкімші</a>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">📖 Daiyndal.English · оқушылар прогресі</h1>
          <p className="text-sm text-slate-500">НЗМ ағылшын курсы: 42 сабақ, 6 сынақ. Оқушы Белес кабинетіндегі «Daiyndal.English» плиткасы арқылы кірсе, нәтижесі осында түседі.</p>
        </div>
        <a href="https://nis-english.vercel.app" target="_blank" rel="noopener" className="rounded-xl bg-[#9b1c31] px-4 py-2 text-sm font-semibold text-white">Сайтты ашу →</a>
      </div>
      {err && <p className="mt-4 text-red-600">{err}</p>}
      {groups === null ? (
        <p className="mt-6 text-slate-500">Жүктелуде…</p>
      ) : groups.length === 0 ? (
        <p className="mt-6 text-slate-500">НЗМ топтары табылмады.</p>
      ) : (
        <>
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {groups.map((g) => (
              <button key={g.id} onClick={() => setSel(g.id)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${sel === g.id ? 'border-[#9b1c31] bg-[#9b1c31] text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
                {g.name}
              </button>
            ))}
          </div>
          {sel && <NisEnglishResults group={sel} bare />}
        </>
      )}
    </main>
  )
}
