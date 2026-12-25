import { Fragment } from 'react'
// NIS байқау тестілеуінің «Жеке есебі» форматындағы талдау (НЗМ топтары).
// Беттер: мұқаба → бөлімдер бойынша нәтиже → тест құрылымы → әр пән (балл, қайталау тақырыптары,
// әр тапсырмаға жұмсалған уақыт) → қорытынды.
import { examMax, gradeSubject, qTopic, topicStats, type Exam, type SubjectConfig, type Submission } from '@/lib/bilimTest'
import { MONTHS_GEN } from './ReportSheet'

const BLUE = '#2563EB'
const NIS_NAMES: Record<string, string> = {
  math: 'Математика',
  quant: 'Сандық сипаттамалар',
  science: 'Жаратылыстану',
  kazakh: 'Қазақ тілі (бірінші тіл)',
  russian: 'Орыс тілі (екінші тіл)',
  english: 'Ағылшын тілі',
}
const LANG = new Set(['kazakh', 'russian', 'english'])

export type NisReportInput = {
  exam: Exam
  student: string
  groupName: string
  subs: Submission[]
  cohort: { min: number; max: number; place: number | null; of: number }
  notes?: { teacher_name: string; subject: string | null; text: string }[]
}

function chunks(n: number, per: number): [number, number][] {
  const k = Math.max(1, Math.ceil(n / per))
  const size = Math.ceil(n / k)
  return Array.from({ length: k }, (_, i) => [i * size, Math.min(n, (i + 1) * size)] as [number, number])
}

export function level(p: number) {
  if (p >= 90) return { name: 'Жақсы деңгей', c: '#16A34A', bg: '#DCFCE7' }
  if (p >= 70) return { name: 'Жеткілікті деңгей', c: '#2563EB', bg: '#DBEAFE' }
  if (p >= 50) return { name: 'Орташа деңгей', c: '#CA8A04', bg: '#FEF3C7' }
  return { name: 'Назар аудару қажет', c: '#C2410C', bg: '#FFEDD5' }
}
const LEVELS = [
  ['Жақсы деңгей – 90-100%', '#16A34A'],
  ['Жеткілікті деңгей – 70-89%', '#2563EB'],
  ['Орташа деңгей – 50-69%', '#CA8A04'],
  ['Назар аудару қажет – 0-49%', '#C2410C'],
] as const

