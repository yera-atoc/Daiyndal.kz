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
  return (
    <figure className="mt-3 overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.url} alt={p.alt} loading="lazy" className="h-44 w-full object-cover sm:h-56" />
      <figcaption className="px-3 py-1.5 text-[11px] text-slate-500">
        Фото: <a href={p.userLink} target="_blank" rel="noopener noreferrer" className="underline">{p.name}</a> · <a href={p.home} target="_blank" rel="noopener noreferrer" className="underline">Unsplash</a>
      </figcaption>
    </figure>
  )
}
