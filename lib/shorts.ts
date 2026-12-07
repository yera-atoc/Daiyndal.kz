// «Shorts» — НИШ 6-сынып пәндері бойынша TikTok сияқты қысқа түсіндірме карточкалар.
// Әр карточка — бір ғана ой. [[сөз]] — сары түспен ерекшеленеді.
// НЗМ/НИШ 6-сынып топтарына — 6 пәннің бәрі; ағылшын оқитын басқа оқушыларға — деңгейіне сай English Reading.
import { MORE } from './shortsMore'

export type ShortCard =
  | { k: 'idea'; icon: string; h: string; b?: string; f?: string }
  | { k: 'quiz'; icon: string; p?: string; q: string; o: string[]; a: number; why: string }
  | { k: 'fact'; icon: string; n?: string; h: string; b?: string }

export type ShortSubject = { id: string; name: string; icon: string; bg: string; cards: ShortCard[]; lang?: 'ru' }

/** НЗМ/НИШ 6-сынып тобы ма — 6 пәннің бәрі ашылады */
export function shortsAllowed(_studentName: string, groupName: string, groupId: string): boolean {
  const nis = groupId === 'nzm' || /(нзм|ниш|\bnis\b)/i.test(groupName)
  const six = groupId === 'nzm' || /(^|[^0-9])6([^0-9]|$)/.test(groupName)
  return nis && six
}

/** Қосымша карточкаларды қосу: бірінші қосымша («ілмек» дерек) — басына, қалғаны — соңына */
function withMore<T extends { id: string; cards: ShortCard[] }>(s: T): T {
  const m = MORE[s.id]
  if (!m?.length) return s
  return { ...s, cards: [m[0], ...s.cards, ...m.slice(1)] }
}

// ── Ағылшын тілі: мәтінмен жұмыс (Reading), деңгей бойынша ──
const EN_A1: ShortSubject = {
  id: 'en-a1',
  name: 'English Reading · A1–A2',
  icon: '🐣',
  bg: 'from-blue-900 via-indigo-800 to-pink-700',
  cards: [
    { k: 'idea', icon: '👀', h: 'Алдымен [[сұрақты]] оқы', b: 'Сосын мәтіннен сол сөзді ізде. Барлық сөзді аудару міндетті емес!' },
    { k: 'quiz', icon: '🐶', p: 'My name is Ali. I have a dog. His name is Rex. Rex is black and white. He likes balls.', q: 'What colour is Rex?', o: ['Brown', 'Black and white', 'Yellow'], a: 1, why: 'Мәтінде: «Rex is black and white».' },
    { k: 'idea', icon: '🔑', h: '[[Кілт сөзді]] тап', b: 'Сұрақта «Where?» болса — орын ізде (in, at, on). «When?» — уақыт (Monday, at 5).' },
    { k: 'quiz', icon: '🏫', p: 'Dana gets up at 7 o’clock. She goes to school by bus. After school she plays the piano.', q: 'How does Dana go to school?', o: ['On foot', 'By car', 'By bus'], a: 2, why: '«She goes to school by bus» — автобуспен.' },
    { k: 'idea', icon: '🖼️', h: 'Сөз таныс емес? [[Суретке, контекске]] қара', b: 'Жанындағы сөздер көмектеседі: «I eat an apple» → apple — жейтін нәрсе.' },
    { k: 'quiz', icon: '❄️', p: 'It is winter. It is very cold. Tom wears a warm hat and gloves. He makes a snowman with his sister.', q: 'Who makes a snowman?', o: ['Tom and his sister', 'Tom and his dad', 'Only Tom'], a: 0, why: '«He makes a snowman with his sister».' },
    { k: 'idea', icon: '✅', h: 'True ме, False ма? [[Мәтінмен салыстыр]]', b: 'Мәтінде дәл солай жазылса — True. Керісінше жазылса — False.' },
    { k: 'quiz', icon: '🍎', p: 'Sara likes fruit. She eats apples every day. She does not like bananas.', q: 'Sara likes bananas. True or False?', o: ['True', 'False'], a: 1, why: '«She does not like bananas» → False.' },
    { k: 'idea', icon: '🔥', h: 'Күніне [[1 шағын мәтін]]', b: '5 минут оқы, 3 жаңа сөзді жаз. Бір айда — 90 жаңа сөз!' },
  ],
}

