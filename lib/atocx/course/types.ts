// AtoC English · Бағдарлама: әр деңгейде 12 сабақ (Grammar тақырыбы бойынша).
// Сабақ: ереже → Grammar → Vocabulary → сөйлем құрау → Reading → Listening → үй тапсырмасы (Writing).
import type { Cefr } from '../../cefr'

/** [сұрақ, 4 нұсқа, дұрысының нөмірі (0-ден), түсіндірме] */
export type UG = [string, [string, string, string, string], number, string]
/** [сұрақ, дұрыс жауап, қате 1, қате 2, қате 3] */
export type UQ = [string, string, string, string, string]

export type Unit = {
  /** grammarBank-тағы тақырыптың атауымен бірдей */
  topic: string
  /** Сөздік тақырыптары (VOCAB_TOPICS[level] индекстері) */
  vocab: [number, number]
  /** Ереже: қазақша қысқа түсіндірме */
  rule: string
  /** Формулалар / кесте жолдары */
  forms: string[]
  /** Мысалдар: «English — қазақша» */
  ex: string[]
  /** Жаңа жаттығулар (grammarBank-тағы сұрақтарға қосылады) */
  g: UG[]
  read: { title: string; text: string; q: UQ[] }
  listen: { title: string; lines: ['A' | 'B', string][]; q: UQ[] }
  /** Үй тапсырмасы: жазба жұмыс */
  write: string
}

export type CourseLevel = Cefr
