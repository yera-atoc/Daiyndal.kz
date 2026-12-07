import { errorKind } from '@/lib/errorKind'

// Жаңа деплойдан кейін ескі бет жаңа файлдарды жүктей алмайды — бетті бір рет жаңартамыз (минутына 1 реттен көп емес)
function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem('stale-reload') || 0)
    if (Date.now() - last < 60_000) return false
    sessionStorage.setItem('stale-reload', String(Date.now()))
  } catch {
    return false
  }
  location.reload()
  return true
}

// Браузерден қатені /api/log-қа жіберу (сайттың жұмысына кедергі келтірмейді)
let sent = 0
export function reportError(source: string, err: unknown) {
  if (typeof window === 'undefined') return
  const e = err as { message?: string; stack?: string; digest?: string } | undefined
  const raw = e?.message || String(err) || 'Unknown error'
  const kind = errorKind(raw, e?.stack)
  if (kind === 'noise') return
  if (kind === 'stale' && reloadOnce()) return
  if (sent >= 10) return
  sent++
  const message = raw + (e?.digest ? ` [${e.digest}]` : '')
  const body = JSON.stringify({ source, message, stack: e?.stack, url: location.href })
  try {
    if (navigator.sendBeacon?.('/api/log', new Blob([body], { type: 'application/json' }))) return
  } catch {}
  fetch('/api/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {})
}
