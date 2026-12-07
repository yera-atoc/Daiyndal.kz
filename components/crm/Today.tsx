'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { parentText } from '@/lib/lesson'
import { waPhone } from '@/lib/payments'
import { BRAND, dmy, tg } from './core'
import Today from '@/components/lesson/Today'
import GroupGrid from '@/components/lesson/GroupGrid'
import HelpList from '@/components/lesson/HelpList'
import { Sheet, lessonPost } from '@/components/lesson/ui'

type Lesson = { classId: string; name: string; teacher: string; teacherId: string; phone: string | null; time: string | null; students: number; marked: number; done: boolean; topic: string | null }
type Debt = { id: string; name: string; group: string | null; phone: string | null; amount: number | null; deadline: string | null; days: number }
type Watch = { id: string; name: string; phone: string | null; absStreak: number; hwStreak: number; att: number | null; hw: number | null }
type Pay = { id: string; name: string; amount: number | null; date: string; note: string | null; byTeacher: boolean }
type Stats = { students: number; groups: number; teachers: number; att: number | null; hw: number | null; lessonsWeek: number; perfect: number }
type Data = { today: string; stats?: Stats; lessons: Lesson[]; debts: Debt[]; soon: number; watch: Watch[]; payments: Pay[]; paidToday: number; leads: number; schedule?: { missingToday: number; create: number; update: number }; btLink?: { link: number; create: number; newGroups: number; ambiguous: string[]; error?: string } | null; ktp?: { without: number; matched: number; error?: string } | null }

const wa = (phone: string | null, text: string) => {
  const p = waPhone(phone)
  return p ? `https://wa.me/${p}?text=${encodeURIComponent(text)}` : null
}

// Күннің сөзі: күн сайын біреуі (барлығы — мақал-мәтелдер мен ұлы ойшылдардың сөздері)
const QUOTES: [string, string][] = [
  ['Ұстазы жақсының ұстамы жақсы.', 'Қазақ мақалы'],
  ['Білім — таусылмас қазына.', 'Қазақ мақалы'],
  ['Еңбек етсең ерінбей, тояды қарның тіленбей.', 'Абай'],
  ['Ғылым таппай мақтанба.', 'Абай'],
  ['Талап, еңбек, терең ой, қанағат, рақым — ойлап қой.', 'Абай'],
  ['Оқу — инемен құдық қазғандай.', 'Қазақ мақалы'],
  ['Бала — болашақтың айнасы.', 'Қазақ мақалы'],
  ['Кел, балалар, оқылық!', 'Ыбырай Алтынсарин'],
  ['Бірлік бар жерде — тірлік бар.', 'Қазақ мақалы'],
  ['Өнер алды — қызыл тіл.', 'Қазақ мақалы'],
  ['Жақсы ұстаз — шәкіртінің екінші ата-анасы.', 'Халық даналығы'],
  ['Тамшыдан тама берсе, тас тесіледі.', 'Қазақ мақалы'],
  ['Бүгінгі ісіңді ертеңге қалдырма.', 'Қазақ мақалы'],
  ['Сабыр түбі — сары алтын.', 'Қазақ мақалы'],
  ['Учитель, воспитай ученика, чтобы было у кого учиться.', 'Народная мудрость'],
  ['Повторение — мать учения.', 'Пословица'],
  ['Терпение и труд всё перетрут.', 'Пословица'],
  ['Не ошибается тот, кто ничего не делает.', 'Пословица'],
  ['Ученье — свет, а неученье — тьма.', 'Пословица'],
  ['Каждый урок сегодня — это чей-то успех завтра.', 'Beles'],
  ['Сіздің әр сабағыңыз — бір баланың болашағына салынған кірпіш.', 'Beles'],
  ['Кішкентай қадамдар күн сайын — үлкен нәтиже.', 'Beles'],
]
const quoteOf = (iso: string) => QUOTES[Math.abs(iso.split('-').reduce((a, x) => a * 31 + Number(x), 7)) % QUOTES.length]

