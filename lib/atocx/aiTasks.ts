// AtoC English · күнделікті Writing / Speaking тапсырмалары: IELTS, TOEFL — бар қордан; Duolingo — өз форматы.
import { BANKS, type Topic } from '../aiTopics'
import type { ExamId } from './exams'

export type AiBank = { task: string; title: string; hint: string; minWords?: number; seconds?: number; prep?: number; topics: Topic[] }
const t = (prefix: string, list: string[]): Topic[] => list.map((text, i) => ({ id: `${prefix}${i + 1}`, text }))

export const DET_WRITING: AiBank[] = [
  {
    task: 'det_write',
    title: 'Writing Sample',
    hint: '5 минут, кемінде 50 сөз. Сұраққа толық жауап беріп, мысал келтір.',
    minWords: 50,
    topics: t('dw-', [
      'Describe a person who has had a big influence on your life. Explain how they influenced you.',
      'Some people prefer to travel alone, while others prefer to travel with friends. Which do you prefer? Explain why.',
      'What is one skill that every young person should learn? Explain your choice with examples.',
      'Describe a place in your country that you would recommend to visitors. Why is it special?',
      'Do you think social media makes people more connected or more lonely? Give reasons.',
      'Write about a difficult decision you have made. What did you decide, and what did you learn?',
      'Should schools teach students how to manage money? Explain your opinion.',
      'Describe a goal you want to achieve in the next five years and how you plan to achieve it.',
    ]),
  },
]
export const DET_SPEAKING: AiBank[] = [
  {
    task: 'det_speak',
    title: 'Speaking Sample',
    hint: '30 секунд дайындал, сосын 1–3 минут сөйле. Жоспар: жауап → себеп → мысал → қорытынды.',
    seconds: 120,
    prep: 30,
    topics: t('ds-', [
      'Talk about a hobby you enjoy. How did you start it, and why do you like it?',
      'Describe a memorable day from your childhood. What happened, and why do you remember it?',
      'Some people think it is better to study at home, others prefer a library. Where do you prefer to study and why?',
      'Talk about a book, film or series that you would recommend to a friend. Why?',
      'What would you change about your school or workplace if you could? Explain.',
      'Describe a tradition or celebration in your family. What do you do, and what does it mean to you?',
      'Do you think it is important to learn about history? Why or why not?',
      'Talk about a time you helped someone. What did you do, and how did you feel?',
    ]),
  },
]

/** Емтихан бойынша бүгінгі тапсырма түрі (күндер бойынша кезектеседі) */
export function aiBankFor(exam: ExamId, kind: 'writing' | 'speaking', dayN: number): AiBank {
  if (exam === 'det') return (kind === 'writing' ? DET_WRITING : DET_SPEAKING)[0]
  const banks = BANKS[exam][kind] as AiBank[]
  if (exam === 'ielts' && kind === 'writing') return banks.find((b) => b.task === 'task2') ?? banks[0] // Academic: эссе (Task 1-дің графигі кабинетте жоқ)
  return banks[dayN % banks.length]
}
export function findAiTopic(exam: ExamId, kind: 'writing' | 'speaking', task: string, id: string) {
  const banks: AiBank[] = exam === 'det' ? (kind === 'writing' ? DET_WRITING : DET_SPEAKING) : (BANKS[exam][kind] as AiBank[])
  const bank = banks.find((b) => b.task === task)
  return bank ? { bank, topic: bank.topics.find((x) => x.id === id) ?? null } : null
}
