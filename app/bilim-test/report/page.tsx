'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import PdfBar from '@/components/bilim/PdfBar'
import ReportPages from '@/components/bilim/ReportPages'
import NisReport from '@/components/bilim/NisReport'
import PrintStyles from '@/components/bilim/PrintStyles'
import type { StudentResult } from '@/lib/bilimTestResults'
import type { ReportNote } from '@/components/bilim/ReportPages'

// НЗМ (NIS форматындағы 6 пән) — админдегідей NIS «жеке есебі»; ?format=old — бұрынғы есеп
function isNis(d: StudentResult) {
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('format') === 'old') return false
  return ['math', 'quant', 'science'].every((id) => d.exam.subjects.some((s) => s.id === id))
}

function cohortOf(d: StudentResult) {
  const totals = d.table.map((r) => r.total).filter((x): x is number => typeof x === 'number')
  return { min: totals.length ? Math.min(...totals) : 0, max: totals.length ? Math.max(...totals) : 0, place: d.rank?.place ?? null, of: d.rank?.of ?? totals.length }
}

function Report() {
  const examId = useSearchParams().get('exam') ?? ''
  const [data, setData] = useState<(StudentResult & { notes?: ReportNote[] }) | null>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    fetch(`/api/bilim-test/me/result?exam=${encodeURIComponent(examId)}`, { cache: 'no-store' })
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setData(j)
        document.title = `${j.student} — ${j.exam.title}` // PDF файлының атауы
      })
      .catch((e) => setErr(e.message))
  }, [examId])

  return (
    <>
      <div className="bt-toolbar sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <a href="/bilim-test" className="text-sm text-blue-600">← Кабинет</a>
        <PdfBar title={data ? `${data.student} — ${data.exam.title}` : 'Beles-esep'} disabled={!data} />
      </div>
      {err && <p className="p-10 text-center text-rose-600">{err}</p>}
      {!data && !err && <p className="p-10 text-center text-slate-400">Жүктелуде…</p>}
      {data && (
        <div className="bt-pages space-y-8 py-6">
          {isNis(data) ? (
            <NisReport
              exam={data.exam}
              student={data.student}
              groupName={data.groupName}
              subs={data.subs.filter((x) => x.student_name === data.student)}
              cohort={cohortOf(data)}
              notes={data.notes}
            />
          ) : (
            <ReportPages history={data.history} exam={data.exam} student={data.student} subs={data.subs} prev={data.prev} rank={data.rank} groupName={data.groupName} notes={data.notes} />
          )}
        </div>
      )}
    </>
  )
}

export default function Page() {
  return (
    <div id="bt-report" className="min-h-screen bg-slate-200">
      <PrintStyles />
      <Suspense fallback={null}>
        <Report />
      </Suspense>
    </div>
  )
}
