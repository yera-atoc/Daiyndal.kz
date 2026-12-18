// AtoC: Белестің 2–5-сынып (AtoC Kids) және 7–10-сынып (Pre-IELTS) ағылшын топтарына арналған курстар.
// Сайт екі жерде жұмыс істей алады:
//  • Белестің ішінде: daiyndal-kz.vercel.app/atoc/ — оқушы Белес cookie-і арқылы танылады;
//  • бөлек доменде (ATOC_URL, мысалы https://atoc-preielts.vercel.app) — Белес #sso=<токен> береді.
// Кабинеттегі сілтеме әрқашан /api/atoc/go-ға апарады, ол қай жерге жіберерін өзі шешеді.
export const ATOC_GO = '/api/atoc/go'
export const ATOC_URL = (process.env.ATOC_URL || 'https://atoc-preielts.vercel.app').replace(/\/$/, '')
export const ATOC_NS = 'atoc'
export type AtocCourse = 'g2' | 'g3' | 'g4' | 'g5' | 'pre'
export const ATOC_COURSE_NAMES: Record<AtocCourse, string> = { g2: '2-сынып · A0–A1', g3: '3-сынып · A1–A2', g4: '4-сынып · A1–B1', g5: '5-сынып · pre-NIS', pre: 'Pre-IELTS · 7–10-сынып' }
/** Белес тобы → AtoC курсы (белгілі топтар нақты, қалғаны атауы бойынша) */
const BY_ID: Record<string, AtocCourse> = {
  a0g: 'g2', a1g3: 'g3', a1a2: 'g3', eng4: 'g4', eng4b: 'g4', g4t3: 'g4', gmvmoik92: 'g4',
  eng5g3: 'g5', eng5e: 'g5', nzm5: 'g5', gmx4u1ulz: 'g5', preielts1: 'pre', preielts810: 'pre', eng9: 'pre', ubt1: 'pre', ubt2: 'pre',
}
export function atocCourse(groupId: string, name?: string | null): AtocCourse | null {
  if (BY_ID[groupId]) return BY_ID[groupId]
  const n = name ?? ''
  if (/pre-?ielts/i.test(n) || /english\s*[-–·]?\s*(7|8|9|10)\b(?!\d)/i.test(n) || /^(7|8|9|10)\s*(-|–)?\s*(сынып|class).*english/i.test(n)) return 'pre'
  const g = /^(2|3|4|5)\s*(-|–)?\s*(сынып|class)/i.exec(n)
  if (g && /english|ағылшын|reading/i.test(n)) return (`g${g[1]}`) as AtocCourse
  return null
}
export const ATOC_GROUPS = Object.keys(BY_ID)

/** AtoC курсына кіретін топ па (2–5-сынып және 7–10-сынып ағылшын топтары) */
export const isAtocGroup = (groupId: string, name?: string | null) => atocCourse(groupId, name) !== null
/** Курс сайттағы қай папкада */
export const atocPath = (c: AtocCourse | null) => (c && c !== 'pre' ? `/${c}/` : '/')

/** CORS: тек AtoC сайтынан (бөлек домен болса) және жергілікті тексеруден */
export function atocCors(origin: string | null): Record<string, string> {
  const ok = origin && ((/^https:\/\//.test(ATOC_URL) && origin === ATOC_URL) || /^https:\/\/atoc-preielts(-[a-z0-9-]+)?\.vercel\.app$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin))
  return ok
    ? { 'Access-Control-Allow-Origin': origin!, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
    : { Vary: 'Origin' }
}
