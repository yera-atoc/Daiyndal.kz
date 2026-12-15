'use client'

// Қате сұрақтың қысқа видео-түсіндірмесі (Reels сияқты): шарт → қадамдар → қате неге қате → жауап.
// Өзі ойнайды; экранның сол/оң жағын басса — алдыңғы/келесі, ортасы — тоқтату.
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Pause, Play, RotateCcw, X } from 'lucide-react'
import { splitMarks, type Solution } from '@/lib/solutions'
import { renderMath } from '@/components/bilim/MathText'

type Scene = { kind: 'cond' | 'step' | 'trap' | 'answer'; i?: number; caption: string; ms: number }
const HOT = ['#E5383B', '#16A34A', '#F59E0B', '#2B6BF3']
const UNDER = ['#16A34A', '#E5383B', '#2B6BF3', '#F59E0B']
const dur = (s: string, min = 2600) => Math.min(7000, Math.max(min, 1400 + s.length * 55))

function Marked({ s }: { s: string }) {
  let k = 0
  return (
    <>
      {splitMarks(s).map((p, i) =>
        p.hot ? (
          <span key={i} className="font-extrabold" style={{ color: HOT[k++ % HOT.length] }}>{renderMath(p.t)}</span>
        ) : (
          <span key={i}>{renderMath(p.t)}</span>
        )
      )}
    </>
  )
}

/** Шарт мәтіні: маңызды сөздердің асты түрлі түспен сызылады */
function Underlined({ text, keys, play }: { text: string; keys: string[]; play: boolean }) {
  const parts = useMemo(() => {
    if (!keys.length) return [{ t: text, k: -1 }]
    const esc = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    return text.split(new RegExp(`(${esc.join('|')})`)).filter(Boolean).map((t) => ({ t, k: keys.indexOf(t) }))
  }, [text, keys])
  return (
    <>
      {parts.map((p, i) =>
        p.k < 0 ? (
          <span key={i}>{renderMath(p.t)}</span>
        ) : (
          <span
            key={i}
            className="reel-under"
            style={{ backgroundImage: `linear-gradient(${UNDER[p.k % UNDER.length]}, ${UNDER[p.k % UNDER.length]})`, animationDelay: `${300 + p.k * 450}ms`, animationPlayState: play ? 'running' : 'paused' }}
          >
            {renderMath(p.t)}
          </span>
        )
      )}
    </>
  )
}