export const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec) % 60).padStart(2, '0')}`
const nm = (s: SubjectConfig) => NIS_NAMES[s.id] ?? s.name
const fmtDate = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(Date.parse(iso) + 5 * 3600_000)
  return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${d.getUTCFullYear()}`
}
const today = () => {
  const d = new Date()
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`
}

function Page({ children, student, title }: { children: React.ReactNode; student: string; title: string }) {
  return (
    <section className="bt-sheet mx-auto flex flex-col bg-white shadow-sm">
      {children}
      <div className="mt-auto flex justify-between border-t border-slate-200 pt-[3mm] text-[7.5pt] text-slate-500">
        <span>Beles education · НЗМ-ге дайындық · {title} · жеке есеп</span>
        <span>{student} · {today()}</span>
      </div>
    </section>
  )
}

function H({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="border-l-[1.4mm] pl-[3mm]" style={{ borderColor: BLUE }}>
      <h2 className="text-[17pt] font-extrabold leading-tight">{children}</h2>
      {sub && <div className="text-[8.5pt] text-slate-500">{sub}</div>}
    </div>
  )
}

export default function NisReport({ exam, student, groupName, subs, cohort, notes }: NisReportInput) {
  const rows = exam.subjects.map((s) => {
    const sub = subs.find((x) => x.subject === s.id)
    const g = sub ? gradeSubject(s, exam.answer_key[s.id], sub.answers) : null
    const score = g?.score ?? 0
    return { s, sub, g, score, pct: s.max ? Math.round((score / s.max) * 100) : 0 }
  })
  const MAX = examMax(exam)
  const total = rows.reduce((a, r) => a + r.score, 0)
  const tp = MAX ? Math.round((total / MAX) * 100) : 0
  const date = fmtDate(exam.opens_at ?? subs[0]?.submitted_at)
  const pos = (v: number) => `${Math.max(0, Math.min(100, MAX ? (v / MAX) * 100 : 0))}%`

  return (
    <>
      {/* 1 · мұқаба */}
      <Page student={student} title={exam.title}>
        <div className="flex items-start justify-between">
          <img src="/beles-logo.png" alt="Beles education" style={{ height: '13mm' }} />
          <div className="text-right text-[8.5pt] text-slate-500">
            <div className="font-bold text-slate-800">Beles education · НЗМ-ге дайындық</div>
            <div>{groupName}</div>
          </div>
        </div>
        <div className="mt-[6mm] h-[0.6mm] bg-slate-900" />
        <div className="mt-[40mm]">
          <div className="h-[1.2mm] w-[18mm]" style={{ background: BLUE }} />
          <h1 className="mt-[5mm] text-[21pt] font-extrabold leading-[1.15]">
            Назарбаев Зияткерлік мектептерінің 7-сыныптарына конкурстық іріктеуге дайындық тестілеуінің нәтижелері бойынша{' '}
            <span style={{ color: BLUE }}>жеке есеп</span>
          </h1>
          <div className="mt-[3mm] text-[11pt] text-slate-600">{exam.title}</div>
        </div>
        <table className="mt-[30mm] w-full border-collapse text-[10pt]">
          <tbody>
            {[
              ['Оқушының тегі, аты', student],
              ['Тестілеу күні', date],
              ['Тестілеу қорытындысы бойынша жалпы балл', `${total} / ${MAX} (${tp}%)`],
              ['Топ ішіндегі орын', cohort.place ? `${cohort.of} қатысушының ішінде ${cohort.place}-орын` : '—'],
            ].map(([k, v], i) => (
              <tr key={i} className="border-b border-slate-200">
                <td className="w-[45%] bg-slate-50 px-[3mm] py-[2.6mm] text-slate-500">{k}</td>
                <td className="px-[3mm] py-[2.6mm] font-bold">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Page>

      {/* 2 · бөлімдер бойынша нәтиже */}
      <Page student={student} title={exam.title}>
        <div className="h-[1.2mm] w-[18mm]" style={{ background: BLUE }} />
        <h2 className="mt-[4mm] text-[20pt] font-extrabold">Сәлем, {student.split(' ').slice(-1)[0] || student}!</h2>
        <p className="mt-[2mm] text-[10pt] leading-relaxed text-slate-600">
          Сен апталық тестілеуден өттің. Төмендегі жеке кері байланыс әр пән бойынша дайындықты жақсартуға көмектеседі. Келесі тестілеуде прогресіңді осы есеппен салыстыр.
        </p>

        <div className="mt-[6mm] rounded-[4mm] p-[6mm] text-white" style={{ background: BLUE }}>
          <div className="text-[12pt] font-bold">Топ нәтижелерімен салыстыру</div>
          <div className="mt-[4mm] flex items-center gap-[6mm]">
            <div className="grid h-[30mm] w-[30mm] shrink-0 place-items-center rounded-full border-[2.5mm] border-white/40 text-center">
              <div>
                <div className="text-[22pt] font-extrabold leading-none">{total}</div>
                <div className="text-[7pt] opacity-80">{MAX} балдан</div>
              </div>
            </div>
            <div className="relative flex-1 pb-[12mm] pt-[11mm]">
              <div className="h-[1mm] rounded bg-white/40" />
              {[
                { v: cohort.min, l: 'Топтағы минимум', top: false },
                { v: cohort.max, l: 'Топтағы максимум', top: false },
                { v: total, l: 'Сенің нәтижең', top: true },
              ].map((m, i) => (
                <div key={i} className="absolute -translate-x-1/2 text-center" style={{ left: pos(m.v), top: m.top ? 0 : '13mm' }}>
                  {m.top ? (
                    <div className="rounded bg-white px-[2mm] py-[0.8mm] text-[8pt] font-bold" style={{ color: BLUE }}>{m.v} балл</div>
                  ) : (
                    <>
                      <div className="text-[9pt] font-bold">{m.v} балл</div>
                      <div className="text-[6.5pt] opacity-80">{m.l}</div>
                    </>
                  )}
                </div>
              ))}
              {[cohort.min, cohort.max, total].map((v, i) => (
                <div key={i} className="absolute h-[3mm] w-[3mm] -translate-x-1/2 rounded-full border-2 border-white" style={{ left: pos(v), top: '10mm', background: i === 2 ? '#fff' : BLUE }} />
              ))}
            </div>
          </div>
          <div className="mt-[1mm] text-[7.5pt] opacity-80">Өз нәтижеңді топ қатысушыларының ең төменгі және ең жоғары балдарымен салыстыр.</div>
        </div>

        <div className="mt-[7mm] flex items-baseline justify-between">
          <div className="text-[13pt] font-bold">Бөлімдер бойынша нәтижелер</div>
          <div className="text-[8pt] text-slate-400">балл · пайыз · деңгей</div>
        </div>
        <div className="mt-[2mm] flex flex-wrap gap-x-[4mm] gap-y-[1mm] text-[7.5pt] text-slate-600">
          {LEVELS.map(([t, c]) => (
            <span key={t} className="flex items-center gap-[1mm]"><span className="inline-block h-[2.2mm] w-[2.2mm] rounded-sm" style={{ background: c }} />{t}</span>
          ))}
        </div>
        <div className="mt-[3mm] rounded-[2mm] bg-slate-50 px-[3mm] py-[2mm] text-[8pt] text-slate-600">
          <b>Маңызды:</b> көрсетілген деңгейлер ұсынымдық және диагностикалық сипатқа ие.
        </div>
        <div className="mt-[4mm] grid grid-cols-2 gap-[3mm]">
          {rows.map(({ s, sub, score, pct }) => {
            const lv = level(pct)
            return (
              <div key={s.id} className="rounded-[3mm] border border-slate-200 p-[3.5mm]">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[10pt] font-bold">{nm(s)}</div>
                    <span className="mt-[1mm] inline-block rounded px-[1.6mm] py-[0.3mm] text-[7pt] font-bold text-white" style={{ background: lv.c }}>{sub ? lv.name : 'Тапсырмаған'}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-[17pt] font-extrabold leading-none" style={{ color: lv.c }}>{pct}%</div>
                    <div className="text-[7.5pt] text-slate-500">{score} / {s.max}</div>
                  </div>
                </div>
                <div className="mt-[2.5mm] h-[1.4mm] rounded bg-slate-100">
                  <div className="h-full rounded" style={{ width: `${pct}%`, background: lv.c }} />
                </div>
              </div>
            )
          })}
        </div>
      </Page>

      {/* 3 · тест құрылымы */}
      <Page student={student} title={exam.title}>
        <H sub="Бөлімдер бойынша тапсырма саны, берілген уақыт және бір тапсырмаға кететін орташа уақыт">Тестілеудің құрылымы</H>
        <table className="mt-[6mm] w-full border-collapse text-[9.5pt]">
          <thead>
            <tr className="text-white" style={{ background: BLUE }}>
              {['№', 'Тест бөлімі', 'Тапсырма саны', 'Орындау уақыты', 'Бір тапсырмаға орташа', 'Макс. балл'].map((h) => (
                <th key={h} className="px-[2mm] py-[2.5mm] text-left font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {exam.subjects.map((s, i) => (
              <tr key={s.id} className="border-b border-slate-200">
                <td className="px-[2mm] py-[2.5mm]">{i + 1}</td>
                <td className="px-[2mm] py-[2.5mm] font-semibold">{nm(s)}</td>
                <td className="px-[2mm] py-[2.5mm]">{s.questions} тапсырма</td>
                <td className="px-[2mm] py-[2.5mm]">{s.minutes ? `${s.minutes} минут` : '—'}</td>
                <td className="px-[2mm] py-[2.5mm]" style={{ color: BLUE }}>{s.minutes ? `≈ ${mmss((s.minutes * 60) / s.questions)}` : '—'}</td>
                <td className="px-[2mm] py-[2.5mm] font-bold">{s.max}</td>
              </tr>
            ))}
            <tr className="bg-slate-50 font-bold">
              <td />
              <td className="px-[2mm] py-[2.5mm]">Барлығы</td>
              <td className="px-[2mm] py-[2.5mm]">{exam.subjects.reduce((a, s) => a + s.questions, 0)} тапсырма</td>
              <td className="px-[2mm] py-[2.5mm]">{exam.subjects.reduce((a, s) => a + (s.minutes ?? 0), 0)} минут</td>
              <td />
              <td className="px-[2mm] py-[2.5mm]">{MAX}</td>
            </tr>
          </tbody>
        </table>
      </Page>

      {/* 4… · әр пән */}
      {rows.map(({ s, sub, g, score, pct }) => {
        const key = exam.answer_key[s.id] ?? []
        const stats = sub ? topicStats(s, key, sub.answers, exam.questions[s.id]) : []
        const weak = stats.filter((t) => t.total && t.correct / t.total < 0.7).sort((a, b) => a.correct / a.total - b.correct / b.total)
        const strong = stats.filter((t) => t.total && t.correct / t.total >= 0.7)
        const times = sub?.times && sub.times.length === s.questions ? sub.times : null
        const spent = times ? times.reduce((a, x) => a + x, 0) : 0
        const scaleMin = times ? Math.max(1, Math.ceil(Math.max(...times) / 60)) : 1
        const rowH = Math.min(4.6, 170 / s.questions)
        const lv = level(pct)
        return (
          <Fragment key={s.id}>
          <Page student={student} title={exam.title}>
            <H sub={`${s.questions} тапсырма · максималды балл — ${s.max}`}>{nm(s)}</H>
            <div className="mt-[4mm] flex items-center gap-[5mm] rounded-[3mm] border border-slate-200 p-[4mm]">
              <div className="w-[24mm] text-center">
                <div className="text-[24pt] font-extrabold leading-none" style={{ color: lv.c }}>{score}</div>
                <div className="text-[7pt] text-slate-500">{s.max} балдан</div>
              </div>
              <div className="h-[12mm] w-px bg-slate-200" />
              <div>
                <div className="text-[7pt] font-bold uppercase tracking-[.2em] text-slate-400">Нәтиже</div>
                <div className="text-[12pt] font-extrabold">Максималды балдан {pct}%</div>
                <div className="text-[8pt]" style={{ color: lv.c }}>{sub ? `${lv.name}${g ? ` · дұрыс ${g.correct}, қате ${g.wrong.length}, бос ${g.blank.length}` : ''}` : 'Бұл пәнді тапсырмаған'}</div>
              </div>
            </div>

            {sub && (
              <>
                <div className="mt-[4mm] text-[9.5pt] font-bold">
                  {weak.length
                    ? LANG.has(s.id)
                      ? 'Алынған нәтижелер негізінде келесі оқу дағдыларын дамытуды ұсынамыз:'
                      : 'Алынған нәтижелер негізінде оқу бағдарламасындағы келесі тақырыптарды қайталау ұсынылады:'
                    : stats.length
                      ? 'Барлық тақырып жақсы меңгерілген. Деңгейді сақтау үшін қайталап отыр:'
                      : 'Тақырыптар бойынша талдау бұл тестке берілмеген.'}
                </div>
                <ul className="mt-[1.5mm] grid grid-cols-2 gap-x-[6mm] gap-y-[0.8mm] text-[8.5pt]">
                  {(weak.length ? weak : strong).slice(0, 12).map((t) => (
                    <li key={t.topic} className="flex justify-between gap-[2mm]">
                      <span>• {t.topic}</span>
                      <span className="shrink-0 tabular-nums text-slate-400">{t.correct}/{t.total}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-[5mm] flex items-baseline gap-[2mm]">
              <span className="text-[11pt] font-bold">Тапсырмалар бойынша уақыт</span>
              <span className="text-[8pt] text-slate-400">{s.questions} тапсырма</span>
            </div>
            {!sub ? null : !times ? (
              <div className="mt-[2mm] rounded-[2mm] bg-slate-50 p-[3mm] text-[8.5pt] text-slate-500">Бұл тестілеуде әр тапсырмаға жұмсалған уақыт жазылмаған. Төменде — жауаптардың нәтижесі.
                <div className="mt-[2mm] flex flex-wrap gap-[1mm]">
                  {key.map((k, i) => {
                    const a = sub.answers[i]
                    const c = !a ? '#CBD5E1' : a === k ? '#16A34A' : '#DC2626'
                    return <span key={i} className="grid h-[5mm] w-[7mm] place-items-center rounded text-[6.5pt] font-bold text-white" style={{ background: c }}>{i + 1}</span>
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-[2mm]">
                <div className="flex gap-[3mm] text-[7pt] text-slate-500">
                  <span className="flex items-center gap-[1mm]"><i className="inline-block h-[2mm] w-[3mm] rounded-sm bg-[#16A34A]" />дұрыс</span>
                  <span className="flex items-center gap-[1mm]"><i className="inline-block h-[2mm] w-[3mm] rounded-sm bg-[#DC2626]" />қате</span>
                  <span className="flex items-center gap-[1mm]"><i className="inline-block h-[2mm] w-[3mm] rounded-sm bg-[#CBD5E1]" />бос</span>
                </div>
                <div className="ml-[9mm] mr-[10mm] mt-[1mm] flex justify-between text-[6.5pt] text-slate-400">
                  {Array.from({ length: scaleMin + 1 }, (_, m) => <span key={m}>{String(m).padStart(2, '0')}:00</span>)}
                </div>
                <div>
                  {times.map((t, i) => {
                    const a = sub.answers[i]
                    const c = !a ? '#CBD5E1' : a === key[i] ? '#16A34A' : '#DC2626'
                    return (
                      <div key={i} className="flex items-center" style={{ height: `${rowH}mm` }}>
                        <span className="w-[9mm] shrink-0 text-[6.5pt] text-slate-500">№{i + 1}</span>
                        <div className="relative h-[70%] flex-1 border-l border-slate-200">
                          <div className="h-full rounded-r-sm" style={{ width: `${Math.max(0.6, (t / (scaleMin * 60)) * 100)}%`, background: c }} />
                        </div>
                        <span className="w-[10mm] shrink-0 text-right text-[6.5pt] font-semibold tabular-nums">{mmss(t)}</span>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-[2mm] text-right text-[8pt] text-slate-600">
                  Барлығы жұмсалды: <b style={{ color: BLUE }}>{mmss(spent)}</b> · Бір тапсырмаға орташа: <b>{mmss(spent / s.questions)}</b>
                </div>
              </div>
            )}
          </Page>
          {sub && !s.manual && chunks(s.questions, 34).map(([from, to], pi) => (
            <Page key={`${s.id}-t${pi}`} student={student} title={exam.title}>
              <H sub={pi ? `жалғасы · ${from + 1}–${to} тапсырмалар` : 'әр тапсырманың тақырыбы, жауабы және уақыты'}>{nm(s)} · тапсырмалар талдауы</H>
              <table className="mt-[4mm] w-full border-collapse text-[8pt]">
                <thead>
                  <tr className="text-left text-[7pt] uppercase tracking-wide text-white" style={{ background: BLUE }}>
                    <th className="w-[9mm] px-[1.5mm] py-[1.5mm]">№</th>
                    <th className="px-[1.5mm]">Тақырып</th>
                    <th className="w-[15mm] px-[1.5mm] text-center">Жауабы</th>
                    <th className="w-[15mm] px-[1.5mm] text-center">Дұрысы</th>
                    <th className="w-[17mm] px-[1.5mm] text-center">Нәтиже</th>
                    <th className="w-[13mm] px-[1.5mm] text-right">Уақыт</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: to - from }, (_, j) => {
                    const i = from + j
                    const a = sub.answers[i]
                    const ok = !!a && a === key[i]
                    const c = !a ? '#94A3B8' : ok ? '#16A34A' : '#DC2626'
                    return (
                      <tr key={i} className="border-b border-slate-100 even:bg-slate-50">
                        <td className="px-[1.5mm] py-[1.1mm] font-semibold text-slate-500">{i + 1}</td>
                        <td className="px-[1.5mm]">{qTopic(exam.questions[s.id]?.[i]) || '—'}</td>
                        <td className="px-[1.5mm] text-center font-bold">{a || '—'}</td>
                        <td className="px-[1.5mm] text-center font-bold text-slate-500">{key[i] ?? '—'}</td>
                        <td className="px-[1.5mm] text-center font-bold" style={{ color: c }}>{!a ? 'бос' : ok ? 'дұрыс' : 'қате'}</td>
                        <td className="px-[1.5mm] text-right tabular-nums text-slate-600">{times ? mmss(times[i] ?? 0) : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Page>
          ))}
          </Fragment>
        )
      })}

      {/* соңғы бет · қорытынды */}
      <Page student={student} title={exam.title}>
        <H>Қорытынды нәтиже</H>
        <div className="mt-[6mm] flex items-center gap-[7mm] rounded-[4mm] bg-slate-50 p-[7mm]">
          <div className="grid h-[34mm] w-[34mm] place-items-center rounded-full" style={{ background: `conic-gradient(${BLUE} ${tp * 3.6}deg, #E2E8F0 0)` }}>
            <div className="grid h-[26mm] w-[26mm] place-items-center rounded-full bg-white text-center">
              <div>
                <div className="text-[20pt] font-extrabold leading-none">{total}</div>
                <div className="text-[7pt] text-slate-500">{MAX}-ден</div>
              </div>
            </div>
          </div>
          <div>
            <div className="text-[8pt] font-bold uppercase tracking-[.25em]" style={{ color: BLUE }}>Жалпы балл</div>
            <div className="text-[18pt] font-extrabold">{MAX} балдан {total} балл</div>
            <div className="text-[9pt] text-slate-500">Мүмкін болатын максималды балдан {tp}%</div>
            {cohort.place && <div className="mt-[1mm] text-[9pt] text-slate-600">Топта: {cohort.of} қатысушының ішінде {cohort.place}-орын</div>}
          </div>
        </div>
        {notes && notes.length > 0 && (
          <div className="mt-[7mm]">
            <div className="text-[12pt] font-bold">Мұғалімдердің пікірі</div>
            <div className="mt-[2mm] space-y-[2mm]">
              {notes.map((n, i) => (
                <div key={i} className="rounded-[2mm] border border-slate-200 p-[3mm] text-[9pt]">
                  <div className="text-[8pt] font-bold text-slate-500">{n.teacher_name}{n.subject ? ` · ${n.subject}` : ''}</div>
                  <div className="mt-[1mm] leading-snug">{n.text}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-[8mm] h-[0.4mm] bg-slate-200" />
        <div className="mt-[6mm] text-[13pt] font-bold">Тестілеуге қатысқаның үшін рахмет!</div>
        <p className="mt-[2mm] text-[9.5pt] leading-relaxed text-slate-600">
          Beles education мұғалімдері әзірлеген бұл жеке есеп Назарбаев Зияткерлік мектептеріне конкурстық іріктеуге сапалы дайындалуыңа көмектеседі. Әлсіз тақырыптарды қайталап, келесі тестілеуде нәтижеңді салыстыр. Сәттілік!
        </p>
      </Page>
    </>
  )
}
