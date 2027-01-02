// Білім тексеру сынағы: ортақ типтер, бағалау. Топтар (НЗМ, 3–11 сыныптар) бірдей жүйемен жұмыс істейді.
// Бұл файлда құпия дерек жоқ — клиентте де, серверде де қолданылады.

export type SubjectId = string

export type SubjectConfig = {
  id: SubjectId
  name: string
  short: string
  max: number // пәннің максимал баллы
  questions: number // сұрақ саны
  options: number // жауап нұсқалары (4 = A–D, 5 = A–E)
  // Әр оқушыға уақыт шегі (минут): бланкті алғаш ашқан сәттен басталады, біткенде жауаптар өзі жіберіледі
  minutes?: number
  // Тест басталар алдындағы ескерту (дайындық тестінде «Бастау» бетінде көрсетіледі)
  note?: string
  // Қате жауап үшін алынатын ұпай (мыс. БИЛ: дұрыс +4, қате −1 → penalty: 1). Бос жауапқа айып жоқ.
  penalty?: number
  // ҰБТ форматы: осы нөмірден бастап сұрақтарда 6 нұсқадан 2–3 жауап таңдалады (1-ден есептегенде, мыс. 31).
  // Толық дұрыс — 2 ұпай, бір қате не бір жауап жетіспесе — 1 ұпай. Жауап «BCE» түрінде сақталады.
  multiFrom?: number
  // Тек осы оқушыларға (толық аты-жөні бойынша) көрінеді — жеке тапсырма. Бос не жоқ болса — бүкіл топқа.
  only?: string[]
  // Жауапты басқан бойда дұрыс/қате екені көрсетіледі (жауап өзгертілмейді)
  instant?: boolean
  // Сыртқы сынақ (мыс. НЗМ-нің өз пробнигі): жауап парағы жоқ, тек балл енгізіледі — answers = ['=318']
  manual?: boolean
}

// Бір сұрақтың мазмұны (міндетті емес): мәтіні, суреті, тақырыбы.
// passage — сұрақтың алдындағы оқу мәтіні (бір мәтінге бірнеше сұрақ болса, тек біріншісінде),
// options — жауап нұсқаларының мәтіні (онлайн дайындық сынағында көрсетіледі).
export type Question = { text?: string; image?: string; topic?: string; skill?: string; passage?: string; options?: string[]; ru?: string[]; section?: string } // skill — NIS дағдысы (тест кезінде көрсетілмейді, талдауда тақырып орнына)
/** Талдаудағы тақырып: topic, болмаса NIS дағдысы (skill) */
// NIS есебіндегі ағылшын тілі дағдылары — бала мен ата-анаға түсінікті болу үшін қазақша
const SKILL_KZ: Record<string, string> = {
  'understand the main points': 'Мәтіннің негізгі ойын түсіну',
  'understand independently specific information and details': 'Мәтіннен нақты ақпарат пен детальдарды өз бетімен табу',
  'understand with little support specific information and details': 'Мәтіннен нақты ақпарат пен детальдарды табу',
  'recognise the attitude or opinion of the writer': 'Автордың көзқарасын, пікірін анықтау',
  'understand the detail of an argument': 'Автордың дәлелдерін толық түсіну',
  'recognise typical features at word, sentence and text level': 'Сөз, сөйлем және мәтін деңгейіндегі тілдік белгілерді тану (сілтеме сөздер, байланыстырғыштар)',
}
/** Ағылшын дағдысы: қазақшасы + түпнұсқасы жақшада, мыс. «Мәтіннің негізгі ойын түсіну (understand the main points)» */
export const skillKz = (t: string) => {
  const en = t.trim().replace(/\s+/g, ' ')
  const kz = SKILL_KZ[en.toLowerCase()]
  return kz ? `${kz} (${en})` : en
}
export const qTopic = (q: Question | undefined | null) => q?.topic?.trim() || (q?.skill?.trim() ? skillKz(q.skill) : '') // section — тест ішіндегі бөлім тақырыбы (мыс. «A1 · …»)

