// Мұғалімнің пәні (CRM: «Физика ҰБТ») мен Білім тексеру пәнінің атауы («Физика») сәйкес пе
const STOP = new Set(['ұбт', 'ubt', 'нзм', 'ниш', 'тілі', 'пәні', 'дайындық', 'және', 'сынып', 'топ'])
const words = (s: string) =>
  (s.toLowerCase().match(/[a-zа-яёәғқңөұүһі]+/g) ?? []).filter((w) => w.length >= 4 && !STOP.has(w))

export function subjectMatches(teacherSubject: string | null | undefined, btSubjectName: string): boolean {
  const a = words(teacherSubject ?? '')
  if (!a.length) return false
  const b = words(btSubjectName)
  return a.some((w) => b.some((x) => x === w || (w.length >= 5 && x.startsWith(w.slice(0, 5)))))
}
