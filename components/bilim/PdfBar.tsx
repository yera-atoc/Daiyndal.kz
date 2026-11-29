'use client'

// «PDF жасау» → дайын болған соң «Бөлісу» (WhatsApp, Telegram…) және «Жүктеп алу».
// Екі қадам болуының себебі: iPhone бөлісу терезесін тек жаңа басудан кейін ашады.
import { useEffect, useState } from 'react'
import { buildPdf, type PdfResult } from '@/lib/pdfExport'

export default function PdfBar({ rootSelector = '.bt-pages', title, disabled }: { rootSelector?: string; title: string; disabled?: boolean }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [res, setRes] = useState<PdfResult | null>(null)
  const [err, setErr] = useState('')
  const canShare = !!res && typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [res.file] })
  useEffect(() => () => { if (res) URL.revokeObjectURL(res.url) }, [res])
  useEffect(() => { setRes(null) }, [title])

  const make = async () => {
    const root = document.querySelector<HTMLElement>(rootSelector)
    if (!root) return
    setErr('')
    setRes(null)
    setBusy('PDF жасалуда…')
    try {
      setRes(await buildPdf(root, title, (d, t) => setBusy(`PDF жасалуда… ${Math.min(d + 1, t)}/${t}`)))
    } catch (e: any) {
      setErr(`PDF жасалмады (${e?.message || 'қате'}). «Басып шығару» батырмасын қолданып көріңіз.`)
    } finally {
      setBusy(null)
    }
  }
  const share = async () => {
    if (!res) return
    try {
      await navigator.share({ files: [res.file], title: res.name })
    } catch (e: any) {
      if (e?.name !== 'AbortError') setErr('Бөлісу ашылмады. «Жүктеп алу» батырмасын басыңыз.')
    }
  }

  const btn = 'rounded-lg px-4 py-2 text-sm font-semibold'
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!res && (
        <button onClick={make} disabled={disabled || !!busy} className={`${btn} bg-blue-600 text-white disabled:opacity-50`}>
          {busy ?? 'PDF жасау'}
        </button>
      )}
      {res && canShare && <button onClick={share} className={`${btn} bg-emerald-600 text-white`}>Жіберу / бөлісу</button>}
      {res && <a href={res.url} download={res.name} className={`${btn} ${canShare ? 'border border-slate-300 bg-white text-slate-700' : 'bg-emerald-600 text-white'}`}>Жүктеп алу</a>}
      {res && <button onClick={() => setRes(null)} className="text-xs text-slate-500 underline">қайта жасау</button>}
      {err && <p className="basis-full text-xs text-rose-600">{err}</p>}
    </div>
  )
}
