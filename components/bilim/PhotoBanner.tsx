'use client'

import { useEffect, useState } from 'react'

type P = { url: string; alt: string; name: string; userLink: string; home: string }

// Формулаға сай нақты фото (Unsplash). Табылмаса немесе кілт жоқ болса — ештеңе көрсетпейді.
export default function PhotoBanner({ n }: { n: number }) {
  const [p, setP] = useState<P | null>(null)
  useEffect(() => {
    let off = false
    fetch(`/api/photo?slot=${n}`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (!off && j?.url) setP(j) }).catch(() => {})
    return () => { off = true }
  }, [n])
  if (!p) return null
  const moving = n >= 11 && n <= 15
  const dir = n % 2 === 0 ? 'pb-kb-a' : 'pb-kb-b'
  return (
    <figure className="mt-3 overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200">
      <style>{`
        @keyframes pb-kb-a { from { transform: scale(1.02) translate(0,0) } to { transform: scale(1.18) translate(-3%,-2%) } }
        @keyframes pb-kb-b { from { transform: scale(1.18) translate(-3%,1%) } to { transform: scale(1.04) translate(2%,-1%) } }
        @keyframes pb-drive { 0% { transform: scale(1); opacity: 0 } 12% { opacity: 1 } 80% { opacity: 1 } 100% { transform: scale(1.7); opacity: 0 } }
        @keyframes pb-streak { from { transform: translateX(-60%) } to { transform: translateX(460%) } }
        @keyframes pb-sheen { from { transform: translateX(-120%) skewX(-18deg) } to { transform: translateX(420%) skewX(-18deg) } }
        .pb-img { animation-duration: 14s; animation-timing-function: ease-in-out; animation-iteration-count: infinite; animation-direction: alternate; will-change: transform }
        .pb-drive { animation: pb-drive 7s linear infinite; transform-origin: 50% 58%; will-change: transform, opacity }
        .pb-streak { animation: pb-streak linear infinite }
        .pb-sheen { animation: pb-sheen 6s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .pb-img, .pb-drive, .pb-streak, .pb-sheen { animation: none; opacity: 1 } }
      `}</style>
      <div className="relative h-44 w-full overflow-hidden sm:h-56">
        {moving ? (
          <>
            {/* «Алға жүру» әсері: камера жол ортасына қарай жақындайды, екі қабат кезек-кезек */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt={p.alt} loading="lazy" className="pb-drive absolute inset-0 h-full w-full object-cover" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="" aria-hidden loading="lazy" className="pb-drive absolute inset-0 h-full w-full object-cover" style={{ animationDelay: '-3.5s' }} />
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.url} alt={p.alt} loading="lazy" className="pb-img h-full w-full object-cover" style={{ animationName: dir }} />
        )}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="pb-sheen absolute inset-y-0 w-1/5 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          {moving && [18, 38, 58, 78].map((top, i) => (
            <div key={i} className="pb-streak absolute h-[2px] w-1/4 rounded-full bg-gradient-to-r from-transparent via-white/70 to-transparent" style={{ top: `${top}%`, animationDuration: `${1.6 + i * 0.5}s`, animationDelay: `${i * 0.4}s` }} />
          ))}
        </div>
      </div>
      <figcaption className="px-3 py-1.5 text-[11px] text-slate-500">
        Фото: <a href={p.userLink} target="_blank" rel="noopener noreferrer" className="underline">{p.name}</a> · <a href={p.home} target="_blank" rel="noopener noreferrer" className="underline">Unsplash</a>
      </figcaption>
    </figure>
  )
}