export type Group = {
  id: string
  name: string
  position: number
  subjects: SubjectConfig[] // жаңа айдың сынағына үлгі
}

export type Exam = {
  id: string // НЗМ: 'YYYY-MM', басқа топтар: '<топ>_YYYY-MM'
  group_id: string
  month: string // 'YYYY-MM'
  title: string
  subjects: SubjectConfig[]
  open_subjects: SubjectId[]
  answer_key: Record<SubjectId, string[]>
  questions: Record<SubjectId, Question[]>
  published: boolean // оқушылар нәтижесін көре ала ма
  // Дайындық сынағы: өткен айдың сынағын оқушы өзі тапсырып, бірден тексереді.
  // Ресми нәтижеге, рейтингке, болжамға кірмейді, қайта тапсыруға болады.
  practice?: boolean
  // Жеке нұсқа: әр оқушыда сұрақтар мен жауап нұсқаларының реті әртүрлі (lib/bilimShuffle.ts)
  shuffle?: boolean
  // Жеке ресми тест (мысалы, сөздік тест · 23 қараша): өз нәтижесі мен топтағы орны бар, бірақ айлық Білім тексеру
  // тарихына, болжамға, алдыңғы аймен салыстыруға және айлық есептерге кірмейді.
  standalone?: boolean
  // Кесте бойынша ашылу уақыты (ISO): осы уақытқа дейін оқушыға пәндер жабық, кабинетте кері санақ көрінеді
  opens_at?: string | null
  // Жабылу уақыты (ISO): осыдан кейін оқушы жаңа жауап жібере алмайды
  closes_at?: string | null
  // Нәтиже шығатын уақыт (ISO): published=true болса да, осы уақытқа дейін нәтиже жабық (subjects[0].revealAt-тан оқылады)
  reveal_at?: string | null
  published_flag?: boolean // базадағы шын published мәні (revealAt-қа дейін published=false болып көрінеді)
}

// Оқушы үшін дәл қазір ашық пәндер: opens_at келмесе — бос
export function liveSubjects(e: Pick<Exam, 'open_subjects' | 'opens_at'> & { id?: string; closes_at?: string | null }, now = Date.now(), graceMs = 0): SubjectId[] {
  if (e.opens_at && now < Date.parse(e.opens_at)) return []
  const close = e.closes_at ? Date.parse(e.closes_at) : closesAt(e.id)
  if (close !== null && now > close + graceMs) return []
  return e.open_subjects
}
// Жеке қосымша уақыт: subjects[0].extraUntil = { "<оқушының аты>": ISO } — сынақ тек сол оқушыға кешірек жабылады (аты тек базада)
export function forStudent<T extends { subjects?: unknown; closes_at?: string | null }>(e: T, name: string): T {
  const first: any = Array.isArray(e.subjects) ? e.subjects[0] : null
  const until = first?.extraUntil && typeof first.extraUntil === 'object' ? first.extraUntil[name] : null
  const t = typeof until === 'string' ? Date.parse(until) : NaN
  if (Number.isNaN(t) || !e.closes_at || t <= Date.parse(e.closes_at)) return e
  return { ...e, closes_at: until }
}
// Жабылу уақыты: кешкі «Evening English Vocabulary» тесті (…_evening-vocab-YYYY-MM-DD) сол күні 23:00-де (Алматы) жабылады
export function closesAt(id: string | undefined): number | null {
  const m = id ? /_evening-vocab-(\d{4}-\d{2}-\d{2})$/.exec(id) : null
  return m ? Date.parse(`${m[1]}T23:00:00+05:00`) : null
}
export function opensLater(e: Pick<Exam, 'open_subjects' | 'opens_at'>, now = Date.now()): boolean {
  return !!e.opens_at && e.open_subjects.length > 0 && now < Date.parse(e.opens_at)
}

export type Submission = {
  id: string
  exam_id: string
  student_name: string
  subject: SubjectId
  answers: string[]
  submitted_at: string
  // Әр сұраққа жұмсалған уақыт (секунд), негізгі рет бойынша; ескі парақтарда жоқ
  times?: number[] | null
}

