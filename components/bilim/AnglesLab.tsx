'use client'

import { useState } from 'react'

const INK = '#0f172a'
function kind(d: number): [string, string] {
  if (d <= 0) return ['—', '#64748b']
  if (d < 90) return ['сүйір бұрыш', '#16a34a']
  if (d === 90) return ['тік бұрыш', '#2563eb']
  if (d < 180) return ['доғал бұрыш', '#d97706']
  if (d === 180) return ['жазыңқы бұрыш', '#dc2626']
  if (d < 360) return ['180°-тан үлкен бұрыш', '#7c3aed']
  return ['толық бұрыш', '#475569']
}

// Бұрыш түрлері: сырғытпамен бұрышты өзгертіп, түрін көру. Сыбайлас және вертикаль бұрыштардың суреті.
export default function AnglesLab() {
  const [deg, setDeg] = useState(50)
  const [t, col] = kind(deg)
  const cx = 70, cy = 78, r = 56
  const rad = (deg * Math.PI) / 180
  const ex = cx + r * Math.cos(rad), ey = cy - r * Math.sin(rad)
  const arc = deg >= 360
    ? <circle cx={cx} cy={cy} r={26} fill={col} fillOpacity={0.2} stroke={col} strokeWidth={3} />
    : deg > 0 ? <path d={`M${cx + 26} ${cy} A26 26 0 ${deg > 180 ? 1 : 0} 0 ${cx + 26 * Math.cos(rad)} ${cy - 26 * Math.sin(rad)} L${cx} ${cy} Z`} fill={col} fillOpacity={0.25} stroke={col} strokeWidth={3} /> : null

  // сыбайлас: OA оңға, OC 60°, OB солға
  const adj = { cx: 80, cy: 78, r: 62 }
  const oc = { x: adj.cx + adj.r * Math.cos(Math.PI / 3), y: adj.cy - adj.r * Math.sin(Math.PI / 3) }
  const Tx = (x: number, y: number, s: string, c: string, sz = 14) => <text x={x} y={y} fontSize={sz} fontWeight={800} fill={c} textAnchor="middle">{s}</text>

  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <svg viewBox="0 0 140 150" className="h-[150px] w-[140px]" role="img" aria-label="бұрыш">
          {arc}
          <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          {deg > 0 && deg < 360 && <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={INK} strokeWidth={3} strokeLinecap="round" />}
          {deg === 90 && <rect x={cx + 2} y={cy - 14} width={12} height={12} fill="none" stroke={INK} strokeWidth={1.5} />}
          <circle cx={cx} cy={cy} r={3.5} fill={INK} />
        </svg>
        <div className="min-w-[180px] flex-1 space-y-1.5">
          <div className="text-2xl font-black" style={{ color: col }}>{deg}°</div>
          <div className="text-[15px] font-bold" style={{ color: col }}>{t}</div>
          <input type="range" min={1} max={360} step={1} value={deg} onChange={(e) => setDeg(Number(e.target.value))} className="w-full accent-blue-600" aria-label="бұрыш шамасы" />
          <div className="flex flex-wrap gap-1.5">
            {[45, 90, 135, 180, 360].map((v) => <button key={v} onClick={() => setDeg(v)} className="rounded-lg border border-slate-300 px-2.5 py-1 text-[13px] text-slate-700">{v}°</button>)}
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-2 ring-1 ring-slate-200">
          <svg viewBox="0 0 160 100" className="w-full">
            <path d={`M${adj.cx + 24} ${adj.cy} A24 24 0 0 0 ${adj.cx + 24 * Math.cos(Math.PI / 3)} ${adj.cy - 24 * Math.sin(Math.PI / 3)} L${adj.cx} ${adj.cy} Z`} fill="#2563eb" fillOpacity={0.25} stroke="#2563eb" strokeWidth={2} />
            <path d={`M${adj.cx + 34 * Math.cos(Math.PI / 3)} ${adj.cy - 34 * Math.sin(Math.PI / 3)} A34 34 0 0 0 ${adj.cx - 34} ${adj.cy} L${adj.cx} ${adj.cy} Z`} fill="#dc2626" fillOpacity={0.2} stroke="#dc2626" strokeWidth={2} />
            <line x1={adj.cx - adj.r} y1={adj.cy} x2={adj.cx + adj.r} y2={adj.cy} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
            <line x1={adj.cx} y1={adj.cy} x2={oc.x} y2={oc.y} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
            {Tx(adj.cx + 42, adj.cy - 10, 'α', '#2563eb')}{Tx(adj.cx - 22, adj.cy - 24, 'β', '#dc2626')}
            {Tx(adj.cx + adj.r + 2, adj.cy + 14, 'A', '#475569', 12)}{Tx(adj.cx - adj.r, adj.cy + 14, 'B', '#475569', 12)}{Tx(oc.x + 8, oc.y - 2, 'C', '#475569', 12)}{Tx(adj.cx, adj.cy + 14, 'O', '#475569', 12)}
          </svg>
          <div className="px-1 pb-1 text-center text-[13px] leading-snug text-slate-700"><b>Сыбайлас бұрыштар</b>: α мен β-ның ортақ қабырғасы OC, ал OA мен OB бір түзуді құрайды. <b>α + β = 180°</b></div>
        </div>
        <div className="rounded-xl bg-white p-2 ring-1 ring-slate-200">
          <svg viewBox="0 0 160 100" className="w-full">
            <line x1={20} y1={78} x2={140} y2={22} stroke={INK} strokeWidth={2.6} strokeLinecap="round" /><line x1={20} y1={22} x2={140} y2={78} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
            {Tx(40, 54, 'α', '#2563eb', 16)}{Tx(120, 54, 'α', '#2563eb', 16)}{Tx(80, 33, 'β', '#dc2626', 16)}{Tx(80, 74, 'β', '#dc2626', 16)}
            <circle cx={80} cy={50} r={3} fill={INK} />
          </svg>
          <div className="px-1 pb-1 text-center text-[13px] leading-snug text-slate-700"><b>Вертикаль бұрыштар</b>: қарама-қарсы жатқан α мен α, β мен β тең. Көршілері сыбайлас: <b>α + β = 180°</b></div>
        </div>
      </div>
    </figure>
  )
}