/** Әкімшінің басты беті: тек назар керек нәрселер, әрқайсысына бір батырма */
export default function AdminToday({ go }: { go: (view: string) => void }) {
  const [d, setD] = useState<Data | null>(null)
  const [err, setErr] = useState('')
  const [pay, setPay] = useState<Debt | null>(null)
  const [lessonsOpen, setLessonsOpen] = useState(false)
  const [gridOpen, setGridOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [syncing, setSyncing] = useState(false)
  const flash = (m: string) => {
    setToast(m)
    setTimeout(() => setToast(''), 3500)
  }
  const [ktpBusy, setKtpBusy] = useState(false)
  const ktpRun = async () => {
    setKtpBusy(true)
    try {
      const r = await lessonPost('/api/admin/today', { action: 'ktpAll' })
      flash(`${r.done} топқа үлгі КТП қойылды`)
      load()
    } catch (e: any) {
      flash(e.message)
    } finally {
      setKtpBusy(false)
    }
  }
  const [btBusy, setBtBusy] = useState(false)
  const btSync = async () => {
    setBtBusy(true)
    try {
      const r = await lessonPost('/api/admin/today', { action: 'btToCrm' })
      flash(`CRM-ге қосылды: ${r.create} жаңа оқушы${r.link ? `, ${r.link} бұрынғы жазбаға байланды` : ''}${r.newGroups ? `, ${r.newGroups} топ` : ''}`)
      load()
    } catch (e: any) {
      flash(e.message)
    } finally {
      setBtBusy(false)
    }
  }
  const sync = async () => {
    setSyncing(true)
    try {
      const r = await lessonPost('/api/admin/today', { action: 'syncSchedule' })
      flash(`Журналға қосылды: ${r.create} жаңа топ${r.update ? `, ${r.update} топқа күн` : ''}${r.students ? `, ${r.students} оқушы` : ''}`)
      load()
    } catch (e: any) {
      flash(e.message)
    } finally {
      setSyncing(false)
    }
  }

  const load = useCallback(async () => {
    setErr('')
    const r = await fetch('/api/admin/today', { cache: 'no-store' })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) return setErr(j.error || 'Жүктелмеді')
    setD(j)
  }, [])
  useEffect(() => {
    load()
  }, [load])

  if (helpOpen)
    return (
      <div className="-mt-6">
        <HelpList admin onBack={() => setHelpOpen(false)} />
      </div>
    )
  if (gridOpen)
    return (
      <div className="-mt-6">
        <GroupGrid classId={null} onBack={() => setGridOpen(false)} />
      </div>
    )
  if (lessonsOpen)
    return (
      <div className="-mt-6">
        <Today admin onExit={() => { setLessonsOpen(false); load() }} />
      </div>
    )
  if (err) return <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{err}</p>
  if (!d) return <p className="py-16 text-center text-sm" style={{ color: BRAND.muted }}>Жүктелуде…</p>

  const notDone = d.lessons.filter((l) => !l.done)
  const sch = d.schedule
  const needSync = !!sch && (sch.create > 0 || sch.update > 0)
  const allGood = !notDone.length && !d.watch.length && !needSync

  return (
    <div className="space-y-5">
      <Greeting today={d.today} />

      {/* Жағымды сандар — әрқайсысы өз бөліміне апарады */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Tile label="Бүгінгі сабақ" value={`${d.lessons.length - notDone.length}/${d.lessons.length}`} hint="журнал толтырылды" tone={notDone.length ? 'warn' : 'ok'} onClick={() => setLessonsOpen(true)} />
        <Tile label="Оқушыларымыз" value={String(d.stats?.students ?? '—')} hint={`${d.stats?.groups ?? 0} топ · ${d.stats?.teachers ?? 0} мұғалім`} tone="good" onClick={() => go('students')} />
        <Tile label="Қатысу · 4 апта" value={d.stats?.att != null ? `${d.stats.att}%` : '—'} hint={d.stats?.perfect ? `${d.stats.perfect} оқушы бірде-бір сабақ жібермеді` : 'сабаққа келу деңгейі'} tone="good" onClick={() => setGridOpen(true)} />
        <Tile label="Үй тапсырмасы" value={d.stats?.hw != null ? `${d.stats.hw}%` : '—'} hint={d.stats?.lessonsWeek ? `осы аптада ${d.stats.lessonsWeek} сабақ өтті` : 'орындалу деңгейі'} tone="good" onClick={() => setGridOpen(true)} />
      </div>
      {d.leads > 0 && (
        <button onClick={() => go('leads')} className="flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm" style={{ borderColor: '#FDE68A', background: '#FFFBEB' }}>
          <span><b>🎉 Сайттан {d.leads} жаңа өтінім</b> — жаңа оқушылар бізге келгісі келеді</span>
          <span className="font-semibold" style={{ color: '#B45309' }}>Ашу →</span>
        </button>
      )}

      {allGood && <div className="rounded-2xl bg-emerald-50 p-5 text-center text-sm font-semibold text-emerald-800">Бәрі тәртіпте — бүгін назар аударатын ештеңе жоқ ✓</div>}

      {d.btLink && !d.btLink.error && (d.btLink.create > 0 || d.btLink.link > 0) && (
        <section className="rounded-2xl border p-4" style={{ borderColor: '#BBF7D0', background: '#F0FDF4' }}>
          <h2 className="text-[15px] font-semibold">Білім тексеруде {d.btLink.create + d.btLink.link} оқушы CRM-мен байланбаған</h2>
          <p className="mt-1 text-sm" style={{ color: BRAND.muted }}>
            {d.btLink.create > 0 && `${d.btLink.create} жаңа оқушы қосылады${d.btLink.newGroups ? ` (${d.btLink.newGroups} жаңа топ)` : ''}. `}
            {d.btLink.link > 0 && `${d.btLink.link} оқушы CRM-дегі аттасымен байланады (қайталанбайды). `}
            Тест нәтижелері өзгермейді. Телефон мен төлемді кейін «Оқушылар» бетінде толтырасыз — жаңаларының ескертпесінде «Білім тексеруден қосылды» деп тұрады.
          </p>
          {d.btLink.ambiguous.length > 0 && <p className="mt-1 text-xs" style={{ color: '#B45309' }}>Аттас бірнеше оқушы бар, қолмен тексеріңіз: {d.btLink.ambiguous.join(', ')}</p>}
          <button onClick={btSync} disabled={btBusy} className="mt-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60" style={{ background: '#15803D' }}>
            {btBusy ? 'Қосылуда…' : 'CRM-ге қосу'}
          </button>
        </section>
      )}

      {d.ktp && !d.ktp.error && d.ktp.matched > 0 && (
        <section className="rounded-2xl border p-4" style={{ borderColor: '#DDD6FE', background: '#F5F3FF' }}>
          <h2 className="text-[15px] font-semibold">{d.ktp.without} топта КТП жоқ</h2>
          <p className="mt-1 text-sm" style={{ color: BRAND.muted }}>
            {d.ktp.matched} топқа пәні мен сыныбына қарай дайын үлгі қойылады: Қарашадан Мамырға дейін, апта бойынша, әр айдың соңында Білім тексеру. Мұғалім кейін кез келген сабақты өзгерте алады.
            {d.ktp.without > d.ktp.matched ? ` ${d.ktp.without - d.ktp.matched} топқа лайық үлгі табылмады — мұғалім КТП бетінде өзі таңдайды.` : ''}
          </p>
          <button onClick={ktpRun} disabled={ktpBusy} className="mt-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60" style={{ background: '#6D28D9' }}>
            {ktpBusy ? 'Қойылуда…' : 'Барлық топқа үлгі КТП қою'}
          </button>
        </section>
      )}

      {needSync && (
        <section className="rounded-2xl border p-4" style={{ borderColor: '#BFDBFE', background: '#EFF6FF' }}>
          <h2 className="text-[15px] font-semibold">Кестедегі сабақтар журналда жоқ</h2>
          <p className="mt-1 text-sm" style={{ color: BRAND.muted }}>
            {sch!.missingToday > 0 ? `Бүгін ${sch!.missingToday} сабақ мұғалімнің «Бүгін» бетіне шықпай тұр. ` : ''}
            Кестеден {sch!.create > 0 ? `${sch!.create} топ құрылады` : ''}{sch!.create > 0 && sch!.update > 0 ? ', ' : ''}{sch!.update > 0 ? `${sch!.update} топқа сабақ күні қосылады` : ''} — оқушылары CRM тобынан өзі қосылады.
          </p>
          <button onClick={sync} disabled={syncing} className="mt-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60" style={{ background: BRAND.blue }}>
            {syncing ? 'Қосылуда…' : 'Кестеден журналға қосу'}
          </button>
        </section>
      )}

      {notDone.length > 0 && (
        <Block title="Журнал толтырылмаған сабақтар" note="Мұғалімге WhatsApp арқылы бір басумен еске салыңыз">
          {notDone.map((l) => {
            const link = wa(l.phone, `Сәлеметсіз бе! Бүгінгі «${l.name}» сабағының журналын толтырыңызшы: Бүгін → сабақ → «Сабақты сақтау». Рақмет! — Beles`)
            return (
              <Row key={l.classId} title={l.name} sub={[l.time, l.teacher, l.marked ? `қатысу ${l.marked}/${l.students}` : 'белгі жоқ', l.topic ? null : 'тақырып жоқ'].filter(Boolean).join(' · ')}>
                {link ? <A href={link}>WhatsApp</A> : <span className="text-xs" style={{ color: BRAND.muted }}>тел. жоқ</span>}
              </Row>
            )
          })}
        </Block>
      )}

      {d.watch.length > 0 && (
        <Block title="Назар аударатын оқушылар" note="Қатарынан келмеген немесе үй тапсырмасын орындамай жүрген — ата-анаға хабар беріңіз. Толық тізім (бағалары түскендер де) — «Көмек керек оқушылар»">
          {d.watch.map((s) => {
            const kind = s.absStreak >= 2 ? 'absent' : 'homework'
            const link = wa(s.phone, parentText(kind, s.name))
            return (
              <Row key={s.id} title={s.name} sub={[s.absStreak >= 2 ? `${s.absStreak} сабақ қатар келмеді` : null, s.hwStreak >= 3 ? `${s.hwStreak} ҮТ қатар орындамады` : null, s.att != null ? `қатысу ${s.att}%` : null].filter(Boolean).join(' · ')} bad={s.absStreak >= 3}>
                {link ? <A href={link}>Ата-анаға</A> : <span className="text-xs" style={{ color: BRAND.muted }}>тел. жоқ</span>}
              </Row>
            )
          })}
        </Block>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <button onClick={() => setHelpOpen(true)} className="rounded-2xl border bg-white p-4 text-left text-sm" style={{ borderColor: '#FECACA' }}>
          <b className="block">Көмек керек оқушылар</b>
          <span style={{ color: BRAND.muted }}>Барлық топ: қатарынан келмегендер, ҮТ орындамайтындар, бағасы төмен немесе түсіп бара жатқандар — пән мен мұғалім бойынша, ата-анаға бір басумен</span>
        </button>
        <button onClick={() => setGridOpen(true)} className="rounded-2xl border bg-white p-4 text-left text-sm" style={{ borderColor: BRAND.line }}>
          <b className="block">Топ журналдары</b>
          <span style={{ color: BRAND.muted }}>Әр топ: кім келді, үй тапсырмасы, сабақтағы баға, тест — ай бойынша бір кестеде · Excel</span>
        </button>
        <a href="/admin/assign" className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: BRAND.line }}>
          <b className="block">Оқушыларды мұғалімдерге бөлу</b>
          <span style={{ color: BRAND.muted }}>Пән мен сынып бойынша: әр мұғалім тек өз оқушыларын көреді</span>
        </a>
        <a href="/admin/pins" className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: BRAND.line }}>
          <b className="block">Кабинетке кіру карточкалары</b>
          <span style={{ color: BRAND.muted }}>Топ бойынша PIN жасау және басып шығару — оқушы «Менің кабинетіме» бір PIN-мен кіреді</span>
        </a>
        <a href="/admin/ktp" className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: BRAND.line }}>
          <b className="block">КТП үлгілері</b>
          <span style={{ color: BRAND.muted }}>Барлық пән бойынша апталық жоспар · басып шығару / PDF</span>
        </a>
        <a href="/admin/bilim-test/month" className="rounded-2xl border bg-white p-4 text-sm" style={{ borderColor: BRAND.line }}>
          <b className="block">Айлық Білім тексеру есебі</b>
          <span style={{ color: BRAND.muted }}>Барлық топ · PDF және Excel</span>
        </a>
      </div>

      {pay && (
        <AdminPay
          s={pay}
          onClose={() => setPay(null)}
          onDone={(m) => {
            setPay(null)
            flash(m)
            load()
          }}
        />
      )}
      {toast && <div className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit rounded-2xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg" style={{ background: BRAND.ink }}>{toast}</div>}
    </div>
  )
}

