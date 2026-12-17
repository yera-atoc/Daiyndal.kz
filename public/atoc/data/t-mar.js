/* AtoC · Pre-IELTS — наурыз (30–41-сабақ). Барлық мәтін түпнұсқа. */
(window.DE_T = window.DE_T || []).push(
  /* ---------- 30: Present Perfect Continuous · Transport ---------- */
  {
    id: 'a30r', type: 'article', lv: 'B1', title: 'Cities without cars?',
    body: [
      'For the last fifty years, most cities have been growing around the car. But in recent years, some cities have been trying something different.',
      'Since 2017, the Spanish city of Pontevedra has closed most of its centre to private cars. Delivery vans can enter only in the morning, and the speed limit in the rest of the city is 30 km/h.',
      'The results have surprised many people. The number of serious road accidents has fallen sharply, and the city centre, which was losing residents, has been gaining new families.',
      'Not everyone is happy. Some shop owners say customers from villages now find it harder to visit. However, most residents say they would not want to go back.'
    ],
    words: [['private car', 'жеке көлік'], ['delivery van', 'жеткізу фургоны'], ['speed limit', 'жылдамдық шегі'], ['resident', 'тұрғын'], ['sharply', 'күрт']],
    qs: [
      { q: 'When can delivery vans enter Pontevedra\'s centre?', c: ['At any time', 'Only in the morning', 'Only at night', 'Never'], k: 1, sk: 'detail',
        why: 'Тек таңертең.', ev: 'Delivery vans can enter only in the morning' },
      { q: 'The number of serious accidents has increased.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Күрт азайды (fallen sharply). False.', ev: 'The number of serious road accidents has fallen sharply' },
      { q: 'Before the changes, people were leaving the city centre.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: '«which was losing residents» — тұрғындар кетіп жатқан. True.', ev: 'the city centre, which was losing residents' },
      { q: 'Who has complained about the changes?', c: ['Residents', 'Some shop owners', 'Delivery drivers', 'Families'], k: 1, sk: 'detail',
        why: 'Кейбір дүкен иелері ауылдан келетін сатып алушыларға қиын дейді.', ev: 'Some shop owners say customers from villages now find it harder to visit.' }
    ]
  },
  {
    id: 'a30g', type: 'rule', title: 'Present Perfect Continuous',
    body: [
      'Form: have / has been + verb-ing. I have been waiting. She has been studying.',
      'Use: an action that started in the past and is still continuing (often with for / since). I have been learning English for three years.',
      'Use: a recent activity that explains a present result. You look tired. — I\'ve been running.',
      'Present Perfect Simple focuses on the result or number: I have read three books. Continuous focuses on the activity: I have been reading all day.'
    ],
    words: [['continuing', 'жалғасып жатқан'], ['focus on', 'назар аудару']],
    qs: [
      { q: 'I ___ for the bus for forty minutes!', c: ['wait', 'have been waiting', 'was wait', 'am waiting since'], k: 1, sk: 'grammar',
        why: 'Бұрын басталып, әлі жалғасып жатыр — have been waiting.', ev: 'an action that started in the past and is still continuing' },
      { q: 'Your hands are dirty. What ___ ?', c: ['have you been doing', 'did you do yesterday', 'do you do', 'have you done three'], k: 0, sk: 'grammar',
        why: 'Қазіргі нәтижені түсіндіретін жақындағы әрекет.', ev: 'a recent activity that explains a present result' },
      { q: 'She ___ five emails this morning.', c: ['has been writing', 'has written', 'is writing since', 'have written'], k: 1, sk: 'grammar',
        why: 'Сан/нәтиже — Present Perfect Simple: has written.', ev: 'Present Perfect Simple focuses on the result or number' },
      { q: 'They have been living in Aktobe ___ 2015.', c: ['for', 'since', 'from', 'during'], k: 1, sk: 'grammar',
        why: 'Басталу нүктесі — since.', ev: 'often with for / since' }
    ]
  },
  {
    id: 'a30v', type: 'wordbank', title: 'Transport & cities',
    body: [
      'commute — to travel regularly between home and work or school.',
      'rush hour — the time of day when traffic is busiest.',
      'public transport — buses, trains, metro used by everyone.',
      'pedestrian zone — an area where cars are not allowed.',
      'fare — the money you pay for a journey.',
      'get on / get off — to enter / leave a bus or train.',
      'cycle lane — part of a road only for bicycles.'
    ],
    words: [['commute', 'жұмысқа/оқуға қатынау'], ['rush hour', 'қарбалас уақыт'], ['fare', 'жол ақысы'], ['cycle lane', 'велосипед жолағы']],
    qs: [
      { q: 'Avoid driving at ___ — the roads are full.', c: ['rush hour', 'fare', 'commute', 'cycle lane'], k: 0, sk: 'words',
        why: 'Ең қарбалас уақыт — rush hour.', ev: 'rush hour — the time of day when traffic is busiest.' },
      { q: 'The bus ___ in Almaty is 200 tenge with a card.', c: ['fare', 'fee', 'ticket price lane', 'cost of'], k: 0, sk: 'words',
        why: 'Жол ақысы — fare.', ev: 'fare — the money you pay for a journey.' },
      { q: 'We need to ___ at the next stop.', c: ['get off', 'get on', 'commute', 'take off'], k: 0, sk: 'words',
        why: 'Автобустан түсу — get off.', ev: 'get on / get off — to enter / leave a bus or train.' },
      { q: 'My dad ___ two hours a day between Kaskelen and Almaty.', c: ['commutes', 'rushes', 'fares', 'pedestrians'], k: 0, sk: 'words',
        why: 'Жұмысқа күнде қатынау — commute.', ev: 'commute — to travel regularly between home and work or school.' }
    ]
  },

  /* ---------- 31: Past Perfect · Stories ---------- */
  {
    id: 'a31r', type: 'story', lv: 'B1', title: 'The wrong train',
    body: [
      'When Dias woke up, the train had already left Kostanay. He looked out of the window and saw a sign he didn\'t recognise. His heart sank.',
      'The night before, he had bought a ticket to Astana to visit his cousin. He had checked the platform number twice, but in the dark he had climbed onto the wrong carriage — one that was going to Petropavlovsk.',
      'The conductor was kind. She explained that the carriage had been separated from the main train during the night. She called the next station, and Dias got off there and waited four hours for a train back.',
      'He arrived in Astana late in the evening. His cousin, who had been waiting since the morning, laughed and said, "Next time, I\'ll come and get you."'
    ],
    words: [['recognise', 'тану'], ['heart sank', 'жүрегі су ете қалды'], ['carriage', 'вагон'], ['conductor', 'жолсерік'], ['separate', 'ажырату']],
    qs: [
      { q: 'What had Dias done the night before?', c: ['Bought a ticket to Petropavlovsk', 'Bought a ticket to Astana', 'Missed his train', 'Called his cousin'], k: 1, sk: 'detail',
        why: 'Астанаға билет алған.', ev: 'he had bought a ticket to Astana' },
      { q: 'Why did Dias end up going the wrong way?', c: ['He took the wrong train from the start.', 'He got into a carriage that was later separated.', 'The conductor gave him wrong information.', 'He fell asleep and missed his stop.'], k: 1, sk: 'infer',
        why: 'Қате вагонға мінді, ол түнде негізгі пойыздан ажыратылды.', ev: 'the carriage had been separated from the main train during the night' },
      { q: 'Dias did not check the platform number.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Екі рет тексерген (checked twice). False.', ev: 'He had checked the platform number twice' },
      { q: 'How did his cousin react?', c: ['He was angry.', 'He found it funny.', 'He didn\'t notice.', 'He went home.'], k: 1, sk: 'detail',
        why: 'Күліп жіберді (laughed).', ev: 'His cousin, who had been waiting since the morning, laughed' }
    ]
  },
  {
    id: 'a31g', type: 'rule', title: 'Past Perfect',
    body: [
      'Form: had + past participle (V3). I had finished. She hadn\'t seen it.',
      'Use: an action that happened before another past action. When I arrived, the film had started.',
      'Compare: When I arrived, the film started (= it started at that moment). When I arrived, the film had started (= it started before I came).',
      'Common with: already, by the time, before, after, when.'
    ],
    words: [['earlier past', 'бұрынғы өткен']],
    qs: [
      { q: 'By the time we got to the station, the train ___ .', c: ['left', 'had left', 'has left', 'was leave'], k: 1, sk: 'grammar',
        why: 'Біз келгенге дейін кетіп қалған — had left.', ev: 'an action that happened before another past action' },
      { q: 'She was nervous because she ___ on a plane before.', c: ['never flew', 'had never flown', 'has never flown', 'never flies'], k: 1, sk: 'grammar',
        why: 'Сол сәтке дейінгі тәжірибе — Past Perfect.', ev: 'Form: had + past participle (V3).' },
      { q: 'After he ___ his homework, he went out.', c: ['had finished', 'has finished', 'finishes', 'was finish'], k: 0, sk: 'grammar',
        why: 'Алдымен үй жұмысы, сосын шықты — had finished.', ev: 'Common with: already, by the time, before, after, when.' },
      { q: 'When I opened the fridge, I saw that somebody ___ all the cake.', c: ['ate', 'had eaten', 'has eaten', 'eats'], k: 1, sk: 'grammar',
        why: 'Мен ашпай тұрып жеп қойған — had eaten.', ev: 'When I arrived, the film had started' }
    ]
  },
  {
    id: 'a31v', type: 'wordbank', title: 'Stories & narratives',
    body: [
      'plot — the main events of a story.',
      'character — a person in a story.',
      'setting — the time and place of a story.',
      'twist — an unexpected change in a story.',
      'ending — how a story finishes.',
      'suddenly — quickly and unexpectedly.',
      'eventually — in the end, after a long time.'
    ],
    words: [['plot', 'сюжет'], ['setting', 'оқиға орны мен уақыты'], ['twist', 'күтпеген бұрылыс'], ['eventually', 'ақыры']],
    qs: [
      { q: 'The film has a great ___ at the end — I didn\'t expect it at all!', c: ['setting', 'twist', 'character', 'plot line'], k: 1, sk: 'words',
        why: 'Күтпеген өзгеріс — twist.', ev: 'twist — an unexpected change in a story.' },
      { q: 'The ___ of the novel is London in 1890.', c: ['plot', 'setting', 'ending', 'twist'], k: 1, sk: 'words',
        why: 'Уақыты мен орны — setting.', ev: 'setting — the time and place of a story.' },
      { q: 'We waited for hours, and ___ the bus arrived.', c: ['suddenly', 'eventually', 'immediately', 'already'], k: 1, sk: 'words',
        why: 'Ұзақ уақыттан кейін, ақыры — eventually.', ev: 'eventually — in the end, after a long time.' },
      { q: 'Harry is the main ___ in the book.', c: ['setting', 'plot', 'character', 'ending'], k: 2, sk: 'words',
        why: 'Кейіпкер — character.', ev: 'character — a person in a story.' }
    ]
  },

  /* ---------- 32: Third conditional · History ---------- */
  {
    id: 'a32r', type: 'report', lv: 'B1', title: 'The Great Silk Road',
    body: [
      'For more than 1,500 years, the Silk Road connected China with the Middle East and Europe. It was not one road but a network of routes, and several of them crossed the territory of modern Kazakhstan.',
      'Cities such as Otrar, Taraz and Turkestan grew rich because caravans stopped there to rest, trade and pay taxes. Merchants carried silk, spices, paper and horses, but they also carried ideas, religions and languages.',
      'In the 15th and 16th centuries, sea routes became faster and cheaper, and the land routes slowly lost their importance. Many caravan cities became quiet towns.',
      'Today, the idea of the Silk Road has returned. New railways and highways are again connecting China and Europe through Kazakhstan.'
    ],
    words: [['network', 'желі'], ['route', 'бағыт, жол'], ['caravan', 'керуен'], ['merchant', 'саудагер'], ['spice', 'дәмдеуіш']],
    qs: [
      { q: 'The Silk Road was a single road from China to Europe.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Бір жол емес, бағыттар желісі. False.', ev: 'It was not one road but a network of routes' },
      { q: 'Why did cities like Taraz become rich?', c: ['They had gold mines.', 'Caravans stopped there.', 'They made silk.', 'They were capitals.'], k: 1, sk: 'detail',
        why: 'Керуендер тоқтап, сауда жасап, салық төлеген.', ev: 'caravans stopped there to rest, trade and pay taxes' },
      { q: 'Besides goods, what did merchants spread?', c: ['Only diseases', 'Ideas, religions and languages', 'Nothing else', 'Railways'], k: 1, sk: 'detail',
        why: 'Идеялар, діндер, тілдер.', ev: 'they also carried ideas, religions and languages' },
      { q: 'Why did the land routes become less important?', c: ['Wars closed them.', 'Sea travel became better.', 'The silk ran out.', 'Cities were destroyed by earthquakes.'], k: 1, sk: 'infer',
        why: 'Теңіз жолдары жылдамырақ әрі арзанырақ болды.', ev: 'sea routes became faster and cheaper' }
    ]
  },
  {
    id: 'a32g', type: 'rule', title: 'Third conditional',
    body: [
      'Form: If + had + V3, would have + V3. If I had studied, I would have passed.',
      'Use: imaginary situations in the past — things that did not happen, and their imaginary results.',
      'Meaning: If I had known (= I didn\'t know), I would have helped (= I didn\'t help).',
      'Negative: If she hadn\'t missed the bus, she wouldn\'t have been late.'
    ],
    words: [['imaginary past', 'болмаған өткен']],
    qs: [
      { q: 'If we ___ earlier, we would have caught the train.', c: ['left', 'had left', 'would leave', 'have left'], k: 1, sk: 'grammar',
        why: 'If + had + V3.', ev: 'Form: If + had + V3, would have + V3.' },
      { q: 'If you had told me, I ___ you.', c: ['would help', 'would have helped', 'will help', 'had helped'], k: 1, sk: 'grammar',
        why: 'Нәтиже бөлігі — would have + V3.', ev: 'If I had studied, I would have passed.' },
      { q: '"If I had known it was your birthday, I would have bought a present." What is true?', c: ['He knew and bought a present.', 'He didn\'t know and didn\'t buy a present.', 'He knew but didn\'t buy one.', 'He will buy one tomorrow.'], k: 1, sk: 'grammar',
        why: 'Үшінші шарт — керісінше болған: білмеді, сатып алмады.', ev: 'Meaning: If I had known (= I didn\'t know), I would have helped (= I didn\'t help).' },
      { q: 'If it ___ , we would have gone to the beach.', c: ['didn\'t rain', 'hadn\'t rained', 'wouldn\'t rain', 'doesn\'t rain'], k: 1, sk: 'grammar',
        why: 'Болымсыз: hadn\'t + V3.', ev: 'Negative: If she hadn\'t missed the bus' }
    ]
  },
  {
    id: 'a32v', type: 'wordbank', title: 'History',
    body: [
      'ancient — very old, from thousands of years ago.',
      'century — a period of 100 years.',
      'empire — a group of countries ruled by one leader.',
      'ruler — a person who controls a country.',
      'battle — a fight between armies.',
      'independence — freedom from control by another country.',
      'archaeologist — a scientist who studies old objects and buildings.'
    ],
    words: [['ancient', 'көне'], ['century', 'ғасыр'], ['empire', 'империя'], ['independence', 'тәуелсіздік']],
    qs: [
      { q: 'Kazakhstan declared ___ in December 1991.', c: ['empire', 'independence', 'battle', 'century'], k: 1, sk: 'words',
        why: 'Тәуелсіздік — independence.', ev: 'independence — freedom from control by another country.' },
      { q: 'The Golden Man was found by ___ near Almaty in 1969.', c: ['rulers', 'archaeologists', 'merchants', 'emperors'], k: 1, sk: 'words',
        why: 'Көне заттарды зерттейтін ғалымдар — archaeologists.', ev: 'archaeologist — a scientist who studies old objects and buildings.' },
      { q: 'The 21st ___ began in 2001.', c: ['empire', 'century', 'decade', 'ruler'], k: 1, sk: 'words',
        why: '100 жыл — century.', ev: 'century — a period of 100 years.' },
      { q: 'Egypt has many ___ monuments, like the pyramids.', c: ['ancient', 'modern', 'independent', 'recent'], k: 0, sk: 'words',
        why: 'Мыңдаған жыл бұрынғы — ancient.', ev: 'ancient — very old, from thousands of years ago.' }
    ]
  },

  /* ---------- 33: wish · Dreams & ambitions ---------- */
  {
    id: 'a33r', type: 'blog', lv: 'B1', title: 'I wish I had started earlier',
    body: [
      'I\'m nineteen now and studying engineering in South Korea. People often ask me how I did it, so here is my honest story.',
      'At fourteen I was a typical student: good at maths, terrible at English. I wish someone had told me then that English would open almost every door. Instead, I started taking it seriously only at seventeen, and I had to work twice as hard to reach the level I needed.',
      'Another regret: I wish I hadn\'t been so afraid of speaking. For years I could understand a lot but couldn\'t say a word, because I didn\'t want to make mistakes.',
      'My advice? Start now, make mistakes, and don\'t compare yourself with others. Everyone learns at a different speed.'
    ],
    words: [['typical', 'кәдімгі, типтік'], ['seriously', 'байыпты түрде'], ['regret', 'өкініш'], ['compare', 'салыстыру']],
    qs: [
      { q: 'At fourteen, the writer was weak at…', c: ['maths', 'English', 'engineering', 'Korean'], k: 1, sk: 'detail',
        why: '«terrible at English».', ev: 'good at maths, terrible at English' },
      { q: 'What does the writer regret about speaking?', c: ['Speaking too much', 'Being too scared of making mistakes', 'Learning Korean', 'Having a bad teacher'], k: 1, sk: 'detail',
        why: 'Қателесуден қорқып, сөйлемеген.', ev: 'I wish I hadn\'t been so afraid of speaking' },
      { q: 'The writer started working hard at English at the age of fourteen.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Тек 17-де байыпты қолға алды. False.', ev: 'I started taking it seriously only at seventeen' },
      { q: 'What is the main message of the blog?', c: ['Engineering is difficult.', 'Start early and don\'t fear mistakes.', 'Korea is the best place to study.', 'Maths is more important than English.'], k: 1, sk: 'main',
        why: 'Кеңесі: қазір бастаңыз, қателесіңіз, өзіңізді басқалармен салыстырмаңыз.', ev: 'Start now, make mistakes, and don\'t compare yourself with others.' }
    ]
  },
  {
    id: 'a33g', type: 'rule', title: 'wish / if only',
    body: [
      'wish + Past Simple: a wish about the present (it is not true now). I wish I had a dog (= I don\'t have one).',
      'wish + could: a wish about ability. I wish I could sing.',
      'wish + Past Perfect: a regret about the past. I wish I had studied harder (= I didn\'t).',
      'With be, we often use were: I wish I were taller.',
      'if only = a stronger wish: If only I had listened to you!'
    ],
    words: [['wish', 'тілек'], ['regret', 'өкініш']],
    qs: [
      { q: 'I wish I ___ more free time. I\'m always busy.', c: ['have', 'had', 'will have', 'had had'], k: 1, sk: 'grammar',
        why: 'Қазіргі шындыққа қарсы тілек — wish + Past Simple.', ev: 'wish + Past Simple: a wish about the present' },
      { q: 'I wish I ___ to the party last night. Everyone says it was great.', c: ['went', 'had gone', 'go', 'would go'], k: 1, sk: 'grammar',
        why: 'Өткенге өкініш — Past Perfect.', ev: 'wish + Past Perfect: a regret about the past' },
      { q: 'I wish I ___ speak French.', c: ['can', 'could', 'will', 'had'], k: 1, sk: 'grammar',
        why: 'Қабілетке арман — could.', ev: 'wish + could: a wish about ability.' },
      { q: 'If only I ___ your advice!', c: ['followed', 'had followed', 'follow', 'would follow'], k: 1, sk: 'grammar',
        why: 'Өткенге қатты өкініш — had followed.', ev: 'If only I had listened to you!' }
    ]
  },
  {
    id: 'a33v', type: 'wordbank', title: 'Dreams & ambitions',
    body: [
      'ambition — a strong wish to achieve something.',
      'achieve — to succeed in doing something after effort.',
      'goal — something you want to do in the future.',
      'set a goal — to decide what you want to achieve.',
      'make progress — to get better step by step.',
      'determined — not giving up even when it is difficult.',
      'dream come true — something you wanted very much that has happened.'
    ],
    words: [['ambition', 'арман-мақсат'], ['achieve', 'қол жеткізу'], ['determined', 'табанды'], ['make progress', 'алға жылжу']],
    qs: [
      { q: 'Visiting Japan was a ___ for me.', c: ['dream come true', 'goal set', 'progress', 'ambition up'], k: 0, sk: 'words',
        why: 'Орындалған арман — a dream come true.', ev: 'dream come true — something you wanted very much that has happened.' },
      { q: 'You have ___ a lot of progress this term. Well done!', c: ['done', 'made', 'taken', 'had'], k: 1, sk: 'words',
        why: 'make progress — тұрақты тіркес.', ev: 'make progress — to get better step by step.' },
      { q: 'She was ___ to finish the marathon, even with a sore leg.', c: ['determined', 'ambitious of', 'achieved', 'progressed'], k: 0, sk: 'words',
        why: 'Табанды — determined.', ev: 'determined — not giving up even when it is difficult.' },
      { q: 'It took him five years to ___ his goal of becoming a pilot.', c: ['achieve', 'make', 'do', 'set up'], k: 0, sk: 'words',
        why: 'Мақсатқа жету — achieve a goal.', ev: 'achieve — to succeed in doing something after effort.' }
    ]
  },

  /* ---------- 34: 3-мини-тест (қайталау 30–33) ---------- */
  {
    id: 'a34r', type: 'notice', lv: 'B1', title: 'Spring reading challenge',
    body: [
      'The school library is starting its Spring Reading Challenge on 15 March. Students who read five books before 30 April will receive a certificate. Those who read ten will also get a free book of their choice.',
      'Any book counts, in any language, but at least two of the books must be in English. Audiobooks are also accepted.',
      'To prove you have read a book, you must write a short review of 50–100 words and give it to the librarian. Reviews that are copied from the internet will not be accepted.',
      'The class with the most books in total will win a pizza party.'
    ],
    words: [['challenge', 'челлендж, сынақ'], ['certificate', 'сертификат'], ['accept', 'қабылдау'], ['review', 'пікір, шолу'], ['in total', 'барлығы']],
    qs: [
      { q: 'What does a student get for reading ten books?', c: ['Only a certificate', 'A certificate and a free book', 'A pizza party', 'A library card'], k: 1, sk: 'detail',
        why: 'Бес кітапқа — сертификат, онға — қосымша тегін кітап.', ev: 'Those who read ten will also get a free book of their choice.' },
      { q: 'All the books must be in English.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Кемі екеуі ғана ағылшынша болуы керек. False.', ev: 'at least two of the books must be in English' },
      { q: 'Students can listen to books instead of reading them.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: 'Аудиокітаптар қабылданады. True.', ev: 'Audiobooks are also accepted.' },
      { q: 'How do students show they have read a book?', c: ['By telling the teacher', 'By writing a short review', 'By taking a test', 'By posting online'], k: 1, sk: 'detail',
        why: '50–100 сөздік пікір жазады.', ev: 'you must write a short review of 50–100 words' }
    ]
  },
  {
    id: 'a34g', type: 'rule', title: 'Review: perfect forms and conditionals',
    body: [
      'Present Perfect Continuous: have / has been + -ing (still continuing).',
      'Past Perfect: had + V3 (earlier past).',
      'Third conditional: If + had + V3, would have + V3.',
      'wish + Past Simple (present); wish + Past Perfect (past regret).'
    ],
    words: [['review', 'қайталау']],
    qs: [
      { q: 'It ___ since morning. The streets are flooded.', c: ['rains', 'has been raining', 'had rained', 'rained'], k: 1, sk: 'grammar',
        why: 'Таңертеңнен әлі жалғасып жатыр.', ev: 'Present Perfect Continuous: have / has been + -ing (still continuing).' },
      { q: 'When we arrived, the concert ___ .', c: ['already finished', 'had already finished', 'has already finished', 'already finishes'], k: 1, sk: 'grammar',
        why: 'Біз келмей тұрып — Past Perfect.', ev: 'Past Perfect: had + V3 (earlier past).' },
      { q: 'If I ___ about the test, I would have revised.', c: ['knew', 'had known', 'would know', 'know'], k: 1, sk: 'grammar',
        why: 'Үшінші шарт.', ev: 'Third conditional: If + had + V3, would have + V3.' },
      { q: 'I wish I ___ so much yesterday. I feel sick.', c: ['didn\'t eat', 'hadn\'t eaten', 'don\'t eat', 'wouldn\'t eat'], k: 1, sk: 'grammar',
        why: 'Өткенге өкініш — hadn\'t eaten.', ev: 'wish + Past Perfect (past regret)' }
    ]
  },
  {
    id: 'a34v', type: 'wordbank', title: 'Review: vocabulary',
    body: [
      'commute · rush hour · fare · get off',
      'plot · character · setting · twist · eventually',
      'ancient · century · empire · independence',
      'ambition · achieve · make progress · determined'
    ],
    words: [['review', 'қайталау']],
    qs: [
      { q: 'Traffic is terrible during ___ .', c: ['rush hour', 'fare', 'setting', 'century'], k: 0, sk: 'words',
        why: 'Қарбалас уақыт — rush hour.', ev: 'commute · rush hour · fare · get off' },
      { q: 'The book has a clever ___ : the detective is actually the thief!', c: ['twist', 'setting', 'century', 'fare'], k: 0, sk: 'words',
        why: 'Күтпеген бұрылыс — twist.', ev: 'plot · character · setting · twist · eventually' },
      { q: 'The Roman ___ ruled a large part of Europe.', c: ['Empire', 'century', 'independence', 'ambition'], k: 0, sk: 'words',
        why: 'Империя — empire.', ev: 'ancient · century · empire · independence' },
      { q: 'You\'ve ___ great progress in English!', c: ['made', 'done', 'achieved of', 'got up'], k: 0, sk: 'words',
        why: 'make progress.', ev: 'ambition · achieve · make progress · determined' }
    ]
  },

  /* ---------- 35: Passive with modals & future · Energy ---------- */
  {
    id: 'a35r', type: 'report', lv: 'B1+', title: 'Power from the steppe wind',
    body: [
      'Kazakhstan has some of the best wind conditions in the world. Strong, steady winds blow across the steppe, especially in the Dzungarian Gate, a mountain pass on the border with China.',
      'For many years, almost all of the country\'s electricity was produced by burning coal. Coal is cheap and Kazakhstan has a lot of it, but it is also one of the main causes of air pollution.',
      'The government has set a goal: by 2030, 15 per cent of electricity should be produced from renewable sources. New wind farms are being built in several regions, and more will be opened in the next few years.',
      'However, wind power has one big problem: the wind does not always blow. Energy must be stored in large batteries, or other power stations must be ready to work when the wind stops.'
    ],
    words: [['steady', 'тұрақты'], ['mountain pass', 'тау асуы'], ['coal', 'көмір'], ['wind farm', 'жел электр станциясы'], ['store', 'жинау, сақтау']],
    qs: [
      { q: 'Where are the winds especially strong?', c: ['In Almaty', 'In the Dzungarian Gate', 'On the Caspian Sea', 'In Astana'], k: 1, sk: 'detail',
        why: 'Жоңғар қақпасында.', ev: 'especially in the Dzungarian Gate' },
      { q: 'Coal is expensive in Kazakhstan.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Көмір арзан (cheap). False.', ev: 'Coal is cheap and Kazakhstan has a lot of it' },
      { q: 'What is the government\'s goal for 2030?', c: ['Stop using coal completely', '15% of electricity from renewables', 'Export wind energy to China', 'Close all power stations'], k: 1, sk: 'detail',
        why: '2030 жылға қарай электрдің 15%-ы жаңартылатын көздерден.', ev: 'by 2030, 15 per cent of electricity should be produced from renewable sources' },
      { q: 'What is the main problem with wind power?', c: ['It is too expensive.', 'It is not always available.', 'It causes pollution.', 'People don\'t like wind farms.'], k: 1, sk: 'main',
        why: 'Жел әрдайым соқпайды.', ev: 'the wind does not always blow' }
    ]
  },
  {
    id: 'a35g', type: 'rule', title: 'Passive: modals, future, perfect, continuous',
    body: [
      'Modal + be + V3: It can be done. Phones must be switched off.',
      'Future: will be + V3. The results will be announced tomorrow.',
      'Present Perfect: has / have been + V3. The road has been closed.',
      'Present Continuous: is / are being + V3. New wind farms are being built.'
    ],
    words: [['announce', 'жариялау']],
    qs: [
      { q: 'Mobile phones must ___ during the exam.', c: ['switch off', 'be switched off', 'been switched off', 'switched off'], k: 1, sk: 'grammar',
        why: 'Модаль + be + V3.', ev: 'Modal + be + V3' },
      { q: 'The winners ___ next Friday.', c: ['will announce', 'will be announced', 'are announce', 'will been announced'], k: 1, sk: 'grammar',
        why: 'Болашақ ырықсыз: will be + V3.', ev: 'Future: will be + V3.' },
      { q: 'Sorry, the museum is closed. It ___ at the moment.', c: ['is repairing', 'is being repaired', 'has repaired', 'repairs'], k: 1, sk: 'grammar',
        why: 'Дәл қазір жөнделіп жатыр — is being repaired.', ev: 'Present Continuous: is / are being + V3.' },
      { q: 'My wallet ___ ! I can\'t find it anywhere.', c: ['has stolen', 'has been stolen', 'is stealing', 'was steal'], k: 1, sk: 'grammar',
        why: 'Нәтижесі қазір — Present Perfect ырықсыз.', ev: 'Present Perfect: has / have been + V3.' }
    ]
  },
  {
    id: 'a35v', type: 'wordbank', title: 'Energy',
    body: [
      'fossil fuels — coal, oil and gas.',
      'solar panel — a device that turns sunlight into electricity.',
      'power station — a place where electricity is produced.',
      'consume — to use energy, food or products.',
      'waste energy — to use more energy than necessary.',
      'emissions — gases sent into the air, e.g. CO2.',
      'efficient — working well without wasting energy.'
    ],
    words: [['fossil fuels', 'қазба отын'], ['consume', 'тұтыну'], ['emissions', 'шығарындылар'], ['efficient', 'тиімді']],
    qs: [
      { q: 'Coal, oil and gas are called ___ .', c: ['solar panels', 'fossil fuels', 'emissions', 'power stations'], k: 1, sk: 'words',
        why: 'Қазба отын — fossil fuels.', ev: 'fossil fuels — coal, oil and gas.' },
      { q: 'LED lamps are more ___ than old light bulbs.', c: ['efficient', 'consumed', 'wasted', 'fossil'], k: 0, sk: 'words',
        why: 'Энергияны аз жұмсайды — efficient.', ev: 'efficient — working well without wasting energy.' },
      { q: 'Don\'t ___ energy — turn off the lights when you leave.', c: ['consume', 'waste', 'save', 'produce'], k: 1, sk: 'words',
        why: 'Босқа жұмсамау — don\'t waste.', ev: 'waste energy — to use more energy than necessary.' },
      { q: 'Cars produce a lot of CO2 ___ .', c: ['emissions', 'panels', 'stations', 'fuels'], k: 0, sk: 'words',
        why: 'Ауаға шығатын газдар — emissions.', ev: 'emissions — gases sent into the air, e.g. CO2.' }
    ]
  },

  /* ---------- 36: Phrasal verbs · Everyday life ---------- */
  {
    id: 'a36r', type: 'email', lv: 'B1', title: 'Moving to a new school',
    body: [
      'Hi Nurlan, Thanks for your message! You asked how I\'m getting on at my new school, so here\'s an update.',
      'The first week was hard. I didn\'t know anyone, and I kept getting lost in the building. But on Thursday a boy called Erbol came up to me in the canteen and asked if I wanted to join the robotics club. I said yes, and now we hang out almost every day.',
      'The lessons are more difficult than at our old school. I\'ve fallen behind a bit in chemistry, but the teacher has offered to help me catch up after school on Tuesdays.',
      'I miss you all, but I think I\'m going to be fine here. Are you coming to Pavlodar in the summer? Write back soon! Alibek'
    ],
    words: [['get on', 'жағдайы қалай болу'], ['come up to', 'жақындап келу'], ['hang out', 'бірге уақыт өткізу'], ['fall behind', 'артта қалу'], ['catch up', 'қуып жету']],
    qs: [
      { q: 'What happened on Thursday?', c: ['Alibek got lost.', 'Erbol invited him to a club.', 'He had a chemistry test.', 'He wrote to Nurlan.'], k: 1, sk: 'detail',
        why: 'Ербол асханада робототехника клубына шақырды.', ev: 'asked if I wanted to join the robotics club' },
      { q: 'The phrase "fallen behind" means Alibek…', c: ['is ahead of other students', 'is not as advanced as others now', 'has stopped studying chemistry', 'fell down'], k: 1, sk: 'vocab',
        why: 'fall behind — артта қалу.', ev: 'I\'ve fallen behind a bit in chemistry' },
      { q: 'The chemistry teacher will give Alibek extra lessons.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: 'Сейсенбі сайын көмектесуді ұсынды. True.', ev: 'the teacher has offered to help me catch up after school on Tuesdays' },
      { q: 'How does Alibek feel about his new school now?', c: ['He wants to go back.', 'He is optimistic.', 'He is angry.', 'He is bored.'], k: 1, sk: 'infer',
        why: '«I think I\'m going to be fine here» — үмітті.', ev: 'I think I\'m going to be fine here' }
    ]
  },
  {
    id: 'a36g', type: 'rule', title: 'Common phrasal verbs',
    body: [
      'look after = take care of. She looks after her little brother.',
      'look for = try to find. I\'m looking for my keys.',
      'find out = discover information. I found out the truth.',
      'turn down = refuse; also make quieter. He turned down the job. Turn down the music!',
      'put off = delay to a later time. Don\'t put off your homework.',
      'run out of = have no more left. We\'ve run out of milk.'
    ],
    words: [['phrasal verb', 'фразалық етістік'], ['delay', 'кейінге қалдыру']],
    qs: [
      { q: 'Can you ___ my cat while I\'m on holiday?', c: ['look for', 'look after', 'find out', 'put off'], k: 1, sk: 'grammar',
        why: 'Күтіп-бағу — look after.', ev: 'look after = take care of.' },
      { q: 'We need to buy petrol — we\'re ___ it.', c: ['running out of', 'putting off', 'turning down', 'looking after'], k: 0, sk: 'grammar',
        why: 'Таусылып барады — run out of.', ev: 'run out of = have no more left.' },
      { q: 'The meeting has been ___ until next week.', c: ['turned down', 'put off', 'found out', 'run out'], k: 1, sk: 'grammar',
        why: 'Кейінге қалдырылды — put off.', ev: 'put off = delay to a later time.' },
      { q: 'How did you ___ about the party? It was a secret!', c: ['find out', 'look after', 'turn down', 'put off'], k: 0, sk: 'grammar',
        why: 'Ақпаратты білу — find out.', ev: 'find out = discover information.' }
    ]
  },
  {
    id: 'a36v', type: 'wordbank', title: 'Everyday life',
    body: [
      'get along with — to have a good relationship with.',
      'set off — to start a journey.',
      'come up with — to think of an idea.',
      'deal with — to solve a problem or handle a situation.',
      'show up — to arrive, often late or unexpectedly.',
      'calm down — to become less angry or excited.',
      'carry on — to continue.'
    ],
    words: [['come up with', 'ойлап табу'], ['deal with', 'шешу, айналысу'], ['show up', 'келу, көріну'], ['carry on', 'жалғастыру']],
    qs: [
      { q: 'We ___ at 6 am to avoid the traffic.', c: ['set off', 'showed up', 'carried on', 'dealt with'], k: 0, sk: 'words',
        why: 'Жолға шығу — set off.', ev: 'set off — to start a journey.' },
      { q: 'She ___ a brilliant idea for our project.', c: ['came up with', 'set off', 'calmed down', 'showed up'], k: 0, sk: 'words',
        why: 'Идея ойлап табу — come up with.', ev: 'come up with — to think of an idea.' },
      { q: 'Don\'t stop! ___ reading.', c: ['Carry on', 'Calm down', 'Set off', 'Show up'], k: 0, sk: 'words',
        why: 'Жалғастыр — carry on.', ev: 'carry on — to continue.' },
      { q: 'He didn\'t ___ until the lesson was nearly over.', c: ['show up', 'deal with', 'come up', 'set'], k: 0, sk: 'words',
        why: 'Келу (кеш) — show up.', ev: 'show up — to arrive, often late or unexpectedly.' }
    ]
  },

  /* ---------- 37: Word formation · Science ---------- */
  {
    id: 'a37r', type: 'report', lv: 'B1+', title: 'Why is the sky blue?',
    body: [
      'Sunlight looks white, but it is actually a mixture of all the colours of the rainbow. Each colour travels as a wave, and the waves have different lengths: red light has the longest waves and blue and violet light have the shortest.',
      'When sunlight enters the Earth\'s atmosphere, it hits tiny molecules of gas. These molecules scatter short waves much more than long waves. As a result, blue light is spread across the whole sky, and that is the colour we see when we look up.',
      'If violet light is scattered even more, why isn\'t the sky violet? There are two reasons: the Sun produces less violet light, and human eyes are more sensitive to blue.',
      'At sunset, light has to travel through much more air to reach us. Most of the blue is scattered away before it arrives, so we see more red and orange.'
    ],
    words: [['mixture', 'қоспа'], ['wave', 'толқын'], ['atmosphere', 'атмосфера'], ['scatter', 'шашырату'], ['sensitive', 'сезімтал']],
    qs: [
      { q: 'Which colour has the longest waves?', c: ['Blue', 'Violet', 'Red', 'White'], k: 2, sk: 'detail',
        why: 'Қызыл — ең ұзын толқын.', ev: 'red light has the longest waves' },
      { q: 'Gas molecules scatter long waves more than short waves.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Керісінше — қысқа толқындарды көбірек. False.', ev: 'These molecules scatter short waves much more than long waves.' },
      { q: 'Why don\'t we see a violet sky?', c: ['Violet light does not exist in sunlight.', 'The Sun produces less violet, and our eyes prefer blue.', 'Violet is scattered less than blue.', 'Clouds block violet light.'], k: 1, sk: 'detail',
        why: 'Екі себеп: Күн күлгінді аз шығарады, көз көкке сезімтал.', ev: 'the Sun produces less violet light, and human eyes are more sensitive to blue' },
      { q: 'Why is the sky red at sunset?', c: ['The Sun becomes colder.', 'Light travels through more air and loses its blue.', 'There is more pollution in the evening.', 'Red waves become shorter.'], k: 1, sk: 'infer',
        why: 'Жарық ұзағырақ ауа арқылы өтіп, көгі шашырап кетеді.', ev: 'Most of the blue is scattered away before it arrives' }
    ]
  },
  {
    id: 'a37g', type: 'rule', title: 'Word formation: suffixes',
    body: [
      'Verb → noun: -tion / -sion (inform → information, decide → decision), -ment (develop → development), -er / -or (teach → teacher, act → actor).',
      'Adjective → noun: -ness (happy → happiness), -ity (possible → possibility).',
      'Noun → adjective: -ful (use → useful), -less (hope → hopeless), -ous (danger → dangerous), -al (nature → natural), -y (sun → sunny).',
      'Negative prefixes: un- (unhappy), im- (impossible), in- (incorrect), dis- (dislike).'
    ],
    words: [['suffix', 'жұрнақ'], ['prefix', 'префикс, алдыңғы қосымша']],
    qs: [
      { q: 'Thank you for the ___ . (inform)', c: ['informing', 'information', 'informative', 'informer'], k: 1, sk: 'grammar',
        why: 'Зат есім керек: inform → information.', ev: 'inform → information' },
      { q: 'Swimming here is ___ . There are sharks. (danger)', c: ['dangerful', 'dangerous', 'dangerless', 'endanger'], k: 1, sk: 'grammar',
        why: 'Сын есім: danger → dangerous.', ev: 'danger → dangerous' },
      { q: 'This old phone is ___ — it doesn\'t work at all. (use)', c: ['useful', 'useless', 'unuse', 'usage'], k: 1, sk: 'grammar',
        why: 'Пайдасыз — -less: useless.', ev: 'hope → hopeless' },
      { q: 'It\'s ___ to finish this in five minutes. (possible)', c: ['unpossible', 'impossible', 'inpossible', 'dispossible'], k: 1, sk: 'grammar',
        why: 'possible → impossible.', ev: 'im- (impossible)' }
    ]
  },
  {
    id: 'a37v', type: 'wordbank', title: 'Science',
    body: [
      'theory — an idea that explains something.',
      'evidence — facts that show something is true.',
      'hypothesis — an idea that you test with an experiment.',
      'measure — to find the size, amount or speed of something.',
      'observe — to watch carefully.',
      'conclusion — what you decide after studying the results.',
      'data — facts and numbers collected for study.'
    ],
    words: [['hypothesis', 'болжам (гипотеза)'], ['observe', 'бақылау'], ['conclusion', 'қорытынды'], ['data', 'деректер']],
    qs: [
      { q: 'Scientists collected ___ from 500 students.', c: ['data', 'theory', 'hypothesis', 'conclusion'], k: 0, sk: 'words',
        why: 'Жиналған сандар мен фактілер — data.', ev: 'data — facts and numbers collected for study.' },
      { q: 'There is no ___ that this medicine works.', c: ['evidence', 'measure', 'observe', 'hypothesis test'], k: 0, sk: 'words',
        why: 'Дәлел — evidence.', ev: 'evidence — facts that show something is true.' },
      { q: 'From the results, we can draw the ___ that plants need light.', c: ['data', 'conclusion', 'evidence', 'observation of'], k: 1, sk: 'words',
        why: 'Қорытынды — conclusion.', ev: 'conclusion — what you decide after studying the results.' },
      { q: 'We ___ the birds for three weeks and wrote down their behaviour.', c: ['observed', 'measured', 'concluded', 'theorised'], k: 0, sk: 'words',
        why: 'Мұқият бақылау — observe.', ev: 'observe — to watch carefully.' }
    ]
  },

  /* ---------- 38: Collocations · Work & study habits ---------- */
  {
    id: 'a38r', type: 'article', lv: 'B1+', title: 'The myth of multitasking',
    body: [
      'Many students believe they can do homework, chat with friends and watch videos at the same time. Research suggests they are wrong.',
      'Psychologists say the brain does not really do two difficult tasks at once. Instead, it switches quickly between them, and every switch costs time and energy. Some studies show that switching can reduce productivity by up to 40 per cent.',
      'Multitasking can also affect memory. In one experiment, students who used their phones during a lecture remembered less and scored lower on a test afterwards.',
      'The solution is simple, though not easy: work in focused blocks of 25–30 minutes with your phone in another room, then take a short break.'
    ],
    words: [['multitasking', 'бірнеше істі қатар істеу'], ['switch', 'ауысу'], ['productivity', 'өнімділік'], ['focused', 'шоғырланған']],
    qs: [
      { q: 'According to psychologists, what does the brain do when we multitask?', c: ['It does both tasks perfectly.', 'It switches between tasks.', 'It stops working.', 'It chooses the easier task.'], k: 1, sk: 'detail',
        why: 'Тапсырмалар арасында жылдам ауысады.', ev: 'it switches quickly between them' },
      { q: 'Switching between tasks can make people up to 40% less productive.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: '«reduce productivity by up to 40 per cent». True.', ev: 'switching can reduce productivity by up to 40 per cent' },
      { q: 'Students who used phones in the lecture felt more relaxed.', c: ['True', 'False', 'Not Given'], k: 2, sk: 'tfng',
        why: 'Олардың сезімі туралы айтылмаған, тек есте сақтау мен тест. Not Given.', ev: 'remembered less and scored lower on a test afterwards' },
      { q: 'The writer says the solution is "simple, though not easy". Why?', c: ['It is easy to understand but hard to do.', 'It is expensive.', 'It needs special apps.', 'It only works for adults.'], k: 0, sk: 'infer',
        why: 'Түсінуге қарапайым, бірақ телефонсыз отыру қиын.', ev: 'The solution is simple, though not easy' }
    ]
  },
  {
    id: 'a38g', type: 'rule', title: 'Collocations: make / do / have / take',
    body: [
      'make: a mistake, a decision, a plan, progress, a noise, friends, an effort.',
      'do: homework, an exercise, your best, research, the washing-up, a favour.',
      'have: a rest, a break, a shower, fun, a good time, an argument.',
      'take: an exam, a photo, notes, a break, a risk, care of.'
    ],
    words: [['collocation', 'тұрақты тіркес']],
    qs: [
      { q: 'I need to ___ a decision about university.', c: ['do', 'make', 'have', 'take'], k: 1, sk: 'grammar',
        why: 'make a decision.', ev: 'make: a mistake, a decision, a plan' },
      { q: 'Could you ___ me a favour?', c: ['make', 'do', 'take', 'have'], k: 1, sk: 'grammar',
        why: 'do a favour.', ev: 'do: homework, an exercise, your best, research, the washing-up, a favour.' },
      { q: 'Let\'s ___ a photo in front of Baiterek!', c: ['make', 'do', 'take', 'have'], k: 2, sk: 'grammar',
        why: 'take a photo.', ev: 'take: an exam, a photo, notes' },
      { q: 'We ___ a great time at the party.', c: ['made', 'did', 'had', 'took'], k: 2, sk: 'grammar',
        why: 'have a good time.', ev: 'have: a rest, a break, a shower, fun, a good time' }
    ]
  },
  {
    id: 'a38v', type: 'wordbank', title: 'Work & study habits',
    body: [
      'deadline — the latest time to finish something.',
      'concentrate — to give all your attention to something.',
      'distraction — something that takes your attention away.',
      'procrastinate — to delay doing something you should do.',
      'prioritise — to decide which tasks are most important.',
      'schedule — a plan of when things will happen.',
      'productive — getting a lot of work done.'
    ],
    words: [['deadline', 'соңғы мерзім'], ['concentrate', 'зейін қою'], ['procrastinate', 'кейінге қалдыра беру'], ['prioritise', 'басымдық беру']],
    qs: [
      { q: 'The ___ for the essay is Friday at 5 pm.', c: ['deadline', 'schedule', 'distraction', 'priority'], k: 0, sk: 'words',
        why: 'Соңғы мерзім — deadline.', ev: 'deadline — the latest time to finish something.' },
      { q: 'I can\'t ___ with all this noise.', c: ['concentrate', 'procrastinate', 'prioritise', 'distract'], k: 0, sk: 'words',
        why: 'Зейін қою — concentrate.', ev: 'concentrate — to give all your attention to something.' },
      { q: 'Stop ___ and start your project now!', c: ['prioritising', 'procrastinating', 'concentrating', 'scheduling'], k: 1, sk: 'words',
        why: 'Кейінге қалдыра беру — procrastinate.', ev: 'procrastinate — to delay doing something you should do.' },
      { q: 'Your phone is the biggest ___ when you study.', c: ['deadline', 'distraction', 'schedule', 'productivity'], k: 1, sk: 'words',
        why: 'Зейінді бөлетін нәрсе — distraction.', ev: 'distraction — something that takes your attention away.' }
    ]
  },

  /* ---------- 40: -ed / -ing adjectives · Feelings ---------- */
  {
    id: 'a40r', type: 'article', lv: 'B1+', title: 'Is boredom good for you?',
    body: [
      'Most of us try to avoid boredom. As soon as we feel bored, we pick up our phones. But some psychologists believe that being bored can actually be useful.',
      'In one study, a group of people was asked to do a very boring task — copying numbers from a phone book. Afterwards, they were asked to think of creative uses for two plastic cups. They came up with more ideas than a group who had not done the boring task.',
      'Researchers think that when we are bored, our minds start to wander, and this daydreaming helps us to connect ideas in new ways.',
      'This doesn\'t mean we should be bored all the time. But the next time you are waiting for a bus, try leaving your phone in your pocket. You might be surprised by what you think of.'
    ],
    words: [['boredom', 'зерігу'], ['wander', 'кезіп кету (ой)'], ['daydream', 'қиялға берілу'], ['creative', 'шығармашыл']],
    qs: [
      { q: 'What was the boring task in the study?', c: ['Waiting for a bus', 'Copying numbers', 'Reading a phone book aloud', 'Making plastic cups'], k: 1, sk: 'detail',
        why: 'Телефон кітабынан сандарды көшіру.', ev: 'copying numbers from a phone book' },
      { q: 'The bored group had fewer ideas.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Көбірек идея ұсынды. False.', ev: 'They came up with more ideas than a group who had not done the boring task.' },
      { q: 'According to researchers, how does boredom help creativity?', c: ['It makes us angry.', 'It lets the mind wander and connect ideas.', 'It makes us sleep.', 'It improves memory of numbers.'], k: 1, sk: 'detail',
        why: 'Ой кезіп, идеяларды жаңаша байланыстырады.', ev: 'this daydreaming helps us to connect ideas in new ways' },
      { q: 'What does the writer suggest?', c: ['Be bored all day.', 'Sometimes avoid using your phone while waiting.', 'Throw away your phone.', 'Copy phone numbers every day.'], k: 1, sk: 'main',
        why: 'Автобус күткенде телефонды қалтада қалдырып көріңіз.', ev: 'try leaving your phone in your pocket' }
    ]
  },
  {
    id: 'a40g', type: 'rule', title: '-ed and -ing adjectives',
    body: [
      '-ed adjectives describe how a person feels: bored, interested, tired, excited, surprised, confused.',
      '-ing adjectives describe the thing or person that causes the feeling: boring, interesting, tiring, exciting, surprising, confusing.',
      'The lesson was boring, so the students were bored.',
      'Be careful: "I am boring" means other people find you boring!'
    ],
    words: [['cause', 'тудыру']],
    qs: [
      { q: 'The film was so ___ that I fell asleep.', c: ['bored', 'boring', 'bore', 'boredom'], k: 1, sk: 'grammar',
        why: 'Фильм сезім тудырады — -ing.', ev: '-ing adjectives describe the thing or person that causes the feeling' },
      { q: 'I\'m really ___ in astronomy.', c: ['interesting', 'interested', 'interest', 'interestingly'], k: 1, sk: 'grammar',
        why: 'Адамның сезімі — -ed.', ev: '-ed adjectives describe how a person feels' },
      { q: 'The instructions were very ___ . Nobody understood them.', c: ['confused', 'confusing', 'confuse', 'confusion'], k: 1, sk: 'grammar',
        why: 'Нұсқаулық шатастырады — confusing.', ev: 'confusing' },
      { q: 'We were ___ when we heard the news — nobody expected it.', c: ['surprising', 'surprised', 'surprise', 'surprisingly'], k: 1, sk: 'grammar',
        why: 'Біздің сезім — surprised.', ev: 'bored, interested, tired, excited, surprised, confused' }
    ]
  },
  {
    id: 'a40v', type: 'wordbank', title: 'Feelings & emotions',
    body: [
      'anxious — worried and nervous about something.',
      'relieved — happy because something bad did not happen.',
      'disappointed — sad because something was not as good as you hoped.',
      'grateful — thankful.',
      'embarrassed — feeling silly in front of others.',
      'jealous — unhappy because someone has what you want.',
      'proud — pleased about something you or someone close did.'
    ],
    words: [['anxious', 'алаңдаулы'], ['relieved', 'жеңілдеп қалған'], ['disappointed', 'көңілі қалған'], ['embarrassed', 'ұялған'], ['proud', 'мақтан тұтатын']],
    qs: [
      { q: 'I was so ___ when I found my lost passport!', c: ['relieved', 'disappointed', 'jealous', 'anxious'], k: 0, sk: 'words',
        why: 'Жаман нәрсе болмады — relieved.', ev: 'relieved — happy because something bad did not happen.' },
      { q: 'My parents were very ___ of me when I won the olympiad.', c: ['proud', 'jealous', 'embarrassed', 'grateful'], k: 0, sk: 'words',
        why: 'Мақтан тұтты — proud of.', ev: 'proud — pleased about something you or someone close did.' },
      { q: 'He felt ___ when he fell over in front of the whole class.', c: ['embarrassed', 'relieved', 'grateful', 'proud'], k: 0, sk: 'words',
        why: 'Жұрт алдында ұялды — embarrassed.', ev: 'embarrassed — feeling silly in front of others.' },
      { q: 'We were ___ with the hotel — it looked much nicer in the photos.', c: ['disappointed', 'relieved', 'proud', 'grateful'], k: 0, sk: 'words',
        why: 'Үміт ақталмады — disappointed.', ev: 'disappointed — sad because something was not as good as you hoped.' }
    ]
  },

  /* ---------- 41: too / enough, so / such · Sports & competitions ---------- */
  {
    id: 'a41r', type: 'article', lv: 'B1+', title: 'The youngest Olympians',
    body: [
      'Most Olympic athletes are in their twenties, but some competitors have been surprisingly young. At the Tokyo 2020 Games, the youngest athlete was a twelve-year-old table tennis player from Syria, Hend Zaza.',
      'Skateboarding, which appeared at the Olympics for the first time in Tokyo, produced several very young medal winners. Japan\'s Momiji Nishiya won gold at just thirteen.',
      'However, some people argue that children are too young for such enormous pressure. Training for many hours a day can cause injuries, and young athletes may miss important parts of their education and childhood.',
      'For this reason, some sports have introduced age limits. In gymnastics, for example, athletes must be at least sixteen in the year of the Olympics.'
    ],
    words: [['competitor', 'жарысушы'], ['enormous', 'орасан зор'], ['pressure', 'қысым'], ['age limit', 'жас шегі']],
    qs: [
      { q: 'How old was Hend Zaza at the Tokyo Games?', c: ['Twelve', 'Thirteen', 'Sixteen', 'Twenty'], k: 0, sk: 'detail',
        why: 'twelve-year-old — 12 жаста.', ev: 'a twelve-year-old table tennis player from Syria' },
      { q: 'Skateboarding was part of the Olympics before Tokyo 2020.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Токиода алғаш рет пайда болды. False.', ev: 'appeared at the Olympics for the first time in Tokyo' },
      { q: 'Which is NOT mentioned as a risk for young athletes?', c: ['Injuries', 'Missing education', 'Losing money', 'Missing childhood'], k: 2, sk: 'detail',
        why: 'Ақша жоғалту айтылмаған.', ev: 'Training for many hours a day can cause injuries' },
      { q: 'A fifteen-year-old gymnast can compete at the Olympics if she turns sixteen that year.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'infer',
        why: 'Олимпиада жылы кемі 16 жас болуы керек — сол жылы 16-ға толса, болады. True.', ev: 'athletes must be at least sixteen in the year of the Olympics' }
    ]
  },
  {
    id: 'a41g', type: 'rule', title: 'too / enough, so / such',
    body: [
      'too + adjective: more than necessary (negative). This bag is too heavy to carry.',
      'adjective + enough: as much as necessary. He isn\'t tall enough to play basketball.',
      'enough + noun: We have enough time.',
      'so + adjective / adverb: It was so cold!',
      'such + (a / an) + adjective + noun: It was such a cold day!'
    ],
    words: [['necessary', 'қажетті']],
    qs: [
      { q: 'I can\'t drink this tea. It\'s ___ hot.', c: ['enough', 'too', 'such', 'so much'], k: 1, sk: 'grammar',
        why: 'Қажеттіден артық — too.', ev: 'too + adjective: more than necessary (negative).' },
      { q: 'She is ___ to join the team.', c: ['enough old', 'old enough', 'too old enough', 'such old'], k: 1, sk: 'grammar',
        why: 'Сын есім + enough.', ev: 'adjective + enough: as much as necessary.' },
      { q: 'It was ___ interesting film!', c: ['so', 'such', 'such an', 'so an'], k: 2, sk: 'grammar',
        why: 'such + an + сын есім + зат есім.', ev: 'such + (a / an) + adjective + noun' },
      { q: 'The exam was ___ difficult that nobody finished it.', c: ['such', 'so', 'too', 'enough'], k: 1, sk: 'grammar',
        why: 'so + сын есім (зат есімсіз).', ev: 'so + adjective / adverb' }
    ]
  },
  {
    id: 'a41v', type: 'wordbank', title: 'Sports & competitions',
    body: [
      'athlete — a person who is good at sport and competes.',
      'compete — to take part in a competition.',
      'referee — a person who controls a match and the rules.',
      'spectator — a person who watches an event.',
      'record — the best result ever. She broke the world record.',
      'champion — the winner of a competition.',
      'qualify — to reach the level needed to enter a competition.'
    ],
    words: [['referee', 'төреші'], ['spectator', 'көрермен'], ['break a record', 'рекорд жаңарту'], ['qualify', 'іріктеуден өту']],
    qs: [
      { q: 'The ___ showed the player a red card.', c: ['spectator', 'referee', 'champion', 'athlete'], k: 1, sk: 'words',
        why: 'Төреші — referee.', ev: 'referee — a person who controls a match and the rules.' },
      { q: 'More than 60,000 ___ watched the final.', c: ['referees', 'spectators', 'competitors', 'champions'], k: 1, sk: 'words',
        why: 'Көрермендер — spectators.', ev: 'spectator — a person who watches an event.' },
      { q: 'He ___ the national record for 100 metres.', c: ['broke', 'won', 'beat up', 'qualified'], k: 0, sk: 'words',
        why: 'break a record.', ev: 'She broke the world record.' },
      { q: 'Our team didn\'t ___ for the World Cup this time.', c: ['compete', 'qualify', 'win', 'record'], k: 1, sk: 'words',
        why: 'Іріктеуден өту — qualify.', ev: 'qualify — to reach the level needed to enter a competition.' }
    ]
  }
);