// Бір оқушының бір айдағы пән баллдары (null — тапсырмаған)
export type ScoreRow = Record<SubjectId, number | null>

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
export const MULTI_OPTIONS = 6

// НЗМ тобының пәндері (үлгі)
export const DEFAULT_SUBJECTS: SubjectConfig[] = [
  { id: 'math', name: 'Математика', short: 'Математика', max: 400, questions: 40, options: 4 },
  { id: 'quant', name: 'Сандық сипаттама', short: 'Сандық сип.', max: 300, questions: 60, options: 4 },
  { id: 'science', name: 'Жаратылыстану', short: 'Жаратылыстану', max: 200, questions: 20, options: 4 },
  { id: 'kazakh', name: 'Қазақ тілі', short: 'Қазақ т.', max: 200, questions: 20, options: 4 },
  { id: 'russian', name: 'Орыс тілі', short: 'Орыс т.', max: 200, questions: 20, options: 4 },
  { id: 'english', name: 'Ағылшын тілі', short: 'Ағылшын т.', max: 200, questions: 20, options: 4 },
]

export const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/
export const GROUP_ID_RE = /^[a-z0-9-]{2,24}$/

export function examIdFor(groupId: string, month: string) {
  return groupId === 'nzm' ? month : `${groupId}_${month}`
}

// Рейтингте басқа оқушының аты қысқа: «Оразалы Ж.»
export function shortName(full: string) {
  const [a, b] = full.split(' ')
  return b ? `${a} ${b[0]}.` : a
}

// Осы сынақтың жалпы максимумы (пәндер бойынша)
export function examMax(exam: Exam): number {
  return exam.subjects.reduce((a, s) => a + s.max, 0)
}

// Алдыңғы айдың максимумы: сол айда болған пәндер ғана (қыркүйек = 1200)
export function prevMax(exam: Exam, row: ScoreRow | undefined): number {
  return row ? exam.subjects.filter((s) => s.id in row).reduce((a, s) => a + s.max, 0) : 0
}

export type Student = {
  id: string
  group_id: string
  full_name: string
  pin: string | null
  position: number
  // Сайтқа дейінгі айлардың баллдары: {"2026-09": {"math": 370, ...}}
  legacy_scores: Record<string, ScoreRow>
}

// Бастапқы тізім: bt_students кестесі бос болса, бір рет осыдан толтырылады.
// Кейін оқушыларды админ бетінен қосасыз / өзгертесіз.
const SEED_ROSTER: string[] = [
  'Оразалы Жанел',
  'Тамабай Ералы',
  'Әлихан Алдияр',
  'Серік Іңкар',
  'Өмірзақ Нұрасыл',
  'Көбейсін Жанайдар',
  'Қойлыбай Айғаным',
  'Жүсіпәлиева Ұлжан',
  'Оразалы Мүслім',
  'Кенес Дарын',
  'Оразалы Айша',
  'Ибраева Зере',
  'Бексентов Альтаир',
  'Мұрат Бекназар',
  'Әмірхан Інжу',
  'Азат Олжас',
  'Баймұхамбет Шыңғыс',
  'Хамитбек Мұстафа',
  // Қыркүйекте тапсырмағандар
  'Аружан Сұңғат',
  'Дәмелі Серікқызы',
  'Серік Батырлан',
  'Жаңбырбай Санжар',
]

