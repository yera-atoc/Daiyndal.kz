'use client'

// AtoC English · басты бет. Идея: A → C маршруты (6 бекет, «сен осындасың» және мақсат жалауы),
// дағдылар — ресми нәтиже парағы сияқты кесте (A1–C2 бағандары), бүгінгі жоспар — сабақ кестесі.
import { useState } from 'react'
import type { Cefr } from '@/lib/cefr'
import type { CourseView, PlanItem, PrepData, Result, View } from './AtocxTab'

const CEFR: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const C = { ink: '#0F1B3D', blue: '#2A5BD7', red: '#E5383B', green: '#16935B', rule: '#DDE3EE', mute: '#5C6880', paper: '#F5F7FB' }
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('kk-KZ', { day: 'numeric', month: 'long' })
const lvIdx = (l: Cefr | null | undefined) => (l ? CEFR.indexOf(l) : -1)

type Props = {
  data: View
  prep: PrepData | null
  fresh: Result | null
  onTest: () => void
  onReview: () => void
  act: (it: PlanItem) => void
  reloadPrep: () => void
  editGoal: () => void
  openLesson: (k: string) => void
  openWriting: () => void
}

export default function Dashboard({ data, prep, fresh, onTest, onReview, act, reloadPrep, editGoal, openLesson, openWriting }: Props) {
  const r = fresh ?? data.last
  const examPrep = !!prep?.enabled
  // Маршруттағы орын: болжам (емтихан дағдыларының орташасы) бар болса — соны, әйтпесе деңгей тестінің жалпы деңгейі
  const pos = prep?.estimate?.overall ?? (r ? lvIdx(r.label === 'A1-ден төмен' ? null : r.overall) + 0.5 : null)
  const target = prep?.target?.idx ?? null
  return (
    <div className="mx-auto max-w-xl space-y-5" style={{ color: C.ink }}>
      <Route pos={pos} target={target} r={r} prep={prep} data={data} onTest={onTest} editGoal={editGoal} />
      {fresh && (
        <p className="rounded-2xl border px-4 py-3 text-[15px]" style={{ borderColor: C.green, background: '#EEF8F2' }}>
          Тест аяқталды. Қателерің төмендегі «Қателермен жұмысқа» түсті — бүгіннен қайталай бастауға болады.
        </p>
      )}
      {examPrep && prep!.plan.length > 0 && <Today prep={prep!} act={act} reload={reloadPrep} />}
      {prep?.course && <Course c={prep.course} open={openLesson} />}
      <button onClick={openWriting} className="flex w-full items-center gap-4 rounded-[22px] border bg-white px-5 py-4 text-left active:scale-[.99]" style={{ borderColor: C.rule }}>
        <span className="text-3xl">✍️</span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-extrabold">Writing · ИИ тексереді</span>
          <span className="block text-sm" style={{ color: C.mute }}>Деңгейіңе сай тапсырма. IELTS критерийлерімен баға, қателер және жақсартылған нұсқа</span>
        </span>
        <span className="font-bold" style={{ color: C.blue }}>→</span>
      </button>
      {r && <Report r={r} prep={prep} />}
      <Mistakes data={data} onReview={onReview} />
      {data.last && <Retake data={data} onTest={onTest} />}
    </div>
  )
}

