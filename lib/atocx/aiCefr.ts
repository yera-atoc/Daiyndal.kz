// Duolingo English Test форматындағы Writing / Speaking-ті ИИ бағалауы: CEFR бойынша (A1–C2), сосын DET шкаласына (10–160).
import { askLLM, provider } from '../llm'
import type { AiResult } from '../aiGrade'
import { idxToScore } from './exams'

const LANG = `Write all feedback text (summary, strengths, improve, why) in KAZAKH (Cyrillic), simple and friendly for a school student. Keep quoted English examples, corrections and the improved version in English.`
const SYS = (kind: 'writing' | 'speaking') => `You are an experienced English assessor for the Duolingo English Test (DET). Rate the candidate's ${kind === 'writing' ? 'written response' : 'spoken response (given as an automatic speech-to-text transcript; recognition errors are possible, pronunciation cannot be heard)'} holistically on the CEFR scale.
Return a CEFR index from 0 to 6 with one decimal: 0–1 = A1, 1–2 = A2, 2–3 = B1, 3–4 = B2, 4–5 = C1, 5–6 = C2 (e.g. 3.4 = solid lower B2). Judge task completion, development of ideas, vocabulary range, grammatical accuracy and coherence${kind === 'speaking' ? ', and fluency (estimated from length and continuity)' : ''}. Very short or off-topic answers score low. Do not inflate.
${LANG}
Return ONLY a JSON object, no markdown:
{"cefr": number, "summary": "2–3 sentences", "strengths": ["…"], "improve": ["concrete step", "…"], "fixes": [{"from": "exact phrase from the answer", "to": "corrected phrase", "why": "short reason"}], "better": "improved version of 2–4 key sentences"}
Give 3–8 fixes taken verbatim from the answer.`

export async function gradeDet(o: { kind: 'writing' | 'speaking'; task: string; prompt: string; answer: string; seconds: number }): Promise<AiResult & { idx: number }> {
  const n = o.answer.trim().split(/\s+/).filter(Boolean).length
  const user = `TASK: ${o.prompt.slice(0, 2000)}
${o.kind === 'speaking' ? `SPEAKING TIME: ${Math.round(o.seconds)} s · ${n} words` : `WORDS: ${n}`}
RESPONSE:
"""
${o.answer.slice(0, 8000) || '(empty)'}
"""`
  const text = await askLLM({ system: [SYS(o.kind)], messages: [{ role: 'user', content: user }], maxTokens: 1500, model: { anthropic: process.env.AI_GRADE_MODEL ?? 'claude-sonnet-5-5', gemini: process.env.AI_GRADE_GEMINI_MODEL } })
  const s = text.indexOf('{')
  const e = text.lastIndexOf('}')
  const raw = s >= 0 && e > s ? JSON.parse(text.slice(s, e + 1)) : {}
  const idx = Math.max(0, Math.min(5.99, Number(raw.cefr) || 0))
  const str = (v: unknown, m = 600) => (typeof v === 'string' ? v.trim().slice(0, m) : '')
  const arr = (v: unknown) => (Array.isArray(v) ? v.map((x) => str(x, 300)).filter(Boolean).slice(0, 6) : [])
  const fixes = (Array.isArray(raw.fixes) ? raw.fixes : []).map((f: any) => ({ from: str(f?.from, 200), to: str(f?.to, 200), why: str(f?.why, 200) })).filter((f: any) => f.from && f.to && f.from !== f.to).slice(0, 10)
  return {
    kind: o.kind,
    exam: 'ielts' as const, // AiResult типі үшін; шкала — DET (band төменде)
    task: o.task,
    scores: { cefr: Math.round(idx * 10) / 10 },
    band: idxToScore('det', idx),
    summary: str(raw.summary, 800),
    strengths: arr(raw.strengths),
    improve: arr(raw.improve),
    fixes,
    better: str(raw.better, 1500) || undefined,
    words: n,
    model: provider() ?? undefined,
    idx,
  }
}
