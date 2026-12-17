'use client'

import { useEffect, useRef, useState } from 'react'

// Жазба ↔ дене: беті жайылған жазба біртіндеп жиналып, куб / параллелепипед болады (нағыз 3D).
const COL = ['#bfdbfe', '#fde68a', '#bbf7d0', '#fecaca', '#e9d5ff', '#fed7aa']

export default function NetFold({ a, b, c, cube, cap, initial = 0 }: { a: number; b: number; c: number; cube?: boolean; cap?: string; initial?: number }) {
  const k = Math.floor(Math.min(64, 300 / (2 * a + 2 * b)))
  const fw = a * k, fh = c * k, sd = b * k
  const [fold, setFold] = useState(initial)
  const [playing, setPlaying] = useState(false)
  const drag = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null)
  const off = useRef({ dx: 0, dy: 0 })
  const foldRef = useRef(0)
  const box = useRef<HTMLDivElement>(null)
  const apply = () => {
    if (!box.current) return
    const p = foldRef.current
    box.current.style.transform = `scale(${1 + 0.4 * p}) rotateX(${-28 * p + off.current.dy * p}deg) rotateY(${-38 * p + off.current.dx * p}deg)`
  }
  useEffect(() => { foldRef.current = fold; apply() }, [fold])

  // ▶ автоматты жиналу / ашылу
  useEffect(() => {
    if (!playing) return
    let raf = 0, last = performance.now(), dir = foldRef.current > 0.5 ? -1 : 1
    const tick = (t: number) => {
      const dt = t - last
      last = t
      let v = foldRef.current + (dir * dt) / 2200
      if (v >= 1) { v = 1; dir = -1 }
      if (v <= 0) { v = 0; dir = 1 }
      foldRef.current = v
      setFold(v)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const e = (x: number) => x * x * (3 - 2 * x) // жұмсақ қозғалыс
  const p = e(fold)
  const face = (i: number, label: string): React.CSSProperties => ({
    position: 'absolute', background: COL[i], boxShadow: 'inset 0 0 0 2px #0f172a', boxSizing: 'border-box', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
    display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: Math.max(12, Math.min(22, k * 0.4)), color: '#0f172a', transformStyle: 'preserve-3d',
  })
  const lab = (i: number, ac: string) => (cube ? String(i + 1) : ac)

  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
      <div
        className="relative mx-auto h-[300px] w-full max-w-[420px] cursor-grab select-none"
        style={{ perspective: 1000, touchAction: 'none' }}
        onPointerDown={(ev) => { drag.current = { x: ev.clientX, y: ev.clientY, dx: off.current.dx, dy: off.current.dy }; (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId) }}
        onPointerMove={(ev) => { const d = drag.current; if (d) { off.current.dx = d.dx + (ev.clientX - d.x) * 0.6; off.current.dy = Math.max(-80, Math.min(80, d.dy - (ev.clientY - d.y) * 0.6)); apply() } }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
      >
        <div ref={box} style={{ position: 'absolute', left: '50%', top: '50%', transformStyle: 'preserve-3d' }}>
          <div style={{ transformStyle: 'preserve-3d', transform: `translate3d(${-Math.round((a * k / 2) * (1 - p))}px, 0, ${Math.round((sd / 2) * p)}px)` }}>
            {/* алдыңғы жақ (негіз) */}
            <div style={{ ...face(0, ''), left: -fw / 2, top: -fh / 2, width: fw, height: fh }}>
              {lab(0, 'ac')}
              {/* сол жақ */}
              <div style={{ ...face(1, ''), left: -sd, top: 0, width: sd, height: fh, transformOrigin: '100% 50%', transform: `rotateY(${-90 * p}deg)` }}>{lab(1, 'bc')}</div>
              {/* оң жақ + артқы жақ */}
              <div style={{ ...face(2, ''), left: fw, top: 0, width: sd, height: fh, transformOrigin: '0 50%', transform: `rotateY(${90 * p}deg)` }}>
                {lab(2, 'bc')}
                <div style={{ ...face(3, ''), left: sd, top: 0, width: fw, height: fh, transformOrigin: '0 50%', transform: `rotateY(${90 * p}deg)` }}>{lab(3, 'ac')}</div>
              </div>
              {/* үсті */}
              <div style={{ ...face(4, ''), left: 0, top: -sd, width: fw, height: sd, transformOrigin: '50% 100%', transform: `rotateX(${90 * p}deg)` }}>{lab(4, 'ab')}</div>
              {/* асты */}
              <div style={{ ...face(5, ''), left: 0, top: fh, width: fw, height: sd, transformOrigin: '50% 0', transform: `rotateX(${-90 * p}deg)` }}>{lab(5, 'ab')}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-3 text-sm">
        <span className="text-slate-600">Жазба</span>
        <input type="range" min={0} max={1} step={0.01} value={fold} onChange={(ev) => { setPlaying(false); setFold(Number(ev.target.value)) }} className="w-40 accent-blue-600" aria-label="жазбаны жинау" />
        <span className="text-slate-600">{cube ? 'Куб' : 'Параллелепипед'}</span>
        <button onClick={() => setPlaying(!playing)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700">{playing ? '⏸ Тоқтату' : '▶ Жинау / ашу'}</button>
      </div>
      {cap && <figcaption className="mt-2 text-center text-[13px] leading-relaxed text-slate-500">{cap}</figcaption>}
    </figure>
  )
}
