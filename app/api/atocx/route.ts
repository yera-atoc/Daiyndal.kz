import { NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { listGroups } from '@/lib/bilimTestStore'
import { atocxView } from '@/lib/atocx/server'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'

// AtoC English: оқушының профилі (деңгейі, ашық тест, қателермен жұмыс)
export async function GET() {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const name = (await listGroups()).find((g) => g.id === me.group_id)?.name
    return NextResponse.json(await atocxView(me, name), { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    await logServerError('atocx', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
