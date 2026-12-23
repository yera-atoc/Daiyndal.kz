import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/requireAdmin'
import { listGroups } from '@/lib/bilimTestStore'
import { atocxEnabled, groupReport } from '@/lib/atocx/server'

export const dynamic = 'force-dynamic'

// Мұғалімге: AtoC English — топ оқушыларының деңгейі, әлсіз тақырыптары, қателермен жұмысы
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 403 })
  const groups = (await listGroups()).filter((g) => atocxEnabled(g.id, g.name)).map((g) => ({ id: g.id, name: g.name }))
  const group = req.nextUrl.searchParams.get('group')
  if (!group) return NextResponse.json({ groups })
  if (!groups.some((g) => g.id === group)) return NextResponse.json({ error: 'Топ табылмады' }, { status: 404 })
  return NextResponse.json({ groups, students: await groupReport(group) }, { headers: { 'Cache-Control': 'no-store' } })
}
