// IELTS Reading · толық талдау: әр сұрақ түріне бір сабақ.
// Сабақ: не тексереді → қадамдар → мысалды талдау → тұзақтар → жаттығу (бірден тексеріледі).
// Мәтіндердің бәрі — оқу үшін жазылған түпнұсқа мәтіндер (ойдан шығарылған қалалар/адамдар).

export type RItem =
  | { q: string; o: string[]; a: number; why: string } // таңдау
  | { q: string; text: string[]; why: string } // жазып жауап беру (дұрыс нұсқалар)

export type RLesson = {
  id: string
  n: number
  title: string
  sub: string
  min: number
  what: string
  steps: string[]
  example?: { passage: string; q: string; steps: string[]; answer: string }
  traps: string[]
  practice: { title?: string; passage: string; instr: string; box?: string[]; items: RItem[] }
  tip: string
}

const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN']
const YNNG = ['YES', 'NO', 'NOT GIVEN']

export const IELTS_READING: RLesson[] = [
  {
    id: 'format',
    n: 0,
    title: 'Reading форматы және ұпай',
    sub: '3 мәтін · 40 сұрақ · 60 минут — уақытты қалай бөлу керек',
    min: 8,
    what: 'Academic Reading: 3 ұзын мәтін (кітап, журнал, газеттен), барлығы 40 сұрақ, 60 минут. Әр дұрыс жауап — 1 ұпай. Қағаз нұсқасында жауапты парақа көшіруге қосымша уақыт берілмейді: жауапты бірден парақа жаз.',
    steps: [
      'Уақыт жоспары: 1-мәтін — 17 мин, 2-мәтін — 20 мин, 3-мәтін — 23 мин. 3-мәтін ең қиын, оған көбірек уақыт қалдыр.',
      'Әр мәтінді алдымен 2–3 минут шолып шық (skimming): тақырып, әр абзацтың бірінші сөйлемі.',
      'Сұрақтарды топ-тобымен шеш. Көп түрде жауаптар мәтіндегі ретпен жүреді.',
      'Бір сұрақта 1,5 минуттан артық тұрма — белгіле, келесісіне өт, соңында орал.',
      'Бос қалдырма: қате жауапқа ұпай алынбайды, ал болжам ұпай әкелуі мүмкін.',
    ],
    traps: [
      'Бүкіл мәтінді сөзбе-сөз аударуға тырысу — уақыт жетпей қалады.',
      'Бірінші мәтінге 25–30 минут жұмсап қою.',
      'Нұсқаулықты оқымау: «NO MORE THAN TWO WORDS» деген шектеуді бұзса — жауап қате.',
      'Емле қатесі: дұрыс сөз қате жазылса — ұпай жоқ.',
    ],
    practice: {
      passage:
        'Шамамен ұпай кестесі (Academic Reading): 39–40 → 9.0 · 37–38 → 8.5 · 35–36 → 8.0 · 33–34 → 7.5 · 30–32 → 7.0 · 27–29 → 6.5 · 23–26 → 6.0 · 19–22 → 5.5 · 15–18 → 5.0 · 13–14 → 4.5 · 10–12 → 4.0. Нақты шекара тест нұсқасына қарай сәл өзгеруі мүмкін.',
      instr: 'Кестеге және сабаққа сүйеніп жауап бер.',
      items: [
        { q: 'Reading-те барлығы неше сұрақ бар?', o: ['30', '40', '50'], a: 1, why: '3 мәтін, барлығы 40 сұрақ.' },
        { q: 'Band 7.0 алу үшін шамамен неше дұрыс жауап керек?', o: ['23–26', '30–32', '37–38'], a: 1, why: 'Кесте бойынша 30–32 дұрыс жауап ≈ 7.0.' },
        { q: 'Қай мәтінге ең көп уақыт қалдыру керек?', o: ['1-мәтін', '2-мәтін', '3-мәтін'], a: 2, why: '3-мәтін әдетте ең қиын — оған ~23 минут.' },
        { q: 'Нұсқаулық: «NO MORE THAN TWO WORDS». Жауап: «the old bridge». Есептеле ме?', o: ['Иә', 'Жоқ'], a: 1, why: 'Бұл — 3 сөз. Шектеуді бұзған жауап қате саналады.' },
        { q: 'Band 6.0 үшін шамамен неше дұрыс жауап керек?', text: ['23', '23-26', '23–26', '24', '25', '26'], why: 'Кесте бойынша 23–26 дұрыс жауап ≈ 6.0.' },
      ],
    },
    tip: 'Мақсатыңды санмен қой: «7.0 керек → 40-тың 30-ы». Сонда әр мәтіннен қанша қате жіберуге болатынын білесің.',
  },
  {
    id: 'tfng',
    n: 1,
    title: 'True / False / Not Given',
    sub: 'Ең жиі және ең «қулық» сұрақ түрі',
    min: 12,
    what: 'Мәлімдеме мәтіндегі АҚПАРАТҚА сәйкес пе? TRUE — мәтін дәл солай айтады (көбіне басқа сөзбен). FALSE — мәтін керісінше айтады. NOT GIVEN — мәтінде бұл туралы ақпарат жоқ, растауға да, жоққа шығаруға да болмайды.',
    steps: [
      'Мәлімдемені оқып, кілт сөздердің астын сыз: аттар, сандар, жылдар — оларды мәтіннен тез табасың.',
      'Шектеу сөздерді шеңберге ал: all, some, only, always, never, most, more than. Жауап көбіне осыларда.',
      'Мәтіннен сол орынды тап. Сұрақтар мәтіндегі ретпен жүреді.',
      'Тек мағынаны салыстыр: синоним мен paraphrase-ке назар аудар.',
      'Шеш: мағына бірдей → TRUE; қайшы → FALSE; мәтін бұл туралы үнсіз → NOT GIVEN.',
    ],
    example: {
      passage: 'The museum, which opened in 1998, attracts around 200,000 visitors a year. Most of them come during the summer months.',
      q: 'The museum is busiest in winter.',
      steps: ['Кілт сөз: busiest, winter.', 'Мәтінде: «Most of them come during the summer months».', 'Көпшілік жазда келеді → қыста ең көп емес. Мәтін керісінше айтады.'],
      answer: 'FALSE',
    },
    traps: [
      'Өз біліміңді қосу: мәтінде жоқ болса — дүниеде шын болса да NOT GIVEN.',
      'Сөз сәйкес, мағына басқа: мәтіндегі сөз мәлімдемеде тұрса да, айтылған ой басқа болуы мүмкін.',
      'Шектеу сөздер: «many» ≠ «all», «often» ≠ «always», «may» ≠ «will».',
      'FALSE мен NOT GIVEN-ді шатастыру: FALSE үшін мәтінде НАҚТЫ қарама-қайшы сөйлем болуы керек.',
    ],
    practice: {
      title: 'Cycling in Riverton',
      passage:
        'Riverton is often described as one of the most bicycle-friendly cities in the region. According to city figures, more residents now commute to work or school by bike than by car. The city has built a large network of cycle lanes, many of which are separated from traffic by a low wall.\n\nIn the 1970s, however, the picture was very different: cars dominated the streets and cycling was in decline. A sharp rise in fuel prices, together with public protests about road safety, encouraged local politicians to invest in cycling.\n\nToday, some residents complain that the lanes become too crowded during rush hour, and the city is experimenting with wider "cycle highways" that connect the centre with the suburbs.',
      instr: 'Мәлімдеме мәтінге сәйкес пе? TRUE / FALSE / NOT GIVEN',
      items: [
        { q: 'More people in Riverton travel to work or school by bicycle than by car.', o: TFNG, a: 0, why: '«more residents now commute to work or school by bike than by car» — дәл сол мағына, басқа сөзбен.' },
        { q: 'All of the city’s cycle lanes are separated from cars.', o: TFNG, a: 1, why: 'Мәтін: «many of which» — көбі, бірақ бәрі емес. «All» мәтінге қайшы.' },
        { q: 'Cycling was more popular in the 1970s than it is today.', o: TFNG, a: 1, why: '1970-жылдары велосипед «in decline» болған — яғни бүгінгіден аз танымал.' },
        { q: 'The first cycle lanes were built by a private company.', o: TFNG, a: 2, why: 'Кім салғаны туралы мәтінде ақпарат жоқ.' },
        { q: 'Higher fuel prices were one reason politicians supported cycling.', o: TFNG, a: 0, why: '«A sharp rise in fuel prices… encouraged local politicians to invest in cycling».' },
        { q: 'The new cycle highways have solved the problem of rush-hour crowding.', o: TFNG, a: 2, why: 'Қала тек «experimenting» — нәтижесі туралы мәтінде ештеңе жоқ.' },
      ],
    },
    tip: 'Ереже: NOT GIVEN деп белгілесең, «мәтінде мұны растайтын да, жоққа шығаратын да сөйлем жоқ па?» деп өзіңнен сұра.',
  },
  {
    id: 'ynng',
    n: 2,
    title: 'Yes / No / Not Given',
    sub: 'Автордың пікірі мен көзқарасы',
    min: 10,
    what: 'TFNG-ге ұқсас, бірақ мұнда дерек емес, АВТОРДЫҢ ПІКІРІ тексеріледі. YES — автор осылай ойлайды. NO — автор керісінше ойлайды. NOT GIVEN — автор бұл туралы өз пікірін айтпайды.',
    steps: [
      'Мәлімдемедегі кілт сөзді және бағалау сөзін тап: better, should, wrong, useful, the main reason.',
      'Мәтіннен автордың бағалау сөздерін ізде: I believe, unfortunately, clearly, it is a mistake, should.',
      'Басқа адамдардың пікірін автордың пікірімен шатастырма: «some critics argue» — бұл автор емес!',
      'Пікір сәйкес → YES; қайшы → NO; автор үнсіз → NOT GIVEN.',
    ],
    example: {
      passage: 'Some parents argue that homework should be banned. In my view, a small amount of homework helps children build good study habits.',
      q: 'The writer believes homework should be banned.',
      steps: ['«Some parents argue…» — бұл ата-аналардың пікірі, автордікі емес.', 'Автордың пікірі: «In my view, a small amount of homework helps…».', 'Автор үй жұмысын қолдайды → мәлімдемеге қайшы.'],
      answer: 'NO',
    },
    traps: [
      'Басқа біреудің пікірін автордың пікірі деп алу.',
      'Автор бір мәселені сипаттайды, бірақ баға бермейді — бұл NOT GIVEN.',
      'Жұмсақ сөздер: «may be useful» ≠ «is essential».',
    ],
    practice: {
      title: 'Learning languages online',
      passage:
        'Language-learning apps have become enormously popular, and it is easy to see why: they are cheap, flexible and often fun. Many users claim that they can become fluent using an app alone. I am not convinced. Apps are excellent for building vocabulary, but they rarely give learners enough practice in real conversation.\n\nIn my experience, the most successful learners combine an app with regular speaking practice, whether with a teacher or a language partner. Some experts predict that artificial intelligence will soon replace teachers altogether. That may happen one day, but for now a human teacher still offers something that software cannot: genuine reaction and encouragement.',
      instr: 'Мәлімдеме автордың пікіріне сәйкес пе? YES / NO / NOT GIVEN',
      items: [
        { q: 'Language apps are useful for learning new words.', o: YNNG, a: 0, why: '«Apps are excellent for building vocabulary» — автордың пікірі.' },
        { q: 'It is possible to become fluent using only an app.', o: YNNG, a: 1, why: 'Пайдаланушылар солай дейді, бірақ автор: «I am not convinced».' },
        { q: 'Learners should combine apps with speaking practice.', o: YNNG, a: 0, why: '«the most successful learners combine an app with regular speaking practice».' },
        { q: 'Free apps are better than paid ones.', o: YNNG, a: 2, why: 'Ақылы мен тегін қосымшаларды автор салыстырмайды.' },
        { q: 'Human teachers still offer something that software cannot.', o: YNNG, a: 0, why: '«a human teacher still offers something that software cannot».' },
      ],
    },
    tip: 'Мәтіндегі «I», «in my view», «surely», «unfortunately» сөздерін маркермен белгіле — автордың дауысы сол жерде.',
  },
  {
    id: 'headings',
    n: 3,
    title: 'Matching Headings',
    sub: 'Әр абзацқа тақырып таңдау',
    min: 12,
    what: 'Тізімнен әр абзацтың НЕГІЗГІ ОЙЫН білдіретін тақырыпты таңдайсың. Тақырып саны абзацтан көп — артық тақырыптар қалады.',
    steps: [
      'Бұл түрді бірінші шеш: абзацтарды түсінгеннен кейін қалған сұрақтар оңай болады.',
      'Тақырыптар тізімін оқып, әрқайсысындағы негізгі ұғымның астын сыз.',
      'Абзацтың бірінші және соңғы сөйлемін оқы — негізгі ой көбіне сонда.',
      'Абзацтың жалпы ойын өз сөзіңмен 3–5 сөзбен айт, сосын тізіммен салыстыр.',
      'Сенімдісін бірінші қой, күмәнділерін соңына қалдыр.',
    ],
    example: {
      passage: 'B. Although solar panels were invented decades ago, their price remained too high for most homes. Only in the last ten years has mass production made them affordable for ordinary families.',
      q: 'i. How solar panels work   ii. Why solar power became affordable   iii. Problems with storing energy',
      steps: ['Абзац не туралы? Бағасы қымбат болған → енді арзандады.', 'i — жұмыс істеу принципі туралы ештеңе жоқ.', 'ii — дәл осы ой: неге қолжетімді болды.'],
      answer: 'ii',
    },
    traps: [
      'Бір сөздің сәйкестігіне қызығу: абзацтағы сөз тақырыпта тұрса да, ол негізгі ой болмауы мүмкін.',
      'Абзацтағы бір мысалға тақырып таңдау — бұл деталь, негізгі ой емес.',
      'Бір тақырыпты екі рет қолдану (әдетте әр тақырып бір рет).',
    ],
    practice: {
      title: 'The return of the city tram',
      passage:
        'A. In the early twentieth century, almost every large city had a tram network. By the 1960s, however, most of these systems had been removed, as cities made space for private cars and cheaper buses.\n\nB. Recently, trams have been making a comeback. Planners point out that a single tram can carry as many passengers as several buses, while producing no exhaust fumes on the street.\n\nC. Building a new line is far from simple. Streets must be dug up for months, local shops may lose customers during construction, and the total cost can be several times higher than for a bus route.\n\nD. Cities that have reintroduced trams report that property prices near the stops tend to rise and that more people visit the city centre, which suggests the investment can pay off in the long term.',
      instr: 'Әр абзацқа (A–D) тізімнен тақырып таңда. Тақырыптар артық.',
      box: ['i. The disappearance of early tram systems', 'ii. Advantages of trams over buses', 'iii. How trams are powered', 'iv. Difficulties of building a tram line', 'v. Long-term benefits for cities', 'vi. Why passengers prefer cars'],
      items: [
        { q: 'Paragraph A', o: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], a: 0, why: 'Трамвай жүйелері 1960-жылдарға қарай алынып тасталған — жоғалуы.' },
        { q: 'Paragraph B', o: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], a: 1, why: 'Бір трамвай бірнеше автобустың орнын басады, түтін шығармайды — автобустан артықшылығы.' },
        { q: 'Paragraph C', o: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], a: 3, why: 'Көше қазылады, дүкендер зардап шегеді, қымбат — салу қиындықтары.' },
        { q: 'Paragraph D', o: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], a: 4, why: 'Үй бағасы өседі, орталыққа адам көп келеді — ұзақ мерзімді пайда.' },
      ],
    },
    tip: 'vi сияқты тақырыптар «тұзақ»: мәтінде car сөзі бар, бірақ жолаушылардың көлік таңдауы туралы абзац жоқ.',
  },
  {
    id: 'matching-info',
    n: 4,
    title: 'Matching Information',
    sub: 'Ақпарат қай абзацта?',
    min: 10,
    what: 'Белгілі бір ақпараттың (мысал, сипаттама, себеп, сан) ҚАЙ АБЗАЦТА тұрғанын табасың. Бір абзац бірнеше рет кездесуі мүмкін, ал кейбір абзацтар мүлдем қолданылмауы мүмкін.',
    steps: [
      'Сұрақтағы ақпарат түрін анықта: «an example of…», «a reason for…», «a comparison…», «a date…».',
      'Сұрақтар мәтін ретімен ЖҮРМЕЙДІ — сондықтан бұл түрді соңырақ шеш.',
      'Абзацтарды шолып, әрқайсысына 2–3 сөзден белгі жаз (мысалы: «A — тарих, B — шығын»).',
      'Сандар мен аттарды іздеу оңай — солардан баста.',
    ],
    traps: ['Абзацтың жалпы тақырыбын іздеу — мұнда тек бір детальді іздейсің.', 'Бір абзацты бір рет қана қолдануға болады деп ойлау.'],
    practice: {
      title: 'Sleep and teenagers',
      passage:
        'A. Teenagers need between eight and ten hours of sleep a night, yet surveys show that many get fewer than seven. Researchers describe this as a growing public health concern.\n\nB. Part of the problem is biological. During adolescence, the body begins producing the sleep hormone melatonin later in the evening, so teenagers naturally feel awake until around 11 pm.\n\nC. Screens make the situation worse. The blue light from phones delays sleep further, and social media keeps young people mentally active when they should be relaxing.\n\nD. Some schools have experimented with later start times. One school in the town of Harwell moved its first lesson from 8:00 to 9:00 and reported better attendance and higher test scores within a year.',
      instr: 'Қай абзацта бар? (A, B, C немесе D)',
      items: [
        { q: 'an example of a school that changed its timetable', o: ['A', 'B', 'C', 'D'], a: 3, why: 'Harwell мектебі сабақты 8:00-ден 9:00-ге ауыстырды.' },
        { q: 'a natural reason why teenagers go to bed late', o: ['A', 'B', 'C', 'D'], a: 1, why: 'Мелатонин кешірек бөлінеді — биологиялық себеп.' },
        { q: 'the amount of sleep young people require', o: ['A', 'B', 'C', 'D'], a: 0, why: '«between eight and ten hours of sleep a night».' },
        { q: 'how technology affects sleep', o: ['A', 'B', 'C', 'D'], a: 2, why: 'Телефондағы көк жарық пен әлеуметтік желі.' },
        { q: 'a positive result of a change', o: ['A', 'B', 'C', 'D'], a: 3, why: 'Қатысу жақсарды, тест нәтижесі өсті.' },
      ],
    },
    tip: 'Бұл түрде алдымен басқа сұрақтарды шеш: олар үшін мәтінді оқып шыққанда, абзацтардың мазмұнын біліп аласың.',
  },
  {
    id: 'features',
    n: 5,
    title: 'Matching Features',
    sub: 'Пікір/жаңалықты адаммен (күнмен, жермен) сәйкестендіру',
    min: 10,
    what: 'Мәлімдемелерді тізімдегі адамдармен (зерттеушілер), жылдармен немесе орындармен сәйкестендіресің. Бір адам бірнеше рет кездесуі мүмкін.',
    steps: [
      'Мәтіннен тізімдегі барлық аттарды тауып, шеңберге ал.',
      'Әр есімнің жанындағы 1–2 сөйлемді оқы: ол не айтты, не тапты?',
      'Мәлімдемелер paraphrase-пен жазылады — мағынаны салыстыр.',
      'Есім мәтінде бірнеше жерде болуы мүмкін — барлығын тексер.',
    ],
    traps: ['Есімнің жанындағы сөйлем басқа адамның пікірін келтіруі мүмкін.', 'Тегі мен аты бөлек жазылуы: «Dr Lena Hart» кейін тек «Hart».'],
    practice: {
      title: 'Why do we forget?',
      passage:
        'Psychologists have offered several explanations for forgetting. Dr Ana Ruiz argues that memories do not simply fade; instead, new information interferes with old information, making it harder to recall. Professor Tom Becker disagrees, claiming that many memories are not lost at all but cannot be found because we lack the right cue. In a later study, Becker showed that people remembered more words when they returned to the room where they had first learned them. Meanwhile, Dr Mei Lin has focused on sleep, finding that students who slept after studying recalled significantly more than those who stayed awake.',
      instr: 'Әр мәлімдемені адаммен сәйкестендір: A — Ana Ruiz, B — Tom Becker, C — Mei Lin',
      items: [
        { q: 'Returning to the original place can help memory.', o: ['A', 'B', 'C'], a: 1, why: 'Becker: адамдар сөз үйренген бөлмеге қайтқанда көбірек есіне түсірді.' },
        { q: 'New learning can block older memories.', o: ['A', 'B', 'C'], a: 0, why: 'Ruiz: жаңа ақпарат ескі ақпаратқа кедергі жасайды.' },
        { q: 'Rest after studying improves recall.', o: ['A', 'B', 'C'], a: 2, why: 'Lin: оқығаннан кейін ұйықтағандар көбірек есте сақтады.' },
        { q: 'Some memories are only temporarily unavailable.', o: ['A', 'B', 'C'], a: 1, why: 'Becker: естеліктер жоғалмайды, тек «cue» жетпейді.' },
      ],
    },
    tip: 'Мәтіндегі әр есімді әр түсті маркермен белгіле — сәйкестендіру екі есе жылдамдайды.',
  },
  {
    id: 'endings',
    n: 6,
    title: 'Matching Sentence Endings',
    sub: 'Сөйлемнің басы мен соңын қосу',
    min: 8,
    what: 'Сөйлемнің басына тізімнен дұрыс соңын таңдайсың. Нәтиже грамматикалық тұрғыдан дұрыс ЖӘНЕ мәтінге сәйкес болуы керек. Соңғы нұсқалар артық.',
    steps: [
      'Сөйлемнің басындағы кілт сөзбен мәтіннен орынды тап (сұрақтар ретімен жүреді).',
      'Мәтін не дейді — өз сөзіңмен аяқта.',
      'Тізімнен мағынасы сәйкес соңын таңда.',
      'Грамматиканы тексер: бас пен соң бірге дұрыс сөйлем құрай ма?',
    ],
    traps: ['Грамматикалық тұрғыдан дұрыс, бірақ мәтінге сәйкес емес соң.', 'Мәтінде бар, бірақ басқа нәрсеге қатысты ақпарат.'],
    practice: {
      title: 'Desert plants',
      passage:
        'Desert plants have developed remarkable ways of surviving with very little water. Cacti store water in their thick stems, which can expand after rain. Many desert shrubs have tiny leaves, or none at all, to reduce the amount of water lost to the air. Some plants have roots that spread just below the surface, so they can quickly collect rain before it evaporates, while others send roots deep underground to reach water stored far below.',
      instr: 'Әр сөйлемнің соңын таңда (A–E).',
      box: ['A. to reach water deep underground.', 'B. to limit water loss.', 'C. because they need more sunlight.', 'D. so that they can store water.', 'E. to catch rainwater quickly.'],
      items: [
        { q: 'Cacti have thick stems…', o: ['A', 'B', 'C', 'D', 'E'], a: 3, why: 'Сабағында су сақтайды — «so that they can store water».' },
        { q: 'Many shrubs have very small leaves…', o: ['A', 'B', 'C', 'D', 'E'], a: 1, why: '«to reduce the amount of water lost» = to limit water loss.' },
        { q: 'Some plants have shallow roots…', o: ['A', 'B', 'C', 'D', 'E'], a: 4, why: 'Беткі тамырлар жаңбырды тез жинайды.' },
        { q: 'Other plants grow very long roots…', o: ['A', 'B', 'C', 'D', 'E'], a: 0, why: '«send roots deep underground to reach water».' },
      ],
    },
    tip: 'C сияқты нұсқа — тұзақ: ақылға қонымды естіледі, бірақ мәтінде күн сәулесі туралы ештеңе жоқ.',
  },
  {
    id: 'mcq',
    n: 7,
    title: 'Multiple Choice',
    sub: 'Бір немесе бірнеше дұрыс жауап',
    min: 10,
    what: 'Сұраққа 3–4 нұсқадан дұрысын таңдайсың. Кейде «Choose TWO letters» — екі жауап керек. Дұрыс нұсқа көбіне мәтіннің сөзін емес, мағынасын қайталайды.',
    steps: [
      'Нұсқаларды көрмей тұрып, сұрақты оқы да, мәтіннен жауапты тап.',
      'Енді нұсқаларды оқы: қайсысы мәтіннің МАҒЫНАСЫН береді?',
      'Әр қате нұсқаның неге қате екенін дәлелде: мәтінде жоқ па, қайшы ма, тым жалпы ма?',
      'Мәтіндегі сөз дәлме-дәл қайталанған нұсқадан сақ бол — бұл жиі тұзақ.',
    ],
    traps: ['Мәтіннің сөзі бар, бірақ мағынасы басқа нұсқа.', 'Шын, бірақ сұраққа жауап бермейтін нұсқа.', 'Тым жалпы немесе тым шектеулі нұсқа.'],
    practice: {
      title: 'The four-day week',
      passage:
        'Several companies in the town of Norbury recently tested a four-day working week. Staff were paid the same salary but worked one day less. At first, managers worried that productivity would fall. In fact, most companies reported that employees completed the same amount of work, partly because meetings became shorter and less frequent. Workers said they felt less tired and took fewer days off sick. However, the trial was less successful in businesses such as restaurants, where customers expect service every day, and some of these returned to a five-day week.',
      instr: 'Дұрыс жауапты таңда.',
      items: [
        { q: 'What were managers concerned about before the trial?', o: ['Staff would ask for more money', 'Less work would be done', 'Meetings would become longer', 'Customers would complain'], a: 1, why: '«managers worried that productivity would fall» — жұмыс аз атқарылады.' },
        { q: 'One reason the same amount of work was completed was that…', o: ['employees worked longer hours', 'new staff were hired', 'less time was spent in meetings', 'salaries were increased'], a: 2, why: '«meetings became shorter and less frequent».' },
        { q: 'Why did some restaurants return to a five-day week?', o: ['Workers were too tired', 'Customers need service every day', 'Productivity fell sharply', 'Salaries were too high'], a: 1, why: '«customers expect service every day».' },
      ],
    },
    tip: 'Жауапты нұсқаларға қарамай табуға тырыс — сонда «тұзақ» нұсқалар сені шатастыра алмайды.',
  },
  {
    id: 'sentence-completion',
    n: 8,
    title: 'Sentence Completion',
    sub: 'Сөйлемді мәтіндегі сөзбен толықтыру',
    min: 10,
    what: 'Сөйлемдегі бос орынды МӘТІННЕН алынған сөзбен толтырасың. Сөз шегін (ONE WORD ONLY, NO MORE THAN TWO WORDS AND/OR A NUMBER) міндетті түрде сақта. Сөз мәтінде қалай жазылса, солай жаз.',
    steps: [
      'Нұсқаулықтағы сөз шегін жаз: мысалы, «2 сөз + сан».',
      'Бос орынға қандай сөз керек екенін болжа: зат есім бе, сан ба, етістік пе?',
      'Сөйлемнің кілт сөзімен мәтіннен орынды тап (сұрақтар ретімен).',
      'Сөзді мәтіннен ДӘЛ көшір: емлесін, жекеше/көпше түрін тексер.',
      'Толықтырылған сөйлемді қайта оқы: грамматикасы дұрыс па?',
    ],
    traps: ['Сөз шегін бұзу — жауап қате.', 'Көпше -s жалғауын ұмыту (seeds ≠ seed).', 'Мәтінде жоқ синонимді жазу — сөз мәтіннен алынуы керек.'],
    practice: {
      title: 'The history of chocolate',
      passage:
        'Chocolate is made from the seeds of the cacao tree, which grows in hot, wet regions near the equator. For centuries, people in Central America drank chocolate as a bitter liquid, often flavoured with chilli. When it was brought to Europe in the sixteenth century, sugar was added to make it sweeter, and it became a fashionable drink among the rich. Solid chocolate bars did not appear until the nineteenth century, when new machines made it possible to press cacao into a smooth, firm form.',
      instr: 'NO MORE THAN TWO WORDS — мәтіннен сөз жаз.',
      items: [
        { q: 'Chocolate is produced from the ______ of the cacao tree.', text: ['seeds'], why: '«made from the seeds of the cacao tree».' },
        { q: 'In Central America, chocolate was a drink that sometimes contained ______.', text: ['chilli', 'chili'], why: '«often flavoured with chilli».' },
        { q: 'In Europe, ______ was added to chocolate.', text: ['sugar'], why: '«sugar was added to make it sweeter».' },
        { q: 'Chocolate bars were made possible by new ______.', text: ['machines'], why: '«new machines made it possible…» — көпше түрі!' },
      ],
    },
    tip: 'Жауапты жазып болған соң сөздерді санап шық. Бір артық сөз — бір жоғалған ұпай.',
  },
  {
    id: 'summary',
    n: 9,
    title: 'Summary · Notes · Table · Flow-chart',
    sub: 'Қысқаша мазмұнды толықтыру (сөздер тізімімен және тізімсіз)',
    min: 12,
    what: 'Мәтіннің бір бөлігінің қысқаша мазмұны (summary), жазба (notes), кесте немесе схема берілген. Бос орындарды мәтіннен немесе берілген сөздер тізімінен толтырасың.',
    steps: [
      'Summary-дің тақырыбын оқы: мәтіннің қай бөлігіне қатысты?',
      'Бос орынның алдындағы және соңындағы сөздерге қара: қандай сөз табы керек?',
      'Сөздер тізімі берілсе — алдымен грамматикасы сай сөздерді іріктеп ал (зат есім/сын есім).',
      'Мәтіннің сол бөлігін оқып, мағынасы сай сөзді таңда. Summary мәтінді басқа сөзбен айтады!',
    ],
    traps: ['Тізімдегі сөз мәтінде бар, бірақ басқа мағынада.', 'Грамматикасы сай келмейтін сөз (a/an-нан кейін дауысты дыбыс т.б.).', 'Summary мәтіннің бір бөлігін ғана қамтиды — бүкіл мәтіннен іздеме.'],
    practice: {
      title: 'Honeybees',
      passage:
        'A honeybee colony can contain up to 50,000 bees, but only one of them, the queen, lays eggs. Most of the colony is made up of female worker bees, which collect nectar and pollen from flowers. When a worker finds a good source of food, she returns to the hive and performs a "waggle dance", which shows the other bees the direction and distance of the flowers. Nectar is stored in wax cells and slowly turns into honey as water evaporates from it.',
      instr: 'Summary-ді тізімдегі сөздермен толықтыр.',
      box: ['dance', 'queen', 'workers', 'water', 'direction', 'sugar', 'wax'],
      items: [
        { q: 'In each colony, eggs are laid only by the ______.', o: ['dance', 'queen', 'workers', 'water', 'direction', 'sugar', 'wax'], a: 1, why: '«only one of them, the queen, lays eggs».' },
        { q: 'Food is gathered by female ______.', o: ['dance', 'queen', 'workers', 'water', 'direction', 'sugar', 'wax'], a: 2, why: '«female worker bees, which collect nectar and pollen».' },
        { q: 'A special ______ tells other bees where the flowers are.', o: ['dance', 'queen', 'workers', 'water', 'direction', 'sugar', 'wax'], a: 0, why: '«performs a "waggle dance"».' },
        { q: 'Nectar becomes honey when ______ evaporates from it.', o: ['dance', 'queen', 'workers', 'water', 'direction', 'sugar', 'wax'], a: 3, why: '«as water evaporates from it».' },
      ],
    },
    tip: '«wax» мен «direction» — тұзақ: олар мәтінде бар, бірақ бос орынның мағынасына сай емес.',
  },
  {
    id: 'diagram',
    n: 10,
    title: 'Diagram Label Completion',
    sub: 'Сызба мен процестің бөліктерін атау',
    min: 8,
    what: 'Құрылғының, ғимараттың немесе процестің сызбасы беріледі. Белгіленген бөліктерді мәтіндегі сөздермен атайсың. Сипаттама көбіне мәтіннің бір-екі абзацында тұрады.',
    steps: [
      'Сызбаны мұқият қара: қандай бөліктер бар, процесс қай бағытта жүреді?',
      'Мәтіннен сызба сипатталған бөлікті тап: орын сөздерін ізде (above, below, at the top, next to, inside).',
      'Сөз шегін сақта, сөзді мәтіннен дәл көшір.',
      'Процесс болса — кезекті сөздерді ізде: first, then, after that, finally.',
    ],
    traps: ['Орын сөздерін шатастыру (above / below).', 'Бөліктің атын емес, қызметін жазу.'],
    practice: {
      title: 'A simple water filter',
      passage:
        'A simple water filter can be made from a plastic bottle with its base cut off. The bottle is turned upside down and a piece of cloth is placed in the neck. Above the cloth, a layer of charcoal removes unpleasant smells. On top of the charcoal is a layer of fine sand, which traps small particles, and above that a layer of gravel catches larger pieces of dirt. Dirty water is poured in at the top, and clean water drips out through the neck into a container.\n\n[Сызба, жоғарыдан төменге: (1) ____ — ірі кірді ұстайды → (2) ____ — ұсақ бөлшектер → (3) ____ — иісті кетіреді → (4) ____ — бөтелкенің мойнында]',
      instr: 'ONE WORD ONLY — сызбадағы қабаттарды ата.',
      items: [
        { q: '(1) Ең үстіңгі қабат', text: ['gravel'], why: '«above that a layer of gravel catches larger pieces of dirt».' },
        { q: '(2) Екінші қабат', text: ['sand'], why: '«a layer of fine sand, which traps small particles».' },
        { q: '(3) Үшінші қабат', text: ['charcoal'], why: '«a layer of charcoal removes unpleasant smells».' },
        { q: '(4) Мойындағы зат', text: ['cloth'], why: '«a piece of cloth is placed in the neck».' },
      ],
    },
    tip: 'Мәтінді оқығанда сызбаның өзіне қарындашпен белгі қой — сөзді тапқан сайын бірден жаз.',
  },
  {
    id: 'short-answer',
    n: 11,
    title: 'Short-answer Questions',
    sub: 'Сұраққа мәтіннен қысқа жауап',
    min: 8,
    what: 'Wh- сұрақтарына (What, Where, When, How many…) мәтіннен алынған 1–3 сөзбен немесе санмен жауап бересің. Сұрақтар мәтін ретімен жүреді.',
    steps: [
      'Сұрақ сөзіне қара: When → уақыт, How many → сан, Where → орын, Who → адам.',
      'Кілт сөзбен мәтіннен орынды тап.',
      'Сұраққа ДӘЛ жауап беретін сөздерді ғана жаз — толық сөйлем керек емес.',
      'Сөз шегін және емлені тексер.',
    ],
    traps: ['Толық сөйлем жазу — сөз шегінен асып кетеді.', 'Сұрақ түрін шатастыру: «How long» (уақыт) ≠ «How far» (қашықтық).'],
    practice: {
      title: 'The lighthouse keeper',
      passage:
        'For over forty years, Elias Varga worked as the keeper of the lighthouse on Gull Island. Every evening at sunset he climbed the 120 steps to the top to light the lamp, and he checked it twice during the night. In 1987 the lighthouse became fully automatic, and Varga moved to the mainland, where he wrote a book about his life called "Nights of Light".',
      instr: 'NO MORE THAN TWO WORDS AND/OR A NUMBER.',
      items: [
        { q: 'Where was the lighthouse?', text: ['gull island', 'on gull island'], why: '«the lighthouse on Gull Island».' },
        { q: 'How many steps led to the top?', text: ['120', '120 steps'], why: '«climbed the 120 steps».' },
        { q: 'When did the lighthouse stop needing a keeper?', text: ['1987', 'in 1987'], why: '«In 1987 the lighthouse became fully automatic».' },
        { q: 'What did Varga write after he left?', text: ['a book', 'book'], why: '«he wrote a book about his life».' },
      ],
    },
    tip: 'Жауап санмен болса, цифрмен жаз (120) — бұл қатесіз әрі қысқа.',
  },
]

/** Жазбаша жауапты тексеру: бас әріп, артық бос орын, мақала (a/the) әсер етпейді */
export function checkText(given: string, accepted: string[]): boolean {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,!?;:"“”'’]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  const g = norm(given)
  if (!g) return false
  return accepted.some((a) => norm(a) === g || norm(a).replace(/^(a|an|the) /, '') === g.replace(/^(a|an|the) /, ''))
}

export const ieltsReadingFor = (groupName: string) => /ielts/i.test(groupName)
