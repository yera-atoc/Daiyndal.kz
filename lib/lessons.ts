// «Сабақтар» бөлімі: түсіндірме + сөздер/етістіктер тізімі + байланысты тест.
// Сабақ топ атауы бойынша көрсетіледі. Тест (bt_exams) id-і testSuffix-пен аяқталса — сабақ ішінде шығады.
export type Lesson = {
  id: string
  title: string
  subtitle: string
  level: string
  forGroup: (groupName: string) => boolean
  kind: 'irregular' | 'game' | 'ielts-reading'
  // Сабаққа байланысты тесттер (bt_exams id-і осымен аяқталады), ретімен
  tests?: { suffix: string; label: string }[]
}

export const LESSONS: Lesson[] = [
  {
    id: 'irregular-verbs',
    title: 'Irregular Verbs',
    subtitle: 'Неправильные глаголы: три формы, 4 группы, типичные ошибки + 100 глаголов',
    level: 'A2–B1',
    forGroup: (n) => /english[\s-]*adults/i.test(n),
    kind: 'irregular',
    tests: [
      { suffix: '_irregular-text-30', label: 'Текстовая работа · 3 текста, 30 пропусков' },
      { suffix: '_irregular-verbs-40', label: 'Итоговый тест · 40 вопросов' },
    ],
  },
  {
    id: 'a2b1-word-game',
    title: 'Сөз ойыны · A2–B1',
    subtitle: 'AtoC кітапшасы, 1–10 тарау · әр тарауда 20 сөз: карточка, жұп тап, жылдам таңдау, әріптерден құра',
    level: 'A2–B1',
    // барлық 4-сынып топтары + «5 сынып - 4 English»
    forGroup: (n) => /(^|[^0-9])4\s*[-–—·]?\s*(сынып|class|класс|кл\b|grade)/i.test(n) || /^\s*5\s*сынып\s*[-–—]\s*4\s*english/i.test(n),
    kind: 'game',
  },
]

LESSONS.push({
  id: 'ielts-reading',
  title: 'IELTS Reading · толық талдау',
  subtitle: '12 сабақ: True/False/Not Given, Headings, Matching, Completion… — стратегия, тұзақтар, жаттығу',
  level: 'B1–C1',
  forGroup: (n) => /ielts/i.test(n),
  kind: 'ielts-reading',
})

export const lessonsFor = (groupName: string) => LESSONS.filter((l) => l.forGroup(groupName))
export const isLessonTest = (examId: string, groupName: string) => lessonsFor(groupName).some((l) => (l.tests ?? []).some((t) => examId.endsWith(t.suffix)))
