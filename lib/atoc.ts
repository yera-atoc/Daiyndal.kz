// AtoC · Pre-IELTS: Белестің 7–10-сынып ағылшын топтарына арналған курс.
// Сайт екі жерде жұмыс істей алады:
//  • Белестің ішінде: daiyndal-kz.vercel.app/atoc/ — оқушы Белес cookie-і арқылы танылады;
//  • бөлек доменде (ATOC_URL, мысалы https://atoc-preielts.vercel.app) — Белес #sso=<токен> береді.
// Кабинеттегі сілтеме әрқашан /api/atoc/go-ға апарады, ол қай жерге жіберерін өзі шешеді.
export const ATOC_GO = '/api/atoc/go'
export const ATOC_URL = (process.env.ATOC_URL || 'https://atoc-preielts.vercel.app').replace(/\/$/, '')
export const ATOC_NS = 'atoc'
export const ATOC_GROUPS = ['preielts1', 'preielts810', 'eng9']

/** 7–10-сыныптың ағылшын тобы ма: Pre-IELTS топтары және «English - 7/8/9/10 class» сияқты атаулар */
export const isAtocGroup = (groupId: string, name?: string | null) =>
  ATOC_GROUPS.includes(groupId) || /pre-?ielts/i.test(name ?? '') || /english\s*[-–·]?\s*(7|8|9|10)\b(?!\d)/i.test(name ?? '') || /^(7|8|9|10)\s*(-|–)?\s*(сынып|class).*english/i.test(name ?? '')

/** CORS: тек AtoC сайтынан (бөлек домен болса) және жергілікті тексеруден */
export function atocCors(origin: string | null): Record<string, string> {
  const ok = origin && ((/^https:\/\//.test(ATOC_URL) && origin === ATOC_URL) || /^https:\/\/atoc-preielts(-[a-z0-9-]+)?\.vercel\.app$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin))
  return ok
    ? { 'Access-Control-Allow-Origin': origin!, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
    : { Vary: 'Origin' }
}
