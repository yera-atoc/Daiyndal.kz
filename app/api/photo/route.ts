import { NextResponse } from 'next/server'

// Формула нөміріне сай Unsplash фотосы (кілт тек серверде, құпия). Нәтиже 7 күнге кэштеледі.
const SLOTS: Record<string, string> = {
  '11': 'car driving on road',
  '12': 'highway cars traffic',
  '13': 'train railway',
  '14': 'boat river',
  '15': 'train bridge',
  '16': 'construction workers team',
  '22': 'wall clock',
  '40': 'tree lined road',
}

export const revalidate = 604800

export async function GET(req: Request) {
  const slot = new URL(req.url).searchParams.get('slot') ?? ''
  const query = SLOTS[slot]
  const key = process.env.UNSPLASH_ACCESS_KEY
  if (!query || !key) return NextResponse.json({ error: 'no-photo' }, { status: 404 })
  try {
    const headers = { Authorization: `Client-ID ${key}`, 'Accept-Version': 'v1' }
    const r = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape&content_filter=high`, { headers, next: { revalidate: 604800 } })
    if (!r.ok) return NextResponse.json({ error: 'unsplash' }, { status: 502 })
    const p = (await r.json()).results?.[0]
    if (!p) return NextResponse.json({ error: 'empty' }, { status: 404 })
    // Unsplash ережесі: фото көрсетілгенде download_location шақырылады
    if (p.links?.download_location) fetch(p.links.download_location, { headers, next: { revalidate: 604800 } }).catch(() => {})
    const utm = '?utm_source=daiyndal&utm_medium=referral'
    return NextResponse.json(
      { url: p.urls?.regular, alt: p.alt_description ?? '', name: p.user?.name ?? '', userLink: `${p.user?.links?.html}${utm}`, pageLink: `${p.links?.html}${utm}`, home: `https://unsplash.com/${utm}` },
      { headers: { 'Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=86400' } },
    )
  } catch {
    return NextResponse.json({ error: 'fail' }, { status: 502 })
  }
}
