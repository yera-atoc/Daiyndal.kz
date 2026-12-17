'use client'

import type { ReactNode } from 'react'
import Concentration from '@/components/bilim/Concentration'
import NetFold from '@/components/bilim/NetFold'
import CubeNets from '@/components/bilim/CubeNets'
import AnglesLab from '@/components/bilim/AnglesLab'
import Box3D from '@/components/bilim/Box3D'
import { rich } from '@/components/bilim/richText'
import Cube3D from '@/components/bilim/Cube3D'
import CoordPlayground from '@/components/bilim/CoordPlayground'

// «67 формула» суреттері: таза SVG (анимациясы SMIL арқылы — сыртқы кітапхана жоқ)
const C = { blue: '#2563eb', light: '#dbeafe', mid: '#93c5fd', red: '#dc2626', rl: '#fee2e2', green: '#16a34a', gl: '#dcfce7', amber: '#f59e0b', al: '#fef3c7', ink: '#0f172a', mute: '#64748b', line: '#cbd5e1' }
const FONT = 'Inter, system-ui, sans-serif'

function Svg({ w, h, children, cap }: { w: number; h: number; children: ReactNode; cap?: string }) {
  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto block h-auto w-full max-w-[460px]" fontFamily={FONT} role="img">
        {children}
      </svg>
      {cap && <figcaption className="px-2 pb-1 pt-1 text-center text-[13px] leading-relaxed text-slate-500">{rich(cap, 'cap')}</figcaption>}
    </figure>
  )
}
const T = ({ x, y, children, s = 13, c = C.ink, a = 'middle', w = 600, i }: { x: number; y: number; children: ReactNode; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; w?: number; i?: boolean }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontWeight={w} fontStyle={i ? 'italic' : 'normal'}>{children}</text>
)
/* SVG ішіндегі нағыз бөлшек: алымы / сызық / бөлімі */
function F({ x, y, n, d, s = 14, c = C.ink }: { x: number; y: number; n: string; d: string; s?: number; c?: string }) {
  const w = Math.max(n.length, d.length) * s * 0.62 + 8
  return (
    <g>
      <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={c} strokeWidth={1.6} />
      <text x={x} y={y - 4} fontSize={s} fill={c} textAnchor="middle" fontWeight={600}>{n}</text>
      <text x={x} y={y + s + 1} fontSize={s} fill={c} textAnchor="middle" fontWeight={600}>{d}</text>
    </g>
  )
}
const poly = (pts: number[][]) => pts.map((p) => p.join(',')).join(' ')