// Сайтқа дейінгі нәтижелер (Excel кестесінен). Бос ұяшық = null.
type Row = [string, number | null, number | null, number | null, number | null, number | null]
const SEPT_ROWS: Row[] = [
  ['Оразалы Жанел', 370, 160, 160, 100, 140],
  ['Тамабай Ералы', 300, 140, 190, 90, 130],
  ['Әлихан Алдияр', 340, 150, 160, 100, 90],
  ['Серік Іңкар', 230, 150, 170, 90, 110],
  ['Өмірзақ Нұрасыл', 300, 160, 100, 130, 40],
  ['Көбейсін Жанайдар', 320, 140, 130, 60, 50],
  ['Қойлыбай Айғаным', 230, 100, 160, 90, 100],
  ['Жүсіпәлиева Ұлжан', 220, 130, 130, 190, null],
  ['Оразалы Мүслім', 230, 130, 110, 110, 60],
  ['Кенес Дарын', 190, 130, 90, 110, 100],
  ['Оразалы Айша', 160, 120, 120, 130, 80],
  ['Ибраева Зере', 170, 100, 110, 110, 100],
  ['Бексентов Альтаир', 150, 130, 100, 80, 70],
  ['Мұрат Бекназар', 170, 110, 110, 50, 70],
  ['Әмірхан Інжу', 110, 110, 80, 90, 80],
  ['Азат Олжас', 130, 120, 80, 60, 80],
  ['Баймұхамбет Шыңғыс', 90, 60, 90, 70, 110],
  ['Хамитбек Мұстафа', 130, 80, 60, 50, 60],
]

export const SEED_STUDENTS: Omit<Student, 'id' | 'pin' | 'group_id'>[] = SEED_ROSTER.map((full_name, i) => {
  const r = SEPT_ROWS.find((x) => x[0] === full_name)
  const legacy_scores: Record<string, ScoreRow> = {}
  if (r) legacy_scores['2026-09'] = { math: r[1], science: r[2], english: r[3], kazakh: r[4], russian: r[5] }
  return {
    full_name,
    position: i + 1,
    legacy_scores,
  }
})

export function cleanName(v: unknown): string {
  return String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
}

const MONTHS = [
  'Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым',
  'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан',
]

export function monthName(month: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(month)) return `${month.slice(8, 10)}.${month.slice(5, 7)}` // нақты күні бар сынақ (мыс. 19.12)
  const m = Number(month.slice(5, 7))
  return MONTHS[m - 1] ?? month
}

export function examTitle(month: string): string {
  return `${monthName(month)} ${month.slice(0, 4)}`
}


// ── Бағалау ──────────────────────────────────────────────

// ── Бірнеше жауапты сұрақтар (ҰБТ: 31–40)
export const isMultiQ = (s: Pick<SubjectConfig, 'multiFrom'>, i: number) => !!s.multiFrom && i + 1 >= s.multiFrom
export const optionsFor = (s: Pick<SubjectConfig, 'multiFrom' | 'options'>, i: number) => (isMultiQ(s, i) ? MULTI_OPTIONS : s.options)

/** Жауапты тазалау: бір жауапты сұрақта — бір әріп, көп жауапты сұрақта — әріптер реттелген, қайталанбайды ('' — бос) */
export function normAnswer(s: Pick<SubjectConfig, 'multiFrom' | 'options'>, i: number, a: unknown): string {
  const allowed = LETTERS.slice(0, optionsFor(s, i))
  const str = typeof a === 'string' ? a : ''
  if (!isMultiQ(s, i)) return allowed.includes(str) ? str : ''
  return Array.from(new Set(str.split('').filter((c) => allowed.includes(c)))).sort().join('')
}

// Сұрақтың салмағы: бір жауапты — 1, көп жауапты — 2 (ұпай = салмақ × max/жалпы салмақ)
function weightOf(s: SubjectConfig, i: number) {
  return isMultiQ(s, i) ? 2 : 1
}
function totalWeight(s: SubjectConfig) {
  let t = 0
  for (let i = 0; i < s.questions; i++) t += weightOf(s, i)
  return t
}

export function pointsPerQuestion(s: SubjectConfig) {
  return s.questions > 0 ? s.max / totalWeight(s) : 0
}

/** Көп жауапты сұрақ: 2 — толық дұрыс, 1 — бір қате не бір жауап жетіспейді, 0 — қалғаны */
export function multiPoints(key: string, answer: string): 0 | 1 | 2 {
  const k = new Set(key.split(''))
  const a = new Set(answer.split(''))
  let diff = 0
  k.forEach((c) => { if (!a.has(c)) diff++ })
  a.forEach((c) => { if (!k.has(c)) diff++ })
  return diff === 0 ? 2 : diff === 1 ? 1 : 0
}

