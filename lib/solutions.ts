// Сұрақтың видео-түсіндірмесі (Reels сияқты қысқа анимация): сценарий пішімі, ИИ-ге сұрау және тексеру.
// Сценарий бір рет жасалып, bt_solutions кестесінде сақталады — барлық оқушыға бірдей.

export type SolStep = { line: string; say: string }
export type Solution = {
  topic: string
  key: string[] // шарттағы маңызды сөздер (астын сызамыз)
  steps: SolStep[] // 2–6 қадам; жолда [[...]] — түрлі түспен ерекшеленетін сан/сөз
  answer: string // дұрыс жауаптың мәні
  traps: Record<string, string> // қате нұсқа → неге қате (қысқа)
  tip?: string // лайфхак / есте сақта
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
      ? 'Бұл «Сандық сипаттама»: A бағанындағы шама мен B бағанындағы шаманы салыстыру. Нұсқалар: A үлкен / B үлкен / тең / анықтау мүмкін емес. Екі шаманы есептеп, салыстыр.'
      : ['kazakh', 'russian', 'english'].includes(q.kind)
        ? 'Бұл мәтінмен жұмыс. Қадамдарда мәтіннен дәлел сөйлемді қысқа келтір (тырнақшада, 12 сөзден аспасын), сосын неге сол нұсқа дұрыс екенін көрсет.'
        : 'Есептің шешімін қысқа, түсінікті қадамдармен көрсет.'
  return `НЗМ 6-сынып дайындық тестінің ${q.n}-сұрағына қысқа видео-түсіндірменің сценарийін жаз (Reels сияқты, әр қадам — экранда бір жол).
${kindHint}
${q.passage ? `\nМӘТІН:\n${q.passage.slice(0, 3500)}\n` : ''}
СҰРАҚ: ${q.text}
НҰСҚАЛАР:
${opts}
ДҰРЫС ЖАУАП: ${q.correct}${q.topic ? `\nТАҚЫРЫП: ${q.topic}` : ''}

Талаптар:
- Түсіндірме тілі: ${lang} тілі (6-сынып оқушысына түсінікті, қысқа). ${q.kind === 'english' ? 'Мәтіннен алынған дәйексөз ағылшынша қалсын.' : ''}
- "steps": 2–6 қадам. "line" — экрандағы формула не қысқа жол (40 таңбаға дейін), маңызды сан/сөзді [[...]] ішіне ал. "say" — дауыстап айтатын түсіндірме (90 таңбаға дейін).
- Соңғы қадам дұрыс жауапқа (${q.correct}) әкелуі МІНДЕТТІ. Жауапты өзгертпе.
- "key": шарттағы 2–4 маңызды сөз/сан, сұрақ мәтінінде дәл солай кездесетін.
- "traps": әр қате нұсқа үшін (${letters.filter((l) => l !== q.correct).join(', ')}) — оқушы оны неге таңдауы мүмкін және неге қате (70 таңбаға дейін).
- "tip": бір сөйлем лайфхак.
- Математикада × орнына ·, бөлшек a/b, дәреже ², ³ қолдан.

Тек JSON қайтар, басқа мәтінсіз:
{"topic":"...","key":["..."],"steps":[{"line":"...","say":"..."}],"answer":"...","traps":{"B":"..."},"tip":"..."}`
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
    .map((s: any) => ({ line: clip(s?.line, 80), say: clip(s?.say, 160) }))
    .filter((s: SolStep) => s.line || s.say)
    .slice(0, 7)
  if (steps.length < 1) return null
  const letters = 'ABCDE'.slice(0, q.options.length).split('')
  const traps: Record<string, string> = {}
  for (const l of letters) if (l !== q.correct && j.traps?.[l]) traps[l] = clip(j.traps[l], 140)
  const key = (Array.isArray(j.key) ? j.key : []).map((k: any) => clip(k, 40)).filter((k: string) => k && q.text.includes(k)).slice(0, 4)
  const idx = letters.indexOf(q.correct)
  return {
    topic: clip(j.topic, 50),
    key,
    steps,
    answer: clip(j.answer, 60) || (idx >= 0 ? q.options[idx] : ''),
    traps,
    tip: clip(j.tip, 140) || undefined,
  }
}

/** «[[38]] = 2 · 19» → бөліктер: ерекшеленген / қалыпты */
export function splitMarks(s: string): { t: string; hot: boolean }[] {
  const out: { t: string; hot: boolean }[] = []
  const re = /\[\[(.+?)\]\]/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ t: s.slice(last, m.index), hot: false })
    out.push({ t: m[1], hot: true })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push({ t: s.slice(last), hot: false })
  return out
}
