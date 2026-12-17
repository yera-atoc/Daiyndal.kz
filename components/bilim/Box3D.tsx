'use client'

import { useEffect, useRef, useState } from 'react'

// Нағыз 3D параллелепипед: өзі айналады, саусақпен кез келген жаққа бұруға болады.
// Өлшемі a=4, b=3, c=2 бірлік. Режимдер: толық бет, бүйір бет, қырлар, көлем (бірлік кубиктер).
export type BoxMode = 'surface' | 'lateral' | 'edges' | 'volume' | 'cube'
const COL = { a: '#2563eb', b: '#16a34a', c: '#dc2626' }

type Face = { key: string; w: number; h: number; t: string; label: string; kind: 'ac' | 'ab' | 'bc' }
const mkFaces = (W: number, D: number, H: number): Face[] => [
  { key: 'front', w: W, h: H, t: `translateZ(${D / 2}px)`, label: 'ac', kind: 'ac' },
  { key: 'back', w: W, h: H, t: `rotateY(180deg) translateZ(${D / 2}px)`, label: 'ac', kind: 'ac' },
  { key: 'right', w: D, h: H, t: `rotateY(90deg) translateZ(${W / 2}px)`, label: 'bc', kind: 'bc' },
  { key: 'left', w: D, h: H, t: `rotateY(-90deg) translateZ(${W / 2}px)`, label: 'bc', kind: 'bc' },
  { key: 'top', w: W, h: D, t: `rotateX(90deg) translateZ(${H / 2}px)`, label: 'ab', kind: 'ab' },
  { key: 'bottom', w: W, h: D, t: `rotateX(-90deg) translateZ(${H / 2}px)`, label: 'ab', kind: 'ab' },
]