const EN_A2: ShortSubject = {
  id: 'en-a2',
  name: 'English Reading · A2–B1',
  icon: '📗',
  bg: 'from-indigo-900 via-blue-800 to-emerald-700',
  cards: [
    { k: 'idea', icon: '👀', h: 'Сұрақ → [[кілт сөз]] → мәтін', b: 'Сұрақтағы кілт сөздің астын сыз. Мәтіннен соны ғана ізде (scanning).' },
    { k: 'quiz', icon: '🏕️', p: 'Last summer our class went camping near a lake. We slept in tents and cooked dinner on a fire. On the last day it rained, so we played games inside.', q: 'Why did they play games inside?', o: ['Because it was dark', 'Because it rained', 'Because they were tired'], a: 1, why: '«it rained, so we played games inside» — so сөзі себепті көрсетеді.' },
    { k: 'idea', icon: '🔗', h: '[[because, so, but]] — мәтіннің «көпірлері»', b: 'because — себеп, so — нәтиже, but — қарама-қайшылық. Олар жауапқа жол көрсетеді.' },
    { k: 'quiz', icon: '📱', p: 'Many teenagers spend hours on their phones. However, doctors say this can be bad for sleep. They advise turning off phones one hour before bed.', q: 'What do doctors advise?', o: ['To buy a new phone', 'To sleep with the phone', 'To switch off phones before bed'], a: 2, why: '«turning off» = «switch off» — синоним! Сұрақ мәтіндегі сөзді басқаша айтуы мүмкін.' },
    { k: 'idea', icon: '🔄', h: 'Сұрақ [[синониммен]] айтылады', b: 'Мәтінде «big», сұрақта «large». Мәтінде «start», сұрақта «begin». Дәл сол сөзді ғана іздеме.' },
    { k: 'quiz', icon: '🦒', p: 'Giraffes are the tallest animals in the world. They can grow up to 5.5 metres. They eat leaves from tall trees and need very little sleep.', q: 'The main idea of the text is…', o: ['Giraffes need sleep', 'Some facts about giraffes', 'Trees are very tall'], a: 1, why: 'Мәтін жирафтар туралы бірнеше дерек береді — негізгі ой жалпы болуы керек.' },
    { k: 'idea', icon: '🪤', h: 'Тұзақ: [[мәтіндегі сөз бар, мағына басқа]]', b: 'Нұсқада мәтіннің сөзі тұрса да, айтылған ой басқа болуы мүмкін. Сөйлемді толық салыстыр.' },
    { k: 'quiz', icon: '🎂', p: 'Aruzhan wanted a bicycle for her birthday, but her parents gave her a camera. At first she was disappointed, but now she loves taking photos.', q: 'How does Aruzhan feel about the camera now?', o: ['Disappointed', 'She loves it', 'She wants to sell it'], a: 1, why: '«At first» — бастапқыда, «now» — қазір. Сұрақ «now» туралы.' },
  ],
}

