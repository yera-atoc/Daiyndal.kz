// Кубтың жазбалары: қайсысы кубқа жиналады, қайсысы жиналмайды
const GOOD: { cells: [number, number][]; t: string }[] = [
  { t: '1-4-1 («крест»)', cells: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]] },
  { t: '1-4-1 (басқа орын)', cells: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]] },
  { t: '2-2-2 (баспалдақ)', cells: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]] },
  { t: '3-3', cells: [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]] },
]
const BAD: { cells: [number, number][]; t: string }[] = [
  { t: '2 × 2 блок бар', cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [3, 0]] },
  { t: 'бір қатарда 5 квадрат', cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1]] },
]
const S = 14

function Net({ cells, ok, t }: { cells: [number, number][]; ok: boolean; t: string }) {
  const w = Math.max(...cells.map((c) => c[0])) + 1, h = Math.max(...cells.map((c) => c[1])) + 1
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={w * S + 4} height={h * S + 4} viewBox={`0 0 ${w * S + 4} ${h * S + 4}`}>
        {cells.map(([x, y], i) => <rect key={i} x={2 + x * S} y={2 + y * S} width={S} height={S} fill={ok ? '#bbf7d0' : '#fecaca'} stroke="#0f172a" strokeWidth={1.4} />)}
      </svg>
      <span className={`text-[12px] font-bold ${ok ? 'text-emerald-700' : 'text-red-600'}`}>{ok ? '✓' : '✗'} {t}</span>
    </div>
  )
}

export default function CubeNets() {
  return (
    <figure className="mt-3 rounded-2xl border border-slate-200 bg-white p-3">
      <div className="text-center text-[13px] font-bold text-slate-700">Кубқа жиналатын жазбалар (11 түрінің төртеуі)</div>
      <div className="mt-2 flex flex-wrap items-end justify-center gap-x-5 gap-y-3">{GOOD.map((g) => <Net key={g.t} cells={g.cells} ok t={g.t} />)}</div>
      <div className="mt-3 text-center text-[13px] font-bold text-slate-700">Кубқа жиналмайтын жазбалар</div>
      <div className="mt-2 flex flex-wrap items-end justify-center gap-x-5 gap-y-3">{BAD.map((g) => <Net key={g.t} cells={g.cells} ok={false} t={g.t} />)}</div>
    </figure>
  )
}
