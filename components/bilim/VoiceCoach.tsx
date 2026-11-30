'use client'
// Дауыстық көмекші: маскотты басып тұрып сөйле (Gemini Live). Токен серверден — негізгі кілт құрылғыға түспейді.
import { useCallback, useEffect, useRef, useState } from 'react'
import { GoogleGenAI, type Session } from '@google/genai'
import Mascot, { type MascotState } from './Mascot'
import { downsample, floatToPcm16, fromBase64, level, pcm16ToFloat, toBase64 } from '@/lib/pcm'

type Line = { who: 'me' | 'bot'; text: string }
const WORKLET = `class P extends AudioWorkletProcessor{process(i){const c=i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor('p',P)`

export default function VoiceCoach({ name, onClose }: { name: string; onClose: () => void }) {
  const [phase, setPhase] = useState<'idle' | 'connecting' | 'live' | 'ended'>('idle')
  const [state, setState] = useState<MascotState>('idle')
  const [mouth, setMouth] = useState(0)
  const [lines, setLines] = useState<Line[]>([])
  const [err, setErr] = useState('')
  const [left, setLeft] = useState(0)
  const [talking, setTalking] = useState(false)

  const sess = useRef<Session | null>(null)
  const ctxIn = useRef<AudioContext | null>(null)
  const ctxOut = useRef<AudioContext | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const analyser = useRef<AnalyserNode | null>(null)
  const sources = useRef<AudioBufferSourceNode[]>([])
  const nextAt = useRef(0)
  const holding = useRef(false)
  const pressAt = useRef(0)
  const latched = useRef(false)
  const endAt = useRef(0)
  const endRef = useRef<HTMLDivElement>(null)
  const first = name.trim().split(/\s+/).slice(-1)[0]

  const addText = useCallback((who: Line['who'], t: string) => {
    if (!t) return
    setLines((l) => (l.length && l[l.length - 1].who === who ? [...l.slice(0, -1), { who, text: l[l.length - 1].text + t }] : [...l, { who, text: t }]))
  }, [])

  const stopPlayback = useCallback(() => {
    sources.current.forEach((s) => { try { s.stop() } catch {} })
    sources.current = []
    nextAt.current = 0
  }, [])

  const cleanup = useCallback(() => {
    try { sess.current?.close() } catch {}
    sess.current = null
    stopPlayback()
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    ctxIn.current?.close().catch(() => {})
    ctxOut.current?.close().catch(() => {})
    ctxIn.current = ctxOut.current = null
  }, [stopPlayback])

  useEffect(() => () => cleanup(), [cleanup])
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [lines])

  // ауыз қозғалысы: шығыс дыбыс деңгейі
  useEffect(() => {
    if (phase !== 'live') return
    let raf = 0
    const buf = new Float32Array(512)
    const tick = () => {
      if (analyser.current) { analyser.current.getFloatTimeDomainData(buf); setMouth(level(buf)) }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase])

  // кері санақ
  useEffect(() => {
    if (phase !== 'live') return
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endAt.current - Date.now()) / 1000))
      setLeft(s)
      if (s <= 0) { cleanup(); setPhase('ended'); setState('idle') }
    }, 500)
    return () => clearInterval(id)
  }, [phase, cleanup])

  async function start() {
    setErr('')
    setPhase('connecting')
    try {
      const out = new AudioContext({ sampleRate: 24000 })
      await out.resume() // iOS: тек пайдаланушы басқанда
      ctxOut.current = out
      const an = out.createAnalyser()
      an.fftSize = 512
      an.connect(out.destination)
      analyser.current = an

      const ms = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
      stream.current = ms
      const r = await fetch('/api/bilim-test/coach/voice', { method: 'POST' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Қосыла алмады')

      const ai = new GoogleGenAI({ apiKey: j.token, httpOptions: { apiVersion: 'v1alpha' } })
      const session = await ai.live.connect({
        model: j.model,
        config: {} as any, // нақты конфиг токенде бекітілген
        callbacks: {
          onmessage: (m) => {
            const c = m.serverContent
            if (!c) return
            if (c.interrupted) { stopPlayback(); setState('idle') }
            if (c.inputTranscription?.text) addText('me', c.inputTranscription.text)
            if (c.outputTranscription?.text) addText('bot', c.outputTranscription.text)
            for (const p of c.modelTurn?.parts ?? []) {
              const d = p.inlineData?.data
              if (d && ctxOut.current) {
                setState('speaking')
                const f = pcm16ToFloat(fromBase64(d))
                const b = ctxOut.current.createBuffer(1, f.length, 24000)
                b.copyToChannel(f as any, 0)
                const s = ctxOut.current.createBufferSource()
                s.buffer = b
                s.connect(analyser.current!)
                const t = Math.max(ctxOut.current.currentTime + 0.03, nextAt.current)
                s.start(t)
                nextAt.current = t + b.duration
                sources.current.push(s)
                s.onended = () => { sources.current = sources.current.filter((x) => x !== s); if (!sources.current.length) setState((st) => (st === 'speaking' ? 'idle' : st)) }
              }
            }
            if (c.turnComplete && !sources.current.length) setState('idle')
          },
          onerror: () => setErr('Байланыс үзілді. Қайта бастап көр.'),
          onclose: () => { setPhase((p) => (p === 'live' ? 'ended' : p)); setState('idle') },
        },
      })
      sess.current = session

      // микрофон → 16 кГц PCM16
      const inp = new AudioContext()
      ctxIn.current = inp
      await inp.resume()
      const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }))
      await inp.audioWorklet.addModule(url)
      URL.revokeObjectURL(url)
      const node = new AudioWorkletNode(inp, 'p')
      node.port.onmessage = (e) => {
        if (!holding.current || !sess.current) return
        const pcm = floatToPcm16(downsample(e.data as Float32Array, inp.sampleRate, 16000))
        sess.current.sendRealtimeInput({ audio: { data: toBase64(pcm), mimeType: 'audio/pcm;rate=16000' } })
      }
      const src = inp.createMediaStreamSource(ms)
      const mute = inp.createGain()
      mute.gain.value = 0
      src.connect(node).connect(mute).connect(inp.destination)

      endAt.current = Date.now() + (j.maxSeconds ?? 300) * 1000
      setLeft(j.maxSeconds ?? 300)
      setPhase('live')
      // көмекші бірінші сәлемдеседі
      session.sendClientContent({ turns: [{ role: 'user', parts: [{ text: `Сәлем! Менің атым ${first}.` }] }], turnComplete: true })
      setState('thinking')
    } catch (e: any) {
      cleanup()
      setPhase('idle')
      setErr(e?.name === 'NotAllowedError' ? 'Микрофонға рұқсат бер (браузер баптауында).' : e?.message || 'Қате')
    }
  }

  function begin() {
    if (phase !== 'live' || holding.current || !sess.current) return
    stopPlayback()
    holding.current = true
    pressAt.current = Date.now()
    setTalking(true)
    setState('listening')
    sess.current.sendRealtimeInput({ activityStart: {} })
  }
  function finish() {
    if (!holding.current || !sess.current) return
    holding.current = false
    setTalking(false)
    setState('thinking')
    sess.current.sendRealtimeInput({ activityEnd: {} })
  }
  const down = () => {
    if (latched.current) { latched.current = false; finish(); return }
    begin()
  }
  const up = () => {
    if (!holding.current) return
    if (Date.now() - pressAt.current < 350) { latched.current = true; return } // қысқа басу — қосулы қалады, келесі басуда тоқтайды
    finish()
  }

  const mm = String(Math.floor(left / 60)).padStart(1, '0') + ':' + String(left % 60).padStart(2, '0')
  const hint = phase === 'live' ? (talking ? 'Сөйле… жібергенде қоя бер' : state === 'speaking' ? 'Белес сөйлеп жатыр · үзу үшін бас' : state === 'thinking' ? 'Ойланып жатыр…' : 'Басып тұрып сөйле') : ''

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white">
      <div className="flex items-center justify-between px-4 pt-4">
        <button onClick={() => { cleanup(); onClose() }} className="rounded-full bg-white/10 px-4 py-2 text-sm">✕ Жабу</button>
        {phase === 'live' && <span className={`text-sm tabular-nums ${left < 30 ? 'text-rose-300' : 'text-slate-300'}`}>{mm}</span>}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4">
        <Mascot state={state} mouth={mouth} size={230} />
        <p className="min-h-[1.5rem] text-sm text-slate-300">{hint}</p>
        {err && <p className="max-w-xs text-center text-sm text-rose-300">{err}</p>}
        {phase === 'ended' && <p className="text-sm text-slate-300">Сессия аяқталды. Қайта сөйлесу үшін төмендегі батырманы бас.</p>}
      </div>

      <div className="mx-auto h-28 w-full max-w-md space-y-2 overflow-y-auto px-4 text-sm">
        {lines.slice(-6).map((l, i) => (
          <p key={i} className={l.who === 'me' ? 'text-right text-cyan-200' : 'text-left text-slate-100'}>{l.text}</p>
        ))}
        <div ref={endRef} />
      </div>

      <div className="flex flex-col items-center gap-2 px-4 pb-8 pt-3">
        {phase === 'live' ? (
          <button
            onPointerDown={(e) => { e.preventDefault(); down() }}
            onPointerUp={up}
            onPointerCancel={() => { latched.current = false; finish() }}
            onContextMenu={(e) => e.preventDefault()}
            style={{ touchAction: 'none', WebkitUserSelect: 'none', userSelect: 'none' }}
            className={`h-20 w-20 rounded-full text-3xl shadow-lg transition ${talking ? 'scale-110 bg-cyan-400 text-slate-950' : 'bg-white text-slate-950'}`}
            aria-label="Басып тұрып сөйле"
          >
            🎙
          </button>
        ) : (
          <button onClick={start} disabled={phase === 'connecting'} className="rounded-full bg-cyan-400 px-8 py-3.5 text-base font-bold text-slate-950 disabled:opacity-50">
            {phase === 'connecting' ? 'Қосылып жатыр…' : phase === 'ended' ? 'Қайта бастау' : 'Сөйлесуді бастау'}
          </button>
        )}
        <p className="text-center text-[11px] text-slate-500">Көмекші — ИИ, қателесуі мүмкін. Сессия 5 минутқа дейін.</p>
      </div>
    </div>
  )
}