// ─── Маршрут: A1 → C2 ───
function Route({ pos, target, r, prep, data, onTest, editGoal }: { pos: number | null; target: number | null; r: Result | null; prep: PrepData | null; data: View; onTest: () => void; editGoal: () => void }) {
  const cur = pos === null ? null : Math.max(0, Math.min(5.99, pos))
  const pct = (x: number) => `${(x / 6) * 100}%`
  const goal = prep?.goal
  const est = prep?.estimate
  return (
    <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_1px_0_#DDE3EE,0_12px_32px_-18px_rgba(15,27,61,.35)]">
      <div className="px-5 pb-2 pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-display text-[15px] font-bold" style={{ color: C.blue }}>
            Ato<span style={{ color: C.red }}>C</span> English
          </span>
          {prep?.enabled && (
            <button onClick={editGoal} className="text-sm font-semibold underline decoration-dotted underline-offset-4" style={{ color: goal ? C.mute : C.blue }}>
              {goal ? 'Мақсатты өзгерту' : 'Мақсат таңдау'}
            </button>
          )}
        </div>
        <h1 className="mt-2 font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.01em]">
          {cur === null ? 'Маршрутыңды бастайық' : r?.label === 'A1-ден төмен' && !est ? 'Сен жолдың басындасың' : `Сен ${CEFR[Math.floor(cur)]} бекетіндесің`}
        </h1>
        <p className="mt-1.5 text-[15px] leading-snug" style={{ color: C.mute }}>
          {cur === null
            ? 'Деңгей тесті сенің қай бекетте тұрғаныңды анықтайды: Vocabulary, Grammar, Reading және сөйлем құрау. 15–30 минут.'
            : !r && !data.open
              ? 'Бұл — сөздік тесті бойынша шамамен деңгей. Нақты деңгей мен күнделікті жоспар үшін толық деңгей тестін тапсыр.'
              : goal && prep?.target
              ? prep.pace?.ready
                ? `${prep.exam!.short} ${goal.target} мақсатына жеттің. Енді деңгейді бекіт.`
                : `Мақсат — ${prep.exam!.short} ${goal.target}, яғни ${prep.target.cefr}.${prep.pace?.weeks != null ? ` Емтиханға ${prep.pace.weeks} апта.` : ''}`
              : 'Жоспар мен болжам керек болса, емтихан мақсатыңды таңда.'}
        </p>
      </div>

      {/* Бекеттер сызығы */}
      <div className="relative mx-5 mb-1 mt-6 h-[74px]">
        <div className="absolute left-0 right-0 top-[22px] h-[3px] rounded-full" style={{ background: C.rule }} />
        {cur !== null && <div className="absolute left-0 top-[22px] h-[3px] rounded-full transition-[width] duration-700" style={{ width: pct(cur), background: C.blue }} />}
        {target !== null && cur !== null && target > cur && (
          <div className="absolute top-[22px] h-[3px]" style={{ left: pct(cur), width: pct(target - cur), backgroundImage: `repeating-linear-gradient(90deg, ${C.blue} 0 6px, transparent 6px 11px)`, opacity: 0.55 }} />
        )}
        {CEFR.map((l, i) => {
          const passed = cur !== null && cur >= i + 1
          const here = cur !== null && Math.floor(cur) === i
          return (
            <div key={l} className="absolute top-0 -translate-x-1/2 text-center" style={{ left: `calc(${pct(i + 0.5)})` }}>
              <div
                className="mx-auto mt-[15px] h-[17px] w-[17px] rounded-full border-[3px] bg-white"
                style={{ borderColor: passed || here ? C.blue : C.rule, background: passed ? C.blue : '#fff' }}
              />
              <div className="mt-2 font-display text-[13px] font-bold tabular-nums" style={{ color: here ? C.ink : passed ? C.blue : '#A0AABB' }}>
                {l}
              </div>
            </div>
          )
        })}
        {cur === null && (
          <div className="absolute left-0 top-[-6px] -translate-x-1/2" aria-hidden>
            <div className="rounded-md border border-dashed px-1.5 py-[1px] text-[11px] font-bold" style={{ borderColor: C.mute, color: C.mute }}>?</div>
          </div>
        )}
        {cur !== null && (
          <div className="absolute top-[-6px] -translate-x-1/2 transition-[left] duration-700" style={{ left: pct(cur) }} aria-label="Сен осындасың">
            <div className="rounded-md px-1.5 py-[1px] text-[11px] font-bold text-white" style={{ background: C.ink }}>сен</div>
            <div className="mx-auto h-0 w-0 border-x-[5px] border-t-[6px] border-x-transparent" style={{ borderTopColor: C.ink }} />
          </div>
        )}
        {target !== null && (
          <div className="absolute top-[-8px] -translate-x-[2px]" style={{ left: pct(target) }} aria-label="Мақсат">
            <svg width="18" height="26" viewBox="0 0 18 26"><path d="M2 1v24" stroke={C.red} strokeWidth="2.2" strokeLinecap="round" /><path d="M3 2h12l-3.5 4.5L15 11H3z" fill={C.red} /></svg>
          </div>
        )}
      </div>

      {/* Төменгі жолақ: болжам немесе тест */}
      {cur === null || data.open || !r ? (
        <div className="border-t px-5 py-4" style={{ borderColor: C.rule }}>
          <button onClick={onTest} className="w-full rounded-2xl py-3.5 text-[17px] font-bold text-white active:scale-[.99]" style={{ background: C.blue }}>
            {data.open ? 'Деңгей тестін жалғастыру' : 'Деңгей тестін бастау'}
          </button>
        </div>
      ) : est && prep?.goal ? (
        <div className="grid grid-cols-3 border-t text-center" style={{ borderColor: C.rule }}>
          <Cell label="Қазір" value={est.overallScore ?? '—'} sub={est.cefr ?? ''} />
          <Cell label="Мақсат" value={prep.goal.target} sub={prep.target?.cefr ?? ''} accent={C.red} border />
          <Cell label={prep.pace?.minutesPerDay ? 'Күніне' : 'Емтихан'} value={prep.pace?.minutesPerDay ? prep.pace.minutesPerDay : prep.goal.exam_date ? fmtDay(prep.goal.exam_date) : '—'} sub={prep.pace?.minutesPerDay && prep.pace.minutesPerDay > 120 ? 'минут, мерзім тығыз' : prep.pace?.minutesPerDay ? 'минут' : ''} />
        </div>
      ) : null}
      {data.outdated && cur !== null && !data.open && (
        <button onClick={onTest} className="w-full border-t px-5 py-3 text-left text-sm font-semibold" style={{ borderColor: C.rule, color: C.blue }}>
          Тест жаңартылды: Listening қосылды, сұрақтар көбейді. Нақтырақ деңгей үшін қайта тапсыр.
        </button>
      )}
    </section>
  )
}