/* ───────────── 3D параллелепипед ───────────── */
type Mode = 'surface' | 'lateral' | 'edges' | 'volume' | 'cube'
function Box({ mode, cap }: { mode: Mode; cap?: string }) {
  const x0 = 40, y0 = 150, W = 160, H = 90, dx = 70, dy = -46
  const A = [x0, y0], B = [x0 + W, y0], Cc = [x0 + W, y0 - H], D = [x0, y0 - H]
  const A2 = [A[0] + dx, A[1] + dy], B2 = [B[0] + dx, B[1] + dy], C2 = [Cc[0] + dx, Cc[1] + dy], D2 = [D[0] + dx, D[1] + dy]
  const fill = (k: 'f' | 't' | 'r' | 'back' | 'left' | 'bot') => {
    if (mode === 'surface') return { f: '#bfdbfe', t: '#93c5fd', r: '#60a5fa', back: '#dbeafe', left: '#dbeafe', bot: '#dbeafe' }[k]
    if (mode === 'lateral') return { f: '#fde68a', t: '#f8fafc', r: '#fcd34d', back: '#fde68a', left: '#fcd34d', bot: '#f8fafc' }[k]
    if (mode === 'volume' || mode === 'cube') return { f: '#dbeafe', t: '#bfdbfe', r: '#93c5fd', back: 'none', left: 'none', bot: 'none' }[k]
    return 'none'
  }
  const ed = mode === 'edges'
  const sw = ed ? 3.2 : 1.6
  const grid = (P: number[], u: number[], v: number[], n: number, m: number) => {
    const L: ReactNode[] = []
    for (let i = 1; i < n; i++) L.push(<line key={`a${i}`} x1={P[0] + (u[0] * i) / n} y1={P[1] + (u[1] * i) / n} x2={P[0] + (u[0] * i) / n + v[0]} y2={P[1] + (u[1] * i) / n + v[1]} stroke={C.blue} strokeWidth={0.9} />)
    for (let j = 1; j < m; j++) L.push(<line key={`b${j}`} x1={P[0] + (v[0] * j) / m} y1={P[1] + (v[1] * j) / m} x2={P[0] + (v[0] * j) / m + u[0]} y2={P[1] + (v[1] * j) / m + u[1]} stroke={C.blue} strokeWidth={0.9} />)
    return L
  }
  const vol = mode === 'volume'
  return (
    <Svg w={320} h={190} cap={cap}>
      {/* көрінбейтін қырлар */}
      <g stroke={C.mute} strokeWidth={1.2} strokeDasharray="4 4" fill="none">
        <line x1={A[0]} y1={A[1]} x2={A2[0]} y2={A2[1]} /><line x1={A2[0]} y1={A2[1]} x2={B2[0]} y2={B2[1]} /><line x1={A2[0]} y1={A2[1]} x2={D2[0]} y2={D2[1]} />
      </g>
      <polygon points={poly([D, Cc, C2, D2])} fill={fill('t')} stroke={ed ? C.line : C.ink} strokeWidth={1.6} />
      <polygon points={poly([B, B2, C2, Cc])} fill={fill('r')} stroke={ed ? C.line : C.ink} strokeWidth={1.6} />
      <polygon points={poly([A, B, Cc, D])} fill={fill('f')} stroke={ed ? C.line : C.ink} strokeWidth={1.6} />
      {vol && (<g>{grid(A, [W, 0], [0, -H], 4, 2)}{grid(D, [W, 0], [dx, dy], 4, 3)}{grid(B, [0, -H], [dx, dy], 2, 3)}</g>)}
      {ed && (
        <g strokeWidth={sw} strokeLinecap="round">
          {[[A, B], [D, Cc], [D2, C2], [A2, B2]].map(([p, q], i) => <line key={`a${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.blue} />)}
          {[[B, B2], [Cc, C2], [D, D2], [A, A2]].map(([p, q], i) => <line key={`b${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.green} />)}
          {[[A, D], [B, Cc], [B2, C2], [A2, D2]].map(([p, q], i) => <line key={`c${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.red} />)}
        </g>
      )}
      <T x={(A[0] + B[0]) / 2} y={A[1] + 17} c={C.blue} s={15}>a</T>
      <T x={B[0] + dx / 2 + 12} y={B[1] + dy / 2 + 12} c={C.green} s={15}>b</T>
      <T x={A[0] - 12} y={(A[1] + D[1]) / 2 + 5} c={C.red} s={15}>c</T>
      {mode === 'surface' && (<g><T x={(A[0] + B[0]) / 2} y={(A[1] + D[1]) / 2 + 4} s={12} c={C.ink}>ac</T><T x={(D[0] + Cc[0]) / 2 + dx / 2} y={D[1] + dy / 2 + 4} s={12}>ab</T><T x={B[0] + dx / 2} y={(B[1] + Cc[1]) / 2 + dy / 2 + 4} s={12}>bc</T></g>)}
    </Svg>
  )
}

/* ───────────── Жағы боялған текше ───────────── */
function PaintedCube() {
  const n = 3, s = 30, x0 = 30, y0 = 140, dx = 18, dy = -12 // n=3 клеткаға, қысқа тереңдік
  const col = (i: number, j: number, k: number) => {
    const e = [i, j, k].filter((v) => v === 0 || v === n - 1).length
    return e === 3 ? C.red : e === 2 ? C.amber : e === 1 ? C.green : '#e2e8f0'
  }
  const cells: ReactNode[] = []
  // алдыңғы бет (z=0): x=i, y=j
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cells.push(<rect key={`f${i}${j}`} x={x0 + i * s} y={y0 - (j + 1) * s} width={s} height={s} fill={col(i, j, 0)} stroke="#fff" strokeWidth={1.6} />)
  // үсті (y=n-1): x=i, z=k
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
    const px = x0 + i * s + k * dx, py = y0 - n * s + k * dy
    cells.push(<polygon key={`t${i}${k}`} points={poly([[px, py], [px + s, py], [px + s + dx, py + dy], [px + dx, py + dy]])} fill={col(i, n - 1, k)} stroke="#fff" strokeWidth={1.6} />)
  }
  // оң бет (x=n-1): y=j, z=k
  for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const px = x0 + n * s + k * dx, py = y0 - j * s + k * dy
    cells.push(<polygon key={`r${j}${k}`} points={poly([[px, py], [px + dx, py + dy], [px + dx, py + dy - s], [px, py - s]])} fill={col(n - 1, j, k)} stroke="#fff" strokeWidth={1.6} />)
  }
  const rows: [string, string, string][] = [[C.red, '3 жағы боялған — 8 (төбелер)', ''], [C.amber, '2 жағы боялған — қырлар: 12(n − 2)', ''], [C.green, '1 жағы боялған — жақтар: 6(n − 2)²', ''], ['#cbd5e1', 'боялмаған — ішкі: (n − 2)³', '']]
  return (
    <Svg w={420} h={170} cap="Сыртқы қабатты боятқан 3×3×3 текше: төбе, қыр, жақ және ішкі кубиктер">
      {cells}
      {rows.map(([c, t], i) => (
        <g key={i}><rect x={170} y={30 + i * 28} width={14} height={14} rx={3} fill={c} /><T x={192} y={42 + i * 28} a="start" s={12} w={500}>{t}</T></g>
      ))}
    </Svg>
  )
}

/* ───────────── Жазық фигуралар ───────────── */
function Square() {
  return (
    <Svg w={320} h={150} cap="Квадрат: қабырғасы a. Ауданы — a·a, периметрі — төрт қабырғаның қосындысы">
      <rect x={40} y={20} width={100} height={100} fill={C.light} stroke={C.blue} strokeWidth={2.5} />
      {[1, 2, 3, 4].map((i) => <line key={`v${i}`} x1={40 + i * 20} y1={20} x2={40 + i * 20} y2={120} stroke={C.mid} strokeWidth={0.8} />)}
      {[1, 2, 3, 4].map((i) => <line key={`h${i}`} x1={40} y1={20 + i * 20} x2={140} y2={20 + i * 20} stroke={C.mid} strokeWidth={0.8} />)}
      <T x={90} y={136} c={C.blue} s={14}>a</T><T x={28} y={74} c={C.blue} s={14}>a</T>
      <T x={90} y={76} s={14}>S = a²</T>
      <T x={238} y={52} s={13} w={500}>P = a + a + a + a</T><T x={238} y={74} s={14} c={C.blue}>P = 4a</T>
    </Svg>
  )
}
function Rect() {
  return (
    <Svg w={320} h={150} cap="Тіктөртбұрыш: ұзындығы a, ені b. Ауданы — ұзындық × ені">
      <rect x={30} y={30} width={150} height={80} fill={C.gl} stroke={C.green} strokeWidth={2.5} />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => <line key={`v${i}`} x1={30 + i * 18.75} y1={30} x2={30 + i * 18.75} y2={110} stroke="#86efac" strokeWidth={0.8} />)}
      {[1, 2, 3, 4].map((i) => <line key={`h${i}`} x1={30} y1={30 + i * 16} x2={180} y2={30 + i * 16} stroke="#86efac" strokeWidth={0.8} />)}
      <T x={105} y={128} c={C.green} s={14}>a</T><T x={18} y={74} c={C.green} s={14}>b</T>
      <T x={105} y={74} s={14}>S = ab</T>
      <T x={250} y={60} s={13} w={500}>P = a + b + a + b</T><T x={250} y={82} s={14} c={C.green}>P = 2(a + b)</T>
    </Svg>
  )
}
function Circle() {
  return (
    <Svg w={340} h={190} cap="Шеңбер: r — радиус, d = 2r — диаметр. Шеңбер ұзындығы диаметрден шамамен 3,14 есе үлкен">
      <circle cx={90} cy={80} r={56} fill={C.light} stroke={C.blue} strokeWidth={2.5} />
      <line x1={34} y1={80} x2={146} y2={80} stroke={C.red} strokeWidth={2} /><circle cx={90} cy={80} r={3} fill={C.ink} />
      <line x1={90} y1={80} x2={146} y2={80} stroke={C.green} strokeWidth={3.5} />
      <T x={118} y={72} c={C.green} s={13}>r</T><T x={62} y={72} c={C.red} s={13}>d</T>
      <T x={90} y={160} s={12} w={500} c={C.mute}>C = 2πr = πd,  S = πr²</T>
      <line x1={175} y1={80} x2={330} y2={80} stroke="#e2e8f0" strokeWidth={0} />
      <g><rect x={190} y={52} width={140} height={10} rx={5} fill={C.mid} /><T x={260} y={46} s={12} c={C.blue}>C ≈ 3,14 · d</T>
        <rect x={190} y={92} width={44.6} height={10} rx={5} fill={C.red} /><rect x={236} y={92} width={44.6} height={10} rx={5} fill={C.red} /><rect x={282} y={92} width={44.6} height={10} rx={5} fill={C.red} /><rect x={327.6} y={92} width={4.4} height={10} rx={2} fill={C.amber} />
        <T x={260} y={122} s={12} c={C.mute}>d + d + d + 0,14d</T></g>
    </Svg>
  )
}
function Triangle() {
  return (
    <Svg w={340} h={170} cap="Тік бұрышты үшбұрыш — тіктөртбұрыштың жартысы; кез келген үшбұрышта ауданы табан × биіктік : 2">
      <polygon points="30,130 140,130 30,40" fill={C.light} stroke={C.blue} strokeWidth={2.5} />
      <polygon points="30,40 140,40 140,130" fill="none" stroke={C.mid} strokeWidth={1.4} strokeDasharray="4 4" />
      <rect x={30} y={118} width={12} height={12} fill="none" stroke={C.blue} />
      <T x={85} y={148} c={C.blue}>a</T><T x={16} y={88} c={C.blue}>b</T><T x={72} y={100} s={13}>S = ab : 2</T>
      <polygon points="190,130 320,130 262,40" fill={C.gl} stroke={C.green} strokeWidth={2.5} />
      <line x1={262} y1={40} x2={262} y2={130} stroke={C.red} strokeWidth={2} strokeDasharray="5 4" />
      <rect x={262} y={118} width={12} height={12} fill="none" stroke={C.red} transform="translate(-12 0)" />
      <T x={255} y={148} c={C.green}>a</T><T x={272} y={92} c={C.red} a="start">h</T>
    </Svg>
  )
}

/* ───────────── Қозғалыс (анимациялы, көлемді суреттер) ───────────── */
const Defs = () => (
  <defs>
    <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.35" /></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e0f2fe" /><stop offset="1" stopColor="#7dd3fc" /></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#f0f9ff" /></linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#64748b" /><stop offset="1" stopColor="#334155" /></linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#38bdf8" /><stop offset="1" stopColor="#0369a1" /></linearGradient>
  </defs>
)
function Wheel({ cx, cy, r = 6 }: { cx: number; cy: number; r?: number }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={r} fill="#0f172a" />
      <g><circle r={r * 0.62} fill="#e2e8f0" stroke="#94a3b8" strokeWidth={0.8} />
        {[0, 60, 120].map((a) => <line key={a} x1={-r * 0.55} y1={0} x2={r * 0.55} y2={0} stroke="#64748b" strokeWidth={1.1} transform={`rotate(${a})`} />)}
        <circle r={r * 0.16} fill="#475569" />
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.6s" repeatCount="indefinite" /></g>
    </g>
  )
}
function Car({ x, y, c, flip }: { x: number; y: number; c: string; flip?: boolean }) {
  // Көлік ОҢҒА қарап тұр: алдыңғы жағы (ұзын капот, фара, торы) оң жақта, артқы жағы (жүк салғыш, қызыл шам) сол жақта
  const body = 'M2 22 Q2 16 6 15 L10 13 Q13 4 20 3 L33 3 Q38 3 41 10 L50 13 L57 14 Q61 15 61 20 L61 24 H2 Z'
  return (
    <g transform={`translate(${x} ${y}) ${flip ? 'translate(62 0) scale(-1 1)' : ''}`}>
      <ellipse cx={31} cy={32} rx={32} ry={3.6} fill="#0f172a" opacity={0.3} />
      <path d="M61 15 L84 10 L84 25 L61 20 Z" fill="#fde047" opacity={0.22} />
      {[10, 16, 22].map((yy, i) => <rect key={yy} x={-26 + i * 3} y={yy} width={20 - i * 3} height={1.6} rx={0.8} fill="#94a3b8" opacity={0.65} />)}
      <path d={body} fill={c} /><path d={body} fill="url(#sh)" />
      <path d="M12 12 Q14 5 20 4 L33 4 Q37 4 40 9" fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.55} />
      <path d="M13 12 Q15 6 20 6 H25 V12 Z" fill="url(#glass)" stroke="#1e293b" strokeWidth={0.7} /><path d="M27 6 H33 Q36 6 38.5 12 H27 Z" fill="url(#glass)" stroke="#1e293b" strokeWidth={0.7} />
      <path d="M15 11 L19 7" stroke="#fff" strokeWidth={1} opacity={0.8} /><path d="M29 11 L32 7.5" stroke="#fff" strokeWidth={1} opacity={0.8} />
      <line x1={26} y1={6} x2={26} y2={23} stroke="#0f172a" strokeWidth={0.7} opacity={0.5} />
      <rect x={20} y={15.5} width={4} height={1.4} rx={0.7} fill="#0f172a" opacity={0.55} /><rect x={30} y={15.5} width={4} height={1.4} rx={0.7} fill="#0f172a" opacity={0.55} />
      <path d="M43 12 L55 14.5" stroke="#fff" strokeWidth={1} opacity={0.35} />
      <path d="M0 20 Q0 17 3 17 V23 H0 Z" fill="#cbd5e1" /><path d="M62 20 Q62 17 59 17 V23 H62 Z" fill="#cbd5e1" />
      <rect x={56.5} y={15.5} width={5} height={4.2} rx={1.6} fill="#fde047" /><circle cx={59.5} cy={17.5} r={1.5} fill="#fff" />
      <rect x={58} y={20.2} width={3} height={1.6} rx={0.6} fill="#0f172a" opacity={0.7} />
      <rect x={1.5} y={16} width={3} height={4.5} rx={1.2} fill="#ef4444" />
      <rect x={2} y={22} width={59} height={2.2} fill="#0f172a" opacity={0.4} />
      <path d="M8.5 25 A6.5 6.5 0 0 1 21.5 25 Z" fill="#0f172a" opacity={0.65} /><path d="M41.5 25 A6.5 6.5 0 0 1 54.5 25 Z" fill="#0f172a" opacity={0.65} />
      <Wheel cx={15} cy={25} r={6.2} /><Wheel cx={48} cy={25} r={6.2} />
    </g>
  )
}
const Road = ({ y = 78, w = 340, still, rev }: { y?: number; w?: number; still?: boolean; rev?: boolean }) => (
  <g>
    <rect x={0} y={y - 70} width={w} height={70} fill="url(#sky)" />
    <path d={`M0 ${y} Q60 ${y - 32} 120 ${y} T240 ${y} T${w + 120} ${y} V${y + 2} H0 Z`} fill="#86efac" opacity={0.9} />
    <rect x={0} y={y} width={w} height={24} fill="url(#road)" />
    <rect x={0} y={y} width={w} height={2} fill="#94a3b8" /><rect x={0} y={y + 24} width={w} height={3} fill="#16a34a" opacity={0.8} />
    <line x1={0} y1={y + 12} x2={w} y2={y + 12} stroke="#fff" strokeWidth={2.4} strokeDasharray="14 12">
      {!still && <animate attributeName="stroke-dashoffset" from="0" to={rev ? '-26' : '26'} dur="0.8s" repeatCount="indefinite" />}
    </line>
  </g>
)
function Anim({ values, dur = '4s', y = 0, thru }: { values: string; dur?: string; y?: number; thru?: boolean }) {
  return (
    <>
      <animateTransform attributeName="transform" type="translate" values={values.split(';').map((v) => `${v} ${y}`).join(';')} dur={dur} repeatCount="indefinite" />
      {/* соңында баяу өшіп, басында баяу пайда болады — артқа қарай секірмейді */}
      {!thru && <animate attributeName="opacity" values="0;1;1;1;0" keyTimes="0;0.06;0.5;0.9;1" dur={dur} repeatCount="indefinite" />}
    </>
  )
}
const TRAIN_W = 4 * 42 + 36 // 4 вагон + локомотив
function Train({ x, y, flip, n = 4 }: { x: number; y: number; flip?: boolean; n?: number }) {
  const wagon = (ox: number, c: string, k: number) => (
    <g key={k} transform={`translate(${ox} 0)`}>
      <rect x={0} y={4} width={38} height={20} rx={3} fill={c} /><rect x={0} y={4} width={38} height={20} rx={3} fill="url(#sh)" />
      {[5, 15, 25].map((w) => <rect key={w} x={w} y={8} width={7} height={7} rx={1.5} fill="url(#glass)" />)}
      <rect x={0} y={19} width={38} height={2} fill="#0f172a" opacity={0.3} />
      <Wheel cx={9} cy={26} r={4} /><Wheel cx={29} cy={26} r={4} />
    </g>
  )
  const cols = ['#2563eb', '#16a34a', '#2563eb', '#f59e0b']
  const L = n * 42 + 36
  return (
    <g transform={`translate(${x} ${y}) ${flip ? `translate(${L} 0) scale(-1 1)` : ''}`}>
      <ellipse cx={L / 2} cy={33} rx={L / 2 + 2} ry={3} fill="#0f172a" opacity={0.25} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          {wagon(i * 42, cols[i % cols.length], i)}
          <rect x={i * 42 + 38} y={16} width={4} height={2} fill="#475569" />
        </g>
      ))}
      <g transform={`translate(${n * 42} 0)`}>
        <rect x={0} y={2} width={36} height={22} rx={4} fill="#dc2626" /><rect x={0} y={2} width={36} height={22} rx={4} fill="url(#sh)" />
        <rect x={4} y={6} width={9} height={8} rx={1.5} fill="url(#glass)" /><rect x={14} y={-4} width={9} height={7} rx={2} fill="#0f172a" />
        <rect x={30} y={10} width={7} height={8} rx={2} fill="#fde047" />
        <Wheel cx={8} cy={26} r={5} /><Wheel cx={26} cy={26} r={5} />
      </g>
    </g>
  )
}
function Boat({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        <path d="M0 18 H62 L52 31 H10 Z" fill={c} /><path d="M0 18 H62 L52 31 H10 Z" fill="url(#sh)" />
        <path d="M3 21 H59" stroke="#fff" strokeWidth={1.6} />
        <rect x={29} y={-18} width={2.4} height={36} fill="#475569" />
        <path d="M32 16 V-16 Q52 0 56 16 Z" fill="#fff" stroke="#cbd5e1" strokeWidth={0.8} /><path d="M28 16 V-8 Q15 3 8 16 Z" fill="#fef3c7" stroke="#e2e8f0" strokeWidth={0.8} />
        <path d="M31 -18 l9 3 l-9 3 Z" fill="#ef4444" />
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0;0 1.5;0 0" dur="1.6s" repeatCount="indefinite" />
      </g>
      <path d="M-6 31 Q4 28 14 31 T34 31 T54 31 T74 31" stroke="#fff" strokeWidth={2} fill="none" opacity={0.85} />
    </g>
  )
}

function MoveSingle() {
  return (
    <Svg w={340} h={150} cap="Бірқалыпты қозғалыс: жол = жылдамдық × уақыт">
      <Defs /><Road y={78} rev />
      <g><Car x={0} y={56} c="#2563eb" flip /><Anim values="350;-70" dur="5s" thru /></g>
      <line x1={20} y1={126} x2={320} y2={126} stroke={C.mute} strokeWidth={1.4} /><line x1={20} y1={120} x2={20} y2={132} stroke={C.mute} /><line x1={320} y1={120} x2={320} y2={132} stroke={C.mute} />
      <T x={170} y={120} s={13} c={C.blue}>s = v · t</T>
      <T x={170} y={20} s={12} c={C.ink} w={500}>← v — жылдамдық,  t — уақыт,  s — жол</T>
    </Svg>
  )
}
function MoveMeet() {
  return (
    <Svg w={340} h={160} cap="Қарама-қарсы қозғалыс: екеуі бір-біріне қарай жүреді, жақындау жылдамдығы v₁ + v₂">
      <Defs /><Road y={70} still />
      <g><Car x={0} y={48} c="#2563eb" /><Anim values="10;100;100" dur="4s" /></g>
      <g><Car x={0} y={48} c="#dc2626" flip /><Anim values="268;178;178" dur="4s" /></g>
      <T x={42} y={30} c={C.blue} s={14}>v₁ →</T><T x={298} y={30} c={C.red} s={14}>← v₂</T>
      <line x1={20} y1={128} x2={320} y2={128} stroke={C.mute} strokeWidth={1.4} /><line x1={20} y1={122} x2={20} y2={134} stroke={C.mute} /><line x1={320} y1={122} x2={320} y2={134} stroke={C.mute} />
      <T x={170} y={122} s={13} c={C.ink}>s</T>
      <T x={170} y={152} s={13} c={C.green}>t = s : (v₁ + v₂)</T>
    </Svg>
  )
}
function MoveChase() {
  return (
    <Svg w={340} h={170} cap="Қуып жету: артындағы жылдамырақ көлік (v₁ > v₂) алдыңғыға жақындап, соңында қатарласады. Арақашықтық әр уақытта v₁ − v₂ кемиді">
      <Defs /><Road y={78} />
      <g><Car x={0} y={40} c="#dc2626" /><Anim values="130;240;240" dur="5s" /></g>
      <g><Car x={0} y={52} c="#2563eb" /><Anim values="10;240;240" dur="5s" /></g>
      <T x={42} y={30} c={C.blue} s={14}>v₁ →→</T><T x={170} y={30} c={C.red} s={14}>v₂ →</T>
      <line x1={72} y1={136} x2={130} y2={136} stroke={C.mute} strokeWidth={1.4} /><line x1={72} y1={130} x2={72} y2={142} stroke={C.mute} /><line x1={130} y1={130} x2={130} y2={142} stroke={C.mute} />
      <T x={101} y={128} s={13}>s</T>
      <T x={290} y={30} s={13} c={C.green} w={800}><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.72;0.8;0.92;1" dur="5s" repeatCount="indefinite" />қуып жетті!</T>
      <T x={240} y={162} s={13} c={C.green}>t = s : (v₁ − v₂)</T>
    </Svg>
  )
}
function River() {
  return (
    <Svg w={340} h={210} cap="Өзенмен қозғалыс: ағыспен — жылдамдықтар қосылады, ағысқа қарсы — азаяды">
      <Defs />
      <rect x={0} y={0} width={340} height={30} fill="url(#sky)" /><rect x={0} y={28} width={340} height={4} fill="#86efac" />
      <rect x={0} y={32} width={340} height={178} fill="url(#water)" />
      {[0, 1].map((r) => <g key={r}>{[0, 1, 2, 3].map((k) => <path key={k} d={`M${20 + k * 85} ${64 + r * 80} q 8 -6 16 0 t 16 0`} stroke="#bae6fd" strokeWidth={2} fill="none" opacity={0.8}><animate attributeName="opacity" values="0.3;0.9;0.3" dur={`${2 + k * 0.4}s`} repeatCount="indefinite" /></path>)}</g>)}
      <g><Boat x={0} y={50} c="#2563eb" /><Anim values="20;270;270" dur="3.2s" /></g>
      <T x={170} y={48} s={12} c="#fff">ағыспен: v қайық + v ағыс</T>
      <g><Boat x={0} y={130} c="#dc2626" /><Anim values="270;140;140" dur="3.2s" /></g>
      <T x={170} y={128} s={12} c="#fff">ағысқа қарсы: v қайық − v ағыс</T>
      <g stroke="#fff" strokeWidth={2.6} fill="#fff"><line x1={30} y1={196} x2={110} y2={196} /><polygon points="110,190 122,196 110,202" /></g>
      <T x={216} y={200} s={12} c="#fff">өзен ағысы →</T>
    </Svg>
  )
}
function Bridge() {
  const row = (y: number, front: number) => (
    <g>
      <rect x={0} y={y} width={340} height={52} fill="url(#sky)" opacity={0.5} />
      <rect x={120} y={y + 32} width={120} height={22} fill="url(#water)" />
      {[135, 180, 225].map((x) => <rect key={x} x={x} y={y + 32} width={5} height={22} fill="#64748b" />)}
      <rect x={110} y={y + 25} width={140} height={7} rx={3} fill="#475569" />
      <line x1={0} y1={y + 25} x2={110} y2={y + 25} stroke="#475569" strokeWidth={3} /><line x1={250} y1={y + 25} x2={340} y2={y + 25} stroke="#475569" strokeWidth={3} />
      <g transform={`translate(${front - TRAIN_W * 0.4} ${y + 25 - 14}) scale(0.4)`}><Train x={0} y={0} /></g>
    </g>
  )
  return (
    <Svg w={340} h={342} cap="Пойыздың алды көпірге кірген сәттен, соңы көпірден шыққанша жүрген жол = көпірдің ұзындығы + пойыздың өз ұзындығы">
      <Defs />
      <T x={170} y={16} s={13} c={C.blue}>1) Пойыздың алды көпірге жетті</T>
      {row(22, 120)}
      <T x={170} y={108} s={13} c={C.green}>2) Пойыздың соңы көпірден шықты</T>
      {row(114, 322)}
      <line x1={120} y1={46} x2={120} y2={192} stroke={C.mute} strokeDasharray="3 4" /><line x1={240} y1={46} x2={240} y2={192} stroke={C.mute} strokeDasharray="3 4" /><line x1={322} y1={138} x2={322} y2={192} stroke={C.mute} strokeDasharray="3 4" />
      <line x1={120} y1={184} x2={240} y2={184} stroke={C.blue} strokeWidth={4} /><line x1={240} y1={184} x2={322} y2={184} stroke={C.red} strokeWidth={4} />
      <T x={180} y={199} s={12} c={C.blue}>S көпір</T><T x={281} y={199} s={12} c={C.red}>S пойыз</T>
      <T x={170} y={218} s={14} c={C.ink}>жол = S көпір + S пойыз</T>
      <T x={170} y={238} s={13} c={C.green}>v · t = S көпір + S пойыз</T>
      <T x={170} y={262} s={12} c={C.mute}>Анимация: пойыз көпірден өтіп барады</T>
      <rect x={0} y={266} width={340} height={70} fill="url(#sky)" />
      <rect x={120} y={302} width={120} height={30} fill="url(#water)" />
      {[135, 180, 225].map((x) => <rect key={x} x={x} y={298} width={5} height={34} fill="#64748b" />)}
      <rect x={110} y={294} width={140} height={7} rx={3} fill="#475569" />
      <line x1={0} y1={294} x2={110} y2={294} stroke="#475569" strokeWidth={3} /><line x1={250} y1={294} x2={340} y2={294} stroke="#475569" strokeWidth={3} />
      <g transform="translate(0 280) scale(0.4)"><g><Train x={0} y={0} /><animateTransform attributeName="transform" type="translate" values="-230 0;900 0" dur="6s" repeatCount="indefinite" /></g></g>
    </Svg>
  )
}
function Work() {
  return (
    <Svg w={340} h={190} cap="Бүкіл жұмыс = 1. Бірінші бір сағатта [[1¦t_{1}]], екінші [[1¦t_{2}]] бөлігін істейді; бірге олардың қосындысын істейді">
      <rect x={20} y={14} width={300} height={22} rx={5} fill="#e2e8f0" /><T x={170} y={30} s={12} c={C.mute}>бүкіл жұмыс = 1</T>
      <rect x={20} y={46} width={130} height={26} rx={5} fill={C.blue} /><F x={85} y={59} n="1" d="t₁" s={11} c="#fff" />
      <rect x={20} y={80} width={90} height={26} rx={5} fill={C.red} /><F x={65} y={93} n="1" d="t₂" s={11} c="#fff" />
      <rect x={20} y={114} width={220} height={26} rx={5} fill={C.green} /><F x={65} y={127} n="1" d="t₁" s={11} c="#fff" /><T x={96} y={131} s={14} c="#fff">+</T><F x={125} y={127} n="1" d="t₂" s={11} c="#fff" /><T x={190} y={131} s={11} c="#fff">бір сағатта</T>
      <T x={20} y={166} a="start" s={14} c={C.green}>t = 1 :</T>
      <T x={72} y={166} a="start" s={14} c={C.green}>(</T><F x={102} y={162} n="1" d="t₁" s={12} c={C.green} /><T x={125} y={166} s={14} c={C.green}>+</T><F x={148} y={162} n="1" d="t₂" s={12} c={C.green} /><T x={170} y={166} a="start" s={14} c={C.green}>)</T>
    </Svg>
  )
}

/* ───────────── Деректер қатары ───────────── */
const DATA = [3, 7, 3, 10, 5, 3, 8]
function Data({ mark }: { mark: 'mode' | 'median' | 'range' | 'mean' }) {
  const sorted = [...DATA].sort((a, b) => a - b)
  return (
    <Svg w={340} h={mark === 'range' ? 130 : 110} cap={mark === 'mode' ? 'Мода — ең жиі кездесетін сан: 3 үш рет кездеседі' : mark === 'median' ? 'Медиана — өсу ретімен тізілген қатардың дәл ортасы: 3, 3, 3, 5, 7, 8, 10' : mark === 'range' ? 'Өзгеріс ауқымы = ең үлкен − ең кіші = 10 − 3 = 7' : 'Орта = қосынды : сан саны = 39 : 7 ≈ 5,57'}>
      {(mark === 'median' || mark === 'range' ? sorted : DATA).map((v, i) => {
        const hot = mark === 'mode' ? v === 3 : mark === 'median' ? i === 3 : mark === 'range' ? i === 0 || i === 6 : true
        const c = mark === 'range' ? (i === 0 ? C.blue : i === 6 ? C.red : '#e2e8f0') : hot ? (mark === 'median' ? C.green : mark === 'mode' ? C.amber : C.blue) : '#e2e8f0'
        return (<g key={i}><rect x={16 + i * 44} y={30} width={38} height={38} rx={9} fill={c} /><T x={35 + i * 44} y={55} s={16} c={hot ? '#fff' : C.ink}>{v}</T></g>)
      })}
      {mark === 'median' && <T x={16 + 3 * 44 + 19} y={92} s={12} c={C.green}>▲ медиана = 5</T>}
      {mark === 'mode' && <T x={170} y={92} s={12} c={C.amber}>мода = 3 (3 рет)</T>}
      {mark === 'mean' && <T x={170} y={92} s={12} c={C.blue}>3 + 7 + 3 + 10 + 5 + 3 + 8 = 39,  39 : 7 ≈ 5,57</T>}
      {mark === 'range' && (<g><path d="M35 78 V92 H283 V78" fill="none" stroke={C.mute} strokeWidth={1.6} /><T x={159} y={112} s={13} c={C.ink}>10 − 3 = 7</T></g>)}
    </Svg>
  )
}

/* ───────────── Сызықтар: сан түзуі ───────────── */
function NumLine({ w = 340, min, max, step = 1, marks = [], segs = [], y = 50, cap, h = 100, labels = true }: { w?: number; min: number; max: number; step?: number; marks?: { x: number; l?: string; open?: boolean; c?: string }[]; segs?: { a: number; b: number; c?: string; open?: [boolean, boolean] }[]; y?: number; cap?: string; h?: number; labels?: boolean }) {
  const px = (v: number) => 20 + ((v - min) / (max - min)) * (w - 40)
  const ticks: number[] = []
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(v)
  return (
    <Svg w={w} h={h} cap={cap}>
      <line x1={14} y1={y} x2={w - 10} y2={y} stroke={C.ink} strokeWidth={2} />
      <polygon points={`${w - 10},${y - 5} ${w},${y} ${w - 10},${y + 5}`} fill={C.ink} />
      {ticks.map((v) => (<g key={v}><line x1={px(v)} y1={y - 4} x2={px(v)} y2={y + 4} stroke={C.ink} />{labels && <T x={px(v)} y={y + 20} s={11} c={C.mute} w={500}>{v}</T>}</g>))}
      {segs.map((s, i) => (<g key={i}><line x1={px(s.a)} y1={y} x2={px(s.b)} y2={y} stroke={s.c ?? C.blue} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
        {s.open && [s.a, s.b].map((v, k) => <circle key={k} cx={px(v)} cy={y} r={5} fill={s.open![k] ? '#fff' : s.c ?? C.blue} stroke={s.c ?? C.blue} strokeWidth={2.4} />)}</g>))}
      {marks.map((m, i) => (<g key={i}><circle cx={px(m.x)} cy={y} r={5.5} fill={m.open ? '#fff' : m.c ?? C.red} stroke={m.c ?? C.red} strokeWidth={2.4} />{m.l && <T x={px(m.x)} y={y - 12} s={13} c={m.c ?? C.red}>{m.l}</T>}</g>))}
    </Svg>
  )
}
function Dist() {
  return (
    <Svg w={340} h={110} cap="A(12), B(−5): AB = 12 − (−5) = 17 — үлкенінен кішісін азайтамыз">
      {(() => { const px = (v: number) => 20 + ((v + 6) / 20) * 300; return (<g>
        <line x1={14} y1={60} x2={330} y2={60} stroke={C.ink} strokeWidth={2} />
        {[-5, 0, 12].map((v) => <g key={v}><line x1={px(v)} y1={55} x2={px(v)} y2={65} stroke={C.ink} /><T x={px(v)} y={80} s={11} c={C.mute}>{v}</T></g>)}
        <line x1={px(-5)} y1={60} x2={px(12)} y2={60} stroke={C.blue} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        <circle cx={px(-5)} cy={60} r={6} fill={C.red} /><circle cx={px(12)} cy={60} r={6} fill={C.green} />
        <T x={px(-5)} y={46} c={C.red}>B(−5)</T><T x={px(12)} y={46} c={C.green}>A(12)</T>
        <path d={`M${px(-5)} 94 V100 H${px(12)} V94`} fill="none" stroke={C.mute} /><T x={(px(-5) + px(12)) / 2} y={96} s={13} c={C.blue}>17</T></g>) })()}
    </Svg>
  )
}
function Mid() {
  const px = (v: number) => 20 + ((v - 4) / 10) * 300
  return (
    <Svg w={340} h={110} cap="A(12) мен B(6) нүктелерінің ортасы: C = (12 + 6) : 2 = 9">
      <line x1={14} y1={60} x2={330} y2={60} stroke={C.ink} strokeWidth={2} />
      {[6, 9, 12].map((v) => <g key={v}><line x1={px(v)} y1={55} x2={px(v)} y2={65} stroke={C.ink} /><T x={px(v)} y={80} s={11} c={C.mute}>{v}</T></g>)}
      <line x1={px(6)} y1={60} x2={px(9)} y2={60} stroke={C.red} strokeWidth={6} strokeLinecap="round" opacity={0.8} /><line x1={px(9)} y1={60} x2={px(12)} y2={60} stroke={C.blue} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      <circle cx={px(6)} cy={60} r={6} fill={C.green} /><circle cx={px(12)} cy={60} r={6} fill={C.green} /><circle cx={px(9)} cy={60} r={7} fill={C.amber} />
      <T x={px(6)} y={46} c={C.green}>B(6)</T><T x={px(12)} y={46} c={C.green}>A(12)</T><T x={px(9)} y={46} c={C.amber}>C(9)</T>
      <T x={px(7.5)} y={100} s={12} c={C.red}>3</T><T x={px(10.5)} y={100} s={12} c={C.blue}>3</T>
    </Svg>
  )
}
function Opposite() {
  return (
    <NumLine min={-4} max={4} h={100} marks={[{ x: -3, l: '−a', c: C.red }, { x: 3, l: 'a', c: C.blue }, { x: 0, l: '0', c: C.ink }]} cap="a және −a санының қосындысы 0: олар нөлден бірдей қашықтықта, қарама-қарсы жақта" />
  )
}
function Intervals() {
  const rows: { l: string; segs: { a: number; b: number; open: [boolean, boolean] }[]; ray?: 'l' | 'r' }[] = [
    { l: '(a; b)  интервал', segs: [{ a: 1, b: 4, open: [true, true] }] },
    { l: '[a; b]  кесінді', segs: [{ a: 1, b: 4, open: [false, false] }] },
    { l: '[a; b)  жартылай', segs: [{ a: 1, b: 4, open: [false, true] }] },
    { l: '(a; +∞)  ашық сәуле', segs: [{ a: 1, b: 5.3, open: [true, true] }] },
    { l: '[a; +∞)  сәуле', segs: [{ a: 1, b: 5.3, open: [false, true] }] },
    { l: '(−∞; b)', segs: [{ a: -0.3, b: 4, open: [true, true] }] },
    { l: '(−∞; b]', segs: [{ a: -0.3, b: 4, open: [true, false] }] },
  ]
  const px = (v: number) => 150 + v * 35
  return (
    <Svg w={340} h={rows.length * 30 + 14} cap="Бос дөңгелек — шеті кірмейді (жай жақша), боялған — кіреді (квадрат жақша)">
      {rows.map((r, i) => (
        <g key={i}><T x={10} y={24 + i * 30} a="start" s={11} c={C.mute} w={500}>{r.l}</T>
          <line x1={140} y1={20 + i * 30} x2={330} y2={20 + i * 30} stroke="#e2e8f0" strokeWidth={1.5} />
          {r.segs.map((s, k) => (<g key={k}><line x1={px(s.a)} y1={20 + i * 30} x2={px(s.b)} y2={20 + i * 30} stroke={C.blue} strokeWidth={5} strokeLinecap="round" />
            {[s.a, s.b].map((v, q) => { const edge = (q === 0 && s.a < 0) || (q === 1 && s.b > 5); if (edge) return null; return <circle key={q} cx={px(v)} cy={20 + i * 30} r={5} fill={s.open[q] ? '#fff' : C.blue} stroke={C.blue} strokeWidth={2.2} /> })}</g>))}</g>
      ))}
    </Svg>
  )
}
function Modulus() {
  const px = (v: number) => 20 + ((v + 8) / 16) * 300
  return (
    <Svg w={340} h={130} cap="|−6| = 6 және |6| = 6: модуль — санның 0-ден қашықтығы, сондықтан ол теріс болмайды">
      <line x1={14} y1={64} x2={330} y2={64} stroke={C.ink} strokeWidth={2} />
      {[-6, 0, 6].map((v) => <g key={v}><line x1={px(v)} y1={59} x2={px(v)} y2={69} stroke={C.ink} /><T x={px(v)} y={86} s={11} c={C.mute}>{v}</T></g>)}
      <circle cx={px(-6)} cy={64} r={6} fill={C.red} /><circle cx={px(6)} cy={64} r={6} fill={C.blue} /><circle cx={px(0)} cy={64} r={5} fill={C.ink} />
      <path d={`M${px(-6)} 48 Q ${px(-3)} 24 ${px(0)} 48`} fill="none" stroke={C.red} strokeWidth={2} /><T x={px(-3)} y={30} s={12} c={C.red}>6</T>
      <path d={`M${px(0)} 48 Q ${px(3)} 24 ${px(6)} 48`} fill="none" stroke={C.blue} strokeWidth={2} /><T x={px(3)} y={30} s={12} c={C.blue}>6</T>
      <T x={170} y={116} s={12} c={C.mute}>|−6| = 6,  |6| = 6,  |0| = 0</T>
    </Svg>
  )
}
function ModIneq() {
  const px = (v: number) => 20 + ((v + 6) / 12) * 300
  return (
    <Svg w={340} h={170} cap="a = 3: |x| < 3 — нөлге жақын, |x| > 3 — нөлден алыс (екі сәуле)">
      <line x1={14} y1={50} x2={330} y2={50} stroke={C.ink} strokeWidth={2} /><line x1={14} y1={120} x2={330} y2={120} stroke={C.ink} strokeWidth={2} />
      {[-3, 0, 3].map((v) => [50, 120].map((y) => <g key={`${v}${y}`}><line x1={px(v)} y1={y - 4} x2={px(v)} y2={y + 4} stroke={C.ink} /><T x={px(v)} y={y + 18} s={11} c={C.mute}>{v === 3 ? 'a' : v === -3 ? '−a' : 0}</T></g>))}
      <line x1={px(-3)} y1={50} x2={px(3)} y2={50} stroke={C.blue} strokeWidth={6} strokeLinecap="round" /><circle cx={px(-3)} cy={50} r={5} fill="#fff" stroke={C.blue} strokeWidth={2.2} /><circle cx={px(3)} cy={50} r={5} fill="#fff" stroke={C.blue} strokeWidth={2.2} />
      <T x={170} y={28} s={13} c={C.blue}>|x| &lt; a  ⇔  −a &lt; x &lt; a</T>
      <line x1={px(-6)} y1={120} x2={px(-3)} y2={120} stroke={C.red} strokeWidth={6} strokeLinecap="round" /><line x1={px(3)} y1={120} x2={px(6)} y2={120} stroke={C.red} strokeWidth={6} strokeLinecap="round" />
      <circle cx={px(-3)} cy={120} r={5} fill="#fff" stroke={C.red} strokeWidth={2.2} /><circle cx={px(3)} cy={120} r={5} fill="#fff" stroke={C.red} strokeWidth={2.2} />
      <T x={170} y={98} s={13} c={C.red}>|x| &gt; a  ⇔  x &lt; −a  немесе  x &gt; a</T>
    </Svg>
  )
}

/* ───────────── Координаталық жазықтық ───────────── */
function Plane({ w = 340, h = 300, xr = [-6, 8], yr = [-4, 5], pts = [], lines = [], quad, cap, grid = true }: { w?: number; h?: number; xr?: [number, number]; yr?: [number, number]; pts?: { x: number; y: number; l: string; c?: string; proj?: boolean }[]; lines?: { f: (x: number) => number; c: string; l?: string; lx?: number }[]; quad?: boolean; cap?: string; grid?: boolean }) {
  const sx = (w - 30) / (xr[1] - xr[0]), sy = (h - 30) / (yr[1] - yr[0])
  const X = (v: number) => 15 + (v - xr[0]) * sx, Y = (v: number) => 15 + (yr[1] - v) * sy
  const gx: number[] = [], gy: number[] = []
  for (let v = Math.ceil(xr[0]); v <= xr[1]; v++) gx.push(v)
  for (let v = Math.ceil(yr[0]); v <= yr[1]; v++) gy.push(v)
  return (
    <Svg w={w} h={h} cap={cap}>
      {quad && (<g opacity={0.55}><rect x={X(0)} y={15} width={w - 15 - X(0)} height={Y(0) - 15} fill={C.gl} /><rect x={15} y={15} width={X(0) - 15} height={Y(0) - 15} fill={C.al} /><rect x={15} y={Y(0)} width={X(0) - 15} height={h - 15 - Y(0)} fill={C.rl} /><rect x={X(0)} y={Y(0)} width={w - 15 - X(0)} height={h - 15 - Y(0)} fill={C.light} /></g>)}
      {grid && gx.map((v) => <line key={`gx${v}`} x1={X(v)} y1={15} x2={X(v)} y2={h - 15} stroke="#e2e8f0" strokeWidth={1} />)}
      {grid && gy.map((v) => <line key={`gy${v}`} x1={15} y1={Y(v)} x2={w - 15} y2={Y(v)} stroke="#e2e8f0" strokeWidth={1} />)}
      <line x1={10} y1={Y(0)} x2={w - 6} y2={Y(0)} stroke={C.ink} strokeWidth={2} /><polygon points={`${w - 6},${Y(0) - 5} ${w},${Y(0)} ${w - 6},${Y(0) + 5}`} fill={C.ink} />
      <line x1={X(0)} y1={h - 10} x2={X(0)} y2={6} stroke={C.ink} strokeWidth={2} /><polygon points={`${X(0) - 5},6 ${X(0)},0 ${X(0) + 5},6`} fill={C.ink} />
      <T x={w - 12} y={Y(0) - 8} s={13} i>x</T><T x={X(0) + 12} y={12} s={13} i>y</T>
      {gx.filter((v) => v !== 0 && v % 2 === 0).map((v) => <T key={`lx${v}`} x={X(v)} y={Y(0) + 14} s={10} c={C.mute} w={500}>{v}</T>)}
      {gy.filter((v) => v !== 0 && v % 2 !== 0 || v === 2 || v === 4).map((v) => <T key={`ly${v}`} x={X(0) - 9} y={Y(v) + 4} s={10} c={C.mute} w={500}>{v}</T>)}
      {quad && (<g><T x={w - 45} y={40} s={20} c={C.green}>I</T><T x={45} y={40} s={20} c={C.amber}>II</T><T x={45} y={h - 24} s={20} c={C.red}>III</T><T x={w - 45} y={h - 24} s={20} c={C.blue}>IV</T></g>)}
      <clipPath id={`cp${w}${h}${xr[0]}${yr[0]}`}><rect x={15} y={15} width={w - 30} height={h - 30} /></clipPath>
      {lines.map((ln, i) => { const a = xr[0], b = xr[1]; return <g key={i}><g clipPath={`url(#cp${w}${h}${xr[0]}${yr[0]})`}><line x1={X(a)} y1={Y(ln.f(a))} x2={X(b)} y2={Y(ln.f(b))} stroke={ln.c} strokeWidth={2.6} /></g>{ln.l && <T x={X(ln.lx ?? b) - 4} y={Math.max(24, Math.min(h - 24, Y(ln.f(ln.lx ?? b)) - 8))} s={12} c={ln.c} a="end">{ln.l}</T>}</g> })}
      {pts.map((p, i) => (<g key={i}>
        {p.proj && (<g stroke={p.c ?? C.red} strokeWidth={1.6} strokeDasharray="4 4"><line x1={X(p.x)} y1={Y(p.y)} x2={X(p.x)} y2={Y(0)} /><line x1={X(p.x)} y1={Y(p.y)} x2={X(0)} y2={Y(p.y)} /></g>)}
        <circle cx={X(p.x)} cy={Y(p.y)} r={5.5} fill={p.c ?? C.red} stroke="#fff" strokeWidth={1.5} /><T x={X(p.x) + 8} y={Y(p.y) - 8} s={13} c={p.c ?? C.red} a="start">{p.l}</T></g>))}
    </Svg>
  )
}
const CoordPlane = () => <Plane h={290} quad pts={[{ x: 6, y: 2, l: 'A(6; 2)', proj: true, c: C.red }]} cap="A(6; 2): абсцисса x = 6 (ось бойынша), ордината y = 2. Төрт ширек: I (+;+), II (−;+), III (−;−), IV (+;−)" />
function Lines62() {
  return (
    <div>
      <Plane h={230} yr={[-3, 5]} xr={[-3, 5]} lines={[{ f: (x) => x + 1, c: C.blue, l: 'y = x + 1' }, { f: (x) => x - 1.5, c: C.red, l: 'y = x − 1,5' }]} cap="k₁ = k₂ = 1 — түзулер параллель (қиылыспайды)" />
      <Plane h={230} yr={[-3, 5]} xr={[-3, 5]} lines={[{ f: (x) => x, c: C.blue, l: 'y = x' }, { f: (x) => -x + 2, c: C.green, l: 'y = −x + 2' }]} pts={[{ x: 1, y: 1, l: '', c: C.amber }]} cap="k₁ · k₂ = 1 · (−1) = −1 — түзулер перпендикуляр (90°)" />
    </div>
  )
}
const Sys63 = () => <Plane h={270} xr={[-1, 8]} yr={[-3, 10]} lines={[{ f: (x) => 9 - 2 * x, c: C.blue, l: '2x + y = 9', lx: 2.6 }, { f: (x) => (6 - x) / 2, c: C.green, l: 'x + 2y = 6', lx: 7.6 }]} pts={[{ x: 4, y: 1, l: '(4; 1)', c: C.red, proj: true }]} cap="Теңдеулер жүйесінің шешімі — екі түзудің қиылысу нүктесі" />

/* ───────────── Тағы түрлі суреттер ───────────── */
function Clock() {
  const h = 6, m = 25, ha = (h * 30 + m * 0.5) * (Math.PI / 180), ma = m * 6 * (Math.PI / 180)
  const p = (a: number, r: number) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)]
  const [hx, hy] = p(ha, 48), [mx, my] = p(ma, 70), [ax, ay] = p(ha, 30), [bx, by] = p(ma, 30)
  return (
    <Svg w={340} h={200} cap="6:25: сағат тілі 192,5°, минут тілі 150° орында. Бұрыш = |60·6 − 11·25| : 2 = |360 − 275| : 2 = 42,5°">
      <circle cx={100} cy={100} r={84} fill="#fff" stroke={C.ink} strokeWidth={3} />
      {Array.from({ length: 12 }, (_, i) => { const [x1, y1] = p((i * 30 * Math.PI) / 180, 76), [x2, y2] = p((i * 30 * Math.PI) / 180, 84); const [tx, ty] = p((i * 30 * Math.PI) / 180, 64); return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeWidth={2} /><T x={tx} y={ty + 4} s={11} w={500} c={C.mute}>{i === 0 ? 12 : i}</T></g> })}
      <path d={`M${ax} ${ay} A30 30 0 0 0 ${bx} ${by}`} fill="none" stroke={C.amber} strokeWidth={4} />
      <line x1={100} y1={100} x2={hx} y2={hy} stroke={C.red} strokeWidth={5} strokeLinecap="round" /><line x1={100} y1={100} x2={mx} y2={my} stroke={C.blue} strokeWidth={3.4} strokeLinecap="round" /><circle cx={100} cy={100} r={5} fill={C.ink} />
      <T x={262} y={78} s={13} c={C.red} a="middle">сағат тілі</T><T x={262} y={100} s={13} c={C.blue}>минут тілі</T><T x={262} y={128} s={16} c={C.amber}>42,5°</T>
    </Svg>
  )
}
function Angles() {
  const arc = (cx: number, cy: number, r: number, deg: number, c: string) => { const a = (deg * Math.PI) / 180; return <path d={`M${cx + r} ${cy} A${r} ${r} 0 ${deg > 180 ? 1 : 0} 0 ${cx + r * Math.cos(a)} ${cy - r * Math.sin(a)}`} fill={c} fillOpacity={0.25} stroke={c} strokeWidth={2.5} /> }
  const ray = (cx: number, cy: number, deg: number, r = 44) => { const a = (deg * Math.PI) / 180; return <line x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy - r * Math.sin(a)} stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" /> }
  const items: [string, number, string][] = [['сүйір', 50, C.green], ['тік 90°', 90, C.blue], ['доғал', 130, C.amber], ['жазыңқы 180°', 180, C.red], ['толық 360°', 359.9, C.mute]]
  return (
    <Svg w={340} h={210} cap="Бұрыш түрлері; төменде: вертикаль бұрыштар тең, сыбайлас бұрыштардың қосындысы 180°">
      {items.map(([l, d, c], i) => { const cx = 30 + (i % 3) * 100 + (i > 2 ? 0 : 0), cy2 = i < 3 ? 62 : 150; return (<g key={l}>{arc(cx, cy2, 22, d, c)}{ray(cx, cy2, 0)}{d < 359 && ray(cx, cy2, d)}{d === 90 && <rect x={cx} y={cy2 - 9} width={9} height={9} fill="none" stroke={C.ink} />}<T x={cx + 28} y={cy2 + 22} s={11} c={c}>{l}</T></g>) })}
      <g transform="translate(270 138)"><line x1={-40} y1={-26} x2={40} y2={26} stroke={C.ink} strokeWidth={2.4} /><line x1={-40} y1={26} x2={40} y2={-26} stroke={C.ink} strokeWidth={2.4} />
        <path d="M-26 -3 A28 28 0 0 1 -26 3" stroke={C.blue} strokeWidth={0} /><T x={-30} y={4} s={12} c={C.blue}>α</T><T x={30} y={4} s={12} c={C.blue}>α</T><T x={0} y={-14} s={12} c={C.red}>β</T><T x={0} y={24} s={12} c={C.red}>β</T></g>
    </Svg>
  )
}
function Primes() {
  const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
  return (
    <Svg w={340} h={150} cap="1-ден 50-ге дейінгі жай сандар: барлығы 15 (1 жай сан емес)">
      {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => { const r = Math.floor((n - 1) / 10), c = (n - 1) % 10, pr = P.includes(n); return (<g key={n}><rect x={14 + c * 31} y={10 + r * 27} width={28} height={24} rx={6} fill={pr ? C.blue : '#f1f5f9'} /><T x={28 + c * 31} y={27 + r * 27} s={12} c={pr ? '#fff' : C.mute}>{n}</T></g>) })}
    </Svg>
  )
}
function FactorTree() {
  const nodes: [number, number, string, string][] = [[150, 22, '360', C.ink], [100, 56, '2', C.blue], [200, 56, '180', C.ink], [160, 90, '2', C.blue], [240, 90, '90', C.ink], [200, 124, '2', C.blue], [280, 124, '45', C.ink], [250, 158, '3', C.green], [310, 158, '15', C.ink]]
  const edges = [[0, 1], [0, 2], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7], [6, 8]]
  return (
    <Svg w={340} h={196} cap="360 = 2 · 2 · 2 · 3 · 3 · 5 = 2³ · 3² · 5¹. Бөлгіштер саны = (3+1)(2+1)(1+1) = 24">
      {edges.map(([a, b], i) => <line key={i} x1={nodes[a][0]} y1={nodes[a][1] + 8} x2={nodes[b][0]} y2={nodes[b][1] - 10} stroke={C.line} strokeWidth={2} />)}
      {nodes.map(([x, y, t, c], i) => (<g key={i}><circle cx={x} cy={y} r={14} fill={c === C.ink ? '#f1f5f9' : c} stroke={c} strokeWidth={1.6} /><T x={x} y={y + 5} s={12} c={c === C.ink ? C.ink : '#fff'}>{t}</T></g>))}
      <T x={50} y={130} s={13} c={C.blue}>2 · 2 · 2</T><T x={50} y={150} s={13} c={C.green}>3 · 3 · 5</T>
    </Svg>
  )
}
function Handshake() {
  const pts = Array.from({ length: 5 }, (_, i) => [90 + 62 * Math.sin((i * 2 * Math.PI) / 5), 80 - 62 * Math.cos((i * 2 * Math.PI) / 5)])
  const e: number[][] = []
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) e.push([i, j])
  return (
    <Svg w={340} h={165} cap="5 адам амандасады: әрқайсысы 4 адаммен, бірақ әр жұп бір рет саналады: 5 · 4 : 2 = 10">
      {e.map(([a, b], i) => <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={C.mid} strokeWidth={2} />)}
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.blue} stroke="#fff" strokeWidth={2} />)}
      <T x={250} y={68} s={14} c={C.ink}>n(n − 1) : 2</T><T x={250} y={92} s={14} c={C.blue}>5 · 4 : 2 = 10</T>
    </Svg>
  )
}
function Tree({ x, y }: { x: number; y: number }) {
  return (<g><rect x={x - 2} y={y + 8} width={4} height={11} fill="#92400e" /><circle cx={x} cy={y} r={10} fill="#16a34a" /><circle cx={x - 3} cy={y - 3} r={4} fill="#4ade80" opacity={0.7} /></g>)
}
function Trees() {
  return (
    <div>
      <Svg w={340} h={150} cap="Ағаштарды түзу сызықтың екі шетіне де отырғызса: аралық — көрші екі ағаштың арасы. Аралық саны = жол : қадам, ал ағаш саны = аралық саны + 1">
        <T x={170} y={16} s={13} c={C.ink}>1) Түзу жол, екі шетінде де ағаш</T>
        <line x1={32} y1={62} x2={308} y2={62} stroke="#cbd5e1" strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: 6 }, (_, i) => <g key={i}><Tree x={32 + i * 55.2} y={50} /><T x={32 + i * 55.2} y={92} s={12} c={C.green}>{i + 1}</T></g>)}
        {Array.from({ length: 5 }, (_, i) => <g key={i}><path d={`M${36 + i * 55.2} 100 v6 h${47.2} v-6`} fill="none" stroke={C.blue} strokeWidth={1.6} /><T x={59.6 + i * 55.2} y={122} s={12} c={C.blue}>{`10 м`}</T></g>)}
        <T x={170} y={144} s={12} c={C.ink}>6 ағаш · 5 аралық (50 м : 10 м = 5)</T>
      </Svg>
      <Svg w={340} h={190} cap="Дөңгелек (тұйық) жолда соңғы ағаш біріншісіне қосылады, сондықтан ағаш саны аралық санына тең болады">
        <T x={170} y={16} s={13} c={C.ink}>2) Тұйық жол (шеңбер)</T>
        <circle cx={100} cy={102} r={56} fill="none" stroke="#cbd5e1" strokeWidth={5} />
        {Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3, am = a + Math.PI / 6; return <g key={i}><Tree x={100 + 56 * Math.sin(a)} y={102 - 56 * Math.cos(a) - 4} /><T x={100 + 80 * Math.sin(am)} y={106 - 80 * Math.cos(am)} s={12} c={C.blue}>{i + 1}</T></g> })}
        <T x={100} y={107} s={11} c={C.mute}>жол</T>
        <T x={250} y={80} s={13} c={C.green}>6 ағаш</T><T x={250} y={102} s={13} c={C.blue}>6 аралық</T><T x={250} y={128} s={12} c={C.ink}>ағаш = аралық</T>
        <T x={250} y={152} s={11} c={C.mute}>(көк сандар — аралықтар)</T>
      </Svg>
      <Svg w={340} h={170} cap="Бөлік саны — кесу санынан бір артық. Екі шетін кесудің қажеті жоқ, сондықтан кесу саны = бөлік саны − 1">
        <T x={170} y={16} s={13} c={C.ink}>3) Бірнеше рет кесу</T>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 70} y={52} width={68} height={30} rx={i === 0 || i === 3 ? 10 : 2} fill={['#bfdbfe', '#fde68a', '#bbf7d0', '#fecaca'][i]} stroke="#475569" strokeWidth={1.2} />)}
        {[0, 1, 2, 3].map((i) => <T key={i} x={64 + i * 70} y={73} s={14} c={C.ink}>{i + 1}</T>)}
        {[1, 2, 3].map((i) => <g key={i}><line x1={30 + i * 70} y1={40} x2={30 + i * 70} y2={96} stroke={C.red} strokeWidth={2.4} strokeDasharray="5 3" /><T x={30 + i * 70} y={36} s={14} c={C.red}>✂</T></g>)}
        <T x={170} y={124} s={14} c={C.red}>3 кесу → 4 бөлік</T>
        <T x={170} y={148} s={13} c={C.ink}>кесу = бөлік − 1;  бөлік = кесу + 1</T>
      </Svg>
    </div>
  )
}

