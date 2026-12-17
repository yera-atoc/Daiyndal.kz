'use client'

import { useEffect, useRef, useState } from 'react'

// Жағы боялған 3×3×3 текше — нағыз 3D: өзі айналады, саусақпен бұруға болады, «Бөлшектеу» ішкі кубикті көрсетеді
const S = 40
const COL = ['#dc2626', '#f59e0b', '#16a34a', '#cbd5e1'] // 3 жағы, 2 жағы, 1 жағы, боялмаған
const FACES: { t: string; ax: 'x' | 'y' | 'z'; sign: 1 | -1 }[] = [
  { t: `translateZ(${S / 2}px)`, ax: 'z', sign: 1 },
  { t: `rotateY(180deg) translateZ(${S / 2}px)`, ax: 'z', sign: -1 },
  { t: `rotateY(90deg) translateZ(${S / 2}px)`, ax: 'x', sign: 1 },
  { t: `rotateY(-90deg) translateZ(${S / 2}px)`, ax: 'x', sign: -1 },
  { t: `rotateX(90deg) translateZ(${S / 2}px)`, ax: 'y', sign: -1 }, // үсті: CSS-те y жоғары теріс
  { t: `rotateX(-90deg) translateZ(${S / 2}px)`, ax: 'y', sign: 1 },
]

export default function Cube3D() {
  const [ry, setRy] = useState(-35)
  const [rx, setRx] = useState(-24)
  const [spread, setSpread] = useState(0)
  const [auto, setAuto] = useState(true)
  const drag = useRef<{ x: number; ry: number } | null>(null)

  useEffect(() => {
    if (!auto) return
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const dt = t - last
      last = t
      if (!drag.current) setRy((v) => v + dt * 0.03)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [auto])

  const d = S + spread * 26
  const cubies: React.ReactNode[] = []
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const ext = [x, y, z].filter((v) => v !== 0).length
    const cat = ext === 3 ? 0 : ext === 2 ? 1 : ext === 1 ? 2 : 3
    const pos = { x, y, z } as Record<'x' | 'y' | 'z', number>
    cubies.push(
      <div key={`${x}${y}${z}`} style={{ position: 'absolute', left: -S / 2, top: -S / 2, width: S, height: S, transformStyle: 'preserve-3d', transform: `translate3d(${x * d}px, ${y * d}px, ${z * d}px)` }}>
        {FACES.map((f, i) => {
          const outer = pos[f.ax] === f.sign
          return <div key={i} style={{ position: 'absolute', inset: 0, transform: f.t, background: outer ? COL[cat] : cat === 3 ? '#e2e8f0' : '#f1f5f9', border: `2px solid ${outer ? '#fff' : '#cbd5e1'}`, borderRadius: 3, backfaceVisibility: 'hidden', boxSizing: 'border-box' }} />
        })}
      </div>
    )
  }
  const legend: [string, string][] = [[COL[0], '3 жағы боялған — 8 (төбелер)'], [COL[1], '2 жағы боялған — 12 (қырлар)'], [COL[2], '1 жағы боялған — 6 (жақтар)'], [COL[3], 'боялмаған — 1 (ішкі)']]
  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
      <div
        className="relative mx-auto h-[250px] w-full max-w-[420px] cursor-grab select-none"
        style={{ perspective: 800, touchAction: 'pan-y' }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, ry }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { if (drag.current) setRy(drag.current.ry + (e.clientX - drag.current.x) * 0.6) }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
      >
        <div style={{ position: 'absolute', left: '50%', top: '50%', transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>{cubies}</div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
        <label className="flex items-center gap-2 text-slate-600">
          Бөлшектеу
          <input type="range" min={0} max={1} step={0.05} value={spread} onChange={(e) => setSpread(Number(e.target.value))} className="w-28 accent-blue-600" />
        </label>
        <button onClick={() => setAuto(!auto)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700">{auto ? '⏸ Тоқтату' : '▶ Айналдыру'}</button>
        <button onClick={() => setRx((v) => (v < -60 ? -24 : v - 25))} className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700">↕ Еңкейту</button>
      </div>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {legend.map(([c, t]) => (
          <li key={t} className="flex items-center gap-2 text-[13.5px] text-slate-700"><span className="h-4 w-4 shrink-0 rounded" style={{ background: c }} />{t}</li>
        ))}
      </ul>
      <figcaption className="mt-2 text-center text-[13px] leading-relaxed text-slate-500">Текшені саусағыңызбен солға-оңға бұраңыз. «Бөлшектеу» — кубиктерді ажыратып, ішкі боялмаған кубикті көрсетеді. Алты жағы да көрінеді.</figcaption>
    </figure>
  )
}