function Cell({ label, value, sub, accent, border }: { label: string; value: string | number; sub?: string; accent?: string; border?: boolean }) {
  return (
    <div className={`px-2 py-3 ${border ? 'border-x' : ''}`} style={{ borderColor: C.rule }}>
      <div className="text-xs" style={{ color: C.mute }}>{label}</div>
      <div className="font-display text-[26px] font-extrabold leading-tight tabular-nums" style={{ color: accent ?? C.ink }}>{value}</div>
      <div className="text-[11px]" style={{ color: C.mute }}>{sub}</div>
    </div>
  )
}

// ─── Бағдарлама: деңгейдің 12 сабағы ───
function Course({ c, open }: { c: CourseView; open: (k: string) => void }) {
  const done = c.units.filter((u) => u.done).length
  const curIdx = c.units.findIndex((u) => u.key === c.current)
  return (
    <section>
      <div className="flex items-baseline justify-between px-1">
        <h2 className="font-display text-xl font-extrabold">Бағдарлама · {c.level}</h2>
        <span className="text-sm tabular-nums" style={{ color: C.mute }}>{done} / {c.units.length} сабақ</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: C.rule }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${(done / c.units.length) * 100}%`, background: C.green }} />
      </div>
      <div className="mt-3 overflow-hidden rounded-[22px] border bg-white" style={{ borderColor: C.rule }}>
        {c.units.map((u, i) => {
          const cur = u.key === c.current
          const locked = !u.done && !cur && curIdx >= 0 && i > curIdx
          return (
            <button
              key={u.key}
              disabled={locked}
              onClick={() => open(u.key)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left ${i ? 'border-t' : ''} ${locked ? 'opacity-45' : ''}`}
              style={{ borderColor: C.rule, background: cur ? '#EEF3FF' : undefined }}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold tabular-nums"
                style={u.done ? { background: C.green, color: '#fff' } : cur ? { background: C.blue, color: '#fff' } : { background: C.paper, color: C.mute }}
              >
                {u.done ? '✓' : locked ? '🔒' : u.n}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{u.topic}</span>
                {cur && <span className="block text-xs" style={{ color: C.blue }}>Келесі сабақ · ~30 минут</span>}
              </span>
              {!locked && <span className="text-sm font-bold" style={{ color: u.done ? C.mute : C.blue }}>{u.done ? 'Қайталау' : 'Бастау →'}</span>}
            </button>
          )
        })}
      </div>
      {done === c.units.length && <p className="mt-2 px-1 text-sm" style={{ color: C.green }}>Барлық сабақ өтті — келесі деңгейге өт! 🎉</p>}
    </section>
  )
}

