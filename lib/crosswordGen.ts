// Сканворд торын құрастыру: сөздерді қиылыстырып орналастырады (детерминистік — әр жолы бірдей тор).
export type Dir = 'across' | 'down'
export type Placed = { word: string; row: number; col: number; dir: Dir; num: number; index: number }
export type Layout = { rows: number; cols: number; placed: Placed[]; missing: string[] }

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

type Cell = { ch: string; a?: boolean; d?: boolean } // a/d — осы бағытта сөз өтеді
const key = (r: number, c: number) => `${r},${c}`

function tryBuild(words: string[], order: string[]): { cells: Map<string, Cell>; placed: Omit<Placed, 'num'>[]; missing: string[] } {
  const cells = new Map<string, Cell>()
  const placed: Omit<Placed, 'num'>[] = []
  const at = (r: number, c: number) => cells.get(key(r, c))

  const fits = (w: string, r: number, c: number, dir: Dir): number => {
    const dr = dir === 'down' ? 1 : 0
    const dc = dir === 'across' ? 1 : 0
    if (at(r - dr, c - dc) || at(r + dr * w.length, c + dc * w.length)) return -1
    let cross = 0
    for (let i = 0; i < w.length; i++) {
      const rr = r + dr * i
      const cc = c + dc * i
      const x = at(rr, cc)
      if (x) {
        if (x.ch !== w[i] || (dir === 'across' ? x.a : x.d)) return -1
        cross++
      } else {
        // жаңа әріптің жанында (көлденең бағытта) бөтен әріп болмауы керек
        if (dir === 'across' ? at(rr - 1, cc) || at(rr + 1, cc) : at(rr, cc - 1) || at(rr, cc + 1)) return -1
      }
    }
    return cross
  }
  const put = (w: string, r: number, c: number, dir: Dir) => {
    for (let i = 0; i < w.length; i++) {
      const k = key(r + (dir === 'down' ? i : 0), c + (dir === 'across' ? i : 0))
      const x = cells.get(k) ?? { ch: w[i] }
      if (dir === 'across') x.a = true
      else x.d = true
      cells.set(k, x)
    }
    placed.push({ word: w, row: r, col: c, dir, index: words.indexOf(w) })
  }
  const bounds = () => {
    let r0 = Infinity, r1 = -Infinity, c0 = Infinity, c1 = -Infinity
    cells.forEach((_, k) => { const [r, c] = k.split(',').map(Number); r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c) })
    return { r0, r1, c0, c1 }
  }

  put(order[0], 0, 0, 'across')
  let todo = order.slice(1)
  for (let pass = 0; pass < 4 && todo.length; pass++) {
    const left: string[] = []
    for (const w of todo) {
      let best: { r: number; c: number; dir: Dir; score: number } | null = null
      const b = bounds()
      cells.forEach((cell, k) => {
        const [r, c] = k.split(',').map(Number)
        for (let i = 0; i < w.length; i++) {
          if (w[i] !== cell.ch) continue
          for (const dir of ['across', 'down'] as Dir[]) {
            const sr = dir === 'down' ? r - i : r
            const sc = dir === 'across' ? c - i : c
            const cross = fits(w, sr, sc, dir)
            if (cross < 1) continue
            // Тор шаршыға жақын, ықшам болсын
            const er = dir === 'down' ? sr + w.length - 1 : sr
            const ec = dir === 'across' ? sc + w.length - 1 : sc
            const h = Math.max(b.r1, er) - Math.min(b.r0, sr) + 1
            const wd = Math.max(b.c1, ec) - Math.min(b.c0, sc) + 1
            const score = cross * 10 - h * wd * 0.05 - Math.abs(h - wd) * 0.6
            if (!best || score > best.score) best = { r: sr, c: sc, dir, score }
          }
        }
      })
      if (best) put(w, (best as any).r, (best as any).c, (best as any).dir)
      else left.push(w)
    }
    todo = left
  }
  return { cells, placed, missing: todo }
}

/** Ең жақсы торды таңдайды: барлық сөз орналасқан, ауданы ең кіші */
export function buildCrossword(input: string[], seed = 7, attempts = 160): Layout {
  const words = input.map((w) => w.toUpperCase().replace(/[^A-Z]/g, ''))
  const rand = rng(seed)
  let best: { cells: Map<string, Cell>; placed: Omit<Placed, 'num'>[]; missing: string[]; area: number } | null = null
  for (let t = 0; t < attempts; t++) {
    const sorted = [...words].sort((a, b) => b.length - a.length)
    // алғашқысы — ұзын сөздердің бірі, қалғаны аздап араластырылған
    const order = t === 0 ? sorted : sorted.map((w, i) => ({ w, k: i + rand() * 6 })).sort((a, b) => a.k - b.k).map((x) => x.w)
    const res = tryBuild(words, order)
    let r0 = Infinity, r1 = -Infinity, c0 = Infinity, c1 = -Infinity
    res.cells.forEach((_, k) => { const [r, c] = k.split(',').map(Number); r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c) })
    const area = (r1 - r0 + 1) * (c1 - c0 + 1) * (1 + Math.abs(r1 - r0 - (c1 - c0)) * 0.03)
    const better = !best || res.missing.length < best.missing.length || (res.missing.length === best.missing.length && area < best.area)
    if (better) best = { ...res, area, placed: res.placed.map((p) => ({ ...p, row: p.row - r0, col: p.col - c0 })) }
  }
  const b = best!
  let rows = 0, cols = 0
  for (const p of b.placed) {
    rows = Math.max(rows, p.dir === 'down' ? p.row + p.word.length : p.row + 1)
    cols = Math.max(cols, p.dir === 'across' ? p.col + p.word.length : p.col + 1)
  }
  // Нөмірлеу: оқу ретімен (жоғарыдан төмен, солдан оңға)
  const starts = Array.from(new Set(b.placed.map((p) => p.row * 1000 + p.col))).sort((x, y) => x - y)
  const placed: Placed[] = b.placed.map((p) => ({ ...p, num: starts.indexOf(p.row * 1000 + p.col) + 1 })).sort((x, y) => x.num - y.num || (x.dir === 'across' ? -1 : 1))
  return { rows, cols, placed, missing: b.missing }
}
