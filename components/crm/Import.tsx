'use client'

import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ChevronDown, FileSpreadsheet, Plus, Trash2, Upload } from 'lucide-react'
import { BRAND, inputCls, selCls, btnDark, btnLine, type CGroup, type CStudent, type CTeacher } from './core'
import { candidates, confident } from '@/lib/studentMatch'
import { IMPORT_SEED, REMOVED_SEED_KEYS } from '@/lib/importSeed'
import { guessTeacher, validateGroup, type ImpGroup, type ImpLesson, type ImpStudent } from '@/lib/importPlan'
import type { SheetPayment, SheetResult } from '@/lib/sheetImport'

const DAYS = ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс']
const KEY = 'beles-import-draft-v1'
const SHEET_KEY = 'beles-import-sheet-v1'

// Мұғалімнің пәні: CRM-де жазылмаса — кестедегі әдеттегі пәні
const DEFAULT_SUBJECT: Record<string, string> = { Жолтай: 'Математика', Айдын: 'Математика', Ернар: 'Ағылшын тілі', Диана: 'Жаратылыстану', Асан: 'ҰБТ' }

type PayLink = { name: string; grade: number | null; id: string }
type SheetState = { file: string; warnings: string[]; payments: SheetPayment[]; manual?: Record<string, string>; payDone?: { added: number; skipped: number; fuzzy?: { name: string; to: string }[]; missing: string[]; ambiguous: string[]; cands?: Record<string, string[]> } }

/** Excel кестесінің талдауы → енгізу жобасы */
function fromSheet(r: SheetResult, teachers: CTeacher[]): Draft[] {
  return r.groups.map((g) => ({
    key: g.key,
    name: g.name,
    grade: g.grade,
    teacherId: guessTeacher(g.teacherHint || g.lessons[0]?.teacherHint || '', teachers),
    // Мұғалімі платформадан табылмаған сабақ басқа мұғалімге жазылып кетпеуі үшін алынбайды (ескерту шығады)
    lessons: g.lessons
      .map((l) => {
        const tid = guessTeacher(l.teacherHint, teachers)
        return { days: l.days, start: l.start, end: l.end, teacherId: tid, subject: teachers.find((t) => t.id === tid)?.subject || DEFAULT_SUBJECT[l.teacherHint] || '' }
      })
      .filter((l) => l.teacherId),
    students: g.students.map((st) => ({ name: st.name, parentName: st.parentName, parentPhone: st.parentPhone, note: st.note })),
  }))
}

type Draft = ImpGroup & { note?: string; open?: boolean }

function fromSeed(teachers: CTeacher[], only?: Set<string>): Draft[] {
  return IMPORT_SEED.filter((g) => !only || only.has(g.key)).map((g) => ({
    key: g.key,
    name: g.name,
    grade: g.grade,
    note: g.note,
    teacherId: guessTeacher(g.teacherHint, teachers),
    lessons: g.lessons.map((l) => ({ ...l, teacherId: '' })),
    students: g.students.map((s) => ({ name: s.name, parentName: '', parentPhone: '', note: s.note ?? '' })),
  }))
}

/** «Топ жетекшісі» жоқ: әр сабақты өз мұғалімі өткізеді. Ескі жобаларда сабақ мұғалімі бос болса — бұрынғы топ мұғалімі алынады;
 *  оқушының «негізгі мұғалімі» (CRM) — бірінші сабақтың мұғалімі. */
function withTeachers(g: Draft): Draft {
  const lessons = g.lessons.map((l) => ({ ...l, teacherId: l.teacherId || g.teacherId }))
  return { ...g, lessons, teacherId: lessons.find((l) => l.teacherId)?.teacherId ?? '' }
}