// ─── Бүгінгі жоспар: сабақ кестесі ───
function Today({ prep, act, reload }: { prep: PrepData; act: (it: PlanItem) => void; reload: () => void }) {
  const total = prep.plan.reduce((a, x) => a + x.minutes, 0)
  const left = prep.plan.filter((x) => !x.done).reduce((a, x) => a + x.minutes, 0)
  const done = prep.plan.filter((x) => x.done).length
  const all = prep.plan.length > 0 && done === prep.plan.length
  return (
    <section>
      <div className="flex items-baseline justify-between px-1">
        <h2 className="font-display text-xl font-extrabold">Бүгін</h2>
        <span className="text-sm tabular-nums" style={{ color: C.mute }}>
          {all ? 'бәрі орындалды' : `${left} мин қалды`}
          {prep.streak > 1 ? `, ${prep.streak} күн қатарынан` : ''}
        </span>
      </div>
      <div className="mt-2 overflow-hidden rounded-[22px] border bg-white" style={{ borderColor: C.rule }}>
        {prep.plan.map((it, i) => (
          <Row key={i} it={it} first={i === 0} act={act} reload={reload} />
        ))}
        {prep.goal?.exam === 'det' && !prep.plan.some((x) => x.action.type === 'detmock') && (
          <button
            onClick={() => act({ id: 'mock', icon: '', title: '', sub: '', minutes: 30, done: false, action: { type: 'detmock' } })}
            className="flex w-full items-center justify-between border-t px-4 py-3 text-left text-sm font-semibold"
            style={{ borderColor: C.rule, color: C.blue }}
          >
            <span>Duolingo mock тапсыру (толық тест, 30 мин)</span>
          </button>
        )}
      </div>
      {total > 0 && (
        <div className="mt-2 flex h-1.5 gap-[3px] px-1">
          {prep.plan.map((x, i) => (
            <div key={i} className="h-full rounded-full transition-colors" style={{ flex: x.minutes, background: x.done ? C.green : C.rule }} />
          ))}
        </div>
      )}
    </section>
  )
}

const ICON: Record<string, string> = { placement: '🎯', review: '🔁', vocab: '📚', drill: '🧩', skill: '🎯', det: '🦉', mock: '🏁' }

