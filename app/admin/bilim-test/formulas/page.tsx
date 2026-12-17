'use client'

// 67 формула — PDF (тек әкімші): «Басып шығару» → «PDF ретінде сақтау». Оқушыға бұл бет көрінбейді (/admin қорғалған).
import { useEffect } from 'react'
import F67PdfButton from '@/components/bilim/F67PdfButton'
import MathFormulas from '@/components/bilim/MathFormulas'

export default function Page() {
  useEffect(() => { document.title = 'Математика 67 формула 2026-2027' }, [])
  return (
    <>
      <style>{`
        @page { size: A4; margin: 12mm }
        @media print { .no-print { display: none !important } .bt-block, figure { break-inside: avoid } h3 { break-after: avoid } .print-table { font-size: 11px !important } .print-table td, .print-table th { padding: 2px 4px !important } }
      `}</style>
      <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <a href="/admin/bilim-test" className="text-sm text-blue-600">← Білім тест</a>
        <F67PdfButton />
      </div>
      <div className="mx-auto max-w-3xl px-4 py-6">
        <MathFormulas print />
      </div>
    </>
  )
}
