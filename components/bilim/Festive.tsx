'use client'

// Жаңа жылдық мереке: қар жауу, гирлянда және суретті құттықтау карточкасы (тілек + кеңес).
import { useEffect, useMemo, useState } from 'react'
import { daysToNewYear, isFestive, pickFestive } from '@/lib/festive'
import { dayKey } from '@/lib/daily'

const SNOW_KEY = 'bt_snow_off'

/** Бүкіл бетте баяу қар жауады; қозғалысты азайту қосылса — тоқтайды, түймемен өшіруге болады */
export function Snowfall() {
  const [off, setOff] = useState(true)
  useEffect(() => {
    let o = false
    try {
      o = localStorage.getItem(SNOW_KEY) === '1' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch {}
    setOff(o)
  }, [])
  const flakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: (i * 37 + 11) % 100,
        size: 4 + ((i * 7) % 6),
        dur: 9 + ((i * 5) % 9),
        delay: -((i * 13) % 14),
        drift: ((i * 17) % 40) - 20,
      })),
    [],
  )
  if (!isFestive()) return null
  return (
    <>
      {!off && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[5] overflow-hidden print:hidden">
          {flakes.map((f, i) => (
            <span
              key={i}
              className="absolute top-[-12px] rounded-full bg-white/90 shadow-[0_0_6px_rgba(147,197,253,.9)]"
              style={{ left: `${f.left}%`, width: f.size, height: f.size, animation: `btSnow ${f.dur}s linear ${f.delay}s infinite`, ['--dx' as any]: `${f.drift}px` }}
            />
          ))}
        </div>
      )}
      <button
        onClick={() => {
          const n = !off
          setOff(n)
          try {
            localStorage.setItem(SNOW_KEY, n ? '1' : '0')
          } catch {}
        }}
        aria-label={off ? 'Қарды қосу' : 'Қарды өшіру'}
        className="fixed bottom-3 left-3 z-[6] grid h-9 w-9 place-items-center rounded-full border border-sky-200 bg-white/90 text-base shadow print:hidden"
      >
        {off ? '❄️' : '⛄'}
      </button>
      <style>{'@keyframes btSnow{0%{transform:translate3d(0,-5vh,0)}100%{transform:translate3d(var(--dx),105vh,0)}}@keyframes btTwinkle{0%,100%{opacity:.35}50%{opacity:1}}@keyframes btBulb{0%,100%{opacity:1}50%{opacity:.35}}@keyframes btFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}'}</style>
    </>
  )
}

const BULBS = ['#fb7185', '#fbbf24', '#34d399', '#60a5fa', '#c084fc']

/** Кабинет тақырыбының астындағы жарқыраған гирлянда */
export function Garland() {
  if (!isFestive()) return null
  return (
    <div aria-hidden className="pointer-events-none relative h-3 overflow-hidden print:hidden">
      <svg viewBox="0 0 400 12" preserveAspectRatio="none" className="h-3 w-full">
        <path d="M0 2 Q25 11 50 2 T100 2 T150 2 T200 2 T250 2 T300 2 T350 2 T400 2" fill="none" stroke="#475569" strokeWidth="0.8" />
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={12 + i * 25} cy={i % 2 ? 6.5 : 6.5} r="2.2" fill={BULBS[i % 5]} style={{ animation: `btBulb ${1.4 + (i % 3) * 0.5}s ease-in-out ${i * 0.15}s infinite` }} />
        ))}
      </svg>
    </div>
  )
}