/** Журналдағы аттарды базадағы оқушылармен сәйкестендіру: сенімді болса — бірден байланыстырамыз, әйтпесе үміткерлерді ұсынамыз */
function autoMatch(g: Draft, students: CStudent[]): Draft {
  const used = new Set<string>()
  const first = g.students.map((s) => {
    if (s.id) {
      used.add(s.id)
      return s
    }
    const c = candidates(s.name, g.grade, students)
    return { ...s, cands: c.map((x) => x.id) }
  })
  // Топ бойынша бонус: сенімді табылғандардың CRM тобы
  const groupsOf = new Map<string, number>()
  for (const s of first) {
    const id = s.id ?? (s.cands?.length ? confident(candidates(s.name, g.grade, students)) : null)
    const gid = id ? students.find((x) => x.id === id)?.group_id : null
    if (gid) groupsOf.set(gid, (groupsOf.get(gid) ?? 0) + 1)
  }
  const hint = new Set(Array.from(groupsOf.keys()))
  const out = first.map((s) => {
    if (s.id) return s
    const c = candidates(s.name, g.grade, students, hint).filter((x) => !used.has(x.id))
    const id = confident(c)
    if (!id) return { ...s, cands: c.map((x) => x.id) }
    used.add(id)
    return link(s, students.find((x) => x.id === id)!, c.map((x) => x.id))
  })
  const best = Array.from(groupsOf.entries()).sort((a, b) => b[1] - a[1])[0]
  const linkedCount = out.filter((s) => s.id).length
  return { ...g, students: out, matched: true, crmGroupId: g.crmGroupId ?? (best && best[1] * 2 >= linkedCount && best[1] >= 2 ? best[0] : undefined) }
}

function link(s: ImpStudent, st: CStudent, cands?: string[]): ImpStudent {
  return {
    ...s,
    id: st.id,
    cands: cands ?? s.cands,
    src: s.src ?? s.name,
    name: st.full_name.replace(/[)\s]+$/, ''),
    parentName: s.parentName || st.parent_name || '',
    parentPhone: s.parentPhone || st.parent_phone || st.phone || '',
  }
}

