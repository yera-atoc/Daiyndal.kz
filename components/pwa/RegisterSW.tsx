'use client'

import { useEffect } from 'react'

// Service worker-ді тіркеу (тек production-да)
export default function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    const go = () => navigator.serviceWorker.register('/sw.js').catch(() => {})
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
  }, [])

  // Ескі нұсқа қойындыда күндеп ашық қалса, жаңа тест қате көрінеді: қайта оралғанда нұсқаны тексеріп, бетті жаңартамыз.
  // Тапсырма ашық тұрса (сұрақ, жазу, дыбыс) тиіспейміз — ол жабылған соң жаңарады.
  useEffect(() => {
    const mine = process.env.NEXT_PUBLIC_BUILD
    if (!mine) return
    let last = Date.now()
    const busy = () => !!document.querySelector('li[data-q], [role="dialog"], textarea, video, audio') || /^(INPUT|SELECT)$/.test(document.activeElement?.tagName ?? '')
    const check = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 60_000 || busy()) return
      last = Date.now()
      const v = await fetch('/api/version', { cache: 'no-store' }).then((r) => r.json()).then((j) => j?.v).catch(() => null)
      if (!v || v === mine || busy()) return
      try {
        if (sessionStorage.getItem('bt_reload') === v) return // бір нұсқаға бір-ақ рет
        sessionStorage.setItem('bt_reload', v)
      } catch { return }
      location.reload()
    }
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    const t = setInterval(check, 5 * 60_000)
    return () => { document.removeEventListener('visibilitychange', check); window.removeEventListener('pageshow', check); clearInterval(t) }
  }, [])
  return null
}