function Scene() {
  const stars = [[40, 24], [90, 52], [150, 18], [210, 44], [262, 16], [330, 38], [385, 20], [450, 50], [500, 14], [560, 36], [610, 22], [30, 80], [575, 76]]
  const tree = (x: number, s: number, c: string) => (
    <g transform={`translate(${x} ${200 - 70 * s}) scale(${s})`}>
      <path d="M0 70 L-26 70 L-8 44 L-20 44 L-4 22 L-14 22 L0 0 L14 22 L4 22 L20 44 L8 44 L26 70 Z" fill={c} />
      <rect x="-3" y="70" width="6" height="8" fill="#7c4a21" />
      {[[-6, 30, '#fb7185'], [7, 48, '#fbbf24'], [-12, 58, '#60a5fa'], [0, 14, '#fde047'], [13, 62, '#34d399']].map(([cx, cy, f], i) => (
        <circle key={i} cx={cx as number} cy={cy as number} r="2.6" fill={f as string} style={{ animation: `btBulb ${1.2 + i * 0.3}s ease-in-out ${i * 0.2}s infinite` }} />
      ))}
    </g>
  )
  return (
    <svg viewBox="0 0 640 220" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f1b4d" />
          <stop offset=".6" stopColor="#3b3a9b" />
          <stop offset="1" stopColor="#c0589f" />
        </linearGradient>
        <radialGradient id="fmoon" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="1" stopColor="#fde68a" />
        </radialGradient>
      </defs>
      <rect width="640" height="220" fill="url(#fsky)" />
      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 ? 1.4 : 2} fill="#fff" style={{ animation: `btTwinkle ${2 + (i % 4) * 0.6}s ease-in-out ${i * 0.25}s infinite` }} />
      ))}
      <circle cx="540" cy="52" r="26" fill="url(#fmoon)" />
      <circle cx="550" cy="46" r="26" fill="#3b3a9b" opacity=".35" />
      {/* таулар */}
      <path d="M-10 200 L110 92 L170 150 L260 70 L370 175 L450 110 L560 190 L660 130 L660 220 L-10 220 Z" fill="#26307a" />
      <path d="M260 70 L292 100 L276 96 L262 112 L248 96 L232 100 Z" fill="#e2e8f0" />
      <path d="M110 92 L132 112 L118 110 L108 124 L98 110 L88 112 Z" fill="#e2e8f0" />
      <path d="M450 110 L470 128 L458 126 L448 138 L438 126 L428 128 Z" fill="#e2e8f0" />
      <path d="M-10 198 Q120 170 250 192 T520 188 T660 196 L660 220 L-10 220 Z" fill="#f1f5f9" />
      {/* киіз үй */}
      <g transform="translate(58 150)">
        <path d="M0 40 L0 22 Q0 0 32 0 Q64 0 64 22 L64 40 Z" fill="#fef3c7" />
        <path d="M0 22 Q32 -6 64 22" fill="none" stroke="#d97706" strokeWidth="2" />
        <path d="M24 40 L24 22 Q32 14 40 22 L40 40 Z" fill="#f59e0b" style={{ animation: 'btBulb 2.6s ease-in-out infinite' }} />
      </g>
      {tree(150, 1, '#15803d')}
      {tree(190, 0.7, '#16a34a')}
      {tree(520, 1.05, '#15803d')}
      {tree(570, 0.75, '#16a34a')}
      {/* сыйлықтар */}
      <g transform="translate(360 168)" style={{ animation: 'btFloat 3s ease-in-out infinite' }}>
        <rect x="0" y="8" width="26" height="22" rx="3" fill="#ef4444" />
        <rect x="11" y="8" width="4" height="22" fill="#fde047" />
        <rect x="0" y="14" width="26" height="4" fill="#fde047" />
        <path d="M13 8 Q4 -2 8 6 M13 8 Q22 -2 18 6" stroke="#fde047" strokeWidth="2.4" fill="none" />
      </g>
      <g transform="translate(392 176)" style={{ animation: 'btFloat 3.6s ease-in-out .4s infinite' }}>
        <rect x="0" y="6" width="20" height="18" rx="3" fill="#3b82f6" />
        <rect x="8" y="6" width="4" height="18" fill="#fff" />
        <path d="M10 6 Q4 -1 7 5 M10 6 Q16 -1 13 5" stroke="#fff" strokeWidth="2" fill="none" />
      </g>
    </svg>
  )
}

/** Мереке карточкасы: сурет + оқушыға арнап жазылған тілек + күннің кеңесі */
export default function FestiveBanner({ name }: { name: string }) {
  const day = dayKey()
  const [shift, setShift] = useState(0)
  if (!isFestive(day)) return null
  const left = daysToNewYear(day)
  const first = (name || '').trim().split(/\s+/).slice(-1)[0] || ''
  const { wish, tip } = pickFestive(day, name, shift)
  const title = left > 0 ? `Жаңа жылға ${left} күн қалды! 🎄` : left === 0 ? 'Жаңа жыл құтты болсын! 🎆' : '2027 жыл басталды! 🎉'
  return (
    <section className="relative mb-5 overflow-hidden rounded-3xl border border-indigo-200 bg-[#1e1b4b] text-white shadow-lg">
      <div className="relative h-44 sm:h-52">
        <Scene />
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#0f1b4d]/80 to-transparent p-4 pb-8">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-200">Белес · мерекелік кабинет</div>
          <h2 className="mt-0.5 text-xl font-extrabold leading-tight drop-shadow sm:text-2xl">{title}</h2>
          {first && <p className="mt-0.5 text-sm text-indigo-100">Сәлем, {first}! Бүгін де бір қадам алға 💫</p>}
        </div>
      </div>
      <div className="grid gap-3 bg-gradient-to-b from-[#1e1b4b] to-[#312e81] p-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-200">🎁 Саған тілек</div>
          <p className="mt-1.5 text-[15px] font-medium leading-snug">{wish}</p>
        </div>
        <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-200">{tip.icon} Күннің кеңесі</div>
          <p className="mt-1.5 text-[15px] font-medium leading-snug">{tip.text}</p>
        </div>
        <button onClick={() => setShift((s) => s + 1)} className="rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold active:bg-white/25 sm:col-span-2">
          ✨ Тағы тілек пен кеңес
        </button>
      </div>
    </section>
  )
}