export default function Box3D({ mode, cap, dims = [4, 3, 2] }: { mode: BoxMode; cap?: string; dims?: [number, number, number] }) {
  const U = mode === 'cube' ? 48 : 36
  const W = dims[0] * U, D = dims[1] * U, H = dims[2] * U
  const FACES = mkFaces(W, D, H)
  const rot = useRef({ rx: -22, ry: -32 })
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null)
  const [auto, setAuto] = useState(true)
  const apply = () => { if (box.current) box.current.style.transform = `rotateX(${rot.current.rx}deg) rotateY(${rot.current.ry}deg)` }

  useEffect(() => {
    if (!auto) return
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const dt = t - last
      last = t
      if (!drag.current) { rot.current.ry += dt * 0.03; apply() }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [auto])
  useEffect(apply)

  const faceStyle = (f: Face): React.CSSProperties => {
    const base: React.CSSProperties = { position: 'absolute', left: -f.w / 2, top: -f.h / 2, width: f.w, height: f.h, transform: f.t, backfaceVisibility: 'hidden', boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 18, color: '#0f172a' }
    if (mode === 'cube') {
      const bg = { ac: '#bfdbfe', ab: '#fde68a', bc: '#bbf7d0' }[f.kind]
      return { ...base, background: bg, border: '2px solid #0f172a', fontSize: 22 }
    }
    if (mode === 'surface') {
      const bg = { ac: '#bfdbfe', ab: '#fde68a', bc: '#bbf7d0' }[f.kind]
      return { ...base, background: bg, border: '2px solid #0f172a' }
    }
    if (mode === 'lateral') {
      return f.kind === 'ab'
        ? { ...base, background: '#f1f5f9', border: '2px solid #94a3b8', color: '#94a3b8' }
        : { ...base, background: '#fcd34d', border: '2px solid #92400e' }
    }
    if (mode === 'volume') {
      const g = '#3b82f6'
      return { ...base, background: '#dbeafe', backgroundImage: `linear-gradient(${g} 1.5px, transparent 1.5px), linear-gradient(90deg, ${g} 1.5px, transparent 1.5px)`, backgroundSize: `${U}px ${U}px`, border: `2px solid #1e3a8a`, color: 'transparent' }
    }
    return { ...base, background: 'rgba(148,163,184,0.10)', border: '1px solid rgba(148,163,184,0.35)', color: 'transparent' }
  }

  const edge = (w: number, h: number, t: string, c: string, k: string) => (
    <div key={k} style={{ position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, background: c, borderRadius: 3, transform: t }} />
  )
  const edges: React.ReactNode[] = []
  if (mode === 'edges') {
    for (const sy of [-1, 1]) for (const sz of [-1, 1]) edges.push(edge(W, 6, `translate3d(0, ${(sy * H) / 2}px, ${(sz * D) / 2}px)`, COL.a, `a${sy}${sz}`))
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) edges.push(edge(D, 6, `translate3d(${(sx * W) / 2}px, ${(sy * H) / 2}px, 0) rotateY(90deg)`, COL.b, `b${sx}${sy}`))
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) edges.push(edge(6, H, `translate3d(${(sx * W) / 2}px, 0, ${(sz * D) / 2}px)`, COL.c, `c${sx}${sz}`))
  }

  const legend = {
    surface: [['#bfdbfe', 'ac — алдыңғы және артқы (2 жақ)'], ['#fde68a', 'ab — үсті және асты (2 жақ)'], ['#bbf7d0', 'bc — екі бүйір (2 жақ)']],
    lateral: [['#fcd34d', 'бүйір беті: 4 жақ (сары)'], ['#f1f5f9', 'үсті мен асты — бүйір бетке кірмейді']],
    edges: [[COL.a, '4 қыр a (көк)'], [COL.b, '4 қыр b (жасыл)'], [COL.c, '4 қыр c (қызыл)']],
    volume: [['#dbeafe', `a · b · c = ${dims[0]} · ${dims[1]} · ${dims[2]} = ${dims[0] * dims[1] * dims[2]} бірлік кубик`]],
    cube: [['#bfdbfe', 'барлық 6 жағы — тең квадрат (a²)'], ['#fde68a', 'S = 6a², V = a³']],
  }[mode]

  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
      <div
        className="relative mx-auto h-[250px] w-full max-w-[420px] cursor-grab select-none"
        style={{ perspective: 900, touchAction: 'none' }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, rx: rot.current.rx, ry: rot.current.ry }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { const d = drag.current; if (d) { rot.current.ry = d.ry + (e.clientX - d.x) * 0.6; rot.current.rx = Math.max(-89, Math.min(89, d.rx - (e.clientY - d.y) * 0.6)); apply() } }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
      >
        <div ref={box} style={{ position: 'absolute', left: '50%', top: '50%', transformStyle: 'preserve-3d', transform: `rotateX(${rot.current.rx}deg) rotateY(${rot.current.ry}deg)` }}>
          {FACES.map((f) => <div key={f.key} style={faceStyle(f)}>{mode === 'cube' ? 'a²' : mode === 'surface' || mode === 'lateral' ? f.label : ''}</div>)}
          {edges}
        </div>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px] text-slate-700">
        {legend.map(([c, t]) => <span key={t} className="inline-flex items-center gap-1.5"><span className="inline-block h-3.5 w-3.5 rounded" style={{ background: c, border: '1px solid #94a3b8' }} />{t}</span>)}
      </div>
      <div className="mt-1 text-center text-[12.5px] text-slate-500"><b style={{ color: COL.a }}>a</b> — ұзындығы, <b style={{ color: COL.b }}>b</b> — ені, <b style={{ color: COL.c }}>c</b> — биіктігі</div>
      <div className="mt-2 flex items-center justify-center gap-2">
        <button onClick={() => setAuto(!auto)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700">{auto ? '⏸ Тоқтату' : '▶ Айналдыру'}</button>
        <button onClick={() => { rot.current = { rx: -22, ry: -32 }; apply() }} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700">↺ Бастапқы қалып</button>
      </div>
      {cap && <figcaption className="mt-2 text-center text-[13px] leading-relaxed text-slate-500">{cap} Саусағыңызбен кез келген жаққа бұраңыз.</figcaption>}
    </figure>
  )
}