export default function SolutionReel({
  n,
  question,
  options,
  correct,
  mine,
  load,
  onClose,
}: {
  n: number
  question: string
  options: string[]
  correct: string
  mine: string
  load: () => Promise<Solution>
  onClose: () => void
}) {
  const [sol, setSol] = useState<Solution | null>(null)
  const [err, setErr] = useState('')
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [t, setT] = useState(0) // ағымдағы көріністің өткен уақыты (мс)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const letters = 'ABCDE'.slice(0, options.length).split('')
  const right = options[letters.indexOf(correct)] ?? ''
  const wrong = mine && mine !== correct ? mine : ''

  useEffect(() => {
    let alive = true
    load().then((s) => alive && setSol(s)).catch((e) => alive && setErr(e.message || 'Жүктелмеді'))
    return () => { alive = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    const o = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [onClose])

  const scenes: Scene[] = useMemo(() => {
    if (!sol) return []
    const s: Scene[] = [{ kind: 'cond', caption: 'Есептің шарты · түрлі сызықтар — маңызды сөздер', ms: dur(question, 3800) }]
    sol.steps.forEach((st, i) => s.push({ kind: 'step', i, caption: st.say || st.line, ms: dur(st.say || st.line) }))
    if (wrong && sol.traps[wrong]) s.push({ kind: 'trap', caption: sol.traps[wrong], ms: dur(sol.traps[wrong], 3200) })
    s.push({ kind: 'answer', caption: sol.tip ? `💡 ${sol.tip}` : 'Енді өзің қайта шығарып көр!', ms: 5000 })
    return s
  }, [sol, question, wrong])

  const end = idx >= scenes.length - 1 && t >= (scenes[idx]?.ms ?? 0)
  useEffect(() => {
    if (!scenes.length || paused || end) return
    const t0 = performance.now()
    const base = t
    let raf = 0
    const loop = (now: number) => {
      const el = base + (now - t0)
      const ms = scenes[idx].ms
      if (el >= ms) {
        if (idx < scenes.length - 1) { setIdx(idx + 1); setT(0) } else setT(ms)
        return
      }
      setT(el)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [scenes, idx, paused]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = (i: number) => { setIdx(Math.max(0, Math.min(scenes.length - 1, i))); setT(0) }
  const scene = scenes[idx]
  const stepsShown = scene?.kind === 'step' ? scene.i! + 1 : scene && scene.kind !== 'cond' ? sol?.steps.length ?? 0 : 0

  if (!mounted) return null
  return createPortal(
    <div className="beles-type fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/80 p-0 backdrop-blur-sm sm:p-4" onClick={onClose}>
      <div className="relative flex h-[100dvh] w-full max-w-[440px] flex-col overflow-hidden bg-white sm:h-[min(860px,94dvh)] sm:rounded-[28px] sm:shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Прогресс жолақтары */}
        <div className="flex gap-1 px-3 pt-[max(env(safe-area-inset-top),10px)]">
          {(scenes.length ? scenes : [{ ms: 1 }]).map((s, i) => (
            <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-slate-900" style={{ width: i < idx ? '100%' : i === idx && scenes.length ? `${(t / s.ms) * 100}%` : '0%' }} />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between px-4 pt-3">
          <div className="flex items-center gap-2">
            <img src="/beles-logo.png" alt="Beles" className="h-6 w-auto" />
          </div>
          <div className="flex items-center gap-1">
            {scenes.length > 0 && (
              <button onClick={() => (end ? (go(0), setPaused(false)) : setPaused(!paused))} className="grid h-9 w-9 place-items-center rounded-full bg-slate-100" aria-label={paused ? 'Ойнату' : 'Тоқтату'}>
                {end ? <RotateCcw size={17} /> : paused ? <Play size={17} /> : <Pause size={17} />}
              </button>
            )}
            <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-slate-100" aria-label="Жабу"><X size={19} /></button>
          </div>
        </div>
        <div className="px-5 pt-2 text-center">
          <h2 className="text-[28px] leading-tight">{n}-есеп</h2>
          {sol?.topic && <div className="text-xs font-semibold uppercase tracking-wider text-blue-600">{sol.topic}</div>}
        </div>

        {/* Көрініс */}
        <div className="relative min-h-0 flex-1 overflow-hidden px-5 py-4">
          {!sol && !err && (
            <div className="grid h-full place-items-center text-center">
              <div>
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
                <p className="mt-4 text-sm font-semibold">Видео-түсіндірме дайындалуда…</p>
                <p className="mt-1 text-xs text-slate-500">Алғашқы рет бірнеше секунд алады</p>
              </div>
            </div>
          )}
          {err && <div className="grid h-full place-items-center text-center text-sm text-red-600">{err}</div>}

          {sol && scene && (
            <div className="flex h-full flex-col">
              {scene.kind === 'cond' ? (
                <div key="cond" className="reel-in rounded-2xl bg-slate-50 p-4 text-[17px] font-medium leading-relaxed">
                  <Underlined text={question} keys={sol.key} play={!paused} />
                  <div className="mt-3 grid grid-cols-2 gap-1.5 text-[15px]">
                    {options.map((o, i) => (
                      <div key={i} className="rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-slate-200"><b className="mr-1.5 text-slate-400">{letters[i]}</b>{renderMath(o)}</div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <p className="line-clamp-2 text-center text-[13px] text-indigo-600">Сұрақ: {question}</p>
                  <div className="mt-3 flex flex-1 flex-col items-center justify-center gap-3 overflow-hidden pb-6">
                    {sol.steps.slice(0, stepsShown).map((st, i) => {
                      const now = scene.kind === 'step' && i === scene.i
                      return (
                        <div key={i} className={`max-w-full text-center leading-snug tabular-nums transition-opacity duration-500 ${st.line.length > 48 ? 'text-[16px] font-semibold' : 'text-[22px] font-bold'} ${now ? 'reel-in' : ''}`} style={{ opacity: now || scene.kind !== 'step' ? 1 : 0.55 }}>
                          <Marked s={st.line} />
                        </div>
                      )
                    })}
                    {scene.kind === 'trap' && (
                      <div className="reel-in mt-2 w-full rounded-2xl bg-red-50 p-3 text-center ring-1 ring-red-200">
                        <div className="text-xs font-bold uppercase tracking-wide text-red-600">Сен {wrong} таңдадың</div>
                        <div className="mt-0.5 text-lg font-bold text-red-700 line-through decoration-2">{renderMath(options[letters.indexOf(wrong)] ?? '')}</div>
                      </div>
                    )}
                    {scene.kind === 'answer' && (
                      <div className="reel-pop mt-3 w-full rounded-2xl bg-emerald-50 p-4 text-center ring-2 ring-emerald-300">
                        <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">Жауабы</div>
                        <div className={`mt-1 font-extrabold leading-tight text-indigo-700 ${right.length > 24 ? 'text-xl' : 'text-[34px]'}`}>{correct}) {renderMath(right)}</div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
          {/* Басу аймақтары: сол — артқа, оң — алға, ортасы — тоқтату */}
          {sol && (
            <div className="absolute inset-0 grid grid-cols-[1fr_1.2fr_1fr]">
              <button aria-label="Алдыңғы" onClick={() => go(idx - 1)} />
              <button aria-label="Тоқтату" onClick={() => (end ? go(0) : setPaused(!paused))} />
              <button aria-label="Келесі" onClick={() => go(idx + 1)} />
            </div>
          )}
        </div>

        {/* Субтитр */}
        <div className="px-4 pb-[max(env(safe-area-inset-bottom),14px)]">
          <div key={idx} className="reel-in flex min-h-[84px] items-center justify-center rounded-2xl bg-slate-100 px-4 py-3 text-center text-[15px] font-semibold leading-snug">
            {scene ? <Marked s={scene.caption} /> : '…'}
          </div>
          <div className="mt-2 text-center text-[11px] font-semibold text-slate-400">Beles education · НЗМ дайындық</div>
        </div>
      </div>
    </div>,
    document.body
  )
}
