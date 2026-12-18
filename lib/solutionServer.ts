// Видео-түсіндірме сценарийін жасау және кэштеу (сервер). Оқушы маршруты мен әкімшінің «алдын ала дайындау» батырмасы ортақ қолданады.
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { askLLM, provider } from '@/lib/llm'
import { logServerError } from '@/lib/serverLog'
import { SOL_VERSION, parseSolution, solutionPrompt, type Solution } from '@/lib/solutions'
import { staticSolution } from '@/lib/staticSolutions'
import { prepKind } from '@/lib/prepTopics'
import type { Exam } from '@/lib/bilimTest'

export async function cachedSolution(examId: string, subject: string, n: number): Promise<Solution | null> {
  const r = await supabaseAdmin.from('bt_solutions').select('data').eq('exam_id', examId).eq('subject', subject).eq('n', n).maybeSingle()
  // Ескі (видео) пішімдегілер есепке алынбайды — Сократ пішімінде қайта жасалады
  return !r.error && r.data?.data && (r.data.data as Solution).v === SOL_VERSION ? (r.data.data as Solution) : null
}

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))])

/** Кэште болса — соны, болмаса ИИ-мен жасап сақтайды. Сәтсіз болса — null (себебі журналға жазылады). */
export async function makeSolution(exam: Exam, subject: string, n: number, timeoutMs = 45000): Promise<Solution | null> {
  const qs = exam.questions?.[subject] ?? []
  const q = qs[n - 1] ?? {}
  const fixed = staticSolution(q.text, { subject, n, correct: exam.answer_key?.[subject]?.[n - 1], options: q.options }) // қолмен жазылған шешім — ең алдымен
  if (fixed) return fixed
  const hit = await cachedSolution(exam.id, subject, n)
  if (hit) return hit
  if (!provider()) return null
  const correct = exam.answer_key[subject]?.[n - 1] ?? ''
  if (!q.text || !q.options?.length || !correct) return null
  const kind = prepKind(exam.id) ?? 'math'
  let passage = q.passage
  for (let j = n - 2; j >= 0 && !passage; j--) passage = qs[j]?.passage
  const input = { kind, n, text: q.text, options: q.options, correct, topic: q.topic, passage: ['kazakh', 'russian', 'english'].includes(kind) ? passage : undefined }
  try {
    const raw = await withTimeout(
      askLLM({
        system: ['Сен — НЗМ-ге дайындайтын тәжірибелі мұғалімсің, Сократ әдісімен сұрақ қойып түсіндіресің. Қысқа, нақты, қатесіз. Берілген дұрыс жауапты ешқашан өзгертпейсің. Тек JSON қайтарасың.'],
        messages: [{ role: 'user', content: solutionPrompt(input) }],
        maxTokens: 1200,
        json: true,
        model: { anthropic: process.env.SOLUTION_MODEL ?? 'claude-sonnet-5-5' },
      }),
      timeoutMs
    )
    const sol = parseSolution(raw, input)
    if (!sol) throw new Error('JSON оқылмады: ' + raw.slice(0, 200))
    await supabaseAdmin.from('bt_solutions').upsert({ exam_id: exam.id, subject, n, data: sol }).then(() => null, () => null)
    return sol
  } catch (e) {
    await logServerError(`solution ${exam.id}/${subject}/${n}`, e)
    return null
  }
}
