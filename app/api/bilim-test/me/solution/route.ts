import { NextRequest, NextResponse } from 'next/server'
import { currentStudent } from '@/lib/bilimTestAuth'
import { getExam, listSubmissions } from '@/lib/bilimTestStore'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { askLLM, provider } from '@/lib/llm'
import { parseSolution, solutionPrompt, type Solution } from '@/lib/solutions'
import { prepKind } from '@/lib/prepTopics'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Бір сұрақтың видео-түсіндірмесі. Тек оқушы сол пәнді тапсырғаннан кейін (жауапты алдын ала білмесін).
// Сценарий бір рет жасалып, bt_solutions кестесінде барлығына ортақ сақталады.
export async function GET(req: NextRequest) {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const sp = req.nextUrl.searchParams
    const examId = sp.get('exam') ?? ''
    const subject = sp.get('subject') ?? ''
    const n = Number(sp.get('n'))
    const exam = await getExam(examId)
    const cfg = exam?.subjects.find((s) => s.id === subject)
    if (!exam || !cfg || !exam.practice || exam.group_id !== me.group_id || !Number.isInteger(n) || n < 1 || n > cfg.questions)
      return NextResponse.json({ error: 'Сұрақ табылмады' }, { status: 404 })
    const done = (await listSubmissions(exam.id)).some((s) => s.student_name === me.full_name && s.subject === cfg.id)
    if (!done) return NextResponse.json({ error: 'Алдымен тестті тапсыр' }, { status: 403 })

    const cached = await supabaseAdmin.from('bt_solutions').select('data').eq('exam_id', exam.id).eq('subject', cfg.id).eq('n', n).maybeSingle()
    if (!cached.error && cached.data?.data) return NextResponse.json({ solution: cached.data.data as Solution })

    if (!provider()) return NextResponse.json({ error: 'Видео-түсіндірме әзірге қосылмаған' }, { status: 503 })
    const qs = exam.questions?.[cfg.id] ?? []
    const q = qs[n - 1] ?? {}
    const correct = exam.answer_key[cfg.id]?.[n - 1] ?? ''
    if (!q.text || !q.options?.length || !correct) return NextResponse.json({ error: 'Бұл сұраққа түсіндірме жоқ' }, { status: 404 })
    let passage = q.passage
    for (let j = n - 2; j >= 0 && !passage; j--) passage = qs[j]?.passage
    const input = { kind: prepKind(exam.id) ?? 'math', n, text: q.text, options: q.options, correct, topic: q.topic, passage: ['kazakh', 'russian', 'english'].includes(prepKind(exam.id) ?? '') ? passage : undefined }

    let sol: Solution | null = null
    for (let attempt = 0; attempt < 2 && !sol; attempt++) {
      const raw = await askLLM({
        system: ['Сен — НЗМ-ге дайындайтын тәжірибелі мұғалімсің. Қысқа, нақты, қатесіз түсіндіресің. Берілген дұрыс жауапты ешқашан өзгертпейсің. Тек JSON қайтарасың.'],
        messages: [{ role: 'user', content: solutionPrompt(input) }],
        maxTokens: 1500,
        model: { anthropic: process.env.SOLUTION_MODEL ?? 'claude-sonnet-5-5' },
      })
      sol = parseSolution(raw, input)
    }
    if (!sol) return NextResponse.json({ error: 'Түсіндірме жасалмады, қайта көр' }, { status: 502 })
    // Кесте жоқ болса да (SQL әлі іске қосылмаса) — оқушы түсіндірмені бәрібір көреді
    await supabaseAdmin.from('bt_solutions').upsert({ exam_id: exam.id, subject: cfg.id, n, data: sol }).then(() => null, () => null)
    return NextResponse.json({ solution: sol })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Қате' }, { status: 500 })
  }
}
