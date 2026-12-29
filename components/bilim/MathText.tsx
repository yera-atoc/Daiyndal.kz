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
    // Сөйлем соңындағы нүкте/үтір бөлшекке кірмейді: «3 1/3.» → 1/3
    if (s[r] !== '(') while (re > r && /[,.]/.test(s[re])) re--
    if (s[l] !== ')') while (ls < l && /[,.]/.test(s[ls])) ls++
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
  // Жауап нұсқасы сурет болса (PDF-тен кесілген бөлшек, формула) — суретпен көрсетеміз
  if (d === 0 && s.startsWith('data:image/')) return [<img key={`i${k++}`} src={s} alt="" className="inline-block h-auto max-w-full align-middle" />]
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

// ——— Есептің шарты: формула жолдың ортасынан бөлініп кетпесін
const CYR_WORD = /[А-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі]{2,}/
const OP = /[=<>≤≥≠/:+\-–−·×|^²³]/
/** Сөзсіз таза өрнек пе (мыс. «(2 – x)/3 – (x – 2)/4 < 0», «0,(6) : 3 = 4 : x») */
export function isFormula(t: string) {
  const s = t.trim()
  return s.length >= 3 && !CYR_WORD.test(s) && /[0-9a-zA-Z]/.test(s) && OP.test(s) && !/[?]$/.test(s)
}
/** «Мәтін: өрнек» → [мәтін, өрнек]; өрнек жоқ болса — null */
export function splitStatement(s: string): [string, string] | null {
  for (let i = s.indexOf(':'); i > 0; i = s.indexOf(':', i + 1)) {
    const head = s.slice(0, i + 1)
    const tail = s.slice(i + 1).trim()
    if (CYR_WORD.test(head) && !tail.includes('\n') && isFormula(tail)) return [head.trim(), tail.replace(/\.$/, '')]
  }
  return null
}

// Тар экранда ұзын өрнек келесі жолға түседі (шеттен шығып кетпейді), бірақ аралас сан «5 1/6» екіге бөлінбейді
const glue = (t: string) => t.replace(/(\d) (?=\d+\/\d)/g, '$1\u00a0')

/** Мәтін ішіндегі өрнектерді бүтін ұстайды: сыймаса — бүтіндей келесі жолға түседі */
export function renderInline(s: string): ReactNode[] {
  const parts = s.split(/(\s+)/)
  const out: ReactNode[] = []
  let run: string[] = []
  const flush = () => {
    if (!run.length) return
    const txt = run.join('').trim()
    const lead = run.join('').match(/^\s*/)?.[0] ?? ''
    if (isFormula(txt) && txt.includes(' ')) {
      if (lead) out.push(lead)
      out.push(<span key={`r${k++}`} className="inline-block max-w-full whitespace-normal align-middle [overflow-wrap:anywhere]">{renderMath(glue(txt))}</span>)
      const trail = run.join('').match(/\s*$/)?.[0] ?? ''
      if (trail) out.push(trail)
    } else out.push(...renderMath(run.join('')))
    run = []
  }
  for (const p of parts) {
    if (p.includes('\n')) { flush(); out.push(p); continue } // жол ауысуы сақталсын
    if (/^\s+$/.test(p) || p === '') { run.push(p); continue }
    if (CYR_WORD.test(p)) { flush(); out.push(...renderMath(p)) } else run.push(p)
  }
  flush()
  return out
}

/** Есеп шарты: «…табыңыз: өрнек» болса, өрнек жеке жолда, бөлінбей тұрады */
export function renderStatement(s: string): ReactNode {
  const sp = splitStatement(s)
  if (!sp) return <>{renderInline(s)}</>
  return (
    <>
      {renderInline(sp[0])}
      <span className="mt-1.5 block whitespace-normal py-0.5 text-[1.05em] leading-[2.1] [overflow-wrap:anywhere]">{renderMath(glue(sp[1]))}</span>
    </>
  )
}

export default function MathText({ text }: { text: string }) {
  return <>{renderMath(text)}</>
}
