// AtoC English · деңгейлік Writing-ті ИИ бағалауы: IELTS Writing критерийлері (TA, CC, LR, GRA — 0–9) + CEFR индексі.
// Кері байланыс оқушының деңгейіне сай: бір деңгейге көтерілу үшін не істеу керек.
import { askLLM, provider } from '../llm'
import type { AiResult } from '../aiGrade'
import { CEFR, type Cefr } from '../cefr'

const SYS = (level: Cefr) => {
  const next = CEFR[Math.min(5, CEFR.indexOf(level) + 1)]
  return `You are an experienced IELTS Writing examiner and English teacher. A school student at CEFR ${level} has written a response to a ${level}-level task.
Score it with the official IELTS Writing band descriptors, honestly and without inflation, on four criteria (0–9, steps of 0.5):
- ta: Task Achievement / Response (all parts answered, relevant ideas, development, word count)
- cc: Coherence and Cohesion (organisation, paragraphs, linking)
- lr: Lexical Resource (range, accuracy, spelling)
- gra: Grammatical Range and Accuracy
Also give "cefr": the CEFR level shown by this text as an index 0–6 with one decimal (0–1 = A1, 1–2 = A2, 2–3 = B1, 3–4 = B2, 4–5 = C1, 5–6 = C2).
Typical bands: a good A1 text ≈ 2.5–3, A2 ≈ 3.5–4, B1 ≈ 4.5–5, B2 ≈ 5.5–6.5, C1 ≈ 7–7.5, C2 ≈ 8+. Answers below the minimum word count or off-topic lose Task Achievement points.
Feedback must match the student's level (${level}): praise what is good for ${level}, correct the most important mistakes, and give concrete steps to reach ${next}. Do not overload an A1–A2 student with advanced terminology.
Write all feedback text (summary, strengths, improve, why) in KAZAKH (Cyrillic), simple and friendly for a school student. Keep quoted English, corrections and the improved version in English.
Return ONLY a JSON object, no markdown:
{"ta": number, "cc": number, "lr": number, "gra": number, "cefr": number, "summary": "2–3 sentences", "strengths": ["…"], "improve": ["concrete step", "…"], "fixes": [{"from": "exact phrase from the text", "to": "corrected phrase", "why": "short reason"}], "better": "improved version of 2–4 key sentences, at ${next} level"}
Give 3–8 fixes taken verbatim from the student's text.`
}

const half = (x: number) => Math.round(x * 2) / 2
const clamp9 = (v: unknown) => half(Math.max(0, Math.min(9, Number(v) || 0)))

export async function gradeLevelWriting(o: { level: Cefr; task: string; prompt: string; text: string; minWords: number; maxWords: number }): Promise<AiResult & { idx: number }> {
  const n = o.text.trim().split(/\s+/).filter(Boolean).length
  const user = `TASK (${o.level}, ${o.minWords}–${o.maxWords} words): ${o.prompt.slice(0, 2000)}
WORDS WRITTEN: ${n}
STUDENT'S TEXT:
"""
${o.text.slice(0, 8000) || '(empty)'}
"""`
  const out = await askLLM({ system: [SYS(o.level)], messages: [{ role: 'user', content: user }], maxTokens: 1600, model: { anthropic: process.env.AI_GRADE_MODEL ?? 'claude-sonnet-5-5', gemini: process.env.AI_GRADE_GEMINI_MODEL } })
  const s = out.indexOf('{')
  const e = out.lastIndexOf('}')
  const raw = s >= 0 && e > s ? JSON.parse(out.slice(s, e + 1)) : {}
  const scores = { ta: clamp9(raw.ta), cc: clamp9(raw.cc), lr: clamp9(raw.lr), gra: clamp9(raw.gra) }
  // IELTS: төрт критерийдің орташасы, 0.5-ке дөңгелектеледі (.25 → жоғары, .75 → жоғары)
  const avg = (scores.ta + scores.cc + scores.lr + scores.gra) / 4
  const band = Math.floor(avg * 2 + 0.5 + 1e-9) / 2
  const idx = Math.max(0, Math.min(5.99, Number(raw.cefr) || 0))
  const str = (v: unknown, m = 600) => (typeof v === 'string' ? v.trim().slice(0, m) : '')
  const arr = (v: unknown) => (Array.isArray(v) ? v.map((x) => str(x, 300)).filter(Boolean).slice(0, 6) : [])
  const fixes = (Array.isArray(raw.fixes) ? raw.fixes : []).map((f: any) => ({ from: str(f?.from, 200), to: str(f?.to, 200), why: str(f?.why, 200) })).filter((f: any) => f.from && f.to && f.from !== f.to).slice(0, 10)
  return {
    kind: 'writing',
    exam: 'ielts' as const,
    task: o.task,
    scores,
    band,
    summary: str(raw.summary, 800),
    strengths: arr(raw.strengths),
    improve: arr(raw.improve),
    fixes,
    better: str(raw.better, 1500) || undefined,
    words: n,
    note: `Мәтін деңгейі ≈ ${CEFR[Math.floor(idx)]} (ИИ бағасы, алдын ала). ${n < o.minWords ? `Сөз саны аз: ${n} / ${o.minWords}.` : ''}`.trim(),
    model: provider() ?? undefined,
    idx,
  }
}
