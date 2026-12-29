// НЗМ дайындық тобының БТС тесттері: пән бойынша әдепкі уақыт (минут).
// Мұғалім админкада өз санын қойса — сол қолданылады; қоймаса — осы әдепкі.
import type { Exam, SubjectConfig } from './bilimTest'

export const NZM_MINUTES: Record<string, number> = {
  math: 60,
  quant: 30,
  science: 30,
  english: 40,
  kazakh: 40,
  russian: 40,
}

/** Кешігіп жеткен жауапқа берілетін қор (секунд): интернет баяу болса, дұрыс жауап жоғалмасын. */
export const TIMER_GRACE_SEC = 90

/** Таймер тек айлық ресми БТС-қа: дайындық сынағына және жеке тесттерге (сөздік т.б.) қойылмайды. */
export function withDefaultMinutes<T extends Pick<Exam, 'group_id' | 'practice' | 'standalone' | 'subjects'>>(e: T): T {
  if (e.group_id !== 'nzm' || e.practice || e.standalone) return e
  const subjects: SubjectConfig[] = e.subjects.map((s) => (s.minutes || !NZM_MINUTES[s.id] ? s : { ...s, minutes: NZM_MINUTES[s.id] }))
  return { ...e, subjects }
}

/** Уақыт толғаннан кейінгі жауап қабылданбайды (қор уақытынан соң). */
export function timeExpired(startedAtIso: string | null, minutes: number, now = Date.now()): boolean {
  if (!startedAtIso) return false
  return now > Date.parse(startedAtIso) + minutes * 60000 + TIMER_GRACE_SEC * 1000
}

/** Жалғастыру: таймер осы сәтте басталғандай болу керек уақыт — дәл resumeMin минут қалады */
export const resumeStart = (resumeMin: number, minutes: number, now = Date.now()) => now - (minutes - resumeMin) * 60000
export const RESUME_WAIT_MS = 6 * 3600_000