export default function Import({ teachers, students, crmGroups, reload, flash }: { teachers: CTeacher[]; students: CStudent[]; crmGroups: CGroup[]; reload: () => Promise<void>; flash: (m: string) => void }) {
  const [groups, setGroups] = useState<Draft[] | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [sheet, setSheet] = useState<SheetState | null>(null)
  const [showWarn, setShowWarn] = useState(false)
  const [driveLink, setDriveLink] = useState('')

  useEffect(() => {
    try {
      setSheet(JSON.parse(localStorage.getItem(SHEET_KEY) ?? 'null'))
    } catch {}
  }, [])
  useEffect(() => {
    try {
      if (sheet) localStorage.setItem(SHEET_KEY, JSON.stringify(sheet))
      else localStorage.removeItem(SHEET_KEY)
    } catch {}
  }, [sheet])

  async function loadSheet(file: File | string) {
    if (groups && groups.some((g) => !done.includes(g.key)) && !confirm('Тізім Excel кестесімен ауыстырылады (енгізілмеген түзетулер өшеді). Жалғастырасыз ба?')) return
    setBusy('sheet')
    setError('')
    try {
      let r: Response
      if (typeof file === 'string') {
        r = await fetch('/api/admin/import/sheet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: file }) })
      } else {
        const fd = new FormData()
        fd.append('file', file)
        r = await fetch('/api/admin/import/sheet', { method: 'POST', body: fd })
      }
      const j = await r.json()
      if (!r.ok) throw new Error(j.error ?? 'Қате')
      setGroups(fromSheet(j as SheetResult, teachers))
      const lost = Array.from(new Set((j as SheetResult).groups.flatMap((g) => g.lessons.map((l) => l.teacherHint)).filter((h) => !guessTeacher(h, teachers))))
      const extra = lost.map((h) => `«${h}» деген мұғалім платформада табылмады — оның сабақтары енгізілмеді. «Мұғалімдер» бөлімінен қосып, файлды қайта жүктеңіз`)
      setSheet({ file: typeof file === 'string' ? 'Google Drive' : file.name, warnings: [...extra, ...(j.warnings ?? [])], payments: j.payments ?? [] })
      flash(`Кесте оқылды: ${j.groups.length} топ, ${j.groups.reduce((a: number, g: any) => a + g.students.length, 0)} оқушы, ${j.payments.length} төлем`)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  async function sendPayments() {
    if (!sheet) return
    setBusy('pay')
    setError('')
    try {
      // Топтарда базадағы оқушыға байланыстырылғандар (файлдағы аты → платформадағы оқушы) және қолмен таңдалғандар
      const links: PayLink[] = [
        ...(groups ?? []).flatMap((g) => g.students.filter((st) => st.id).map((st) => ({ name: st.src ?? st.name, grade: g.grade, id: st.id! }))),
        ...Object.entries(sheet.manual ?? {}).filter(([, id]) => id).map(([name, id]) => ({ name, grade: null, id })),
      ]
      const r = await fetch('/api/admin/import/payments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ payments: sheet.payments, links }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error ?? 'Қате')
      setSheet({ ...sheet, payDone: { added: j.added, skipped: j.skipped, fuzzy: j.fuzzy, missing: j.missing, ambiguous: j.ambiguous, cands: j.cands } })
      flash(`Төлемдер енгізілді: ${j.added} жаңа${j.skipped ? `, ${j.skipped} бұрын бар еді` : ''}`)
      await reload()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  // Жоба браузерде сақталады: беттен шығып кетсе де, түзетулер жоғалмайды
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
      if (saved?.groups) {
        // Жобада жоқ жаңа топтарды (кейін қосылған журналдар) соңына қосамыз, ауыстырылған ескілерін аламыз
        const doneKeys: string[] = saved.done ?? []
        const have = new Set((saved.groups as Draft[]).map((g) => g.key))
        // Excel кестесінен жүктелген болса, қағаз журнал тізімін қоспаймыз
        const fromXl = (saved.groups as Draft[]).some((g) => g.key.startsWith('xl-'))
        const added = fromXl ? [] : fromSeed(teachers, new Set(IMPORT_SEED.map((g) => g.key).filter((k) => !have.has(k))))
        // Мұғалімі таңдалмаған топтарға журналдағы аты бойынша қайта іздейміз (мысалы, «Айдын ағай»)
        const hints = new Map(IMPORT_SEED.map((g) => [g.key, g.teacherHint]))
        const kept = (saved.groups as Draft[])
          .filter((g) => !REMOVED_SEED_KEYS.includes(g.key) || doneKeys.includes(g.key))
          .map((g) => (g.teacherId || !hints.get(g.key) ? g : { ...g, teacherId: guessTeacher(hints.get(g.key)!, teachers), name: g.name.replace('(Айдос)', '(Айдын)') }))
        setGroups([...kept, ...added])
        setDone(doneKeys)
        return
      }
    } catch {}
    setGroups(fromSeed(teachers))
  }, [teachers])
  useEffect(() => {
    if (!groups) return
    try {
      localStorage.setItem(KEY, JSON.stringify({ groups, done }))
    } catch {}
  }, [groups, done])

  // Базадағы оқушылармен бір рет автоматты сәйкестендіру (қолмен таңдағандарға тимейді)
  useEffect(() => {
    if (!groups || !students.length || groups.every((g) => g.matched || done.includes(g.key))) return
    setGroups(groups.map((g) => (g.matched || done.includes(g.key) ? g : autoMatch(g, students))))
  }, [groups, students, done])

  const issues = useMemo(
    () =>
      (groups ?? []).map((g) => {
        const n = withTeachers(g)
        const errs = validateGroup(n)
        if (!n.lessons.length) errs.push('Сабақ қосылмаған')
        if (n.lessons.some((l) => !l.teacherId)) errs.push('Сабаққа мұғалім таңдалмаған')
        return Array.from(new Set(errs.map((e) => (e === 'Мұғалім таңдалмаған' ? 'Сабаққа мұғалім таңдалмаған' : e))))
      }),
    [groups]
  )

  if (!groups) return null

  const set = (i: number, patch: Partial<Draft>) => setGroups(groups.map((g, j) => (j === i ? { ...g, ...patch } : g)))
  const setStudent = (i: number, k: number, patch: Partial<ImpStudent>) => set(i, { students: groups[i].students.map((s, j) => (j === k ? { ...s, ...patch } : s)) })
  const setLesson = (i: number, k: number, patch: Partial<ImpLesson>) => set(i, { lessons: groups[i].lessons.map((l, j) => (j === k ? { ...l, ...patch } : l)) })

  async function send(list: Draft[]) {
    setBusy(list.length === 1 ? list[0].key : 'all')
    setError('')
    try {
      const r = await fetch('/api/admin/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ groups: list.map(withTeachers) }) })
      const j = await r.json()
      if (j.done?.length) setDone((d) => Array.from(new Set([...d, ...j.done])))
      if (!r.ok) throw new Error(j.error ?? 'Қате')
      const c = j.counts
      flash(`Енгізілді: ${c.students} жаңа оқушы, ${c.groups} топ, ${c.classes} журнал тобы, ${c.slots} сабақ кестеге`)
      await reload()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  const ready = groups.filter((g, i) => !done.includes(g.key) && issues[i].length === 0)
  const totalStudents = groups.reduce((a, g) => a + g.students.length, 0)
  const unsure = groups.reduce((a, g) => a + g.students.filter((s) => !s.id && s.name.includes('?')).length, 0)
  const linked = groups.reduce((a, g) => a + g.students.filter((s) => s.id).length, 0)
  const byId = new Map(students.map((s) => [s.id, s]))
  const gName = (id: string | null) => crmGroups.find((g) => g.id === id)?.name ?? 'топсыз'

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: BRAND.line }}>
        <p>
          {sheet ? <>«{sheet.file}» кестесінен</> : 'Қағаз журналдардан'} <b>{groups.length} топ</b>, <b>{totalStudents} оқушы</b> көшірілді.
          {linked > 0 && <> Оның <b style={{ color: '#15803D' }}>{linked}-і базадағы бар оқушылармен</b> байланыстырылды (жасыл) — аты-жөні мен телефоны базадан алынды, жаңа оқушы ашылмайды.</>}
          {unsure > 0 && <> Сәйкесі табылмаған, нақты оқылмаған <b style={{ color: '#B45309' }}>{unsure} атты</b> (сары) тексеріңіз: ұсынылғандардан таңдаңыз не түзетіңіз.</>}
        </p>
        <p className="mt-1" style={{ color: BRAND.muted }}>
          Әр топқа мұғалімді таңдаңыз, ата-ананың WhatsApp нөмірін жазыңыз (кейін де қосуға болады) да, «Енгізу» басыңыз. Қайта басса, екі есе жазылмайды.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <label className={`${btnLine} cursor-pointer`} style={{ borderColor: BRAND.line }}>
            <FileSpreadsheet size={15} className="mr-1.5 inline" />
            {busy === 'sheet' ? 'Оқылуда…' : 'Excel кестесінен жүктеу'}
            <input
              type="file"
              accept=".xlsx"
              className="hidden"
              disabled={!!busy}
              onChange={(e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (f) loadSheet(f)
              }}
            />
          </label>
          <button disabled={!ready.length || !!busy} onClick={() => send(ready)} className={btnDark} style={{ background: BRAND.ink }}>
            <Upload size={15} className="mr-1.5 inline" />
            Дайын топтарды енгізу ({ready.length})
          </button>
          <button
            onClick={() =>
              setGroups([...groups, { key: `new-${Date.now()}`, name: 'Жаңа топ', grade: null, teacherId: '', open: true, lessons: [{ days: [], start: '', end: '', subject: '', teacherId: '' }], students: [{ name: '', parentName: '', parentPhone: '', note: '' }] }])
            }
            className={btnLine}
            style={{ borderColor: BRAND.line }}
          >
            <Plus size={15} className="mr-1 inline" /> Жаңа топ
          </button>
          <button
            onClick={() => {
              if (confirm('Барлық түзетулер өшіп, журналдағы бастапқы тізім қайта жүктеледі. Жалғастырасыз ба?')) {
                setGroups(fromSeed(teachers))
                setDone([])
                setSheet(null)
              }
            }}
            className={btnLine}
            style={{ borderColor: BRAND.line, color: BRAND.muted }}
          >
            Бастапқы тізімге қайтару
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <input value={driveLink} onChange={(e) => setDriveLink(e.target.value)} placeholder="не Google Drive сілтемесін қойыңыз" className={inputCls} style={{ borderColor: BRAND.line }} />
          <button disabled={!driveLink.trim() || !!busy} onClick={() => loadSheet(driveLink.trim())} className={btnLine} style={{ borderColor: BRAND.line }}>
            {busy === 'sheet' ? 'Оқылуда…' : 'Жүктеу'}
          </button>
        </div>
        {error && <p className="mt-3 rounded-lg p-2 text-sm" style={{ background: '#FEF2F2', color: BRAND.red }}>{error}</p>}
      </div>

      {sheet && sheet.warnings.length > 0 && (
        <div className="rounded-2xl border p-4 text-sm" style={{ borderColor: '#FCD34D', background: '#FFFBEB' }}>
          <button onClick={() => setShowWarn(!showWarn)} className="flex w-full items-center justify-between text-left font-semibold" style={{ color: '#92400E' }}>
            Кестеде нақтылау керек {sheet.warnings.length} жер бар
            <ChevronDown size={16} className={showWarn ? 'rotate-180' : ''} />
          </button>
          <p className="mt-1 text-xs" style={{ color: '#92400E' }}>Қай топқа жататыны анық емес сабақ уақыттары енгізілмейді — оларды тиісті топтың «Сабақтар» бөліміне қолмен қосыңыз не «Кесте» бөлімінен кейін қосыңыз.</p>
          {showWarn && <ul className="mt-2 list-disc space-y-1 pl-5 text-xs" style={{ color: '#78350F' }}>{sheet.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
        </div>
      )}

      {sheet && sheet.payments.length > 0 && (
        <div className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: BRAND.line }}>
          <div className="font-semibold">Төлемдер: {sheet.payments.length} жазба · {sheet.payments.reduce((a, p) => a + p.amount, 0).toLocaleString('ru-RU')} ₸</div>
          <p className="mt-1 text-xs" style={{ color: BRAND.muted }}>
            «толық төлемдер» бетінен. Оқушы платформадағы аты бойынша табылады (аты өзгертілген болса — ұқсастығы бойынша), сондықтан алдымен топтарды енгізіңіз. Күні жазылмаған төлем айдың 1-күнімен жазылады. Қайта басса, екі рет жазылмайды.
          </p>
          {sheet.payDone && (
            <div className="mt-2 space-y-1 text-xs">
              <p style={{ color: '#15803D' }}>Енгізілді: {sheet.payDone.added}{sheet.payDone.skipped ? ` · бұрын бар еді: ${sheet.payDone.skipped}` : ''}</p>
              {(sheet.payDone.fuzzy?.length ?? 0) > 0 && (
                <details>
                  <summary className="cursor-pointer" style={{ color: BRAND.muted }}>Платформадағы атымен сәйкестендірілді: {sheet.payDone.fuzzy!.length}</summary>
                  <ul className="mt-1 list-disc pl-5" style={{ color: BRAND.muted }}>{sheet.payDone.fuzzy!.map((f) => <li key={f.name}>{f.name} → {f.to}</li>)}</ul>
                </details>
              )}
              {[...sheet.payDone.missing, ...sheet.payDone.ambiguous].length > 0 && (
                <div className="rounded-lg border p-2" style={{ borderColor: '#FCD34D', background: '#FFFBEB' }}>
                  <p className="font-semibold" style={{ color: '#B45309' }}>Табылмады не аттас — платформадағы оқушыны таңдап, қайта басыңыз:</p>
                  {[...sheet.payDone.missing, ...sheet.payDone.ambiguous].map((n) => {
                    const ids = sheet.payDone!.cands?.[n] ?? []
                    const opts = ids.length ? ids.map((id) => students.find((x) => x.id === id)).filter(Boolean) : students
                    return (
                      <label key={n} className="mt-1 grid grid-cols-[1fr_1.4fr] items-center gap-2">
                        <span className="truncate">{n}</span>
                        <select value={sheet.manual?.[n] ?? ''} onChange={(e) => setSheet({ ...sheet, manual: { ...(sheet.manual ?? {}), [n]: e.target.value } })} className={`${selCls} text-xs`} style={{ borderColor: BRAND.line }}>
                          <option value="">— өткізіп жіберу —</option>
                          {opts.map((st) => <option key={st!.id} value={st!.id}>{st!.full_name}{st!.grade ? ` · ${st!.grade}-сын.` : ''}</option>)}
                        </select>
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          )}
          <button disabled={!!busy} onClick={sendPayments} className={`${btnDark} mt-3`} style={{ background: BRAND.ink }}>
            {busy === 'pay' ? 'Енгізілуде…' : sheet.payDone ? 'Төлемдерді қайта тексеріп енгізу' : `Төлемдерді енгізу (${sheet.payments.length})`}
          </button>
        </div>
      )}

      {groups.map((g, i) => {
        const isDone = done.includes(g.key)
        const errs = issues[i]
        return (
          <section key={g.key} className="overflow-hidden rounded-2xl border bg-white" style={{ borderColor: isDone ? '#86EFAC' : BRAND.line }}>
            <button onClick={() => set(i, { open: !g.open })} className="flex w-full items-center gap-3 px-4 py-3 text-left">
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{g.name || 'Атауы жоқ'}</div>
                <div className="truncate text-xs" style={{ color: BRAND.muted }}>
                  {g.students.length} оқушы · {Array.from(new Set(withTeachers(g).lessons.map((l) => teachers.find((t) => t.id === l.teacherId)?.name ?? '?'))).join(', ') || 'мұғалім таңдалмаған'} · {g.lessons.map((l) => `${l.days.map((d) => DAYS[d - 1]).join('/')} ${l.start || '—'}`).join(', ')}
                </div>
              </div>
              {isDone ? (
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600"><CheckCircle2 size={15} /> Енгізілді</span>
              ) : errs.length ? (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">{errs.length} мәселе</span>
              ) : (
                <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-700">Дайын</span>
              )}
              <ChevronDown size={18} className={`shrink-0 transition ${g.open ? 'rotate-180' : ''}`} style={{ color: BRAND.muted }} />
            </button>

            {g.open && (
              <div className="space-y-4 border-t px-4 py-4" style={{ borderColor: BRAND.line }}>
                {g.note && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{g.note}</p>}
                <div className="grid gap-3 sm:grid-cols-[1fr_90px_1fr]">
                  <label className="text-xs" style={{ color: BRAND.muted }}>
                    Топ атауы
                    <input value={g.name} onChange={(e) => set(i, { name: e.target.value })} className={`${inputCls} mt-1`} style={{ borderColor: BRAND.line }} />
                  </label>
                  <label className="text-xs" style={{ color: BRAND.muted }}>
                    Сынып
                    <input type="number" min={1} max={11} value={g.grade ?? ''} onChange={(e) => set(i, { grade: e.target.value ? Number(e.target.value) : null })} className={`${inputCls} mt-1`} style={{ borderColor: BRAND.line }} />
                  </label>
                </div>
                <label className="block text-xs" style={{ color: BRAND.muted }}>
                  CRM тобы (оқушылар тізіміндегі топ)
                  <select value={g.crmGroupId ?? ''} onChange={(e) => set(i, { crmGroupId: e.target.value || undefined })} className={`${selCls} mt-1 w-full`} style={{ borderColor: BRAND.line }}>
                    <option value="">Жаңа топ ашу: «{g.name}»</option>
                    {crmGroups.map((cg) => <option key={cg.id} value={cg.id}>{cg.name}</option>)}
                  </select>
                </label>

                {/* Сабақтар */}
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: BRAND.muted }}>Сабақ кестесі</div>
                  <div className="space-y-2">
                    {g.lessons.map((l, k) => (
                      <div key={k} className="flex flex-wrap items-center gap-2 rounded-xl border p-2" style={{ borderColor: BRAND.line }}>
                        <input value={l.subject} onChange={(e) => setLesson(i, k, { subject: e.target.value })} placeholder="Пән" className={inputCls} style={{ borderColor: BRAND.line, width: 170 }} />
                        <div className="flex gap-1">
                          {DAYS.slice(0, 6).map((d, n) => {
                            const on = l.days.includes(n + 1)
                            return (
                              <button key={d} onClick={() => setLesson(i, k, { days: on ? l.days.filter((x) => x !== n + 1) : [...l.days, n + 1].sort() })} className="h-8 w-8 rounded-lg text-xs font-semibold" style={{ background: on ? BRAND.ink : '#F1F3F7', color: on ? '#fff' : BRAND.muted }}>
                                {d}
                              </button>
                            )
                          })}
                        </div>
                        <input type="time" value={l.start} onChange={(e) => setLesson(i, k, { start: e.target.value })} className={inputCls} style={{ borderColor: l.start ? BRAND.line : '#FCD34D', width: 112 }} />
                        <span style={{ color: BRAND.muted }}>–</span>
                        <input type="time" value={l.end} onChange={(e) => setLesson(i, k, { end: e.target.value })} className={inputCls} style={{ borderColor: l.end ? BRAND.line : '#FCD34D', width: 112 }} />
                        <select value={l.teacherId} onChange={(e) => setLesson(i, k, { teacherId: e.target.value })} className={selCls} style={{ borderColor: BRAND.line }}>
                          <option value="">— мұғалім —</option>
                          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                        <button onClick={() => set(i, { lessons: g.lessons.filter((_, j) => j !== k) })} aria-label="Сабақты өшіру" className="p-1.5" style={{ color: BRAND.muted }}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => set(i, { lessons: [...g.lessons, { days: [], start: '', end: '', subject: '', teacherId: '' }] })} className="mt-2 text-sm font-semibold" style={{ color: BRAND.blue }}>
                    + Сабақ қосу
                  </button>
                  <p className="mt-1 text-xs" style={{ color: BRAND.muted }}>Уақыты бос сабақ журналға қосылады, бірақ кестеге түспейді.</p>
                </div>

                {/* Оқушылар */}
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: BRAND.muted }}>Оқушылар және ата-аналары</div>
                  <div className="space-y-2">
                    {g.students.map((s, k) => (
                      <div key={k} className="grid grid-cols-[24px_1fr_auto] items-center gap-2 sm:grid-cols-[24px_1.3fr_1fr_1fr_1fr_auto]">
                        <span className="text-right text-xs tabular-nums" style={{ color: BRAND.muted }}>{k + 1}</span>
                        <div className="min-w-0">
                          {s.id ? (
                            <div className="rounded-lg border px-3 py-2 text-sm" style={{ borderColor: '#86EFAC', background: '#F0FDF4' }}>
                              <div className="font-semibold">✓ {s.name}</div>
                              <div className="text-xs" style={{ color: BRAND.muted }}>Базада бар · {gName(byId.get(s.id)?.group_id ?? null)}{byId.get(s.id)?.grade ? ` · ${byId.get(s.id)!.grade}-сынып` : ''}</div>
                              {s.src && s.src.trim() !== s.name.trim() && <div className="text-xs" style={{ color: BRAND.muted }}>Файлда: «{s.src}» · платформадағы аты сақталады</div>}
                            </div>
                          ) : (
                            <input value={s.name} onChange={(e) => setStudent(i, k, { name: e.target.value })} placeholder="Аты-жөні" className={inputCls} style={{ borderColor: s.name.includes('?') ? '#F59E0B' : BRAND.line, background: s.name.includes('?') ? '#FFFBEB' : undefined }} />
                          )}
                          {(s.cands?.length || s.id) && (
                            <select
                              value={s.id ?? ''}
                              onChange={(e) => {
                                const st = byId.get(e.target.value)
                                setStudent(i, k, st ? link(s, st) : { id: undefined, name: s.src ?? s.name, src: undefined })
                              }}
                              className={`${selCls} mt-1 w-full text-xs`}
                              style={{ borderColor: BRAND.line }}
                            >
                              <option value="">{s.id ? 'Байланысты алу (жаңа оқушы)' : `Базадан таңдау (${s.cands?.length ?? 0} ұқсас)…`}</option>
                              {Array.from(new Set([...(s.id ? [s.id] : []), ...(s.cands ?? [])])).map((id) => byId.get(id)).filter(Boolean).map((st) => (
                                <option key={st!.id} value={st!.id}>{st!.full_name} · {gName(st!.group_id)}{st!.grade ? ` · ${st!.grade}-сын.` : ''}</option>
                              ))}
                            </select>
                          )}
                        </div>
                        <button onClick={() => set(i, { students: g.students.filter((_, j) => j !== k) })} aria-label="Оқушыны өшіру" className="p-1.5 sm:order-last" style={{ color: BRAND.muted }}>
                          <Trash2 size={15} />
                        </button>
                        <input value={s.parentName} onChange={(e) => setStudent(i, k, { parentName: e.target.value })} placeholder="Ата-анасы" className={`${inputCls} col-span-2 col-start-2 sm:col-span-1 sm:col-start-auto`} style={{ borderColor: BRAND.line }} />
                        <input value={s.parentPhone} onChange={(e) => setStudent(i, k, { parentPhone: e.target.value })} inputMode="tel" placeholder="WhatsApp: 8 7XX…" className={`${inputCls} col-span-2 col-start-2 sm:col-span-1 sm:col-start-auto`} style={{ borderColor: BRAND.line }} />
                        <input value={s.note} onChange={(e) => setStudent(i, k, { note: e.target.value })} placeholder="Ескерту (тек математика…)" className={`${inputCls} col-span-2 col-start-2 sm:col-span-1 sm:col-start-auto`} style={{ borderColor: BRAND.line }} />
                      </div>
                    ))}
                  </div>
                  <button onClick={() => set(i, { students: [...g.students, { name: '', parentName: '', parentPhone: '', note: '' }] })} className="mt-2 text-sm font-semibold" style={{ color: BRAND.blue }}>
                    + Оқушы қосу
                  </button>
                </div>

                {errs.length > 0 && (
                  <ul className="list-disc rounded-lg bg-amber-50 py-2 pl-8 pr-3 text-xs text-amber-800">
                    {errs.map((e) => <li key={e}>{e}</li>)}
                  </ul>
                )}
                <div className="flex flex-wrap gap-2">
                  <button disabled={errs.length > 0 || !!busy} onClick={() => send([g])} className={btnDark} style={{ background: BRAND.ink }}>
                    {busy === g.key ? 'Енгізілуде…' : isDone ? 'Қайта енгізу (жаңартулар)' : 'Осы топты енгізу'}
                  </button>
                  <button
                    onClick={() => confirm(`«${g.name}» тобын тізімнен алып тастау керек пе? (Платформадағы деректерге тимейді)`) && setGroups(groups.filter((_, j) => j !== i))}
                    className={btnLine}
                    style={{ borderColor: BRAND.line, color: BRAND.muted }}
                  >
                    Тізімнен алу
                  </button>
                </div>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
