'use client'
// Белес — «тау шыңы» маскоты (түпнұсқа сурет). Күйлері: idle / listening / thinking / speaking.
export type MascotState = 'idle' | 'listening' | 'thinking' | 'speaking'

const GLOW: Record<MascotState, string> = {
  idle: 'rgba(148,163,184,.35)',
  listening: 'rgba(34,211,238,.75)',
  thinking: 'rgba(250,204,21,.6)',
  speaking: 'rgba(251,113,133,.75)',
}

export default function Mascot({ state, mouth = 0, size = 220 }: { state: MascotState; mouth?: number; size?: number }) {
  const open = state === 'speaking' ? 3 + Math.min(1, mouth) * 11 : state === 'listening' ? 2 : 0
  const bob = state === 'idle' ? 'bt-mascot-bob' : state === 'thinking' ? 'bt-mascot-think' : ''
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <div className="absolute inset-4 rounded-full blur-2xl transition-all duration-300" style={{ background: GLOW[state], transform: state === 'listening' ? 'scale(1.15)' : 'scale(1)' }} />
      <svg viewBox="0 0 200 200" width={size} height={size} className={`relative ${bob}`} role="img" aria-label="Белес маскоты">
        <ellipse cx="100" cy="184" rx="70" ry="8" fill="rgba(15,23,42,.12)" />
        {/* тау */}
        <path d="M18 176 L84 38 Q100 8 116 38 L182 176 Q184 184 174 184 L26 184 Q16 184 18 176 Z" fill="#334155" />
        <path d="M84 38 Q100 8 116 38 L128 64 Q114 52 100 66 Q86 52 72 64 Z" fill="#f8fafc" />
        <path d="M100 66 L106 80 L94 80 Z" fill="#f8fafc" />
        {/* беті */}
        <ellipse cx="100" cy="120" rx="52" ry="46" fill="#1e293b" />
        <ellipse cx="78" cy="112" rx="11" ry="13" fill="#fff" />
        <ellipse cx="122" cy="112" rx="11" ry="13" fill="#fff" />
        <circle cx={state === 'thinking' ? 82 : 79} cy={state === 'thinking' ? 107 : 114} r="6" fill="#0f172a" />
        <circle cx={state === 'thinking' ? 126 : 123} cy={state === 'thinking' ? 107 : 114} r="6" fill="#0f172a" />
        <circle cx="81" cy="111" r="2" fill="#fff" />
        <circle cx="125" cy="111" r="2" fill="#fff" />
        <ellipse cx="62" cy="134" rx="8" ry="5" fill="#fb7185" opacity=".55" />
        <ellipse cx="138" cy="134" rx="8" ry="5" fill="#fb7185" opacity=".55" />
        {/* ауыз */}
        {open > 0.5 ? (
          <ellipse cx="100" cy="143" rx={8 + open * 0.5} ry={open} fill="#7f1d1d" />
        ) : (
          <path d="M88 141 Q100 151 112 141" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" fill="none" />
        )}
        {/* ту */}
        <path d="M100 8 L100 -2" stroke="#22d3ee" strokeWidth="3" />
      </svg>
      <style>{`
        @keyframes btbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes btthink{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
        .bt-mascot-bob{animation:btbob 3.2s ease-in-out infinite}
        .bt-mascot-think{animation:btthink 1.2s ease-in-out infinite}
        @media (prefers-reduced-motion: reduce){.bt-mascot-bob,.bt-mascot-think{animation:none}}
      `}</style>
    </div>
  )
}