function Greeting({ today }: { today: string }) {
  const [q, a] = quoteOf(today)
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Almaty', hour: 'numeric', hour12: false }).format(new Date()))
  const hi = h < 12 ? 'Қайырлы таң' : h < 18 ? 'Қайырлы күн' : 'Қайырлы кеш'
  return (
    <section className="relative overflow-hidden rounded-2xl p-5 text-white" style={{ background: 'linear-gradient(120deg,#1D4ED8,#4338CA 60%,#7C3AED)' }}>
      <div className="text-sm font-semibold opacity-85">{hi}! ☀️</div>
      <p className="mt-2 text-xl font-bold leading-snug sm:text-2xl">«{q}»</p>
      <p className="mt-1 text-sm opacity-80">— {a}</p>
      <div className="pointer-events-none absolute -right-6 -top-10 text-[120px] font-black opacity-10">”</div>
    </section>
  )
}

/** «Төлемдер» бетінің басындағы блок: төлемі өткендер + мұғалімдер қабылдаған төлемдер (бірінші беттен көшірілді) */
type Toast = { msg: string; undo?: string[] }

export function DebtsPanel() {
  const [d, setD] = useState<Data | null>(null)
  const [pay, setPay] = useState<Debt | null>(null)
  const [oldOpen, setOldOpen] = useState(false)
  const [toast, setToastS] = useState<Toast | null>(null)
  const [busyId, setBusyId] = useState('')
  const [bulk, setBulk] = useState(false)
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [bulkOpen, setBulkOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const setToast = (t: Toast | null, ms = 4000) => {
    clearTimeout(timer.current)
    setToastS(t)
    if (t) timer.current = setTimeout(() => setToastS(null), t.undo ? 20000 : ms)
  }
  const load = useCallback(async () => {
    const r = await fetch('/api/admin/today', { cache: 'no-store' })
    const j = await r.json().catch(() => null)
    if (r.ok && j) setD(j)
  }, [])
  useEffect(() => {
    load()
  }, [load])
  if (!d) return null
  const week = d.debts.filter((x) => x.days >= -7)
  const month = d.debts.filter((x) => x.days < -7 && x.days >= -31)
  const old = d.debts.filter((x) => x.days < -31)
  const teacherPays = d.payments.filter((p) => p.byTeacher)
  const chosen = d.debts.filter((x) => sel.has(x.id))

  // Бір басу: сомасы белгілі болса — бірден Kaspi, бүгінгі күнмен жазамыз; 20 секунд ішінде болдырмауға болады
  const quickPay = async (s: Debt) => {
    if (!s.amount) return setPay(s)
    setBusyId(s.id)
    try {
      const r = await lessonPost('/api/admin/today', { action: 'pay', studentId: s.id, amount: s.amount, method: 'kaspi' })
      setToast({ msg: `${s.name}: ${tg(r.amount)} жазылды · келесі ${dmy(r.nextDeadline)}`, undo: [r.id] })
      load()
    } catch (e: any) {
      setToast({ msg: e.message })
    } finally {
      setBusyId('')
    }
  }
  const undo = async (ids: string[]) => {
    setToast({ msg: 'Болдырмау…' })
    let fail = 0
    for (const id of ids) await lessonPost('/api/admin/today', { action: 'undoPay', paymentId: id }).catch(() => fail++)
    setToast({ msg: fail ? `${ids.length - fail} төлем болдырылмады, ${fail} қате` : ids.length > 1 ? `${ids.length} төлем болдырылмады` : 'Төлем болдырылмады' })
    load()
  }
  const toggle = (id: string) => setSel((x) => { const n = new Set(x); n.has(id) ? n.delete(id) : n.add(id); return n })

  const debtRow = (s: Debt) => {
    const link = wa(s.phone, parentText('pay', s.name, { amount: s.amount, days: s.days }))
    const sub = [s.group, s.amount ? tg(s.amount) : 'сомасы жоқ', s.days === 0 ? 'бүгін' : `${Math.abs(s.days)} күн кешікті`, s.deadline ? `(${dmy(s.deadline)})` : null].filter(Boolean).join(' · ')
    if (bulk)
      return (
        <label key={s.id} className="flex cursor-pointer items-center gap-3 px-4 py-2.5" style={{ background: sel.has(s.id) ? '#F0FDF4' : undefined }}>
          <input type="checkbox" checked={sel.has(s.id)} onChange={() => toggle(s.id)} className="h-5 w-5 accent-[#15803D]" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium" style={{ color: s.days < -31 ? '#B91C1C' : undefined }}>{s.name}</div>
            <div className="truncate text-xs" style={{ color: BRAND.muted }}>{sub}</div>
          </div>
        </label>
      )
    return (
      <Row key={s.id} title={s.name} sub={sub} bad={s.days < -31}>
        {link && <A href={link} light>Еске салу</A>}
        <button onClick={() => setPay(s)} title="Сомасы, тәсілі, күні" className="rounded-lg border px-2 py-1.5 text-xs font-bold" style={{ borderColor: BRAND.line, color: BRAND.muted }}>⋯</button>
        <button onClick={() => quickPay(s)} disabled={busyId === s.id} className="rounded-lg px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60" style={{ background: '#15803D' }}>{busyId === s.id ? '…' : 'Төледі ✓'}</button>
      </Row>
    )
  }
  return (
    <div className="mb-5 space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Tile label="Бүгін түсті" value={tg(d.paidToday)} hint={`${d.payments.filter((p) => p.date === d.today).length} төлем`} tone="ok" onClick={() => {}} />
        <Tile label="Төлемі өткен" value={String(d.debts.length)} hint={d.soon ? `тағы ${d.soon} — 3 күнде` : 'төлем күні өткен'} tone={d.debts.length ? 'bad' : 'ok'} onClick={() => document.getElementById('debts')?.scrollIntoView({ behavior: 'smooth' })} />
      </div>
      {d.debts.length > 0 && (
        <div id="debts">
          <Block
            title={`Төлемі өткен оқушылар · ${d.debts.length}`}
            note={bulk ? 'Төлегендерді белгілеңіз — астындағы батырма бәрін бірден жазады' : '«Төледі ✓» — бір басу (Kaspi, бүгін, белгіленген сома). «⋯» — басқа сома, тәсіл не күн. «Еске салу» — ата-анаға дайын хабарлама'}
          >
            <div className="flex items-center gap-2 px-4 py-2" style={{ background: BRAND.paper }}>
              <button onClick={() => { setBulk(!bulk); setSel(new Set()) }} className="rounded-lg border bg-white px-3 py-1.5 text-xs font-bold" style={{ borderColor: BRAND.line }}>
                {bulk ? '✕ Белгілеуді жабу' : '☑ Бірнешеуін белгілеу'}
              </button>
              {bulk && (
                <button onClick={() => { setSel(new Set(d.debts.map((x) => x.id))); setOldOpen(true) }} className="text-xs font-semibold" style={{ color: BRAND.muted }}>
                  Бәрін таңдау
                </button>
              )}
            </div>
            {week.length > 0 && <Sub label={`Осы аптада · ${week.length}`} />}
            {week.map(debtRow)}
            {month.length > 0 && <Sub label={`1–4 апта бұрын · ${month.length}`} />}
            {month.map(debtRow)}
            {old.length > 0 && (
              <>
                <button onClick={() => setOldOpen(!oldOpen)} className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-semibold" style={{ background: '#FEF2F2', color: '#B91C1C' }}>
                  <span>1 айдан көп · {old.length}</span>
                  <span>{oldOpen ? 'Жасыру ▴' : 'Көрсету ▾'}</span>
                </button>
                {oldOpen && old.map(debtRow)}
              </>
            )}
          </Block>
        </div>
      )}
      {teacherPays.length > 0 && (
        <Block title="Мұғалімдер қабылдаған төлемдер (7 күн)" note="Кассамен салыстыру үшін">
          {teacherPays.map((p) => (
            <Row key={p.id} title={`${p.name} — ${tg(p.amount)}`} sub={[dmy(p.date), p.note].filter(Boolean).join(' · ')} />
          ))}
        </Block>
      )}
      {bulk && sel.size > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto w-[min(92vw,480px)]">
          <button onClick={() => setBulkOpen(true)} className="w-full rounded-2xl py-3.5 font-semibold text-white shadow-lg" style={{ background: '#15803D' }}>
            {sel.size} оқушы төледі · {tg(chosen.reduce((a, x) => a + (x.amount ?? 0), 0))} →
          </button>
        </div>
      )}
      {bulkOpen && (
        <BulkPay
          list={chosen}
          today={d.today}
          onClose={() => setBulkOpen(false)}
          onDone={(r) => {
            setBulkOpen(false)
            setBulk(false)
            setSel(new Set())
            setToast({ msg: `${r.done.length} төлем жазылды${r.failed.length ? ` · ${r.failed.length} қате` : ''}`, undo: r.done.map((x) => x.id) })
            load()
          }}
        />
      )}
      {pay && (
        <AdminPay
          s={pay}
          today={d.today}
          onClose={() => setPay(null)}
          onDone={(m, id) => {
            setPay(null)
            setToast({ msg: m, undo: id ? [id] : undefined })
            load()
          }}
        />
      )}
      {toast && (
        <div className="fixed inset-x-0 bottom-6 z-50 mx-auto flex w-fit max-w-[92vw] items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg" style={{ background: BRAND.ink }}>
          <span>{toast.msg}</span>
          {toast.undo && toast.undo.length > 0 && (
            <button onClick={() => undo(toast.undo!)} className="shrink-0 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold">
              Болдырмау
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function BulkPay({ list, today, onClose, onDone }: { list: Debt[]; today: string; onClose: () => void; onDone: (r: { done: { id: string }[]; failed: { studentId: string; error: string }[] }) => void }) {
  const [method, setMethod] = useState<'kaspi' | 'cash' | 'transfer'>('kaspi')
  const [paidOn, setPaidOn] = useState(today)
  const [amounts, setAmounts] = useState<Record<string, string>>(() => Object.fromEntries(list.map((s) => [s.id, s.amount ? String(s.amount) : ''])))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const missing = list.filter((s) => !Number((amounts[s.id] ?? '').replace(/\D/g, '')))
  const total = list.reduce((a, s) => a + (Number((amounts[s.id] ?? '').replace(/\D/g, '')) || 0), 0)
  const go = async () => {
    setBusy(true)
    setErr('')
    try {
      const r = await lessonPost('/api/admin/today', { action: 'payMany', method, paidOn, items: list.map((s) => ({ studentId: s.id, amount: Number((amounts[s.id] ?? '').replace(/\D/g, '')) })) })
      onDone(r)
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Sheet title={`Төлем · ${list.length} оқушы`} onClose={onClose}>
      <div className="max-h-[38vh] divide-y overflow-y-auto rounded-xl border" style={{ borderColor: BRAND.line }}>
        {list.map((s) => (
          <div key={s.id} className="flex items-center gap-2 px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-sm">{s.name}</span>
            <input inputMode="numeric" value={amounts[s.id] ?? ''} onChange={(e) => setAmounts((a) => ({ ...a, [s.id]: e.target.value }))} placeholder="сома" className="w-28 rounded-lg border px-2 py-1.5 text-right text-sm tabular-nums" style={{ borderColor: Number((amounts[s.id] ?? '').replace(/\D/g, '')) ? BRAND.line : '#F87171' }} />
          </div>
        ))}
      </div>
      <PayOptions method={method} setMethod={setMethod} paidOn={paidOn} setPaidOn={setPaidOn} today={today} />
      {missing.length > 0 && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{missing.length} оқушының сомасы жоқ — толтырыңыз</p>}
      {err && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <button onClick={go} disabled={busy || missing.length > 0} className="mt-4 w-full rounded-2xl py-3.5 font-semibold text-white disabled:opacity-60" style={{ background: '#15803D' }}>
        {busy ? 'Сақталуда…' : `Бәрін сақтау · ${tg(total)}`}
      </button>
    </Sheet>
  )
}

function PayOptions({ method, setMethod, paidOn, setPaidOn, today }: { method: string; setMethod: (m: 'kaspi' | 'cash' | 'transfer') => void; paidOn: string; setPaidOn: (d: string) => void; today: string }) {
  return (
    <>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {([['kaspi', 'Kaspi'], ['cash', 'Қолма-қол'], ['transfer', 'Аударым']] as const).map(([k, l]) => (
          <button key={k} onClick={() => setMethod(k)} className="rounded-xl border py-2.5 text-sm font-semibold" style={{ borderColor: method === k ? BRAND.ink : BRAND.line, background: method === k ? BRAND.ink : '#fff', color: method === k ? '#fff' : BRAND.text }}>{l}</button>
        ))}
      </div>
      <label className="mt-3 flex items-center justify-between gap-3 text-sm">
        <span style={{ color: BRAND.muted }}>Төлеген күні</span>
        <input type="date" value={paidOn} max={today} onChange={(e) => setPaidOn(e.target.value || today)} className="rounded-xl border px-3 py-2 text-sm" style={{ borderColor: BRAND.line }} />
      </label>
    </>
  )
}

function Sub({ label }: { label: string }) {
  return <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wide" style={{ background: BRAND.paper, color: BRAND.muted }}>{label}</div>
}

function Tile({ label, value, hint, tone, onClick }: { label: string; value: string; hint: string; tone: 'ok' | 'warn' | 'bad' | 'good'; onClick: () => void }) {
  const c = tone === 'bad' ? '#B91C1C' : tone === 'warn' ? '#B45309' : tone === 'good' ? '#15803D' : BRAND.text
  return (
    <button onClick={onClick} className="rounded-2xl border bg-white p-4 text-left transition hover:shadow-sm" style={{ borderColor: BRAND.line }}>
      <div className="text-xs font-medium" style={{ color: BRAND.muted }}>{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums" style={{ color: c }}>{value}</div>
      <div className="mt-0.5 truncate text-xs" style={{ color: BRAND.muted }}>{hint}</div>
    </button>
  )
}

function Block({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-white" style={{ borderColor: BRAND.line }}>
      <div className="border-b px-4 py-3" style={{ borderColor: BRAND.line }}>
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {note && <p className="text-xs" style={{ color: BRAND.muted }}>{note}</p>}
      </div>
      <div className="divide-y" style={{ borderColor: BRAND.line }}>{children}</div>
    </section>
  )
}

function Row({ title, sub, bad, children }: { title: string; sub?: string; bad?: boolean; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5" style={{ borderColor: BRAND.line }}>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium" style={{ color: bad ? '#B91C1C' : undefined }}>{title}</div>
        {sub && <div className="truncate text-xs" style={{ color: BRAND.muted }}>{sub}</div>}
      </div>
      {children && <div className="flex shrink-0 items-center gap-1.5">{children}</div>}
    </div>
  )
}

function A({ href, children, light }: { href: string; children: React.ReactNode; light?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="rounded-lg px-3 py-1.5 text-xs font-bold" style={{ background: light ? '#F0FDF4' : '#25D366', color: light ? '#15803D' : '#fff' }}>
      {children}
    </a>
  )
}

function AdminPay({ s, today, onClose, onDone }: { s: Debt; today?: string; onClose: () => void; onDone: (m: string, paymentId?: string) => void }) {
  const [amount, setAmount] = useState(s.amount ? String(s.amount) : '')
  const [method, setMethod] = useState<'kaspi' | 'cash' | 'transfer'>('kaspi')
  const [paidOn, setPaidOn] = useState(today ?? '')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const go = async () => {
    setBusy(true)
    setErr('')
    try {
      const r = await lessonPost('/api/admin/today', { action: 'pay', studentId: s.id, amount: Number(amount.replace(/\D/g, '')), method, paidOn: paidOn || undefined })
      onDone(`${s.name}: ${tg(r.amount)} жазылды · келесі ${dmy(r.nextDeadline)}`, r.id)
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Sheet title="Төлем" onClose={onClose}>
      <p className="font-medium">{s.name}</p>
      <p className="text-sm" style={{ color: BRAND.muted }}>{s.group}</p>
      <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-4 w-full rounded-xl border px-3 py-3 text-lg font-semibold tabular-nums" style={{ borderColor: BRAND.line }} placeholder="Сомасы" />
      {today ? (
        <PayOptions method={method} setMethod={setMethod} paidOn={paidOn} setPaidOn={setPaidOn} today={today} />
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {([['kaspi', 'Kaspi'], ['cash', 'Қолма-қол'], ['transfer', 'Аударым']] as const).map(([k, l]) => (
            <button key={k} onClick={() => setMethod(k)} className="rounded-xl border py-2.5 text-sm font-semibold" style={{ borderColor: method === k ? BRAND.ink : BRAND.line, background: method === k ? BRAND.ink : '#fff', color: method === k ? '#fff' : BRAND.text }}>{l}</button>
          ))}
        </div>
      )}
      {err && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <button onClick={go} disabled={busy} className="mt-4 w-full rounded-2xl py-3.5 font-semibold text-white disabled:opacity-60" style={{ background: '#15803D' }}>{busy ? 'Сақталуда…' : 'Төледі — сақтау'}</button>
    </Sheet>
  )
}
