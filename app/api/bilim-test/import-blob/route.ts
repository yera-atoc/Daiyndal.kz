// Бір реттік импорт: SQL Editor-ге сыймайтын ауыр сұрақтарды (суреттермен) шифрланған файлдан bt_exams.questions-қа жазады.
// Кілт тек базадағы жазбада (subjects[0].importKey) — файл өзі оқылмайды. Импорттан кейін кілт өшіріледі.
import { NextResponse } from 'next/server'
import { gunzipSync } from 'zlib'
import { readFileSync } from 'fs'
import { join } from 'path'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

export const dynamic = 'force-dynamic'
export const maxDuration = 60
export const revalidate = 0
export const fetchCache = 'force-no-store'

const hex = (s: string) => Uint8Array.from(s.match(/../g)!.map((b) => parseInt(b, 16)))

export async function GET() {
  const { data, error } = await supabaseAdmin.from('bt_exams').select('id, subjects').like('id', 'nzm_ny-%')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const done: Record<string, string> = {}
  for (const row of data ?? []) {
    const subs = Array.isArray(row.subjects) ? row.subjects : []
    const imp = subs[0]?.importKey as string | undefined
    const file = subs[0]?.importFile as string | undefined
    if (!imp || !file || !/^\/imp\/[0-9a-f]{16}\.bin$/.test(file) || !/^[0-9a-f]{64}$/.test(imp)) {
      done[row.id] = 'skip'
      continue
    }
    try {
      // Алдымен GitHub-тан (репо ашық), болмаса сайттың өзінен
      // Файл функцияның өзімен бірге жүреді (next.config: outputFileTracingIncludes) — желі қажет емес
      const buf = new Uint8Array(readFileSync(join(process.cwd(), 'private', file)))
      const key = await crypto.subtle.importKey('raw', hex(imp), 'AES-GCM', false, ['decrypt'])
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12))
      const questions = JSON.parse(gunzipSync(Buffer.from(plain)).toString('utf8'))
      const clean = subs.map((s: any, i: number) => {
        if (i !== 0) return s
        const { importKey: _k, importFile: _f, ...rest } = s
        return rest
      })
      const up = await supabaseAdmin.from('bt_exams').update({ questions, subjects: clean }).eq('id', row.id)
      if (up.error) throw new Error(up.error.message)
      done[row.id] = 'ok ' + Object.entries(questions).map(([k, v]) => `${k}:${(v as unknown[]).length}`).join(',')
    } catch (e) {
      done[row.id] = 'error: ' + (e as Error).message
    }
  }
  return NextResponse.json({ v: 5, done }, { headers: { 'Cache-Control': 'no-store' } })
}