function Row({ it, first, act, reload }: { it: PlanItem; first: boolean; act: (it: PlanItem) => void; reload: () => void }) {
  const [opened, setOpened] = useState(false)
  const link = it.action.type === 'link' ? it.action : null
  const mark = async () => {
    await fetch('/api/atocx/prep', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ done: it.id }) }).catch(() => null)
    reload()
  }
  const go = () => (link ? (window.open(link.href, '_blank', 'noopener'), setOpened(true)) : act(it))
  return (
    <div className={`flex items-center gap-3 px-4 py-3.5 ${first ? '' : 'border-t'}`} style={{ borderColor: C.rule }}>
      <span
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-[13px] font-bold"
        style={it.done ? { background: C.green, borderColor: C.green, color: '#fff' } : { borderColor: C.rule }}
        aria-label={it.done ? 'орындалды' : 'орындалмады'}
      >
        {it.done ? '✓' : ''}
      </span>
      <button disabled={it.done} onClick={go} className="min-w-0 flex-1 text-left disabled:cursor-default">
        <span className={`block text-[15px] font-semibold leading-tight ${it.done ? 'line-through decoration-1' : ''}`} style={{ color: it.done ? C.mute : C.ink }}>
          <span className="mr-1.5">{it.icon || ICON[it.id]}</span>
          {it.title}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug" style={{ color: C.mute }}>{it.sub}</span>
      </button>
      {it.done ? (
        <span className="shrink-0 text-xs tabular-nums" style={{ color: C.mute }}>{it.minutes} мин</span>
      ) : link && opened ? (
        <button onClick={mark} className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold text-white" style={{ background: C.green }}>Орындадым</button>
      ) : (
        <button onClick={go} className="shrink-0 rounded-full border-2 px-3 py-1 text-[13px] font-bold tabular-nums" style={{ borderColor: C.blue, color: C.blue }}>
          {it.minutes} мин
        </button>
      )}
    </div>
  )
}

// ─── Нәтиже парағы: дағдылар × CEFR ───
const ROWS: { k: string; name: string; exam?: 'reading' | 'listening' | 'writing' | 'speaking'; base?: 'vocab' | 'grammar' | 'reading' | 'listening' | 'sentence' }[] = [
  { k: 'reading', name: 'Reading', exam: 'reading', base: 'reading' },
  { k: 'writing', name: 'Writing', exam: 'writing' },
  { k: 'speaking', name: 'Speaking', exam: 'speaking' },
  { k: 'vocab', name: 'Vocabulary', base: 'vocab' },
  { k: 'grammar', name: 'Grammar', base: 'grammar' },
  { k: 'sentence', name: 'Сөйлем құрау', base: 'sentence' },
]
const SRC: Record<string, string> = { mock: 'mock', ai: 'ИИ', placement: 'тест', none: '' }