function Percent({ p = 25 }: { p?: number }) {
  return (
    <Svg w={340} h={160} cap="1 % — бүтіннің жүзден бір бөлігі. 25 % = [[25¦100]] = 0,25 = ширек бөлігі">
      {Array.from({ length: 100 }, (_, i) => { const r = Math.floor(i / 10), c = i % 10, on = i < p; return <rect key={i} x={20 + c * 13} y={14 + r * 13} width={11} height={11} rx={2} fill={on ? C.blue : '#e2e8f0'} /> })}
      <T x={240} y={50} s={22} c={C.blue}>25 %</T><F x={225} y={92} n="25" d="100" s={16} /><T x={285} y={96} s={16}>= 0,25</T>
    </Svg>
  )
}
function PercentOf() {
  return (
    <Svg w={340} h={130} cap="b = a · p : 100 — a-ның p %-ы. Мысалы, 200-дің 30 %-ы = 200 · 30 : 100 = 60">
      <rect x={20} y={24} width={300} height={22} rx={5} fill="#e2e8f0" /><T x={170} y={18} s={12} c={C.mute}>a = 200  (100 %)</T>
      <rect x={20} y={24} width={90} height={22} rx={5} fill={C.blue} /><T x={65} y={40} s={12} c="#fff">30 %</T>
      <T x={170} y={80} s={14} c={C.ink}>b = 200 · 30 : 100 = 60</T>
      <T x={170} y={108} s={12} c={C.green}>кері: b-ны 100 % ету → a = b · 100 : p</T>
    </Svg>
  )
}
function Gauss() {
  return (
    <Svg w={340} h={170} cap="Алғашқы және соңғы мүшелерді жұптасақ, әр жұптың қосындысы бірдей: 1 + 10 = 2 + 9 = … = 11. Жұп саны 5 → 5 · 11 = 55">
      {Array.from({ length: 5 }, (_, i) => (<g key={i}>
        <rect x={34 + i * 58} y={20} width={40} height={32} rx={8} fill={C.blue} /><T x={54 + i * 58} y={42} s={15} c="#fff">{i + 1}</T>
        <rect x={34 + i * 58} y={92} width={40} height={32} rx={8} fill={C.red} /><T x={54 + i * 58} y={114} s={15} c="#fff">{10 - i}</T>
        <line x1={54 + i * 58} y1={54} x2={54 + i * 58} y2={90} stroke={C.mute} strokeWidth={1.4} strokeDasharray="3 3" /><T x={54 + i * 58} y={76} s={11} c={C.green}>11</T></g>))}
      <T x={170} y={152} s={14} c={C.ink}>1 + 2 + … + 10 = 10 · 11 : 2 = 55</T>
    </Svg>
  )
}
function Hectare() {
  return (
    <Svg w={340} h={170} cap="1 га = 100 м × 100 м = 10 000 м²; ішіндегі бір кішкентай шаршы — 1 ар = 10 м × 10 м = 100 м² (барлығы 100 ар)">
      {Array.from({ length: 100 }, (_, i) => { const r = Math.floor(i / 10), c = i % 10; return <rect key={i} x={20 + c * 14} y={14 + r * 14} width={13} height={13} fill={i === 0 ? C.red : C.gl} stroke="#86efac" strokeWidth={0.6} /> })}
      <rect x={20} y={14} width={140} height={140} fill="none" stroke={C.green} strokeWidth={2.6} />
      <T x={90} y={165} s={11} c={C.green}>100 м</T><T x={216} y={72} s={14} c={C.green}>1 га</T><T x={216} y={96} s={12} c={C.red}>1 ар = 100 м²</T>
    </Svg>
  )
}
function Venn() {
  return (
    <Svg w={340} h={150} cap="ЕҮОБ — ортақ көбейткіштер: 2·2 = 4.   ЕКОЕ — бәрі: 2·2·3·5 = 60.   4 · 60 = 12 · 20">
      <circle cx={125} cy={72} r={54} fill={C.light} stroke={C.blue} strokeWidth={2.4} opacity={0.9} /><circle cx={205} cy={72} r={54} fill={C.rl} stroke={C.red} strokeWidth={2.4} opacity={0.75} />
      <T x={95} y={14} s={13} c={C.blue}>12</T><T x={235} y={14} s={13} c={C.red}>20</T>
      <T x={92} y={78} s={18} c={C.blue}>3</T><T x={238} y={78} s={18} c={C.red}>5</T><T x={165} y={78} s={18} c={C.ink}>2 · 2</T>
      <T x={165} y={142} s={12} c={C.mute}>ортақ бөлік = ЕҮОБ</T>
    </Svg>
  )
}
function Frac() {
  return (
    <Svg w={340} h={140} cap="Ондық бөлшек — жай бөлшек: 0,1 = [[1¦10]] (10 бөліктің біреуі), 0,01 = [[1¦100]] (100 бөліктің біреуі)">
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={20 + i * 22} y={22} width={20} height={26} rx={3} fill={i === 0 ? C.blue : '#e2e8f0'} />)}<T x={246} y={42} s={14} c={C.blue} a="start">0,1 =</T><F x={310} y={38} n="1" d="10" s={13} c={C.blue} />
      {Array.from({ length: 100 }, (_, i) => { const r = Math.floor(i / 20), c = i % 20; return <rect key={i} x={20 + c * 11} y={70 + r * 11} width={9.5} height={9.5} rx={1.5} fill={i === 0 ? C.red : '#e2e8f0'} /> })}<T x={246} y={98} s={14} c={C.red} a="start">0,01 =</T><F x={316} y={94} n="1" d="100" s={13} c={C.red} />
    </Svg>
  )
}
function Scale() {
  return (
    <Svg w={340} h={130} cap="Масштаб 1 : 100 000 — картадағы 1 см жердегі 100 000 см = 1 км">
      <rect x={20} y={20} width={120} height={70} rx={8} fill={C.gl} stroke={C.green} strokeWidth={2} /><path d="M30 70 q20 -30 40 -5 t50 -25" stroke={C.blue} strokeWidth={3} fill="none" />
      <line x1={30} y1={104} x2={70} y2={104} stroke={C.ink} strokeWidth={3} /><T x={50} y={120} s={12} c={C.ink}>картада 1 см</T>
      <T x={235} y={52} s={14} c={C.ink}>M = картадағы : жердегі</T><T x={235} y={78} s={14} c={C.blue}>1 : 100 000</T><T x={235} y={104} s={13} c={C.green}>1 см → 1 км</T>
    </Svg>
  )
}
function Sector() {
  return (
    <Svg w={340} h={130} cap="Концентрация: еріген зат массасы ерітіндінің массасына қатынасы. Мысалы, 20 г тұз + 80 г су → 100 г ерітінді, p = 20 %">
      <path d="M36 20 V90 a22 22 0 0 0 22 22 h28 a22 22 0 0 0 22 -22 V20" fill="none" stroke={C.ink} strokeWidth={3} />
      <rect x={38} y={52} width={68} height={58} fill={C.mid} opacity={0.7} /><rect x={38} y={90} width={68} height={20} fill={C.amber} opacity={0.75} />
      <T x={72} y={102} s={11} c={C.ink}>тұз 20 г</T><T x={72} y={72} s={11} c={C.ink}>су 80 г</T>
      <T x={235} y={62} s={14} c={C.ink}>p = 20 : 100 · 100%</T><T x={235} y={88} s={16} c={C.blue}>p = 20 %</T>
    </Svg>
  )
}
function Age() {
  return (
    <Svg w={340} h={120} cap="Екі адамның жас айырмасы ешқашан өзгермейді: бүгін 12 мен 7 (айырма 5), 3 жылдан кейін 15 мен 10 (айырма 5)">
      <rect x={20} y={20} width={120} height={20} rx={5} fill={C.blue} /><rect x={20} y={50} width={70} height={20} rx={5} fill={C.red} /><rect x={90} y={50} width={50} height={20} rx={5} fill="none" stroke={C.mute} strokeDasharray="4 3" /><T x={115} y={64} s={11} c={C.mute}>5</T>
      <rect x={190} y={20} width={140} height={20} rx={5} fill={C.blue} /><rect x={190} y={50} width={90} height={20} rx={5} fill={C.red} /><rect x={280} y={50} width={50} height={20} rx={5} fill="none" stroke={C.mute} strokeDasharray="4 3" /><T x={305} y={64} s={11} c={C.mute}>5</T>
      <T x={80} y={100} s={12} c={C.ink}>бүгін</T><T x={260} y={100} s={12} c={C.ink}>3 жылдан кейін</T>
    </Svg>
  )
}
function Proportion() {
  return (
    <Svg w={340} h={150} cap="Тура пропорция: шарф саны артса, жүн де артады. 7 шарф — 3,5 кг, 9 шарф — x кг: x = 9 · 3,5 : 7 = 4,5">
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={20 + i * 20} y={24} width={16} height={30} rx={4} fill={C.blue} />)}<T x={90} y={72} s={12} c={C.blue}>7 шарф = 3,5 кг</T>
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={20 + i * 20} y={86} width={16} height={30} rx={4} fill={i < 7 ? C.blue : C.green} />)}<T x={110} y={134} s={12} c={C.green}>9 шарф = 4,5 кг</T>
    </Svg>
  )
}
function Periodic() {
  return (
    <Svg w={340} h={150} cap="Таза период: әр цифрға бір «9». 0,(3) = [[3¦9]] = [[1¦3]]; 2,(27) = 2 + [[27¦99]] = 2 + [[3¦11]]">
      <T x={30} y={44} a="start" s={18} c={C.blue}>0,(a) =</T><F x={140} y={40} n="a" d="9" s={17} c={C.blue} />
      <T x={30} y={104} a="start" s={18} c={C.red}>0,(ab) =</T><F x={150} y={100} n="ab" d="99" s={17} c={C.red} />
      <T x={290} y={70} s={12} c={C.mute}>цифр саны қанша —</T><T x={290} y={88} s={12} c={C.mute}>9-дар да сонша</T>
    </Svg>
  )
}
function Unit1L() {
  return (
    <Svg w={340} h={150} cap="1 дм³ — қыры 10 см кубтың көлемі = 1000 см³ = 1 литр">
      <polygon points="40,50 120,50 120,130 40,130" fill={C.light} stroke={C.blue} strokeWidth={2.4} /><polygon points="40,50 70,26 150,26 120,50" fill="#bfdbfe" stroke={C.blue} strokeWidth={2.4} /><polygon points="120,50 150,26 150,106 120,130" fill={C.mid} stroke={C.blue} strokeWidth={2.4} />
      <T x={80} y={146} s={12} c={C.blue}>10 см</T>
      <T x={250} y={64} s={14} c={C.ink}>1 дм³ = 1 л</T><T x={250} y={90} s={13} c={C.blue}>= 1000 см³</T><T x={250} y={114} s={12} c={C.mute}>10 · 10 · 10 = 1000</T>
    </Svg>
  )
}

