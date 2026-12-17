'use client'

import { useRef, useState } from 'react'

// Координаталық жазықтық: нүктені сүйреп, басып немесе X пен Y енгізіп қояды; симметрияны көрсетеді
type P = { id: string; name: string; x: number; y: number; color: string }
type Sym = 'none' | 'ox' | 'oy' | 'o'

const R = 8 // ±8
const W = 340
const U = (W - 40) / (2 * R) // бір бірлік
const C0 = W / 2
const sx = (v: number) => C0 + v * U
const sy = (v: number) => C0 - v * U
const clamp = (v: number) => Math.max(-R, Math.min(R, v))
const fmt = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−')
const quad = (x: number, y: number) => (x === 0 && y === 0 ? 'координата басы' : x === 0 ? 'Oy осінде' : y === 0 ? 'Ox осінде' : x > 0 && y > 0 ? 'I ширек' : x < 0 && y > 0 ? 'II ширек' : x < 0 && y < 0 ? 'III ширек' : 'IV ширек')

const INIT: P[] = [
  { id: 'A', name: 'A', x: 3, y: 2, color: '#16a34a' },
  { id: 'B', name: 'B', x: -4, y: 3, color: '#d97706' },
  { id: 'C', name: 'C', x: -5, y: -2, color: '#dc2626' },
  { id: 'D', name: 'D', x: 2, y: -4, color: '#2563eb' },
]
const SYMS: { k: Sym; t: string; hint: string }[] = [
  { k: 'none', t: 'Симметриясыз', hint: '' },
  { k: 'ox', t: 'Абсцисса осіне симметриялы', hint: 'Ox осіне қатысты: (x; y) → (x; −y)' },
  { k: 'oy', t: 'Ордината осіне симметриялы', hint: 'Oy осіне қатысты: (x; y) → (−x; y)' },
  { k: 'o', t: 'Координата басына симметриялы', hint: 'O(0; 0) нүктесіне қатысты: (x; y) → (−x; −y)' },
]
const reflect = (p: P, s: Sym) => (s === 'ox' ? { x: p.x, y: -p.y } : s === 'oy' ? { x: -p.x, y: p.y } : s === 'o' ? { x: -p.x, y: -p.y } : null)

