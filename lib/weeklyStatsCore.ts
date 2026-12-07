// Апталық статистиканың таза (тестіленетін) ережелері: оқушыға қандай белгі қойылады.

export type StatStudent = {
  id: string
  name: string
  total: number | null
  max: number
  pct: number | null // соңғы айлық сынақ, %
  delta: number | null // алдыңғы сынақпен салыстырғанда (балл)
  deltaPct: number | null // сол өзгеріс, максимумнан %
  place: number | null
  of: number
  week: number // соңғы 7 күнде тапсырған жұмыстар
  prevWeek: number // оның алдындағы 7 күнде
  att: number | null // журнал: қатысу %, 30 күн
  hw: number | null // журнал: үй жұмысы %, 30 күн
  weak: string[]
  flags: string[]
}

/** «Төмендеп бара жатқан» белгілері: балл түсті, белсенділік тоқтады, сабаққа келмейді, ҮЖ орындамайды, сынақ тапсырмады */
export function flagStudent(s: Omit<StatStudent, 'flags'>): string[] {
  const f: string[] = []
  if (s.deltaPct != null && s.deltaPct <= -10) f.push(`Балл ${Math.abs(s.deltaPct)}%-ға түсті`)
  if (s.pct != null && s.pct < 40) f.push('Балл 40%-дан төмен')
  if (s.week === 0 && s.prevWeek > 0) f.push('Осы аптада ештеңе тапсырмады')
  if (s.att != null && s.att < 75) f.push(`Қатысу ${s.att}%`)
  if (s.hw != null && s.hw < 50) f.push(`Үй жұмысы ${s.hw}%`)
  if (s.pct == null && s.of > 0) f.push('Айлық сынақты тапсырмады')
  return f
}
