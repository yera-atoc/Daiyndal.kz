// БТС сұрақтарына тақырып қою: қазан айының талдауындағыдай тақырыптар тізімі бойынша.
// Тізім: бұрынғы сынақтарда қойылған тақырыптар + төмендегі әдепкі (қазан есебінен).
export const DEFAULT_TOPICS: Record<string, string[]> = {
  math: ['Рационал сандармен амалдар', 'Модуль', 'Периодты бөлшектер', 'Пропорция және қатынас', 'Логикалық есептер', 'Шеңбер және дөңгелек', 'Масштаб', 'Пайыз', 'Қозғалыс және жұмыс есептері'],
  quant: ['Бөлшектер мен пайыз', 'Периодты бөлшектер', 'Дәреже', 'Шеңбер', 'Модуль', 'Амалдар', 'Теңдеулер мен теңсіздіктер', 'Бірлік өлшемдері', 'Орта мән, мода', 'ЕҮОБ / ЕКОЕ'],
  science: ['Ғылым әлемі: айнымалылар', 'Зерттеудегі қауіпсіздік', 'Жер туралы жалпы мәлімет', 'Тіршіліктің пайда болуы', 'Өлшем бірліктері (ХБЖ)', 'Макро- және микроәлем', 'Жер қабықтары', 'Карта және масштаб'],
  kazakh: ['Мәтін мазмұнын түсіну', 'Астарлы мағына, тұжырым', 'Негізгі ой, автор ойы', 'Мәтін түрі мен құрылымы'],
  russian: ['Основная мысль', 'Понимание содержания', 'Лексика и связь слов', 'Тип и структура текста'],
  english: ['Reading for detail', 'Main idea and purpose', 'Vocabulary and linking words', 'Text type and structure'],
}

export type QIn = { text?: string; passage?: string; options?: string[] }

/** Бұрынғы сынақтардағы тақырыптар алда (жиілігі бойынша), содан соң әдепкілері; қайталанбайды */
export function topicPool(subjectId: string, used: string[]): string[] {
  const freq = new Map<string, number>()
  for (const t of used) {
    const k = t.trim()
    if (k) freq.set(k, (freq.get(k) ?? 0) + 1)
  }
  const fromUsed = Array.from(freq).sort((a, b) => b[1] - a[1]).map(([t]) => t)
  const seen = new Set(fromUsed.map((t) => t.toLowerCase()))
  return [...fromUsed, ...(DEFAULT_TOPICS[subjectId] ?? []).filter((t) => !seen.has(t.toLowerCase()))].slice(0, 30)
}

export function buildPrompt(subject: string, pool: string[], qs: QIn[]): string {
  const clip = (s: string | undefined, n: number) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
  const lines = qs.map((q, i) => {
    const text = clip(q.text, 380)
    if (!text) return `${i + 1}. [мәтіні жоқ]`
    const pas = clip(q.passage, 160)
    const opts = (q.options ?? []).filter(Boolean).slice(0, 5).map((o) => clip(o, 40)).join(' | ')
    return `${i + 1}. ${pas ? `(мәтін: ${pas}…) ` : ''}${text}${opts ? ` [нұсқалар: ${opts}]` : ''}`
  })
  return [
    `Пән: ${subject}. НЗМ (NIS) 6-сынып іріктеу тестінің сұрақтарын төмендегі тақырыптардың біріне жатқыз.`,
    `Тақырыптар тізімі:\n${pool.map((t) => `- ${t}`).join('\n')}`,
    'Ереже: тақырыпты тізімнен сол күйінде ал. Тізімдегі ешқайсысы сәйкес келмесе ғана, 2–4 сөзден тұратын жаңа қысқа тақырып жаз. Мәтіні жоқ сұраққа "-" қой.',
    'Жауап пішімі: әр сұраққа бір жол, «нөмір|тақырып». Басқа ештеңе жазба.',
    `Сұрақтар:\n${lines.join('\n')}`,
  ].join('\n\n')
}

/** Жауап жолдарын (n сұрақ) тақырыпқа айналдырады; тізімдегіні канондық жазылуымен береді, қалғаны null */
export function parseReply(reply: string, n: number, pool: string[]): (string | null)[] {
  const canon = new Map(pool.map((t) => [t.toLowerCase(), t]))
  const out: (string | null)[] = Array.from({ length: n }, () => null)
  for (const line of reply.split('\n')) {
    const m = line.match(/^\s*(\d+)\s*[|:.)-]\s*(.+?)\s*$/)
    if (!m) continue
    const i = Number(m[1]) - 1
    const raw = m[2].replace(/^[-–•*\s"«]+|["»\s]+$/g, '').slice(0, 60)
    if (i < 0 || i >= n || !raw || raw === '-') continue
    out[i] = canon.get(raw.toLowerCase()) ?? raw
  }
  return out
}
