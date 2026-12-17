'use client'

import { useEffect, useState } from 'react'
import NisEnglishResults from '@/components/bilim/admin/NisEnglishResults'

// Әкімші/мұғалім: AtoC курсындағы 7–10-сынып ағылшын топтарының прогресі бір бетте
export default function AtocAdminPage() {
  const [groups, setGroups] = useState<{ id: string; name: string }[] | null>(null)
  const [sel, setSel] = useState<string>('')
  const [err, setErr] = useState('')
  useEffect(() => {
    fetch('/api/atoc/report?groups=1', { cache: 'no-store' })
      .then(async (r) => { if (r.status === 403) { location.href = '/admin/login'; return null } return r.json() })
      .then((j) => { if (!j) return; setGroups(j.groups ?? []); setSel((j.groups ?? [])[0]?.id ?? '') })
      .catch(() => setErr('Жүктелмеді'))
  }, [])

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-6 pb-24">
      <a href="/admin" className="text-sm font-semibold text-blue-600">← Әкімші</a>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">🅰️ AtoC · оқушылар прогресі</h1>
          <p className="text-sm text-slate-500">AtoC Kids (2–5-сынып) және Pre-IELTS (7–10-сынып): әр курста 64 сабақ, 6 сынақ (100 балдық). Оқушы Белес кабинетіндегі «AtoC» сілтемесі арқылы өтсе, нәтижесі осында түседі.</p>
        </div>
        <a href="https://atoc-preielts.vercel.app" target="_blank" rel="noopener" className="rounded-xl bg-[#1f4fe0] px-4 py-2 text-sm font-semibold text-white">Сайтты ашу →</a>
      </div>
      {err && <p className="mt-4 text-red-600">{err}</p>}
      {groups === null ? (
        <p className="mt-6 text-slate-500">Жүктелуде…</p>
      ) : groups.length === 0 ? (
        <p className="mt-6 text-slate-500">Ағылшын топтары табылмады.</p>
      ) : (
        <>
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {groups.map((g) => (
              <button key={g.id} onClick={() => setSel(g.id)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${sel === g.id ? 'border-[#1f4fe0] bg-[#1f4fe0] text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
                {g.name}
              </button>
            ))}
          </div>
          {sel && <NisEnglishResults group={sel} bare course="atoc" />}
        </>
      )}
    </main>
  )
}
