// Қолмен жазылған толық шешімдер (ИИ-ге тәуелсіз). Кілті — сұрақ мәтінінің тазартылған түрі.
// Жаңа шешім қосу үшін: key(сұрақ мәтіні) → Solution. Сұрақ мәтіні базадағымен бірдей болуы керек.
import { SOL_VERSION, type Solution } from '@/lib/solutions'

export const normQ = (t: string) => t.toLowerCase().replace(/[\s.,;:!?«»"'()–—−-]+/g, '')

const S = (key: string, sol: Omit<Solution, 'v'>): [string, Solution] => [normQ(key), { v: SOL_VERSION, ...sol }]

const LIST: [string, Solution][] = [
  S('|2x – 1| = 7 теңдеуінің түбірлерінің көбейтіндісі неге тең?', {
    topic: 'Модуль',
    key: [],
    steps: [
      { line: 'Модуль белгісін қалай ашамыз?', say: '|A| = 7 болса, A = 7 немесе A = −7. Яғни 2x − 1 = 7 және 2x − 1 = −7 деген екі теңдеу шығады.' },
      { line: '1-теңдеуді шешеміз: 2x − 1 = 7', say: '2x = 7 + 1 = 8, x = 8 : 2 = 4. Бірінші түбір: x₁ = 4.' },
      { line: '2-теңдеуді шешеміз: 2x − 1 = −7', say: '2x = −7 + 1 = −6, x = −6 : 2 = −3. Екінші түбір: x₂ = −3.' },
      { line: 'Тексереміз', say: '|2·4 − 1| = |7| = 7 ✓; |2·(−3) − 1| = |−7| = 7 ✓. Екі түбір де дұрыс.' },
      { line: 'Түбірлердің көбейтіндісін табамыз', say: 'x₁ · x₂ = 4 · (−3) = −12. Бұл D нұсқасы.' },
    ],
    answer: 'Түбірлер 4 және −3, көбейтіндісі 4 · (−3) = −12, сондықтан D) −12 дұрыс.',
    traps: {},
    tip: '|A| = b (b > 0) болса, A = b немесе A = −b: әрқашан екі түбір. Екеуін де табып, содан кейін ғана көбейт.',
  }),
]

const MAP = new Map(LIST)
export const staticSolution = (text?: string): Solution | null => (text ? MAP.get(normQ(text)) ?? null : null)