function Report({ r, prep }: { r: Result; prep: PrepData | null }) {
  const est = prep?.estimate
  const t = prep?.target ? Math.floor(prep.target.idx) : null
  const rows = ROWS.map((row) => {
    const e = row.exam && est ? est.skills[row.exam] : null
    const base = row.base ? r.skills[row.base] : undefined
    // Емтихан дағдысы — болжамнан (mock / ИИ / тест), негізгі дағды — деңгей тестінен
    const level: Cefr | null = e?.cefr ?? (base ? base.level : null)
    const known = e ? e.score !== null : !!base
    return { ...row, level, known, score: e?.score ?? null, src: e ? SRC[e.source] : base ? 'тест' : '' }
  }).filter((x) => x.known || x.exam)
  return (
    <section>
      <div className="flex items-baseline justify-between px-1">
        <h2 className="font-display text-xl font-extrabold">Нәтиже парағы</h2>
        <span className="text-sm" style={{ color: C.mute }}>{prep?.exam ? prep.exam.short : 'CEFR'}</span>
      </div>
      <div className="mt-2 overflow-hidden rounded-[22px] border bg-white px-4 pb-2" style={{ borderColor: C.rule }}>
        <div className="grid grid-cols-6 gap-[3px] border-b pb-1.5 pt-3 text-center font-display text-[11px] font-bold tabular-nums" style={{ borderColor: C.rule, color: C.mute }}>
          {CEFR.map((l, i) => (
            <div key={l} style={i === t ? { color: C.red } : undefined}>{l}</div>
          ))}
        </div>
        {rows.map((x, ri) => {
          const li = lvIdx(x.level)
          return (
            <div key={x.k} className={`py-2.5 ${ri ? 'border-t' : ''}`} style={{ borderColor: '#EDF1F7' }}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[14px] font-semibold">
                  {x.name}
                  {x.src && <span className="ml-1.5 text-[11px] font-normal" style={{ color: C.mute }}>{x.src} бойынша</span>}
                </span>
                {x.exam && <span className="font-display text-[16px] font-extrabold tabular-nums">{x.score ?? '?'}</span>}
              </div>
              <div className="mt-1.5 grid grid-cols-6 gap-[3px]">
                {CEFR.map((l, i) => (
                  <div
                    key={l}
                    className="h-[10px] rounded-[3px]"
                    style={{
                      background: !x.known ? 'transparent' : i < li ? '#9DB5EE' : i === li ? C.blue : '#EEF2F8',
                      border: !x.known ? `1.5px dashed ${C.rule}` : undefined,
                      boxShadow: i === t ? `inset 0 0 0 1.5px ${C.red}` : undefined,
                    }}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-2 px-1 text-[12px] leading-snug" style={{ color: C.mute }}>
        Көк жолақ — сенің деңгейің{t !== null ? ', қызыл жиек — мақсатың' : ''}. «?» — әлі тексерілмеген: Writing пен Speaking-ті жоспардағы тапсырма анықтайды.
      </p>
    </section>
  )
}

// ─── Қателермен жұмыс ───
function Mistakes({ data, onReview }: { data: View; onReview: () => void }) {
  const s = data.srs
  if (!s.learning && !s.mastered) return null
  const share = s.learning + s.mastered ? s.mastered / (s.learning + s.mastered) : 0
  return (
    <section className="rounded-[22px] border bg-white p-4" style={{ borderColor: C.rule }}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">Қателермен жұмыс</h2>
          <p className="text-[13px]" style={{ color: C.mute }}>Қате сұрақ 1, 3 және 7 күннен кейін қайта шығады. 3 рет қатарынан дұрыс жауап берсең, меңгерілді.</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display text-3xl font-extrabold tabular-nums" style={{ color: s.due ? C.red : C.green }}>{s.due}</div>
          <div className="text-[11px]" style={{ color: C.mute }}>бүгін</div>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: '#EEF2F8' }}>
        <div className="h-full rounded-full" style={{ width: `${share * 100}%`, background: C.green }} />
      </div>
      <div className="mt-1 flex justify-between text-[12px] tabular-nums" style={{ color: C.mute }}>
        <span>{s.mastered} меңгерілді</span>
        <span>{s.learning} үйренуде</span>
      </div>
      {s.weak.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {s.weak.slice(0, 5).map((w, i) => (
            <span key={i} className="rounded-full border px-2.5 py-1 text-[12px]" style={{ borderColor: C.rule }}>
              <b className="font-display">{w.level}</b> {w.topic} <span style={{ color: C.red }}>{w.n}</span>
            </span>
          ))}
        </div>
      )}
      <button disabled={!s.due} onClick={onReview} className="mt-4 w-full rounded-2xl py-3 text-[16px] font-bold text-white disabled:opacity-100" style={{ background: s.due ? C.blue : '#E7ECF4', color: s.due ? '#fff' : C.mute }}>
        {s.due ? `Қайталау: ${Math.min(15, s.due)} сұрақ` : 'Бүгінгісі бітті. Ертең жаңалары шығады'}
      </button>
    </section>
  )
}

function Retake({ data, onTest }: { data: View; onTest: () => void }) {
  return (
    <section className="px-1 pb-2 text-[14px]" style={{ color: C.mute }}>
      {data.history.length > 1 && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <span>Деңгей тарихы:</span>
          {data.history.map((h, i) => (
            <span key={i} className="font-display font-bold" style={{ color: i === data.history.length - 1 ? C.ink : C.mute }}>
              {i > 0 && <span className="mx-1 font-normal">→</span>}
              {h.overall}
            </span>
          ))}
        </div>
      )}
      {data.retakeAt && !data.open ? (
        <p>Келесі деңгей тесті {fmtDay(data.retakeAt)} ашылады.</p>
      ) : (
        <button onClick={onTest} className="font-semibold underline underline-offset-4" style={{ color: C.blue }}>
          {data.open ? 'Деңгей тестін жалғастыру' : 'Деңгей тестін қайта тапсыру'}
        </button>
      )}
    </section>
  )
}
