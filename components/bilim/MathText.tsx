import type { ReactNode } from 'react'

// Мәтіндегі «a/b», «(x + 1)/2», «1 / (2 + 1/3)» бөлшектерін кәдімгі (үсті-асты) бөлшек етіп көрсетеді.
// Бірліктер (км/сағ, м/с) бөлшекке айналмайды: операнд сан, латын әрпі немесе жақшадағы өрнек болуы керек.
const TOK = /[0-9A-Za-z,.²³⁴⁵⁶⁰¹ⁿπ]/
const okTok = (t: string) => (t.startsWith('(') && t.endsWith(')')) || (/^[0-9A-Za-z,.²³⁴⁵⁶⁰¹ⁿπ]+$/.test(t) && /[0-9A-Za-z]/.test(t) && !/^[,.]|[,.]$/.test(t))
const strip = (t: string) => (t.startsWith('(') && t.endsWith(')') && match(t, 0) === t.length - 1 ? t.slice(1, -1) : t)

function match(s: string, open: number): number {
  let d = 0
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') d++
    else if (s[i] === ')' && --d === 0) return i
  }
  return -1
}
function matchBack(s: string, close: number): number {
  let d = 0
  for (let i = close; i >= 0; i--) {
    if (s[i] === ')') d++
    else if (s[i] === '(' && --d === 0) return i
  }
  return -1
}

export function hasFraction(s: string) {
  return split(s) !== null
}

function split(s: string): [number, string, string, number] | null {
  for (let p = 0; p < s.length; p++) {
    if (s[p] !== '/') continue
    let l = p - 1
    while (l >= 0 && s[l] === ' ') l--
    if (l < 0) continue
    let ls = l
    if (s[l] === ')') ls = matchBack(s, l)
    else while (ls - 1 >= 0 && TOK.test(s[ls - 1])) ls--
    let r = p + 1
    while (r < s.length && s[r] === ' ') r++
    if (r >= s.length) continue
    let re = r
    if (s[r] === '(') re = match(s, r)
    else while (re + 1 < s.length && TOK.test(s[re + 1])) re++
    if (ls < 0 || re < 0) continue
    const left = s.slice(ls, l + 1)
    const right = s.slice(r, re + 1)
    // «a / b» бос орынмен — тек жақшалы операндта (мысалы 1 / (300 + 1/2))
    if ((l !== p - 1 || r !== p + 1) && !left.endsWith(')') && !right.startsWith('(')) continue
    if (!okTok(left) || !okTok(right)) continue
    return [ls, left, right, re + 1]
  }
  return null
}

let k = 0
export function renderMath(s: string, d = 0): ReactNode[] {
  const sp = split(s)
  if (!sp) return s ? [s] : []
  const [a, left, right, b] = sp
  return [
    ...renderMath(s.slice(0, a), d),
    <span key={`f${k++}`} className={`mx-[0.2em] inline-flex flex-col items-center align-middle leading-[1.15] ${d ? '' : 'text-[0.9em]'}`}>
      <span className="px-[0.15em]">{renderMath(strip(left), d + 1)}</span>
      <span className="w-full border-t-[1.5px] border-current px-[0.15em]">{renderMath(strip(right), d + 1)}</span>
    </span>,
    ...renderMath(s.slice(b), d),
  ]
}

export default function MathText({ text }: { text: string }) {
  return <>{renderMath(text)}</>
}