export default function CoordPlayground() {
  const [pts, setPts] = useState<P[]>(INIT)
  const [sel, setSel] = useState('A')
  const [sym, setSym] = useState<Sym>('none')
  const [xs, setXs] = useState('3')
  const [ys, setYs] = useState('2')
  const svg = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const cur = pts.find((p) => p.id === sel) ?? pts[0]

  const move = (id: string, x: number, y: number) => {
    setPts((a) => a.map((p) => (p.id === id ? { ...p, x, y } : p)))
    setXs(String(x).replace('.', ','))
    setYs(String(y).replace('.', ','))
  }
  const toPlane = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    const k = W / r.width
    return { x: clamp(Math.round(((e.clientX - r.left) * k - C0) / U)), y: clamp(Math.round((C0 - (e.clientY - r.top) * k) / U)) }
  }
  const choose = (p: P) => { setSel(p.id); setXs(String(p.x).replace('.', ',')); setYs(String(p.y).replace('.', ',')) }
  const num = (s: string) => { const v = Number(s.replace(',', '.').replace('−', '-')); return Number.isFinite(v) ? v : NaN }
  const apply = () => { const x = num(xs), y = num(ys); if (!Number.isNaN(x) && !Number.isNaN(y)) move(cur.id, clamp(x), clamp(y)) }
  const addPoint = () => {
    const x = num(xs), y = num(ys)
    if (Number.isNaN(x) || Number.isNaN(y) || pts.length >= 10) return
    const names = 'EFGHIJKLMN'
    const id = names[pts.length - 4] ?? `P${pts.length}`
    const np: P = { id, name: id, x: clamp(x), y: clamp(y), color: '#7c3aed' }
    setPts([...pts, np]); setSel(id)
  }
  const ghost = reflect(cur, sym)
  const symInfo = SYMS.find((s) => s.k === sym)!

  const ticks: number[] = []
  for (let v = -R; v <= R; v++) ticks.push(v)

  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
      <svg ref={svg} viewBox={`0 0 ${W} ${W}`} className="mx-auto block h-auto w-full max-w-[440px] select-none" fontFamily="Inter, system-ui, sans-serif"
        onPointerMove={(e) => { if (dragging.current) { const q = toPlane(e); move(sel, q.x, q.y) } }}
        onPointerUp={() => { dragging.current = false }} onPointerCancel={() => { dragging.current = false }}
        onClick={(e) => { if (!(e.target as Element).closest('[data-pt]')) { const q = toPlane(e as unknown as React.PointerEvent); move(sel, q.x, q.y) } }}>
        {/* ширектер */}
        <rect x={C0} y={20} width={C0 - 20} height={C0 - 20} fill="#dcfce7" opacity={0.6} />
        <rect x={20} y={20} width={C0 - 20} height={C0 - 20} fill="#fef3c7" opacity={0.6} />
        <rect x={20} y={C0} width={C0 - 20} height={C0 - 20} fill="#fee2e2" opacity={0.6} />
        <rect x={C0} y={C0} width={C0 - 20} height={C0 - 20} fill="#dbeafe" opacity={0.6} />
        {ticks.map((v) => (<g key={v}><line x1={sx(v)} y1={20} x2={sx(v)} y2={W - 20} stroke="#e2e8f0" strokeWidth={1} /><line x1={20} y1={sy(v)} x2={W - 20} y2={sy(v)} stroke="#e2e8f0" strokeWidth={1} /></g>))}
        <text x={C0 + 135} y={56} fontSize={26} fontWeight={800} fill="#16a34a" opacity={0.35} textAnchor="middle">I</text>
        <text x={C0 - 135} y={56} fontSize={26} fontWeight={800} fill="#d97706" opacity={0.35} textAnchor="middle">II</text>
        <text x={C0 - 135} y={W - 40} fontSize={26} fontWeight={800} fill="#dc2626" opacity={0.35} textAnchor="middle">III</text>
        <text x={C0 + 135} y={W - 40} fontSize={26} fontWeight={800} fill="#2563eb" opacity={0.35} textAnchor="middle">IV</text>
        {/* осьтер */}
        <line x1={10} y1={C0} x2={W - 8} y2={C0} stroke="#0f172a" strokeWidth={2.2} /><polygon points={`${W - 8},${C0 - 5} ${W},${C0} ${W - 8},${C0 + 5}`} fill="#0f172a" />
        <line x1={C0} y1={W - 10} x2={C0} y2={8} stroke="#0f172a" strokeWidth={2.2} /><polygon points={`${C0 - 5},8 ${C0},0 ${C0 + 5},8`} fill="#0f172a" />
        {ticks.filter((v) => v !== 0 && v % 2 === 0).map((v) => (<g key={`t${v}`}><text x={sx(v)} y={C0 + 14} fontSize={9.5} fill="#64748b" textAnchor="middle">{v}</text><text x={C0 - 7} y={sy(v) + 3.5} fontSize={9.5} fill="#64748b" textAnchor="end">{v}</text></g>))}
        <text x={W - 14} y={C0 - 9} fontSize={11} fontWeight={700} fill="#0f172a" textAnchor="end">x · абсцисса</text>
        <text x={C0 + 8} y={14} fontSize={11} fontWeight={700} fill="#0f172a">y · ордината</text>
        <circle cx={C0} cy={C0} r={3.4} fill="#0f172a" /><text x={C0 - 6} y={C0 + 14} fontSize={10} fontWeight={700} fill="#0f172a" textAnchor="end">O(0; 0)</text>
        {/* таңдалған нүктенің проекциялары */}
        <g stroke={cur.color} strokeWidth={1.6} strokeDasharray="4 4"><line x1={sx(cur.x)} y1={sy(cur.y)} x2={sx(cur.x)} y2={C0} /><line x1={sx(cur.x)} y1={sy(cur.y)} x2={C0} y2={sy(cur.y)} /></g>
        {/* симметриялы нүкте */}
        {ghost && (<g>
          <line x1={sx(cur.x)} y1={sy(cur.y)} x2={sx(ghost.x)} y2={sy(ghost.y)} stroke="#7c3aed" strokeWidth={1.6} strokeDasharray="2 4" />
          <circle cx={sx(ghost.x)} cy={sy(ghost.y)} r={6} fill="#fff" stroke="#7c3aed" strokeWidth={2.4} />
          <text x={sx(ghost.x) + 9} y={sy(ghost.y) - 8} fontSize={12} fontWeight={700} fill="#7c3aed">{cur.name}′({fmt(ghost.x)}; {fmt(ghost.y)})</text>
        </g>)}
        {pts.map((p) => (
          <g key={p.id} data-pt style={{ cursor: 'grab' }} onPointerDown={(e) => { e.stopPropagation(); choose(p); dragging.current = true; (e.currentTarget.ownerSVGElement as SVGSVGElement).setPointerCapture(e.pointerId) }}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={16} fill="transparent" style={{ touchAction: 'none' }} />
            <circle cx={sx(p.x)} cy={sy(p.y)} r={p.id === sel ? 7.5 : 6} fill={p.color} stroke="#fff" strokeWidth={2} />
            <text x={sx(p.x) + 9} y={sy(p.y) - 8} fontSize={12} fontWeight={700} fill={p.color}>{p.name}({fmt(p.x)}; {fmt(p.y)})</text>
          </g>
        ))}
      </svg>

      <div className="mt-3 rounded-xl bg-white p-3 ring-1 ring-slate-200">
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-[13px] text-slate-600">x (абсцисса)<input inputMode="decimal" value={xs} onChange={(e) => setXs(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && apply()} className="mt-1 block w-24 rounded-lg border border-slate-300 px-2.5 py-2 text-[16px]" /></label>
          <label className="text-[13px] text-slate-600">y (ордината)<input inputMode="decimal" value={ys} onChange={(e) => setYs(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && apply()} className="mt-1 block w-24 rounded-lg border border-slate-300 px-2.5 py-2 text-[16px]" /></label>
          <button onClick={apply} className="rounded-lg bg-blue-600 px-3.5 py-2.5 text-sm font-bold text-white">{cur.name} нүктесін жылжыту</button>
          <button onClick={addPoint} className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-700">+ Жаңа нүкте</button>
          <button onClick={() => { setPts(INIT); setSel('A'); setSym('none'); setXs('3'); setYs('2') }} className="rounded-lg px-2 py-2.5 text-sm text-slate-500 underline">Қайта бастау</button>
        </div>
        <p className="mt-2 text-[12.5px] text-slate-500">Нүктені саусақпен сүйреңіз, жазықтықты басыңыз немесе x пен y жазыңыз (−8 мен 8 аралығында).</p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {pts.map((p) => (
          <button key={p.id} onClick={() => choose(p)} className={`rounded-full px-3 py-1.5 text-sm font-bold ${p.id === sel ? 'text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300'}`} style={p.id === sel ? { background: p.color } : undefined}>{p.name}({fmt(p.x)}; {fmt(p.y)})</button>
        ))}
      </div>

      <div className="mt-3 rounded-xl border-l-4 bg-white px-3.5 py-3 ring-1 ring-slate-200" style={{ borderLeftColor: cur.color }}>
        <div className="text-[16px] font-bold" style={{ color: cur.color }}>{cur.name}({fmt(cur.x)}; {fmt(cur.y)}) — {quad(cur.x, cur.y)}</div>
        <ul className="mt-1.5 space-y-1 text-[15px] leading-relaxed text-slate-800">
          <li>Абсцисса (x) = <b>{fmt(cur.x)}</b> — Oy осінен қанша қашықтықта екенін және қай жақта екенін көрсетеді</li>
          <li>Ордината (y) = <b>{fmt(cur.y)}</b> — Ox осінен қанша биіктікте немесе төменде екенін көрсетеді</li>
          <li>Координата басы O(0; 0) — осьтердің қиылысқан нүктесі</li>
        </ul>
      </div>

      <div className="mt-3">
        <div className="text-[13px] font-bold uppercase tracking-wide text-slate-500">Симметриялы нүкте тап</div>
        <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
          {SYMS.map((s) => (
            <button key={s.k} onClick={() => setSym(s.k)} className={`rounded-xl px-3 py-2.5 text-left text-[14.5px] font-semibold ${sym === s.k ? 'bg-violet-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300'}`}>{s.t}</button>
          ))}
        </div>
        {ghost && (
          <div className="mt-2 rounded-xl bg-violet-50 px-3.5 py-2.5 text-[15px] leading-relaxed text-violet-900">
            {symInfo.hint}<br />
            <b>{cur.name}({fmt(cur.x)}; {fmt(cur.y)})</b> → <b>{cur.name}′({fmt(ghost.x)}; {fmt(ghost.y)})</b>
          </div>
        )}
      </div>
      <figcaption className="mt-3 text-center text-[13px] leading-relaxed text-slate-500">Төрт ширек: I (+; +), II (−; +), III (−; −), IV (+; −). Әр ширекте бір нүкте тұр — сүйреп көріңіз.</figcaption>
    </figure>
  )
}