const EN_NIS: ShortSubject = withMore({
  id: 'english',
  name: 'English · NIS Reading',
  icon: '🇬🇧',
  bg: 'from-blue-900 via-indigo-900 to-red-800',
  cards: [
    { k: 'idea', icon: '⏱️', h: 'НИШ Reading: [[уақытты бөл]]', b: 'Әр мәтінге шамамен бірдей уақыт. Бір сұраққа тұрып қалма — белгіле де, кейін орал.' },
    { k: 'idea', icon: '🧭', h: '[[True / False / Not Given]]', b: 'True — мәтін растайды. False — мәтін керісінше айтады. Not Given — мәтінде бұл туралы ақпарат жоқ.' },
    { k: 'quiz', icon: '🐝', p: 'Bees are very important for farmers. They carry pollen from flower to flower, which helps plants produce fruit. In some countries, the number of bees is falling.', q: 'Bees help plants produce fruit.', o: ['True', 'False', 'Not Given'], a: 0, why: '«which helps plants produce fruit» — мәтін тікелей растайды.' },
    { k: 'quiz', icon: '🐝', p: 'Bees are very important for farmers. They carry pollen from flower to flower, which helps plants produce fruit. In some countries, the number of bees is falling.', q: 'The number of bees is falling in every country.', o: ['True', 'False', 'Not Given'], a: 1, why: 'Мәтінде «in some countries» — кейбір елдерде. «Every» — керісінше → False.' },
    { k: 'quiz', icon: '🐝', p: 'Bees are very important for farmers. They carry pollen from flower to flower, which helps plants produce fruit. In some countries, the number of bees is falling.', q: 'Bees prefer red flowers.', o: ['True', 'False', 'Not Given'], a: 2, why: 'Гүлдің түсі туралы мәтінде ештеңе жоқ → Not Given.' },
    { k: 'idea', icon: '🏷️', h: 'Тақырып таңдау: [[бүкіл абзацқа]] сай болсын', b: 'Тек бір сөйлемге емес, абзацтың жалпы ойына сай тақырыпты таңда.' },
    { k: 'quiz', icon: '🛰️', p: 'Satellites help us in many ways. They send TV signals, help pilots find their way and allow scientists to watch storms from space. Without them, modern life would be very different.', q: 'The best heading for this paragraph:', o: ['How to become a pilot', 'Why satellites are useful', 'Storms in space'], a: 1, why: 'Абзац серіктердің пайдасын санамалайды — жалпы ой «useful».' },
    { k: 'idea', icon: '🔄', h: 'Сұрақ мәтінді [[басқа сөзбен]] айтады', b: 'Paraphrase: «purchase» = «buy», «a large number» = «many». Синонимді таныған — ұпай алады.' },
    { k: 'quiz', icon: '🌍', p: 'The Aral Sea was once the fourth largest lake on Earth. Because rivers were used to water cotton fields, it lost most of its water.', q: 'Why did the Aral Sea become smaller?', o: ['Because of cold weather', 'Because river water was used for farming', 'Because people swam there'], a: 1, why: '«to water cotton fields» = «used for farming». Бұл paraphrase.' },
    { k: 'idea', icon: '🎯', h: 'Нәтиже 200/200: [[дәлелсіз жауап жоқ]]', b: 'Әр жауапқа мәтіннен сөйлем тауып, астын сыз. Табылмаса — тағы оқы немесе Not Given-ді ойла.' },
  ],
})

const EN_B2: ShortSubject = {
  id: 'en-b2',
  name: 'English Reading · B2 / IELTS',
  icon: '🎓',
  bg: 'from-slate-900 via-indigo-900 to-violet-700',
  cards: [
    { k: 'idea', icon: '⏱️', h: '60 минут, 40 сұрақ: [[20 минут × 3 мәтін]]', b: 'Әр мәтінге 20 минут. Соңғы мәтін ең қиын — оған уақыт қалдыр.' },
    { k: 'idea', icon: '🦅', h: 'Skimming: [[1–2 минутта]] жалпы ойды ал', b: 'Тақырып, әр абзацтың бірінші сөйлемі, қорытынды. Мақсат — «мәтін не туралы» екенін білу.' },
    { k: 'quiz', icon: '🏙️', p: 'Urban gardens are becoming increasingly popular. Apart from providing fresh produce, they reduce the temperature of surrounding streets and give residents a place to meet. Critics, however, argue that the land could be used for much-needed housing.', q: 'According to the writer, critics think urban gardens…', o: ['make streets hotter', 'take space that could be used for homes', 'produce too little food'], a: 1, why: '«land could be used for much-needed housing» = «space for homes».' },
    { k: 'idea', icon: '🧭', h: 'False ≠ Not Given', b: 'False — мәтін керісінше айтады. Not Given — ақпарат мүлдем жоқ. Өз біліміңді қоспа!' },
    { k: 'quiz', icon: '🏙️', p: 'Urban gardens are becoming increasingly popular. Apart from providing fresh produce, they reduce the temperature of surrounding streets and give residents a place to meet.', q: 'Urban gardens are cheaper to build than parks.', o: ['True', 'False', 'Not Given'], a: 2, why: 'Құны туралы ештеңе айтылмаған → Not Given.' },
    { k: 'idea', icon: '⚠️', h: '[[Шектеу сөздерге]] назар аудар', b: 'some, most, only, always, never, may — бір сөз бүкіл мағынаны өзгертеді.' },
    { k: 'quiz', icon: '🧪', p: 'Early studies suggested that the drug may reduce headaches in some patients, but more research is needed.', q: 'The drug cures headaches in all patients.', o: ['True', 'False', 'Not Given'], a: 1, why: '«may reduce… in some patients» мен «cures… in all» қарама-қайшы → False.' },
    { k: 'idea', icon: '🔄', h: 'IELTS — [[paraphrase]] ойыны', b: 'Мәтін: «a decline in numbers». Сұрақ: «fewer». Синонимдер мен антонимдердің жеке тізімін жүргіз.' },
  ],
}

