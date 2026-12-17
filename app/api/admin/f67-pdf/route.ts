import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'
import { ADMIN_COOKIE_NAME } from '@/lib/adminAuth'
import { verifyAdmin } from '@/lib/adminSession'

export const runtime = 'nodejs'

// 67 формула PDF — тек әкімші жүктей алады (файл репода private/ ішінде)
export async function GET(req: NextRequest) {
  const adm = await verifyAdmin(req.cookies.get(ADMIN_COOKIE_NAME)?.value)
  if (!adm) return NextResponse.json({ error: 'Рұқсат жоқ' }, { status: 401 })
  const buf = await readFile(path.join(process.cwd(), 'private', 'f67.pdf'))
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Matematika_67_formula_2026-2027.pdf"',
      'Cache-Control': 'private, no-store',
    },
  })
}
