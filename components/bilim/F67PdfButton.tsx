'use client'

import { useEffect, useRef, useState } from 'react'

// PDF-ті алдын ала жүктеп қояды; басқанда телефонның «Бөлісу» мәзірі (WhatsApp т.б.) ашылады.
// Мәзір қолдамаса — файл жай жүктеледі.
const URL_PDF = '/api/admin/f67-pdf'
const NAME = 'Matematika_67_formula_2026-2027.pdf'

export default function F67PdfButton({ className = '' }: { className?: string }) {
  const file = useRef<File | null>(null)
  const [state, setState] = useState<'load' | 'ready' | 'err'>('load')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let dead = false
    fetch(URL_PDF)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => { if (!dead) { file.current = new File([b], NAME, { type: 'application/pdf' }); setState('ready') } })
      .catch(() => { if (!dead) setState('err') })
    return () => { dead = true }
  }, [])

  const saveFile = () => {
    const f = file.current
    if (!f) { window.location.href = URL_PDF; return }
    const u = URL.createObjectURL(f)
    const a = document.createElement('a')
    a.href = u
    a.download = NAME
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(u), 30000)
  }

  const share = async () => {
    setMsg('')
    const f = file.current
    if (!f) { window.location.href = URL_PDF; return }
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
    try {
      if (nav.share && nav.canShare?.({ files: [f] })) {
        await nav.share({ files: [f], title: 'Математика 67 формула' })
        return
      }
    } catch (e: any) {
      if (e?.name === 'AbortError') return
    }
    saveFile()
    setMsg('Бөлісу мәзірі ашылмады, файл жүктелді. Жүктелгендер ішінен WhatsApp-қа жіберіңіз.')
  }

  return (
    <div className={className}>
      <button onClick={share} disabled={state === 'load'} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">
        {state === 'load' ? 'Дайындалуда…' : '📤 PDF жіберу / бөлісу'}
      </button>
      {state !== 'load' && <button onClick={saveFile} className="ml-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">⬇ Жүктеу</button>}
      {state === 'err' && <p className="mt-2 text-xs text-red-600">PDF алдын ала жүктелмеді. «Жүктеу» түймесін басып көріңіз.</p>}
      {msg && <p className="mt-2 text-xs text-slate-500">{msg}</p>}
    </div>
  )
}
