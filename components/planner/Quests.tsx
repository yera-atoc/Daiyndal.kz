'use client'

// НЗМ квесттері: әлсіз тұстар, кеңестер, тәсілдер. Сабақты оқы → 3 сұрақ → бәрі дұрыс болса ұпай + жоспарға тапсырма.
import { useEffect, useState } from 'react'

type QView = { id: string; icon: string; title: string; cat: string; points: number; lesson: string[]; task: string; checks: { q: string; o: string[] }[] }
type Weak = { exam: string; subjects: { name: string; pct: number }[]; topics: { subject: string; topic: string; pct: number; correct: number; total: number }[] } | null
type Data = { quests: QView[]; done: Record<string, string>; points: number; board: { name: string; points: number; me: boolean }[]; weak: Weak; error?: string }

const bar = (p: number) => (p >= 70 ? 'bg-emerald-500' : p >= 50 ? 'bg-amber-400' : 'bg-red-500')

export function useQuests() {
  const [d, setD] = useState<Data | null>(null)
  const load = () => fetch('/api/bilim-test/quest', { cache: 'no-store' }).then((r) => r.json()).then(setD).catch(() => setD(null))
  useEffect(() => { void load() }, [])
  return { d, load }
}

export function QuestBoard({ board, title = '🏅 Квест рейтингі' }: { board: Data['board']; title?: string }) {
  if (!board.length) return null
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="font-bold">{title}</h2>
      <p className="mb-2 text-xs text-slate-500">Квестті орындап, ұпай жина. Топтағы орның осында.</p>
      <ol className="divide-y divide-slate-100">
        {board.slice(0, 15).map((r, i) => (
          <li key={r.name} className={`flex items-center gap-3 py-2 ${r.me ? 'rounded-lg bg-blue-50 px-2 font-bold' : ''}`}>
            <span className="w-6 text-center text-sm font-bold text-slate-400">{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
            <span className="min-w-0 flex-1 truncate">{r.name}{r.me ? ' (сен)' : ''}</span>
            <span className="font-extrabold text-amber-600">{r.points}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function Quests({ onTask }: { onTask?: () => void }) {
  const { d, load } = useQuests()
  const [open, setOpen] = useState<string | null>(null)
  if (!d) return null
  if (d.error) return <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{d.error}</div>
  const doneN = Object.keys(d.done).length
  const total = d.quests.reduce((a, q) => a + q.points, 0)
  const cur = d.quests.find((q) => q.id === open)
  return (
    <div className="mt-5 space-y-3">
      <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-4 text-white shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold opacity-90">КВЕСТТЕР</div>
            <div className="text-xl font-extrabold">Чемпионның жолы</div>
            <div className="text-sm opacity-95">Оқы → 3 сұраққа жауап бер → ұпай ал. Тапсырма жоспарыңа өзі түседі.</div>
          </div>
          <div className="shrink-0 rounded-2xl bg-white/20 px-3 py-2 text-center">
            <div className="text-2xl font-extrabold">{d.points}</div>
            <div className="text-[11px]">/ {total} ұпай</div>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/30"><div className="h-full rounded-full bg-white" style={{ width: `${(doneN / d.quests.length) * 100}%` }} /></div>
        <div className="mt-1 text-xs opacity-90">{doneN} / {d.quests.length} квест орындалды</div>
      </div>

      {cur ? (
        <QuestView q={cur} done={!!d.done[cur.id]} weak={cur.id === 'weak' ? d.weak : undefined} onBack={() => setOpen(null)} onPassed={() => { void load(); onTask?.() }} />
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {d.quests.map((q) => {
            const done = !!d.done[q.id]
            return (
              <button key={q.id} onClick={() => { setOpen(q.id); window.scrollTo({ top: 0 }) }} className={`rounded-2xl border-2 p-3 text-left shadow-sm active:scale-[.98] ${done ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{q.icon}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${done ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-800'}`}>{done ? '✓' : `+${q.points}`}</span>
                </div>
                <div className="mt-1 text-[11px] font-semibold text-slate-400">{q.cat}</div>
                <div className="text-sm font-bold leading-tight">{q.title}</div>
              </button>
            )
          })}
        </div>
      )}
      <QuestBoard board={d.board} />
    </div>
  )
}

function QuestView({ q, done, weak, onBack, onPassed }: { q: QView; done: boolean; weak?: Weak; onBack: () => void; onPassed: () => void }) {
  const [ans, setAns] = useState<number[]>(q.checks.map(() => -1))
  const [res, setRes] = useState<{ ok: boolean; correct: boolean[]; points?: number; task?: boolean; already?: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const check = async () => {
    setBusy(true)
    const r = await fetch('/api/bilim-test/quest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: q.id, answers: ans }) }).then((x) => x.json()).catch(() => null)
    setBusy(false)
    if (!r || r.error) return
    setRes(r)
    if (r.ok && !r.already) onPassed()
  }
  return (
    <div className="space-y-3">
      <button onClick={onBack} className="text-sm font-semibold text-blue-600">← Квесттер</button>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-3xl">{q.icon}</div>
        <div className="text-xs font-semibold text-slate-400">{q.cat} · +{q.points} ұпай</div>
        <h2 className="text-xl font-extrabold">{q.title}</h2>
        {weak !== undefined && (
          <div className="mt-3 rounded-xl bg-slate-50 p-3">
            {weak ? (
              <>
                <div className="text-xs font-bold text-slate-500">Соңғы сынақ: {weak.exam}</div>
                <div className="mt-2 space-y-1.5">
                  {weak.subjects.map((s) => (
                    <div key={s.name} className="grid grid-cols-[minmax(0,1fr)_100px_40px] items-center gap-2 text-sm">
                      <span className="truncate">{s.name}</span>
                      <span className="h-2 overflow-hidden rounded-full bg-slate-200"><span className={`block h-full ${bar(s.pct)}`} style={{ width: `${s.pct}%` }} /></span>
                      <b className="text-right">{s.pct}%</b>
                    </div>
                  ))}
                </div>
                {weak.topics.length > 0 && (
                  <>
                    <div className="mt-3 text-xs font-bold text-red-600">Ең әлсіз тақырыптарың:</div>
                    <ul className="mt-1 space-y-1 text-sm">
                      {weak.topics.map((t) => <li key={t.subject + t.topic}>• <b>{t.topic}</b> <span className="text-slate-500">({t.subject}, {t.correct}/{t.total})</span></li>)}
                    </ul>
                  </>
                )}
              </>
            ) : (
              <div className="text-sm text-slate-500">Талдау үшін жарияланған сынақ нәтижең әлі жоқ. Сынақ тапсырғаннан кейін осында шығады.</div>
            )}
          </div>
        )}
        <ul className="mt-3 space-y-2">
          {q.lesson.map((l, i) => <li key={i} className="flex gap-2 text-[15px] leading-relaxed"><span className="mt-0.5 text-amber-500">◆</span><span>{l}</span></li>)}
        </ul>
        <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm"><b>Практикалық тапсырма:</b> {q.task}</div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="font-bold">✅ Түсіндің бе? Тексер</h3>
        {done && !res && <p className="mt-1 text-sm text-emerald-700">Бұл квест орындалған. Қайта тексеріп көруге болады.</p>}
        {q.checks.map((c, i) => (
          <div key={i} className="mt-3">
            <div className="text-sm font-semibold">{i + 1}. {c.q}</div>
            <div className="mt-1.5 grid gap-1.5">
              {c.o.map((o, j) => {
                const picked = ans[i] === j
                const tone = res && picked ? (res.correct[i] ? 'border-emerald-500 bg-emerald-50' : 'border-red-400 bg-red-50') : picked ? 'border-blue-600 bg-blue-50' : 'border-slate-200'
                return (
                  <button key={j} onClick={() => { setRes(null); setAns(ans.map((v, k) => (k === i ? j : v))) }} className={`rounded-xl border-2 px-3 py-2 text-left text-sm ${tone}`}>{o}</button>
                )
              })}
            </div>
          </div>
        ))}
        {res && (
          <div className={`mt-3 rounded-xl p-3 text-sm font-semibold ${res.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
            {res.ok
              ? res.already
                ? 'Дұрыс! Ұпай бұрын берілген.'
                : `Керемет! +${res.points} ұпай.${res.task ? ' Практикалық тапсырма бүгінгі жоспарыңа қосылды.' : ''}`
              : `${res.correct.filter(Boolean).length} / ${res.correct.length} дұрыс. Сабақты тағы бір оқып, қайта көр.`}
          </div>
        )}
        <button disabled={busy || ans.includes(-1)} onClick={check} className="mt-3 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white disabled:opacity-40">{busy ? 'Тексерілуде…' : 'Тексеру'}</button>
      </div>
    </div>
  )
}
