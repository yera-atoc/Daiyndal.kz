// Daiyndal.English (nis-english.vercel.app) ↔ Белес: бір логин және прогресті сақтау.
// Белес кабинетінен «Өту» басылғанда /api/nis-english/go қолтаңбалы токен жасап, сайтқа #sso=<токен> арқылы жібереді.
// Сайт сол токенмен /api/nis-english/progress-ке прогресін жібереді (Authorization: Bearer).

export const NIS_ENGLISH_URL = (process.env.NIS_ENGLISH_URL || 'https://nis-english.vercel.app').replace(/\/$/, '')
const TTL = 60 * 60 * 24 * 150 // 150 күн: емтиханға дейін жетеді

function secret(ns = 'nis-english') {
  const s = process.env.NIS_ENGLISH_SECRET || process.env.BILIM_TEST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!s) throw new Error('NIS_ENGLISH_SECRET орнатылмаған')
  return ns + ':' + s
}

async function hmac(message: string, ns = 'nis-english') {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret(ns)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
  return Buffer.from(new Uint8Array(sig)).toString('base64url')
}

export type NeToken = { sid: string; gid: string; n: string; exp: number }

/** ns — қай сайттың токені (nis-english | atoc): бір сайттың токені екіншісіне жарамайды */
export async function signNeToken(p: Omit<NeToken, 'exp'>, now = Date.now(), ns = 'nis-english'): Promise<string> {
  const body = Buffer.from(JSON.stringify({ ...p, exp: Math.floor(now / 1000) + TTL })).toString('base64url')
  return `${body}.${await hmac(body, ns)}`
}

export async function verifyNeToken(token: string | null | undefined, now = Date.now(), ns = 'nis-english'): Promise<NeToken | null> {
  if (!token) return null
  const [body, sig] = token.split('.')
  if (!body || !sig || sig !== (await hmac(body, ns))) return null
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString()) as NeToken
    if (!p.sid || typeof p.exp !== 'number' || p.exp * 1000 < now) return null
    return p
  } catch {
    return null
  }
}

/** CORS: тек Daiyndal.English сайтынан (және жергілікті тексеруден) */
export function corsHeaders(origin: string | null): Record<string, string> {
  const ok = origin && (origin === NIS_ENGLISH_URL || /^https:\/\/nis-english(-[a-z0-9-]+)?\.vercel\.app$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin))
  return ok
    ? { 'Access-Control-Allow-Origin': origin!, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
    : { Vary: 'Origin' }
}

/** Сайттан келген қысқаша мәлімет: тек сандар мен қысқа тізімдер, шектелген көлем */
export type NeSummary = { lessons: number[]; solved: number; mocks: { v: string; score: number; d: string }[] }

export function cleanSummary(x: any): NeSummary {
  const nums: number[] = Array.isArray(x?.lessons) ? x.lessons.map(Number).filter((n: number) => Number.isInteger(n) && n > 0 && n < 100) : []
  const lessons = nums.filter((n, i) => nums.indexOf(n) === i).sort((a, b) => a - b)
  const mocks = Array.isArray(x?.mocks)
    ? x.mocks.slice(-60).map((m: any) => ({ v: String(m?.v ?? '').slice(0, 4), score: Math.max(0, Math.min(200, Math.round(Number(m?.score) || 0))), d: String(m?.d ?? '').slice(0, 10) })).filter((m: any) => m.v)
    : []
  return { lessons, solved: Math.max(0, Math.min(5000, Math.round(Number(x?.solved) || 0))), mocks }
}
