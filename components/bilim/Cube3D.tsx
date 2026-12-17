'use client'

import { useEffect, useRef, useState } from 'react'

// Жағы боялған n×n×n текше — нағыз 3D: өзі айналады, саусақпен бұруға болады,
// n санын өзіңіз енгізесіз (2–7), «Бөлшектеу» ішкі кубиктерді көрсетеді
const COL = ['#dc2626', '#f59e0b', '#16a34a', '#cbd5e1'] // 3 жағы, 2 жағы, 1 жағы, боялмаған
const AXES: { ax: 0 | 1 | 2; sign: 1 | -1; t: (h: number) => string }[] = [
  { ax: 2, sign: 1, t: (h) => `translateZ(${h}px)` },
  { ax: 2, sign: -1, t: (h) => `rotateY(180deg) translateZ(${h}px)` },
  { ax: 0, sign: 1, t: (h) => `rotateY(90deg) translateZ(${h}px)` },
  { ax: 0, sign: -1, t: (h) => `rotateY(-90deg) translateZ(${h}px)` },
  { ax: 1, sign: -1, t: (h) => `rotateX(90deg) translateZ(${h}px)` }, // үсті
  { ax: 1, sign: 1, t: (h) => `rotateX(-90deg) translateZ(${h}px)` },
]

export default function Cube3D() {
  const [n, setN] = useState(3)
  const [nTxt, setNTxt] = useState('3')
  const [spread, setSpread] = useState(0)
  const [auto, setAuto] = useState(true)
  const rot = useRef({ rx: -24, ry: -35 })
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null)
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

  const setSize = (v: number) => { const k = Math.max(2, Math.min(7, Math.round(v))); setN(k); setNTxt(String(k)) }
  const S = Math.max(18, Math.round(132 / n))
  const d = S + spread * Math.max(10, S * 0.7)
  const off = (n - 1) / 2
  const cubies: React.ReactNode[] = []
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const c = [i, j, k]
    const ext = c.filter((v) => v === 0 || v === n - 1).length
    const cat = ext === 3 ? 0 : ext === 2 ? 1 : ext === 1 ? 2 : 3
    if (cat === 3 && spread === 0) continue // ішкі кубик сыртқа көрінбейді
    cubies.push(
      <div key={`${i}-${j}-${k}`} style={{ position: 'absolute', left: -S / 2, top: -S / 2, width: S, height: S, transformStyle: 'preserve-3d', transform: `translate3d(${(i - off) * d}px, ${(j - off) * d}px, ${(k - off) * d}px)` }}>
        {AXES.map((f, q) => {
          const outer = c[f.ax] === (f.sign === 1 ? n - 1 : 0)
          if (!outer && spread === 0) return null
          return <div key={q} style={{ position: 'absolute', inset: 0, transform: f.t(S / 2), background: outer ? COL[cat] : cat === 3 ? '#e2e8f0' : '#f1f5f9', border: `${n > 5 ? 1 : 2}px solid ${outer ? '#fff' : '#cbd5e1'}`, borderRadius: 2, backfaceVisibility: 'hidden', boxSizing: 'border-box' }} />
        })}
      </div>
    )
  }
  const m = n - 2
  const counts = [8, 12 * m, 6 * m * m, m * m * m]
  const legend: [string, string, number, string][] = [
    [COL[0], '3 жағы боялған (төбелер)', counts[0], '8'],
    [COL[1], '2 жағы боялған (қырлар)', counts[1], `12 · (n − 2)`],
    [COL[2], '1 жағы боялған (жақтар)', counts[2], `6 · (n − 2)²`],
    [COL[3], 'боялмаған (ішкі)', counts[3], `(n − 2)³`],
  ]
  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
      <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className="font-semibold text-slate-700">Текше өлшемі n =</span>
        <button onClick={() => setSize(n - 1)} className="h-9 w-9 rounded-lg border border-slate-300 text-lg font-bold text-slate-700" aria-label="кеміту">−</button>
        <input inputMode="numeric" value={nTxt} onChange={(e) => { setNTxt(e.target.value); const v = Number(e.target.value); if (Number.isInteger(v) && v >= 2 && v <= 7) setN(v) }} onBlur={() => setSize(Number(nTxt) || 3)} className="h-9 w-14 rounded-lg border border-slate-300 text-center text-[16px] font-bold" />
        <button onClick={() => setSize(n + 1)} className="h-9 w-9 rounded-lg border border-slate-300 text-lg font-bold text-slate-700" aria-label="арттыру">+</button>
        <span className="text-slate-500">({n} × {n} × {n} = {n * n * n} кубик; 2-ден 7-ге дейін)</span>
      </div>
      <div
        className="relative mx-auto mt-2 h-[270px] w-full max-w-[420px] cursor-grab select-none"
        style={{ perspective: 900, touchAction: 'none' }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, rx: rot.current.rx, ry: rot.current.ry }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { const d = drag.current; if (d) { rot.current.ry = d.ry + (e.clientX - d.x) * 0.6; rot.current.rx = Math.max(-89, Math.min(89, d.rx - (e.clientY - d.y) * 0.6)); apply() } }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
      >
        <div ref={box} style={{ position: 'absolute', left: '50%', top: '50%', transformStyle: 'preserve-3d', transform: `rotateX(${rot.current.rx}deg) rotateY(${rot.current.ry}deg)` }}>{cubies}</div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
        <label className="flex items-center gap-2 text-slate-600">
          Бөлшектеу
          <input type="range" min={0} max={1} step={0.05} value={spread} onChange={(e) => setSpread(Number(e.target.value))} className="w-28 accent-blue-600" />
        </label>
        <button onClick={() => setAuto(!auto)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700">{auto ? '⏸ Тоқтату' : '▶ Айналдыру'}</button>
        <button onClick={() => { rot.current.rx = rot.current.rx < -60 ? -24 : rot.current.rx - 25; apply() }} className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700">↕ Еңкейту</button>
      </div>
      <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-slate-200">
        <table className="w-full border-collapse text-[14px]">
          <thead><tr className="bg-slate-100 text-left text-slate-600"><th className="px-3 py-2">Түс</th><th className="px-2 py-2">Қанша жағы боялған</th><th className="px-2 py-2">Формула</th><th className="px-3 py-2 text-right">n = {n} болса</th></tr></thead>
          <tbody>
            {legend.map(([c, t, v, f]) => (
              <tr key={t} className="border-t border-slate-100 bg-white">
                <td className="px-3 py-2"><span className="inline-block h-4 w-4 rounded align-middle" style={{ background: c }} /></td>
                <td className="px-2 py-2 text-slate-800">{t}</td>
                <td className="px-2 py-2 text-slate-600">{f}</td>
                <td className="px-3 py-2 text-right font-bold text-slate-900">{v}</td>
              </tr>
            ))}
            <tr className="border-t border-slate-200 bg-slate-50 font-semibold"><td className="px-3 py-2" colSpan={3}>Барлығы (n³)</td><td className="px-3 py-2 text-right">{counts[0] + counts[1] + counts[2] + counts[3]} = {n * n * n}</td></tr>
          </tbody>
        </table>
      </div>
      <figcaption className="mt-2 text-center text-[13px] leading-relaxed text-slate-500">Текшені саусағыңызбен кез келген жаққа бұраңыз, алты жағын да көресіз. n санын өзгертіп, құрылымын көріңіз. «Бөлшектеу» кубиктерді ажыратып, ішкі боялмаған кубиктерді көрсетеді.</figcaption>
    </figure>
  )
}
