'use client'

// «Регресс жолы»: чемпион жолының қарама-қарсысы — дайындалмаса не болатынын оқушының өз деректерімен көрсетеді.
// Мақсаты — қорқыту емес, таңдауды көрнекі ету: екі жол, екі нәтиже.
import { useEffect, useMemo, useState } from 'react'
import { countdown, type SeasonConfig, type SeasonView } from '@/lib/bilimSeason'
import { NIS_GRANT_2026, NIS_SUBJECT_MIN } from '@/lib/nisGrant'
import { buildPath } from '@/components/bilim/ChampionPath'
import { loadLevelUp } from '@/components/bilim/LevelUp'

type WeeklyResult = { examId: string; title: string; score: number | null; max: number; place: number | null; of: number }
type Week = { week: { tasks: number; activeDays: number; pct: number | null }; prev: { tasks: number; pct: number | null } }

/** Дайындықсыз әр апта сайын білімнің шамамен 1,2%-ы ұмытылады деп аламыз (шартты модель) */
const DECAY = 0.012

export default function DubaraPath({ season, cfg, results, todayLeft, todayAll, onChampion }: { season: SeasonView; cfg: SeasonConfig; results: WeeklyResult[]; todayLeft: number; todayAll: number; onChampion: () => void }) {
  const steps = useMemo(() => buildPath(season, results), [season, results])
  const [w, setW] = useState<Week | null>(null)
  const [goal, setGoal] = useState(0)
  useEffect(() => {
    fetch('/api/bilim-test/week', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then(setW).catch(() => null)
    loadLevelUp().then((r) => setGoal(r.goalScore ?? 0)).catch(() => null)
  }, [])

  const me = season.rows.find((r) => r.me)
  const lastMonth = [...season.months].reverse().find((m) => me?.cells[m.month])
  const lastCell = lastMonth ? me!.cells[lastMonth.month]! : null
  const M = lastCell?.max || 1500
  const pts = steps.filter((s) => s.total !== null && s.max).map((s) => Math.round((s.total! / s.max!) * M))
  const last = lastCell?.total ?? pts[pts.length - 1] ?? 0
  const days = countdown(new Date(), new Date(cfg.examDate)).totalDays
  const weeks = Math.max(1, Math.ceil(days / 7))
  const fail = Math.round(last * Math.pow(1 - DECAY, weeks))
  const target = goal || 1250
  const champ = Math.min(M, Math.max(target, last))
  const schoolsNow = NIS_GRANT_2026.filter((s) => last >= s.min).length
  const schoolsFail = NIS_GRANT_2026.filter((s) => fail >= s.min).length

  // Пәндік шекті балл: жалпы балл жоғары болса да, бір пәннен шектен төмен — грант жоқ
  const subjRisk = lastMonth && lastCell
    ? NIS_SUBJECT_MIN.map((t) => {
        const sub = lastMonth.subjects.find((x) => x.id === t.id)
        if (!sub) return null
        const now = Number(lastCell.scores?.[t.id] ?? 0)
        const after = Math.round(now * Math.pow(1 - DECAY, weeks))
        return { name: t.name, min: Math.ceil(sub.max * t.share), now, after, max: sub.max }
      }).filter(Boolean) as { name: string; min: number; now: number; after: number; max: number }[]
    : []

  // Оқушының өз белгілері
  const signals = [
    { on: !!w && w.week.activeDays < 4, text: `Осы аптада ${w?.week.activeDays ?? 0} күн ғана белсенді болдың`, why: 'Аптасына 4 күннен аз дайындалатын оқушының білімі өспейді — тек орнында тұрады.' },
    { on: todayAll > 0 && todayLeft > 0, text: `Бүгінгі ${todayAll} тапсырманың ${todayLeft}-і орындалмаған`, why: '«Ертең жасаймын» деген әр күн — емтиханда жоғалған балл.' },
    { on: !!w && w.prev.tasks > 0 && w.week.tasks < w.prev.tasks, text: `Осы апта өткен аптадан аз жұмыс істедің (${w?.week.tasks} < ${w?.prev.tasks})`, why: 'Қарқын түскенін байқамай қалу — регресс жолының алғашқы белгісі.' },
    { on: !!w && w.week.pct !== null && w.week.pct < 60, text: `Күнделікті тестте дұрыс жауап ${w?.week.pct}%`, why: 'Қатеңді талдамасаң, сол қате емтиханда қайталанады.' },
  ]
  const mine = signals.filter((s) => s.on)

  const HABITS: [string, string][] = [
    ['«Ертең бастаймын»', 'Ертең ешқашан келмейді. 100 күннің 100-і де «ертең» болып өтеді.'],
    ['Қатемен жұмыс жасамау', 'Бір қате 3 рет қайталанса — бұл енді қате емес, әдет.'],
    ['Тек ұнайтын пәнді оқу', 'Математикадан 35%, сандық сипаттамадан 40%-дан төмен алсаң, жалпы балың қанша болса да грант жоқ.'],
    ['Апталық тестті өткізіп алу', 'Өзіңді тексермесең, қайда тұрғаныңды емтихан күні ғана білесің.'],
    ['Күніне 3 сағат телефон', 'Аптасына 21 сағат — бұл бір айлық толық курстың уақыты.'],
    ['Түсінбегенді сұрамау', 'Бүгін ұялып сұрамаған сұрақ — емтиханда шеше алмаған есеп.'],
    ['«Бәрібір үлгеремін»', 'Конкурс — 1 орынға ондаған оқушы. Олар қазір дайындалып жатыр.'],
  ]

  // ─── Сызба: екі жол ───
  const W = 340, H = 170, PL = 34, PR = 12, PT = 14, PB = 22
  const lo = Math.max(0, Math.floor((Math.min(fail, last, target) - 120) / 100) * 100)
  const hi = M
  const Y = (v: number) => PT + (1 - (v - lo) / Math.max(1, hi - lo)) * (H - PT - PB)
  const x0 = PL + 40, x1 = W - PR

  return (
    <section className="mb-5 overflow-hidden rounded-2xl border border-red-200 bg-gradient-to-b from-red-50 to-white">
      <div className="px-4 pt-4">
        <h3 className="text-lg font-extrabold text-red-700">📉 Регресс жолы</h3>
        <p className="mt-0.5 text-sm text-slate-600">Егер бүгіннен бастап дайындалмасаң, не болады? Сенің өз нәтижеңмен есептедік.</p>
      </div>

      <div className="px-2 pt-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Екі жолдың салыстыруы">
          {[lo, Math.round((lo + hi) / 2), hi].map((g) => (
            <g key={g}>
              <line x1={PL} x2={W - PR} y1={Y(g)} y2={Y(g)} stroke="#F1DADA" />
              <text x={PL - 4} y={Y(g) + 3} textAnchor="end" fontSize="9" fill="#A08080">{g}</text>
            </g>
          ))}
          <line x1={PL} x2={W - PR} y1={Y(target)} y2={Y(target)} stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="4 4" />
          <text x={PL + 2} y={Y(target) - 4} fontSize="9" fontWeight="700" fill="#B45309">{goal ? `мақсатың ${target}` : `грант деңгейі ~${target}`}</text>
          <line x1={x0} y1={Y(last)} x2={x1} y2={Y(champ)} stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1={x0} y1={Y(last)} x2={x1} y2={Y(fail)} stroke="#DC2626" strokeWidth="2.5" strokeDasharray="6 4" strokeLinecap="round" />
          <circle cx={x0} cy={Y(last)} r="5" fill="#2563EB" />
          <text x={x0} y={Y(last) + 16} textAnchor="middle" fontSize="10" fontWeight="800" fill="#1E3A8A">қазір {last}</text>
          <text x={x1} y={Y(champ) - 6} textAnchor="end" fontSize="10" fontWeight="800" fill="#15803D">🏆 {champ}</text>
          <text x={x1} y={Y(fail) + 14} textAnchor="end" fontSize="10" fontWeight="800" fill="#B91C1C">💀 ~{fail}</text>
          <text x={x1} y={H - 4} textAnchor="end" fontSize="9" fill="#A08080">емтихан · {weeks} апта</text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 px-4 pt-2 text-center">
        <div className="rounded-xl bg-emerald-50 p-2.5">
          <div className="text-xs font-semibold text-emerald-700">Чемпион жолы</div>
          <div className="text-2xl font-black text-emerald-700 tabular-nums">{champ}</div>
          <div className="text-[11px] text-emerald-800">{NIS_GRANT_2026.filter((s) => champ >= s.min).length} мектептің грант шегі</div>
        </div>
        <div className="rounded-xl bg-red-50 p-2.5">
          <div className="text-xs font-semibold text-red-700">Регресс жолы</div>
          <div className="text-2xl font-black text-red-700 tabular-nums">~{fail}</div>
          <div className="text-[11px] text-red-800">{schoolsFail} мектеп{schoolsNow > schoolsFail ? ` (қазір ${schoolsNow})` : ''}</div>
        </div>
      </div>
      <p className="px-4 pt-2 text-xs text-slate-500">
        Шартты болжам: дайындықсыз әр апта сайын білімнің ~1,2%-ы ұмытылады. Ал басқа оқушылар осы уақытта алға жылжиды — сондықтан нақты айырма бұдан да үлкен болады.
      </p>

      <div className="mx-4 mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border border-slate-200 bg-white p-2">
          <div className="text-xl font-black tabular-nums">{days}</div>
          <div className="text-[11px] text-slate-500">күн қалды</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2">
          <div className="text-xl font-black tabular-nums text-emerald-700">{days}</div>
          <div className="text-[11px] text-emerald-800">сағат — күніне 1 сағат оқысаң</div>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50 p-2">
          <div className="text-xl font-black tabular-nums text-red-700">0</div>
          <div className="text-[11px] text-red-800">сағат — регресс жолында</div>
        </div>
      </div>
      <p className="px-4 pt-1.5 text-xs text-slate-500">Күніне 30 минутты «кейін» деп қалдырсаң, емтиханға дейін ~{Math.round(days / 2)} сағат жоғалады — бұл {Math.max(1, Math.round(days / 2 / 40))} апталық толық курс.</p>

      {subjRisk.some((r) => r.after < r.min) && (
        <div className="mx-4 mt-3 rounded-xl border border-red-300 bg-white p-3 text-sm">
          <b className="text-red-700">🚫 Пәндік шекті балл</b>
          <ul className="mt-1 space-y-1">
            {subjRisk.map((r) => (
              <li key={r.name}>
                {r.name}: қазір <b>{r.now}</b>, регресс жолымен <b className={r.after < r.min ? 'text-red-600' : ''}>~{r.after}</b> — шегі <b>{r.min}</b>/{r.max}.
                {r.after < r.min && <span className="text-red-600"> Шектен төмен = жалпы балың қанша болса да грант жоқ.</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-3 border-t border-red-100 bg-white px-4 py-3">
        <div className="text-sm font-extrabold">{mine.length ? `🔴 Сенде қазір ${mine.length} белгі бар` : '🟢 Сенде қазір регресс белгісі жоқ — солай жалғастыр!'}</div>
        {mine.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {mine.map((s) => (
              <li key={s.text} className="rounded-lg bg-red-50 px-3 py-2 text-sm">
                <b className="text-red-700">{s.text}</b>
                <div className="text-xs text-slate-600">{s.why}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-red-100 bg-white px-4 py-3">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Регрессің 7 әдеті — бұлар 100% құлатады</div>
        <ol className="space-y-1.5">
          {HABITS.map(([h, d], i) => (
            <li key={h} className="flex gap-2 text-sm">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-600 text-[11px] font-bold text-white">{i + 1}</span>
              <span><b>{h}</b> — <span className="text-slate-600">{d}</span></span>
            </li>
          ))}
        </ol>
      </div>

      <div className="bg-slate-900 px-4 py-4 text-center text-white">
        <p className="text-lg font-extrabold">Жол екеу. Таңдау — сенде.</p>
        <p className="mt-1 text-sm text-white/70">Регресс жолына түсу үшін ештеңе істемеу жеткілікті. Чемпион жолы — күн сайынғы кішкене қадам.</p>
        <button onClick={onChampion} className="mt-3 rounded-xl bg-amber-400 px-5 py-2.5 font-extrabold text-slate-900">🏆 Чемпион жолын таңдаймын</button>
      </div>
    </section>
  )
}
