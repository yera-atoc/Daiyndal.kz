import type { ReactNode } from 'react'

// [[алымы¦бөлімі]] — бөлшек (кірістіруге болады), _{…} — төменгі, ^{…} — жоғарғы индекс
function close(s: string, i: number, open: string, end: string): number {
  let d = 0
  for (let k = i; k < s.length; k++) {
    if (s.startsWith(open, k)) { d++; k += open.length - 1 }
    else if (s.startsWith(end, k)) { if (--d === 0) return k; k += end.length - 1 }
  }
  return -1
}
export function rich(s: string, key = ''): ReactNode[] {
  const out: ReactNode[] = []
  let buf = ''
  let i = 0
  const flush = () => { if (buf) { out.push(buf); buf = '' } }
  while (i < s.length) {
    if (s.startsWith('[[', i)) {
      const e = close(s, i, '[[', ']]')
      if (e > 0) {
        const inner = s.slice(i + 2, e)
        let d = 0, cut = -1
        for (let k = 0; k < inner.length; k++) {
          if (inner.startsWith('[[', k)) { d++; k++ } else if (inner.startsWith(']]', k)) { d--; k++ } else if (inner[k] === '¦' && d === 0) { cut = k; break }
        }
        if (cut >= 0) {
          flush()
          out.push(
            <span key={`${key}f${i}`} className="mx-1 inline-flex flex-col items-center align-middle text-[0.9em] leading-snug">
              <span className="border-b-[1.5px] border-current px-1.5 pb-0.5">{rich(inner.slice(0, cut), `${key}n${i}`)}</span>
              <span className="px-1.5 pt-0.5">{rich(inner.slice(cut + 1), `${key}d${i}`)}</span>
            </span>
          )
          i = e + 2
          continue
        }
      }
    }
    if ((s[i] === '_' || s[i] === '^') && s[i + 1] === '{') {
      const e = close(s, i + 1, '{', '}')
      if (e > 0) {
        flush()
        const inner = rich(s.slice(i + 2, e), `${key}s${i}`)
        out.push(s[i] === '_' ? <sub key={`${key}b${i}`} className="text-[0.7em]">{inner}</sub> : <sup key={`${key}p${i}`} className="text-[0.7em]">{inner}</sup>)
        i = e + 1
        continue
      }
    }
    buf += s[i++]
  }
  flush()
  return out
}