export type Graded = {
  correct: number // толық дұрыс жауаптар
  wrong: number[] // қате не жартылай дұрыс сұрақ нөмірлері (1-ден)
  blank: number[] // бос қалдырылған
  partial?: number[] // көп жауапты сұрақтағы жартылай дұрыс (wrong ішінде де бар)
  score: number
}

/** Қолмен енгізілген балл (сыртқы сынақ): answers = ['=318'] → 318, әйтпесе null */
export function manualScore(answers: string[] | undefined): number | null {
  return answers?.length === 1 && /^=\d+$/.test(answers[0]) ? Number(answers[0].slice(1)) : null
}
/** Барлық пәні тек балл түрінде енгізілген сыртқы сынақ */
export const isManualExam = (exam: { subjects: SubjectConfig[] }) => exam.subjects.length > 0 && exam.subjects.every((s) => s.manual)

export function gradeSubject(
  s: SubjectConfig,
  key: string[] | undefined,
  answers: string[]
): Graded | null {
  const m = manualScore(answers)
  if (m !== null) return { correct: 0, wrong: [], blank: [], score: Math.min(m, s.max) }
  if (!key || key.filter(Boolean).length === 0) return null
  let correct = 0
  let weighted = 0
  const wrong: number[] = []
  const blank: number[] = []
  const partial: number[] = []
  for (let i = 0; i < s.questions; i++) {
    const k = key[i]
    const a = answers[i] ?? ''
    if (!k) continue // кілті жоқ сұрақ есептелмейді
    if (!a) blank.push(i + 1)
    else if (isMultiQ(s, i)) {
      const p = multiPoints(k, a)
      if (p === 2) { correct++; weighted += 2 }
      else { wrong.push(i + 1); if (p === 1) { partial.push(i + 1); weighted += 1 } }
    } else if (a === k) { correct++; weighted += 1 }
    else wrong.push(i + 1)
  }
  const raw = weighted * pointsPerQuestion(s) - (s.penalty ? wrong.length * s.penalty : 0)
  return { correct, wrong, blank, ...(partial.length ? { partial } : {}), score: Math.max(0, Math.round(raw)) }
}

// Бір емтихан бойынша барлық оқушының баллдары
export function scoresForExam(exam: Exam, subs: Submission[]): Record<string, ScoreRow> {
  const out: Record<string, ScoreRow> = {}
  for (const sub of subs) {
    const cfg = exam.subjects.find((s) => s.id === sub.subject)
    if (!cfg) continue
    const g = gradeSubject(cfg, exam.answer_key[sub.subject], sub.answers)
    out[sub.student_name] ??= {}
    out[sub.student_name][sub.subject] = g ? g.score : null
  }
  return out
}

export function rowTotal(row: ScoreRow | undefined): number | null {
  if (!row) return null
  const vals = Object.values(row).filter((v): v is number => typeof v === 'number')
  return vals.length ? vals.reduce((a, b) => a + b, 0) : null
}

export function pct(v: number, max: number) {
  return max ? (v / max) * 100 : 0
}

export function fmtPct(v: number) {
  return v.toFixed(1).replace('.', ',') + ' %'
}

export function sign(n: number) {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0'
}

// Осы айдағы рейтинг: жалпы балл бойынша (тапсырғандар арасында)
export function ranking(exam: Exam, subs: Submission[]) {
  const scores = scoresForExam(exam, subs)
  const list = Object.entries(scores)
    .map(([name, row]) => ({ name, total: rowTotal(row) }))
    .filter((x): x is { name: string; total: number } => x.total !== null)
    .sort((a, b) => b.total - a.total)
  const place: Record<string, number> = {}
  list.forEach((x, i) => {
    // тең балл — тең орын
    place[x.name] = i > 0 && list[i - 1].total === x.total ? place[list[i - 1].name] : i + 1
  })
  return { place, of: list.length, scores }
}