/** Ағылшын тобы ма, қай деңгей — топ атауынан */
export function englishShorts(groupName: string, groupId: string): ShortSubject | null {
  const s = groupName.toLowerCase()
  const nis = groupId === 'nzm' || /(нзм|ниш|\bnis\b)/i.test(groupName)
  const eng = /english|ағылшын|английск|ielts|toefl|\ba1\b|\ba2\b|\bb1\b|\bb2\b|starter/.test(s)
  if (!eng && !nis) return null
  if (/ielts|toefl|\bb2\b|\bc1\b|upper/.test(s)) return EN_B2
  if (nis) return EN_NIS
  if (/\bb1\b|intermediate/.test(s)) return EN_NIS
  if (/\ba2\b|elementary/.test(s)) return EN_A2
  if (/\ba1\b|starter|beginner|kids/.test(s)) return EN_A1
  const g = Number((s.match(/(?:^|\D)(\d{1,2})\s*[- ]?\s*(сынып|класс|class|кл|grade)/) ?? [])[1])
  if (g >= 1 && g <= 3) return EN_A1
  if (g >= 4 && g <= 6) return EN_A2
  if (g >= 7 && g <= 9) return EN_NIS
  if (g >= 10) return EN_B2
  return EN_A2
}

/** НИШ 6 пәні (сынақ оқушыларына) */
export const SHORTS: ShortSubject[] = ([
  {
    id: 'math',
    name: 'Математика',
    icon: '➗',
    bg: 'from-indigo-900 via-blue-900 to-cyan-700',
    cards: [
      { k: 'idea', icon: '🍕', h: 'Бөлшек — бұл [[бүтіннің бөлігі]]', b: 'Пиццаны 8 тілімге бөлдің, 3-ін жедің → 3/8 бөлігін жедің.', f: 'алым / бөлім = неше бөлік / барлық бөлік' },
      { k: 'idea', icon: '⚖️', h: 'Бөлшектерді салыстыру: [[ортақ бөлімге]] келтір', b: '2/3 пен 3/4: 8/12 және 9/12 → 3/4 үлкен.', f: 'a/b ? c/d  →  a·d ? c·b' },
      { k: 'quiz', icon: '🤔', q: 'Қайсысы үлкен: 5/8 әлде 3/5?', o: ['5/8', '3/5', 'Тең'], a: 0, why: '5·5 = 25, 3·8 = 24 → 25 > 24, сондықтан 5/8 үлкен.' },
      { k: 'idea', icon: '💯', h: 'Процент — [[жүзден бір бөлік]]', b: '1% = 1/100. 200-дің 15%-ы = 200 · 0,15 = 30.', f: 'сан · p / 100' },
      { k: 'idea', icon: '🏷️', h: 'Жеңілдік: бағаның [[қалған бөлігін]] есепте', b: '2000 ₸ зат 20% арзандады → 80%-ы қалды → 2000 · 0,8 = 1600 ₸.' },
      { k: 'quiz', icon: '🛒', q: '5000 ₸ кітап 30%-ға арзандады. Жаңа бағасы?', o: ['1500 ₸', '3500 ₸', '4700 ₸'], a: 1, why: '100% − 30% = 70%. 5000 · 0,7 = 3500 ₸.' },
      { k: 'idea', icon: '🚗', h: 'Қозғалыс есебі: [[S = v · t]]', b: 'Жол = жылдамдық × уақыт. Кез келген екеуін білсең — үшіншісін табасың.', f: 'v = S / t     t = S / v' },
      { k: 'idea', icon: '🤝', h: 'Қарама-қарсы қозғалыс: жылдамдықтар [[қосылады]]', b: '60 км/сағ және 40 км/сағ → бір-біріне 100 км/сағ жылдамдықпен жақындайды.' },
      { k: 'quiz', icon: '🚲', q: 'Арақашықтық 120 км. Екі велосипедші бір-біріне қарай 15 және 25 км/сағ жылдамдықпен шықты. Қашан кездеседі?', o: ['3 сағ', '4 сағ', '8 сағ'], a: 0, why: '15 + 25 = 40 км/сағ. 120 : 40 = 3 сағат.' },
      { k: 'idea', icon: '🟦', h: 'Аудан мен периметрді [[шатастырма]]', b: 'Периметр — қоршау ұзындығы (см). Аудан — ішіндегі орын (см²).', f: 'Тіктөртбұрыш: P = 2(a+b), S = a·b' },
      { k: 'idea', icon: '🎯', h: 'Есепті шешудің [[3 қадамы]]', b: '1) Не белгілі, не сұралып тұр — жаз. 2) Формуланы таңда. 3) Жауапты тексер: ақылға қона ма?' },
      { k: 'quiz', icon: '📐', q: 'Тіктөртбұрыштың ұзындығы 9 см, ені 4 см. Ауданы?', o: ['26 см²', '36 см²', '13 см²'], a: 1, why: 'S = 9 · 4 = 36 см². 26 — бұл периметр!' },
    ],
  },
  {
    id: 'quant',
    name: 'Сандық сипаттама',
    icon: '⚖️',
    bg: 'from-slate-900 via-violet-900 to-fuchsia-800',
    cards: [
      { k: 'idea', icon: '🅰️', h: 'Сенің жұмысың — [[A мен B-ны салыстыру]]', b: 'Екі бағандағы шаманы есептемей-ақ салыстыруға болады ма — соны ойла.' },
      { k: 'idea', icon: '🔤', h: 'Жауаптың [[4 нұсқасы]]', b: 'A — A бағаны үлкен. B — B бағаны үлкен. C — тең. D — анықтау мүмкін емес.' },
      { k: 'idea', icon: '🧪', h: 'Айнымалы бар ма? [[Сандарды қойып тексер]]', b: 'x-ке 0, 1, −1, ½ және үлкен сан қойып көр. Жауап өзгерсе → D.' },
      { k: 'quiz', icon: '🔍', q: 'A: x²   B: x   (x — кез келген сан)', o: ['A', 'B', 'C', 'D'], a: 3, why: 'x = 2 → A үлкен. x = ½ → B үлкен. Жауап өзгереді → D.' },
      { k: 'idea', icon: '✂️', h: 'Екі жақтан [[бірдей нәрсені алып таста]]', b: 'A: 37·12 + 5   B: 37·12 + 8 → ортақ бөлігін есептеме, 5 < 8 → B.' },
      { k: 'idea', icon: '⚠️', h: 'Тұзақ: [[теріс сандар мен нөл]]', b: 'Көп оқушы тек оң сандарды тексереді. Нөл мен теріс санды ұмытпа!' },
      { k: 'quiz', icon: '🧮', q: 'A: 3/7 + 3/7   B: 6/7', o: ['A', 'B', 'C', 'D'], a: 2, why: '3/7 + 3/7 = 6/7. Екеуі тең → C.' },
      { k: 'idea', icon: '⏱️', h: 'Бір сұраққа [[30–40 секунд]]', b: 'Ұзақ есептеп отырма. Салыстыруға жеткілікті ғана есепте.' },
      { k: 'quiz', icon: '🎲', q: 'A: 25-тің 40%-ы   B: 40-тың 25%-ы', o: ['A', 'B', 'C', 'D'], a: 2, why: '25 · 0,4 = 10 және 40 · 0,25 = 10. Процент «орын ауыстырса» нәтиже өзгермейді → C.' },
      { k: 'idea', icon: '🏆', h: 'Ереже: [[D-ны тек дәлелмен]] таңда', b: 'Кемі екі мысал тап: бірінде A үлкен, екіншісінде B үлкен. Сонда ғана D.' },
    ],
  },
  {
    id: 'science',
    name: 'Жаратылыстану',
    icon: '🔬',
    bg: 'from-emerald-900 via-teal-900 to-cyan-800',
    cards: [
      { k: 'idea', icon: '🧊', h: 'Заттың [[3 күйі]]', b: 'Қатты — пішіні бар. Сұйық — ағады. Газ — бүкіл ыдысты толтырады.', f: 'мұз → су → бу (жылыту)' },
      { k: 'idea', icon: '🔥', h: 'Физикалық құбылыста [[жаңа зат пайда болмайды]]', b: 'Мұз еріді — бәрібір су. Ал қағаз жанды — күл мен газ пайда болды → химиялық.' },
      { k: 'quiz', icon: '🧪', q: 'Қайсысы химиялық құбылыс?', o: ['Судың қайнауы', 'Темірдің тот басуы', 'Шынының сынуы'], a: 1, why: 'Тот — жаңа зат. Қалған екеуінде зат өзгермейді.' },
      { k: 'idea', icon: '🌱', h: 'Фотосинтез: өсімдік [[күн нұрынан]] тамақ жасайды', b: 'Көмірқышқыл газы + су + жарық → қант + оттек.', f: 'CO₂ + H₂O + ☀️ → глюкоза + O₂' },
      { k: 'idea', icon: '🦊', h: 'Қоректік тізбек [[өсімдіктен басталады]]', b: 'Шөп → қоян → түлкі. Жебе «кім кімге тамақ болады» дегенді көрсетеді.' },
      { k: 'quiz', icon: '🐺', q: 'Тізбекте: шөп → шегіртке → бақа → ... Келесі буын?', o: ['Жылан', 'Бидай', 'Күн'], a: 0, why: 'Бақаны жылан жейді. Тізбек жыртқышқа қарай жүреді.' },
      { k: 'idea', icon: '💧', h: 'Судың айналымы: [[булану → конденсация → жауын]]', b: 'Күн суды буландырады, бу салқындап бұлт болады, бұлттан жауын жауады.' },
      { k: 'idea', icon: '🧲', h: 'Күш — [[итеру немесе тарту]]', b: 'Ауырлық күші төмен тартады, үйкеліс қозғалысқа кедергі жасайды.', f: 'Күштің өлшем бірлігі — Ньютон (Н)' },
      { k: 'idea', icon: '📊', h: 'НИШ сұрағы: [[кесте мен графикті оқы]]', b: 'Алдымен осьтер мен бірліктерді қара, сосын сұрақты. Жауап көбіне сол графикте тұр.' },
      { k: 'quiz', icon: '💡', q: 'Тізбекте шам жануы үшін не міндетті?', o: ['Тізбек тұйық болуы', 'Сым қызыл болуы', 'Шам үлкен болуы'], a: 0, why: 'Ток тек тұйық тізбекте ағады. Үзілсе — шам сөнеді.' },
    ],
  },
  {
    id: 'kazakh',
    name: 'Қазақ тілі · мәтін',
    icon: '📝',
    bg: 'from-cyan-900 via-teal-800 to-amber-700',
    cards: [
      { k: 'idea', icon: '👀', h: 'Алдымен [[сұрақтарды]] оқы', b: 'Сосын мәтінді оқы. Сонда не іздеп отырғаныңды білесің, уақыт үнемделеді.' },
      { k: 'idea', icon: '🎯', h: 'Негізгі ой — [[бір сөйлеммен]] айт', b: 'Алғашқы және соңғы сөйлемге қара. Автор не айтқысы келеді — өз сөзіңмен бір сөйлем құра.' },
      {
        k: 'quiz', icon: '🌳',
        p: 'Ауылдағы кәрі терек жүз жылдан бері тұр. Оның көлеңкесінде балалар ойнап, үлкендер әңгімелеседі. Ауыл адамдары теректі ауылдың куәсі деп атайды, өйткені ол талай ұрпақтың өмірін көрді.',
        q: 'Мәтіннің негізгі ойы қандай?', o: ['Терек өте биік', 'Кәрі терек — ауыл тарихының куәсі', 'Балалар ойнағанды жақсы көреді'], a: 1,
        why: 'Мәтін теректің ауыл өміріндегі орнын айтады. Қалған нұсқалар — тек бөлшек.',
      },
      { k: 'idea', icon: '🪤', h: 'Тұзақ: [[мәтінде жоқ]] нұсқа', b: 'Шындыққа ұқсаса да, мәтінде жазылмаса — ол дұрыс жауап емес. Жауапты мәтіннен дәлелмен тап.' },
      {
        k: 'quiz', icon: '🐎',
        p: 'Қазақ халқы ерте заманнан жылқыны қадірлеген. Жылқы көшпелі өмірде көлік те, азық та болды. Сондықтан халық ауыз әдебиетінде жылқы туралы мақал-мәтелдер көп.',
        q: 'Мәтінге сәйкес ЕМЕС пікір:', o: ['Жылқы көлік болған', 'Жылқы туралы мақал көп', 'Жылқы ең жылдам жануар'], a: 2,
        why: 'Жылдамдығы туралы мәтінде ештеңе жоқ. Бұл — «мәтінде жоқ» тұзағы.',
      },
      { k: 'idea', icon: '🔍', h: 'Таныс емес сөз? [[Контекстен]] тап', b: 'Алдыңғы және кейінгі сөйлемді оқы. Сөздің орнына жақын сөз қойып көр — мағына сақтала ма?' },
      {
        k: 'quiz', icon: '💡',
        p: 'Ол сабаққа ыждағатпен дайындалды: әр тақырыпты қайталап, барлық есепті өзі шығарды.',
        q: '«Ыждағатпен» сөзінің мағынасы:', o: ['Асығыс, үстірт', 'Мұқият, тырысып', 'Көңілсіз'], a: 1,
        why: '«Әр тақырыпты қайталап, барлық есепті өзі шығарды» — мұқият еңбекті көрсетеді.',
      },
      { k: 'idea', icon: '⚖️', h: '[[Факт пе, пікір ме?]]', b: 'Факт — тексеруге болады (сан, күн, оқиға). Пікір — біреудің бағасы: «тамаша», «менің ойымша», «ең жақсы».' },
      {
        k: 'quiz', icon: '🏙️',
        q: 'Қайсысы — пікір?', o: ['Астана 1997 жылы елорда болды', 'Астана — ең әдемі қала', 'Астанада Есіл өзені ағады'], a: 1,
        why: '«Ең әдемі» — біреудің бағасы, оны тексеру мүмкін емес. Қалған екеуі — факт.',
      },
      { k: 'idea', icon: '📑', h: 'Мәтін түрі: [[әңгімелеу, сипаттау, пайымдау]]', b: 'Оқиға болса — әңгімелеу. Затты суреттесе — сипаттау. Неге? Себебі? деп дәлелдесе — пайымдау.' },
    ],
  },
  {
    id: 'russian',
    lang: 'ru',
    name: 'Орыс тілі · текст',
    icon: '📚',
    bg: 'from-rose-900 via-red-900 to-orange-700',
    cards: [
      { k: 'idea', icon: '👀', h: 'Сначала [[вопросы]], потом текст', b: 'Так ты знаешь, что искать, и не тратишь время на лишнее.' },
      { k: 'idea', icon: '🎯', h: 'Основная мысль — [[одним предложением]]', b: 'Смотри на первое и последнее предложения. Спроси себя: о чём и зачем это написано?' },
      {
        k: 'quiz', icon: '🐦',
        p: 'Каждую зиму мой дедушка вешает кормушку у окна. Он говорит, что птицам в мороз трудно найти еду. Теперь и я каждое утро насыпаю туда семечки.',
        q: 'Основная мысль текста:', o: ['Зимой бывает холодно', 'Нужно помогать птицам зимой', 'Дедушка любит семечки'], a: 1,
        why: 'Весь текст — о заботе о птицах. Остальные варианты — детали или выдумка.',
      },
      { k: 'idea', icon: '🪤', h: 'Ловушка: [[этого нет в тексте]]', b: 'Ответ может звучать правдиво, но если в тексте этого нет — он неверный. Ищи доказательство.' },
      {
        k: 'quiz', icon: '🚲',
        p: 'Велосипед изобрели в XIX веке. Сначала у него не было педалей: люди отталкивались ногами от земли. Позже появились педали и цепь.',
        q: 'Что НЕ сказано в тексте?', o: ['Первые велосипеды были без педалей', 'Позже появилась цепь', 'Велосипед изобрели во Франции'], a: 2,
        why: 'О стране изобретения в тексте ничего нет.',
      },
      { k: 'idea', icon: '🔍', h: 'Незнакомое слово? Ищи [[подсказку рядом]]', b: 'Прочитай соседние предложения и подставь похожее слово — смысл сохранился?' },
      {
        k: 'quiz', icon: '🌧️',
        p: 'Погода была унылая: с утра шёл дождь, небо серое, и никому не хотелось выходить из дома.',
        q: 'Слово «унылая» значит:', o: ['весёлая', 'грустная, мрачная', 'жаркая'], a: 1,
        why: 'Подсказки: дождь, серое небо, не хотелось выходить — всё мрачно.',
      },
      { k: 'idea', icon: '⚖️', h: '[[Факт или мнение?]]', b: 'Факт можно проверить: числа, даты, события. Мнение — оценка: «лучший», «по-моему», «прекрасный».' },
      {
        k: 'quiz', icon: '📖',
        q: 'Что из этого — мнение?', o: ['В году 12 месяцев', 'Зима — самое скучное время года', 'Зимой выпадает снег'], a: 1,
        why: '«Самое скучное» — личная оценка, её нельзя проверить.',
      },
      { k: 'idea', icon: '🎭', h: 'Тип текста: [[повествование, описание, рассуждение]]', b: 'Есть события — повествование. Рисует картину — описание. Доказывает «почему» — рассуждение.' },
    ],
  },
  EN_NIS,
] as ShortSubject[]).map((x) => (x.id === 'english' ? x : withMore(x)))

/** Оқушыға көрінетін Shorts: сынақ оқушысы — 6 пән, ағылшын оқитындар — деңгейіне сай English Reading */
export function shortsFor(studentName: string, groupName: string, groupId: string): ShortSubject[] {
  if (shortsAllowed(studentName, groupName, groupId)) return SHORTS
  const en = englishShorts(groupName, groupId)
  return en ? [en] : []
}

/** [[...]] белгісін бөліктерге: { t, hl } */
export function splitHl(s: string): { t: string; hl: boolean }[] {
  const out: { t: string; hl: boolean }[] = []
  const re = /\[\[(.+?)\]\]/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ t: s.slice(last, m.index), hl: false })
    out.push({ t: m[1], hl: true })
    last = re.lastIndex
  }
  if (last < s.length) out.push({ t: s.slice(last), hl: false })
  return out
}
