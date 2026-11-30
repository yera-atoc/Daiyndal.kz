// «Сабақтар» бөлімі: түсіндірме + сөздер/етістіктер тізімі + байланысты тест.
// Сабақ топ атауы бойынша көрсетіледі. Тест (bt_exams) id-і testSuffix-пен аяқталса — сабақ ішінде шығады.
export type Lesson = {
  id: string
  title: string
  subtitle: string
  level: string
  forGroup: (groupName: string) => boolean
  kind: 'irregular'
  pdf?: string
  testSuffix?: string
}

export const LESSONS: Lesson[] = [
  {
    id: 'irregular-verbs',
    title: 'Irregular Verbs',
    subtitle: 'Неправильные глаголы: три формы, 4 группы, типичные ошибки + 100 глаголов',
    level: 'A2–B1',
    forGroup: (n) => /english[\s-]*adults/i.test(n),
    kind: 'irregular',
    pdf: '/lessons/irregular-verbs.pdf',
    testSuffix: '_irregular-verbs-40',
  },
]

export const lessonsFor = (groupName: string) => LESSONS.filter((l) => l.forGroup(groupName))
export const isLessonTest = (examId: string, groupName: string) => lessonsFor(groupName).some((l) => l.testSuffix && examId.endsWith(l.testSuffix))