export const FIGS: Record<number, () => ReactNode> = {
  2: () => <Box3D mode="surface" cap="Толық бет = 6 жақтың ауданы: алдыңғы мен артқы ac, үсті мен асты ab, екі бүйір bc → S = 2(ab + ac + bc)" />,
  3: () => <Box3D mode="lateral" cap="Бүйір беті — төрт қабырға (сары): 2 жағы ac, 2 жағы bc → S = 2(a + b) · c" />,
  68: () => <Box3D mode="cube" dims={[3, 3, 3]} cap="Куб — барлық 6 жағы тең квадрат: S = 6a², V = a³." />,
  69: () => (<div><NetFold a={1} b={1} c={1} cube cap="Кубтың жазбасы: 6 тең квадрат. Сырғытпаны жылжытып жазбаның кубқа қалай жиналатынын көріңіз." /><CubeNets /></div>),
  70: () => <NetFold a={4} b={3} c={2} cap="Параллелепипедтің жазбасы: ac — алдыңғы және артқы жақ, bc — екі бүйір жақ, ab — үсті мен асты. Сырғытпамен жинап көріңіз." />,
  4: () => <Box3D mode="edges" cap="12 қыр: 4 қыр a (көк), 4 қыр b (жасыл), 4 қыр c (қызыл) → D = 4(a + b + c)" />,
  5: () => <Square />, 6: () => <Rect />, 7: () => <Circle />,
  8: () => <Concentration />, 9: () => <PercentOf />,
  11: () => <MoveSingle />, 12: () => <MoveMeet />, 13: () => <MoveChase />, 14: () => <River />, 15: () => <Bridge />, 16: () => <Work />,
  17: () => <Data mark="mode" />, 18: () => <Data mark="median" />, 19: () => <Data mark="mean" />, 20: () => <Data mark="range" />,
  21: () => <FactorTree />, 22: () => <Clock />, 23: () => <AnglesLab />, 25: () => <Dist />, 26: () => <Primes />, 27: () => <Opposite />,
  31: () => <Cube3D />,
  33: () => <Hectare />, 34: () => <Hectare />, 36: () => <Scale />, 37: () => <Handshake />, 39: () => <Age />,
  40: () => <Trees />, 41: () => <Mid />, 42: () => <Frac />, 43: () => <CoordPlayground />,
  48: () => <Percent />, 49: () => <PercentOf />, 50: () => <Gauss />, 51: () => <Gauss />,
  55: () => <Triangle />,
  56: () => (<div><Box3D mode="volume" cap="Көлем — бірлік кубиктер саны: a · b · c (мұнда 4 · 3 · 2 = 24 кубик)" /><Unit1L /></div>),
  57: () => <Circle />, 58: () => <Intervals />, 59: () => <Modulus />, 60: () => <ModIneq />,
  62: () => <Lines62 />, 63: () => <Sys63 />, 65: () => <Venn />, 66: () => <Proportion />, 67: () => <Periodic />,
}
export { NumLine, Plane }