// Өзгеріс: тек екі айда да тапсырылған пәндер бойынша (бір пәнді өткізіп алса, әділ болу үшін)
export function commonDelta(now: ScoreRow | undefined, prev: ScoreRow | undefined): number | null {
  if (!now || !prev) return null
  let d = 0
  let n = 0
  for (const id of Object.keys(now)) {
    const a = now[id]
    const b = prev[id]
    if (typeof a === 'number' && typeof b === 'number') {
      d += a - b
      n++
    }
  }
  return n ? d : null
}

// Тақырыптар бойынша нәтиже (сұрақтарға тақырып жазылған болса)
export function topicStats(
  s: SubjectConfig,
  key: string[] | undefined,
  answers: string[] | undefined,
  questions: Question[] | undefined
): { topic: string; correct: number; total: number; wrong: number[] }[] {
  const map = new Map<string, { correct: number; total: number; wrong: number[] }>()
  for (let i = 0; i < s.questions; i++) {
    const t = qTopic(questions?.[i])
    if (!t || !key?.[i]) continue
    const e = map.get(t) ?? { correct: 0, total: 0, wrong: [] }
    e.total++
    if (answers?.[i] && answers[i] === key[i]) e.correct++
    else e.wrong.push(i + 1) // қате немесе бос — сұрақ нөмірі
    map.set(t, e)
  }
  return Array.from(map, ([topic, v]) => ({ topic, ...v }))
}

// Қайталау керек тақырыптар: 70 %-дан төмен орындалғандар, ең әлсізі бірінші
export function weakTopics(stats: { topic: string; correct: number; total: number }[]) {
  return stats
    .filter((t) => t.correct / t.total < 0.7)
    .sort((a, b) => a.correct / a.total - b.correct / b.total)
    .map((t) => t.topic)
}

/** Пән осы оқушыға ашық па (жеке тапсырма `only` тізімі бойынша) */
export const subjectFor = (s: Pick<SubjectConfig, 'only'>, name: string) => !s.only?.length || s.only.includes(name)
/** Сынақта осы оқушыға арналған кемі бір пән бар ма */
export const examFor = (e: { subjects: Pick<SubjectConfig, 'only'>[] }, name: string) => e.subjects.some((s) => subjectFor(s, name))

/** Сынақтарды уақыт ретімен салыстыру кілті: «2026-12» (айлық БТС, ай соңында) → «2026-12-28»; «2026-12-19» → өзі */
export const monthKey = (month: string) => (/^\d{4}-\d{2}$/.test(month) ? `${month}-28` : month)

// Нәтиже шығу уақыты: бағанасыз (DDL жоқ) — бірінші пәннің конфигурациясында revealAt
export function revealAtOf(subjects: unknown): string | null {
  const arr = Array.isArray(subjects) ? subjects : []
  const v = arr.map((x: any) => x?.revealAt).find((x) => typeof x === 'string' && !Number.isNaN(Date.parse(x)))
  return v ?? null
}
export function isRevealed(published: boolean, revealAt: string | null | undefined, now = Date.now()): boolean {
  return !!published && !(revealAt && now < Date.parse(revealAt))
}
// Нәтиже кесте бойынша шықты, бірақ сынақ бұл оқушыға әлі ашық (уақыт созылған): тек барлық пәнін тапсырған оқушы көреді.
// Қалғандарына сынақ толық жабылған соң (жауап қабылдаудың 25 минутымен бірге) ашылады.
export const SUBMIT_GRACE_MS = 25 * 60_000
export function resultOpenFor(
  e: Pick<Exam, 'subjects' | 'open_subjects' | 'opens_at' | 'published' | 'reveal_at'> & { id?: string; closes_at?: string | null },
  name: string,
  done: Iterable<string>,
  now = Date.now()
): boolean {
  if (!e.published) return false
  if (!e.reveal_at) return true
  const live = liveSubjects(forStudent(e, name), now, SUBMIT_GRACE_MS)
  const have = new Set(done)
  return !e.subjects.some((s) => subjectFor(s, name) && live.includes(s.id) && !have.has(s.id))
}
