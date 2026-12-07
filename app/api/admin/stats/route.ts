import { NextResponse } from 'next/server'
import { currentAdmin } from '@/lib/requireAdmin'
import { weeklyStats } from '@/lib/weeklyStats'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// GET — апталық статистика (тек толық әкімші)
export async function GET() {
  const admin = await currentAdmin()
  if (!admin || (admin.kind === 'teacher' && admin.office)) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  try {
    return NextResponse.json(await weeklyStats(), { headers: { 'Cache-Control': 'no-store' } })
  } catch (e: any) {
    await logServerError('admin/stats', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
