// DiStudy платформасына бір батырмамен кіру: қысқа мерзімді (2 мин), HMAC қолтаңбалы токен.
// DiStudy жағындағы /api/sso осы токенді SSO_SECRET арқылы тексереді.
// Vercel → Environment Variables: DISTUDY_SSO_SECRET (DiStudy-дегі SSO_SECRET-пен бірдей), DISTUDY_URL.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function distudyUrl(): string {
  return (process.env.DISTUDY_URL || 'https://distudy-c5w5.vercel.app').replace(/\/$/, '')
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Id UUID болса сол күйі, болмаса kind:id-тен тұрақты UUID жасалады. */
export async function stableSid(kind: string, id: string): Promise<string> {
  if (UUID.test(id)) return id.toLowerCase()
  const h = await hmacHex('distudy-sid', `${kind}:${id}`)
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`
}

/** Қолтаңба кілті: DISTUDY_SSO_SECRET болса сол, әйтпесе сервер құпиясынан алынған туынды кіліт (қосымша баптау керек емес). */
async function ssoKey(): Promise<string | null> {
  if (process.env.DISTUDY_SSO_SECRET) return process.env.DISTUDY_SSO_SECRET
  const base = process.env.BILIM_TEST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.ADMIN_PASSWORD
  return base ? await hmacHex(base, 'distudy-sso-key-v1') : null
}

export async function signDistudyToken(p: { sid: string; name: string; grade: number | null; ent?: string[] }): Promise<string | null> {
  const secret = await ssoKey()
  if (!secret) return null
  const body = Buffer.from(
    JSON.stringify({ v: 1, sid: p.sid, n: p.name, g: p.grade, e: p.ent ?? [], exp: Math.floor(Date.now() / 1000) + 120 }),
  ).toString('base64url')
  return `${body}.${await hmacHex(secret, body)}`
}

/** DiStudy сервері токенді тексеру үшін шақырады (/api/distudy/verify). */
export async function verifyDistudyToken(t: string): Promise<{ sid: string; name: string; ent: string[] } | null> {
  const secret = await ssoKey()
  if (!secret || !t) return null
  const [body, sig] = t.split('.')
  if (!body || !sig || sig !== (await hmacHex(secret, body))) return null
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    if (p.v !== 1 || !p.exp || p.exp < Math.floor(Date.now() / 1000)) return null
    return { sid: String(p.sid), name: String(p.n ?? ''), ent: Array.isArray(p.e) ? p.e.filter((x: unknown) => typeof x === 'string') : [] }
  } catch {
    return null
  }
}
