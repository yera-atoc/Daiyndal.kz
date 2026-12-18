// Сұрақтың Сократ әдісімен мәтіндік түсіндірмесі: оқушыға жетелеуші сұрақтар қойып, жауапқа өзі жеткіземіз.
// Бір рет жасалып, bt_solutions кестесінде сақталады — барлық оқушыға бірдей.

export const SOL_VERSION = 3
export type SolStep = { line: string; say: string } // line — жетелеуші сұрақ, say — оның жауабы
export type Solution = {
  v?: number
  topic: string
  key: string[]
  steps: SolStep[] // 2–6 сұрақ-жауап
  answer: string // қорытынды: дұрыс жауапқа қалай жеттік
  traps: Record<string, string> // қате нұсқа → неге қате (қысқа)
  tip?: string // есте сақта
}

export type SolInput = {
  kind: string // math | quant | science | kazakh | russian | english
  n: number // сұрақ нөмірі (1-ден)
  text: string
  options: string[]
  correct: string // A–D
  topic?: string
  passage?: string
}

const LANG: Record<string, string> = { russian: 'орыс', english: 'қазақ' }

export function solutionPrompt(q: SolInput): string {
  const letters = 'ABCDE'.slice(0, q.options.length).split('')
  const opts = q.options.map((o, i) => `${letters[i]}) ${o}`).join('\n')
  const lang = LANG[q.kind] ?? 'қазақ'
  const kindHint =
    q.kind === 'quant'
      ? 'Бұл «Сандық сипаттама»: A бағанындағы шама мен B бағанындағы шаманы салыстыру (A үлкен / B үлкен / тең / анықтау мүмкін емес).'
      : ['kazakh', 'russian', 'english'].includes(q.kind)
        ? 'Бұл мәтінмен жұмыс. Сұрақтарың оқушыны мәтіннен дәлел сөйлемді табуға жетелесін (дәйексөз 12 сөзден аспасын).'
        : 'Бұл есеп.'
  const math = q.kind === 'math' || q.kind === 'quant'
  return `НЗМ 6-сынып дайындық тестінің ${q.n}-сұрағын дәл осы есептің деректерімен ТОЛЫҚ, ҚАДАМ-ҚАДАМ шеш. Жалпы тақырып ережесін айтып қана қою ҚАТЕ: оқушы осы есептегі нақты сандарды қайда қоятынын көруі керек.
${kindHint}
${q.passage ? `\nМӘТІН:\n${q.passage.slice(0, 3500)}\n` : ''}
СҰРАҚ: ${q.text}
НҰСҚАЛАР:
${opts}
ДҰРЫС ЖАУАП: ${q.correct}${q.topic ? `\nТАҚЫРЫП: ${q.topic}` : ''}

Талаптар:
- Тілі: ${lang} тілі, 6-сынып оқушысына түсінікті, қарапайым.
- "steps": 4–7 қадам. "line" — қадамның қысқа атауы немесе сұрағы (90 таңбаға дейін, мысалы «Берілгенін жазамыз», «Теңдеу құрамыз», «Есептейміз», «Тексереміз»). "say" — сол қадамның толық орындалуы: есептің НАҚТЫ сандарымен, амалдарымен, аралық нәтижелерімен (240 таңбаға дейін).${math ? ' Әр қадамда нақты есептеу көрінсін (мысалы: 42 + 56 + 70 = 168; ЕҮОБ(42; 56; 70) = 14).' : ''}
- Алдымен есептің шартынан не берілгенін, не сұралғанын нақты жаз; соңғы қадам дұрыс жауапқа (${q.correct}) әкелсін және жауапты нұсқамен салыстырсын. Жауапты өзгертпе.
- "answer": бір сөйлем қорытынды — неге ${q.correct}) дұрыс, нақты мәнімен.
- "traps": әр қате нұсқа үшін (${letters.filter((l) => l !== q.correct).join(', ')}) — қандай қателікпен шығатынын нақты есептеумен көрсет және неге қате екенін айт (120 таңбаға дейін).
- "tip": осы есепке қатысты есте сақтайтын бір ереже.
- Математикада × орнына ·, бөлшек a/b, дәреже ², ³.

Тек JSON қайтар:
{"topic":"...","steps":[{"line":"...?","say":"..."}],"answer":"...","traps":{"B":"..."},"tip":"..."}`
}

const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

/** ИИ жауабынан сценарийді алу және тазалау. Жарамсыз болса — null. */
export function parseSolution(raw: string, q: Pick<SolInput, 'options' | 'correct' | 'text'>): Solution | null {
  const m = /\{[\s\S]*\}/.exec(raw)
  if (!m) return null
  let j: any
  try {
    j = JSON.parse(m[0])
  } catch {
    return null
  }
  const steps: SolStep[] = (Array.isArray(j.steps) ? j.steps : [])
    .map((s: any) => ({ line: clip(s?.line, 140), say: clip(s?.say, 300) }))
    .filter((s: SolStep) => s.line || s.say)
    .slice(0, 7)
  if (steps.length < 1) return null
  const letters = 'ABCDE'.slice(0, q.options.length).split('')
  const traps: Record<string, string> = {}
  for (const l of letters) if (l !== q.correct && j.traps?.[l]) traps[l] = clip(j.traps[l], 180)
  const key = (Array.isArray(j.key) ? j.key : []).map((k: any) => clip(k, 40)).filter((k: string) => k && q.text.includes(k)).slice(0, 4)
  const idx = letters.indexOf(q.correct)
  return {
    v: SOL_VERSION,
    topic: clip(j.topic, 50),
    key,
    steps,
    answer: clip(j.answer, 240) || (idx >= 0 ? q.options[idx] : ''),
    traps,
    tip: clip(j.tip, 140) || undefined,
  }
}
