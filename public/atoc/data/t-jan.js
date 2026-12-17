/* AtoC · Pre-IELTS — қаңтар (6–16-сабақ). Барлық мәтін түпнұсқа. */
(window.DE_T = window.DE_T || []).push(
  /* ---------- 6: Past Continuous · Weather ---------- */
  {
    id: 'a6r', type: 'story', lv: 'A2+', title: 'Caught in the storm',
    body: [
      'Last August my friends and I were hiking in the mountains near Almaty. The sun was shining and we were singing as we walked up the path.',
      'At about two o\'clock the sky suddenly went dark. While we were looking for a place to have lunch, it started to rain heavily, and soon we heard thunder.',
      'Our guide, Marat, told us to leave the open hillside and wait under some large rocks. We stayed there for nearly an hour. Nobody said much — we were all cold and a little frightened.',
      'When the storm finally ended, we walked back down carefully because the path was very slippery. Now, before every trip, I always check the weather forecast.'
    ],
    words: [['hike', 'жаяу саяхаттау'], ['thunder', 'күн күркіреуі'], ['hillside', 'тау беткейі'], ['frightened', 'қорыққан'], ['slippery', 'тайғақ'], ['forecast', 'болжам']],
    qs: [
      { q: 'What were the friends doing when the rain started?', c: ['Having lunch', 'Looking for a place to eat', 'Walking back down', 'Checking the forecast'], k: 1, sk: 'detail',
        why: '«While we were looking for a place to have lunch, it started to rain» — түскі ас ішетін жер іздеп жүрген.', ev: 'While we were looking for a place to have lunch, it started to rain heavily' },
      { q: 'Why did Marat tell them to go under the rocks?', c: ['To have a rest', 'To be safer from the storm', 'To take photos', 'To find the path'], k: 1, sk: 'infer',
        why: 'Ашық беткейде найзағай қауіпті, сондықтан тастардың астына жасырынды. Тура айтылмаған, бірақ мәтіннен шығады.', ev: 'told us to leave the open hillside and wait under some large rocks' },
      { q: 'The group waited for more than two hours.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Шамамен бір сағат (nearly an hour). False.', ev: 'We stayed there for nearly an hour.' },
      { q: 'The word "slippery" describes a path that…', c: ['is very steep', 'is wet and easy to fall on', 'is long and narrow', 'is closed'], k: 1, sk: 'vocab',
        why: 'Жаңбырдан кейінгі тайғақ жол — құлау оңай.', ev: 'the path was very slippery' }
    ]
  },
  {
    id: 'a6g', type: 'rule', title: 'Past Continuous',
    body: [
      'Form: was / were + verb-ing. I was reading. They were playing.',
      'Use 1: an action in progress at a time in the past. At 8 pm I was doing my homework.',
      'Use 2: a longer action interrupted by a short one (Past Simple). I was walking home when it started to rain.',
      'while + Past Continuous, when + Past Simple: While she was cooking, the phone rang.'
    ],
    words: [['in progress', 'жүріп жатқан'], ['interrupt', 'бөлу, үзу']],
    qs: [
      { q: 'At 9 o\'clock yesterday we ___ a film.', c: ['watched', 'were watching', 'was watching', 'are watching'], k: 1, sk: 'grammar',
        why: 'Өткендегі нақты сәтте жүріп жатқан әрекет; we → were watching.', ev: 'an action in progress at a time in the past' },
      { q: 'I was having a shower when the doorbell ___ .', c: ['was ringing', 'rang', 'rings', 'ring'], k: 1, sk: 'grammar',
        why: 'Қысқа әрекет ұзақ әрекетті бөлді — Past Simple: rang.', ev: 'a longer action interrupted by a short one (Past Simple)' },
      { q: '___ they were playing tennis, it began to snow.', c: ['When', 'While', 'During', 'For'], k: 1, sk: 'grammar',
        why: 'while + Past Continuous.', ev: 'while + Past Continuous, when + Past Simple' },
      { q: 'What ___ you doing at midnight?', c: ['was', 'were', 'did', 'are'], k: 1, sk: 'grammar',
        why: 'you → were: What were you doing?', ev: 'Form: was / were + verb-ing.' }
    ]
  },
  {
    id: 'a6v', type: 'wordbank', title: 'Weather',
    body: [
      'forecast — a statement about what the weather will be like.',
      'heavy rain / heavy snow — a lot of rain or snow.',
      'strong wind — wind that moves fast and with power.',
      'thunderstorm — a storm with thunder and lightning.',
      'freezing — extremely cold.',
      'humid — hot and wet in the air.',
      'temperature — how hot or cold something is.'
    ],
    words: [['lightning', 'найзағай'], ['freezing', 'аяз, өте суық'], ['humid', 'ылғалды']],
    qs: [
      { q: 'The ___ says it will be sunny tomorrow.', c: ['temperature', 'forecast', 'climate', 'weather man'], k: 1, sk: 'words',
        why: 'Ауа райы болжамы — forecast.', ev: 'forecast — a statement about what the weather will be like.' },
      { q: 'Wear a warm coat — it\'s ___ outside! It\'s −25°C.', c: ['humid', 'freezing', 'heavy', 'boiling'], k: 1, sk: 'words',
        why: '−25°C — өте суық: freezing.', ev: 'freezing — extremely cold.' },
      { q: 'The flight was cancelled because of ___ snow.', c: ['strong', 'heavy', 'big', 'hard'], k: 1, sk: 'words',
        why: 'Тұрақты тіркес: heavy snow.', ev: 'heavy rain / heavy snow — a lot of rain or snow.' },
      { q: 'In Singapore the air is hot and wet — very ___ .', c: ['freezing', 'humid', 'windy', 'dry'], k: 1, sk: 'words',
        why: 'Ыстық әрі ылғалды — humid.', ev: 'humid — hot and wet in the air.' }
    ]
  },

  /* ---------- 7: Countable / uncountable · Food ---------- */
  {
    id: 'a7r', type: 'article', lv: 'A2+', title: 'The secret of the Japanese school lunch',
    body: [
      'In Japan, school lunch is not just a meal — it is a lesson. Most primary schools do not have a canteen. Instead, students eat together in their classroom with their teacher.',
      'Every day a small group of students puts on white coats and caps and serves the food to their classmates. After lunch, everyone helps to clean the classroom.',
      'The menu is planned by a nutritionist. A typical lunch includes rice, soup, fish or meat, vegetables and a glass of milk. There is very little sugar, and desserts are rare.',
      'Experts think this system is one reason why Japan has one of the lowest levels of childhood obesity in the developed world. Children also learn that food should not be wasted.'
    ],
    words: [['canteen', 'асхана'], ['serve', 'тамақ таратып беру'], ['nutritionist', 'диетолог'], ['obesity', 'семіздік'], ['waste', 'босқа жұмсау, ысырап ету']],
    qs: [
      { q: 'Where do most Japanese primary students eat lunch?', c: ['In the canteen', 'At home', 'In their classroom', 'In a café near school'], k: 2, sk: 'detail',
        why: 'Асхана жоқ, сыныпта мұғаліммен бірге жейді.', ev: 'students eat together in their classroom with their teacher' },
      { q: 'Teachers serve the food to the students.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Тамақты оқушылардың шағын тобы таратады. False.', ev: 'a small group of students puts on white coats and caps and serves the food' },
      { q: 'Japanese school lunches are free for all students.', c: ['True', 'False', 'Not Given'], k: 2, sk: 'tfng',
        why: 'Ақысы туралы мәтінде ештеңе айтылмаған — Not Given.', ev: 'The menu is planned by a nutritionist.' },
      { q: 'What is the main idea of the last paragraph?', c: ['Japanese food is expensive.', 'The lunch system may help children stay healthy.', 'Japanese children dislike desserts.', 'Obesity is growing in Japan.'], k: 1, sk: 'main',
        why: 'Сарапшылар бұл жүйе балалардағы семіздіктің төмендігінің себебі деп санайды.', ev: 'Experts think this system is one reason why Japan has one of the lowest levels of childhood obesity' }
    ]
  },
  {
    id: 'a7g', type: 'rule', title: 'Countable and uncountable nouns',
    body: [
      'Countable nouns have a plural: an apple → two apples. Uncountable nouns have no plural: water, rice, bread, information, advice.',
      'many + countable: many eggs. much + uncountable: much milk (mostly in questions and negatives).',
      'a lot of / lots of + both: a lot of friends, a lot of money.',
      'some in positive sentences; any in questions and negatives. There is some juice. Is there any cheese?',
      'How many + countable? How much + uncountable?'
    ],
    words: [['countable', 'саналатын'], ['uncountable', 'саналмайтын'], ['advice', 'кеңес']],
    qs: [
      { q: 'How ___ apples do we need for the pie?', c: ['much', 'many', 'any', 'lot'], k: 1, sk: 'grammar',
        why: 'apples — саналатын: How many.', ev: 'How many + countable?' },
      { q: 'There isn\'t ___ milk in the fridge.', c: ['some', 'any', 'many', 'a'], k: 1, sk: 'grammar',
        why: 'Болымсыз сөйлем — any.', ev: 'any in questions and negatives' },
      { q: 'Can you give me some ___ about my essay?', c: ['advices', 'advice', 'an advice', 'many advice'], k: 1, sk: 'grammar',
        why: 'advice — саналмайтын, көпше түрі жоқ.', ev: 'Uncountable nouns have no plural: water, rice, bread, information, advice.' },
      { q: 'She has ___ friends at her new school.', c: ['a lot of', 'much', 'a', 'any'], k: 0, sk: 'grammar',
        why: 'Болымды сөйлем, саналатын — a lot of.', ev: 'a lot of / lots of + both' }
    ]
  },
  {
    id: 'a7v', type: 'wordbank', title: 'Food & cooking',
    body: [
      'boil — to cook in very hot water.',
      'fry — to cook in hot oil.',
      'bake — to cook in an oven: bread, cakes.',
      'ingredients — the foods you need to make a dish.',
      'a balanced diet — eating different kinds of healthy food.',
      'junk food — unhealthy food with a lot of fat or sugar.',
      'vegetarian — a person who doesn\'t eat meat or fish.'
    ],
    words: [['boil', 'қайнату'], ['fry', 'қуыру'], ['junk food', 'зиянды тағам'], ['balanced diet', 'теңгерімді тамақтану']],
    qs: [
      { q: 'You need to ___ the eggs for ten minutes in water.', c: ['fry', 'bake', 'boil', 'grill'], k: 2, sk: 'words',
        why: 'Суда пісіру — boil.', ev: 'boil — to cook in very hot water.' },
      { q: 'Chips, burgers and sweets are examples of ___ .', c: ['a balanced diet', 'junk food', 'ingredients', 'vegetarians'], k: 1, sk: 'words',
        why: 'Майлы, тәтті — junk food.', ev: 'junk food — unhealthy food with a lot of fat or sugar.' },
      { q: 'Flour, eggs and sugar are the main ___ of this cake.', c: ['ingredients', 'recipes', 'dishes', 'meals'], k: 0, sk: 'words',
        why: 'Тағамның құрамы — ingredients.', ev: 'ingredients — the foods you need to make a dish.' },
      { q: 'My sister is a ___ , so she ordered the mushroom pizza.', c: ['nutritionist', 'vegetarian', 'chef', 'waiter'], k: 1, sk: 'words',
        why: 'Ет жемейтін адам — vegetarian.', ev: 'vegetarian — a person who doesn\'t eat meat or fish.' }
    ]
  },

  /* ---------- 8: Comparatives & superlatives · Cities ---------- */
  {
    id: 'a8r', type: 'article', lv: 'B1', title: 'Astana or Almaty?',
    body: [
      'Kazakhstan\'s two largest cities are very different. Almaty, in the south, is older and greener, with the Zailiysky Alatau mountains rising right behind it. Astana, in the north, became the capital in 1997 and is famous for its modern architecture.',
      'Almaty has the larger population — over two million people — while Astana has about one and a half million. However, Astana is growing faster than any other city in the country.',
      'The climate is also different. Astana is one of the coldest capitals in the world: in January the temperature often falls below −30°C. Almaty\'s winters are milder, but the city has a serious problem with air pollution in winter.',
      'So which city is better? It depends on what you like: nature and a slower lifestyle, or wide streets and new buildings.'
    ],
    words: [['architecture', 'сәулет'], ['population', 'халық саны'], ['mild', 'жұмсақ (ауа райы)'], ['lifestyle', 'өмір салты']],
    qs: [
      { q: 'Which city has more people?', c: ['Astana', 'Almaty', 'They are the same.', 'The text doesn\'t say.'], k: 1, sk: 'detail',
        why: 'Алматыда 2 миллионнан астам, Астанада шамамен 1,5 миллион.', ev: 'Almaty has the larger population' },
      { q: 'Astana is growing more quickly than Almaty.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: 'Астана елдегі кез келген қаладан тез өсіп жатыр — демек Алматыдан да. True.', ev: 'Astana is growing faster than any other city in the country' },
      { q: 'Almaty has colder winters than Astana.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Алматының қысы жұмсағырақ (milder). False.', ev: 'Almaty\'s winters are milder' },
      { q: 'What does the writer think about the two cities?', c: ['Astana is clearly better.', 'Almaty is clearly better.', 'The choice depends on personal taste.', 'Both cities are too cold.'], k: 2, sk: 'infer',
        why: '«It depends on what you like» — жеке талғамға байланысты.', ev: 'It depends on what you like' }
    ]
  },
  {
    id: 'a8g', type: 'rule', title: 'Comparatives & superlatives',
    body: [
      'One syllable: + -er / the + -est. cold → colder → the coldest. big → bigger → the biggest.',
      'Ending in -y: -ier / the -iest. busy → busier → the busiest.',
      'Two or more syllables: more / the most. modern → more modern → the most modern.',
      'Irregular: good → better → the best; bad → worse → the worst; far → further → the furthest.',
      'Use than after a comparative: Astana is colder than Almaty.'
    ],
    words: [['syllable', 'буын'], ['irregular', 'ережеден тыс']],
    qs: [
      { q: 'This is ___ restaurant in town.', c: ['the better', 'the best', 'the goodest', 'best than'], k: 1, sk: 'grammar',
        why: 'good → better → the best.', ev: 'good → better → the best' },
      { q: 'My room is ___ than my brother\'s.', c: ['tidyer', 'more tidy', 'tidier', 'the tidiest'], k: 2, sk: 'grammar',
        why: '-y → -ier: tidy → tidier.', ev: 'Ending in -y: -ier / the -iest.' },
      { q: 'Maths is ___ subject for me.', c: ['the most difficult', 'the difficultest', 'more difficult', 'most difficult than'], k: 0, sk: 'grammar',
        why: 'Ұзын сын есім: the most difficult.', ev: 'Two or more syllables: more / the most.' },
      { q: 'Today the traffic is even ___ than yesterday.', c: ['bad', 'badder', 'worse', 'the worst'], k: 2, sk: 'grammar',
        why: 'bad → worse (than).', ev: 'bad → worse → the worst' }
    ]
  },
  {
    id: 'a8v', type: 'wordbank', title: 'Cities & places',
    body: [
      'capital — the city where the government is.',
      'crowded — full of people.',
      'suburbs — areas where people live outside the city centre.',
      'traffic jam — a long line of cars that move very slowly.',
      'public transport — buses, trams and the metro.',
      'landmark — a famous building or place that is easy to recognise.',
      'pedestrian — a person walking in the street.'
    ],
    words: [['crowded', 'адам көп'], ['suburbs', 'қала шеті'], ['traffic jam', 'кептеліс'], ['landmark', 'көрнекті жер']],
    qs: [
      { q: 'Baiterek is one of Astana\'s most famous ___ .', c: ['suburbs', 'landmarks', 'pedestrians', 'jams'], k: 1, sk: 'words',
        why: 'Танымал ғимарат — landmark.', ev: 'landmark — a famous building or place that is easy to recognise.' },
      { q: 'We were stuck in a ___ for an hour.', c: ['traffic jam', 'public transport', 'crowd', 'suburb'], k: 0, sk: 'words',
        why: 'Көлік кептелісі — traffic jam.', ev: 'traffic jam — a long line of cars that move very slowly.' },
      { q: 'The market is always ___ on Saturdays.', c: ['empty', 'crowded', 'public', 'capital'], k: 1, sk: 'words',
        why: 'Адам көп — crowded.', ev: 'crowded — full of people.' },
      { q: 'Many families move to the ___ because houses there are bigger and cheaper.', c: ['centre', 'suburbs', 'landmarks', 'capital'], k: 1, sk: 'words',
        why: 'Қала шетіндегі тұрғын аудандар — suburbs.', ev: 'suburbs — areas where people live outside the city centre.' }
    ]
  },

  /* ---------- 9: Present Perfect · Travel ---------- */
  {
    id: 'a9r', type: 'blog', lv: 'B1', title: 'Ten countries before eighteen',
    body: [
      'Hi, I\'m Kamila and I\'m seventeen. My parents both work for an airline, so I have travelled a lot. So far I have visited ten countries on three continents.',
      'My favourite place is still Georgia. I have been there twice, and both times the people were incredibly friendly. The food in Tbilisi is the best I have ever tasted.',
      'I have never been to Africa or South America, but I hope to go to Brazil next year. I have already started learning Portuguese!',
      'People often ask me for travel advice. My top tip: always learn a few words of the local language. Even "thank you" can make a big difference.'
    ],
    words: [['airline', 'әуе компаниясы'], ['so far', 'осы уақытқа дейін'], ['continent', 'құрлық'], ['incredibly', 'керемет, таңғаларлық'], ['local', 'жергілікті']],
    qs: [
      { q: 'Why has Kamila travelled so much?', c: ['She studies languages.', 'Her parents work for an airline.', 'She writes a travel blog for money.', 'She lives in Georgia.'], k: 1, sk: 'detail',
        why: 'Ата-анасы әуе компаниясында жұмыс істейді.', ev: 'My parents both work for an airline, so I have travelled a lot.' },
      { q: 'Kamila has visited Georgia more than once.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: '«twice» — екі рет, яғни бір реттен көп. True.', ev: 'I have been there twice' },
      { q: 'Kamila has been to Brazil.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Оңтүстік Америкаға әлі болмаған, Бразилияға келесі жылы барғысы келеді. False.', ev: 'I have never been to Africa or South America' },
      { q: 'What is Kamila\'s main travel advice?', c: ['Travel with your parents.', 'Learn some words in the local language.', 'Visit Georgia first.', 'Always fly with the same airline.'], k: 1, sk: 'main',
        why: 'Басты кеңесі (top tip) — жергілікті тілден бірнеше сөз үйрену.', ev: 'always learn a few words of the local language' }
    ]
  },
  {
    id: 'a9g', type: 'rule', title: 'Present Perfect',
    body: [
      'Form: have / has + past participle (V3). I have seen. She has gone.',
      'Use 1: life experience without a definite time. Have you ever been to Turkey?',
      'Use 2: a past action with a result now. I have lost my keys (so I can\'t open the door).',
      'ever (in questions), never, just (very recently), already (earlier than expected), yet (in questions and negatives, at the end).',
      'Common V3 forms: be → been, see → seen, do → done, write → written, eat → eaten.'
    ],
    words: [['past participle', 'етістіктің 3-формасы'], ['experience', 'тәжірибе']],
    qs: [
      { q: 'Have you ever ___ sushi?', c: ['eat', 'ate', 'eaten', 'eating'], k: 2, sk: 'grammar',
        why: 'have + V3: eat → eaten.', ev: 'eat → eaten' },
      { q: 'I haven\'t finished my project ___ .', c: ['already', 'yet', 'just', 'ever'], k: 1, sk: 'grammar',
        why: 'Болымсыз сөйлемнің соңында — yet.', ev: 'yet (in questions and negatives, at the end)' },
      { q: 'Dana ___ never been to the sea.', c: ['have', 'has', 'is', 'was'], k: 1, sk: 'grammar',
        why: 'she → has.', ev: 'Form: have / has + past participle (V3).' },
      { q: '"Where\'s Arman?" — "He\'s ___ left. You can still catch him!"', c: ['yet', 'ever', 'just', 'never'], k: 2, sk: 'grammar',
        why: 'Жаңа ғана — just.', ev: 'just (very recently)' }
    ]
  },
  {
    id: 'a9v', type: 'wordbank', title: 'Travel',
    body: [
      'journey — travelling from one place to another, often a long distance.',
      'trip — a short journey for pleasure or business.',
      'book — to arrange a ticket or a room in advance.',
      'luggage — the bags you take when you travel.',
      'destination — the place you are travelling to.',
      'sightseeing — visiting famous places as a tourist.',
      'abroad — in or to a foreign country.'
    ],
    words: [['book', 'алдын ала тапсырыс беру'], ['luggage', 'жүк, багаж'], ['destination', 'баратын жер'], ['sightseeing', 'көрікті жерлерді аралау']],
    qs: [
      { q: 'We ___ a hotel room online two months before the holiday.', c: ['booked', 'travelled', 'visited', 'reserved for'], k: 0, sk: 'words',
        why: 'Алдын ала тапсырыс беру — book.', ev: 'book — to arrange a ticket or a room in advance.' },
      { q: 'Please don\'t leave your ___ unattended at the airport.', c: ['journey', 'luggage', 'destination', 'trip'], k: 1, sk: 'words',
        why: 'Сөмкелер — luggage.', ev: 'luggage — the bags you take when you travel.' },
      { q: 'Istanbul is a popular ___ for Kazakh tourists.', c: ['destination', 'sightseeing', 'luggage', 'abroad'], k: 0, sk: 'words',
        why: 'Баратын жер — destination.', ev: 'destination — the place you are travelling to.' },
      { q: 'We spent the whole day ___ in Rome.', c: ['booking', 'sightseeing', 'journey', 'abroad'], k: 1, sk: 'words',
        why: 'Көрікті жерлерді аралау — sightseeing.', ev: 'sightseeing — visiting famous places as a tourist.' }
    ]
  },

  /* ---------- 10: Present Perfect vs Past Simple · Sport ---------- */
  {
    id: 'a10r', type: 'interview', lv: 'B1', title: 'Meet a young chess champion',
    body: [
      'Q: When did you start playing chess? A: My grandfather taught me when I was five. I played my first tournament a year later and lost every game!',
      'Q: What has been your biggest success so far? A: Last year I won the national under-16 championship. That was an amazing day.',
      'Q: How do you train? A: I study openings for about two hours every day, and I play online in the evenings. I have also started running, because long games need a lot of energy.',
      'Q: What is your dream? A: I want to become a grandmaster. Only a few women in our country have done it, so it is a big challenge.'
    ],
    words: [['tournament', 'турнир'], ['championship', 'чемпионат'], ['opening', 'дебют (шахмат)'], ['challenge', 'сынақ, қиын міндет']],
    qs: [
      { q: 'How old was she at her first tournament?', c: ['Five', 'Six', 'Seven', 'Sixteen'], k: 1, sk: 'detail',
        why: 'Бес жасында үйренді, бір жылдан кейін (a year later) турнирге қатысты — алты жас.', ev: 'I played my first tournament a year later' },
      { q: 'She won some games at her first tournament.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Барлық ойынды ұтылды (lost every game). False.', ev: 'lost every game' },
      { q: 'Why has she started running?', c: ['Her coach told her to.', 'Chess games can be tiring.', 'She wants to win a race.', 'She doesn\'t like studying openings.'], k: 1, sk: 'detail',
        why: 'Ұзақ ойындар көп энергия талап етеді — яғни шаршатады.', ev: 'long games need a lot of energy' },
      { q: 'What does she suggest about becoming a grandmaster?', c: ['It is easy for women.', 'Very few women in her country have achieved it.', 'Her grandfather was a grandmaster.', 'She has already become one.'], k: 1, sk: 'infer',
        why: '«Only a few women… have done it» — өте аз әйел жеткен.', ev: 'Only a few women in our country have done it' }
    ]
  },
  {
    id: 'a10g', type: 'rule', title: 'Present Perfect vs Past Simple',
    body: [
      'Past Simple: finished time is stated or clear: yesterday, last year, in 2015, when I was five.',
      'Present Perfect: no finished time; the period continues to now: so far, ever, never, this year, today.',
      'Questions with When…? use Past Simple: When did you arrive? (NOT When have you arrived?)',
      'for + a period (for two years); since + a starting point (since 2020). I have known her since 2020.'
    ],
    words: [['period', 'кезең'], ['starting point', 'басталу нүктесі']],
    qs: [
      { q: 'I ___ my grandparents last weekend.', c: ['have visited', 'visited', 'visit', 'has visited'], k: 1, sk: 'grammar',
        why: '«last weekend» — аяқталған уақыт, Past Simple.', ev: 'Past Simple: finished time is stated or clear' },
      { q: 'When ___ you ___ your phone?', c: ['have / lost', 'did / lose', 'did / lost', 'do / lose'], k: 1, sk: 'grammar',
        why: 'When сұрағы — Past Simple: did + lose.', ev: 'Questions with When…? use Past Simple' },
      { q: 'We have lived in this flat ___ 2019.', c: ['for', 'since', 'from', 'ago'], k: 1, sk: 'grammar',
        why: '2019 — басталу нүктесі: since.', ev: 'since + a starting point' },
      { q: 'She ___ three books this year.', c: ['has read', 'read yesterday', 'reads', 'was reading'], k: 0, sk: 'grammar',
        why: '«this year» әлі аяқталмаған — Present Perfect.', ev: 'Present Perfect: no finished time; the period continues to now' }
    ]
  },
  {
    id: 'a10v', type: 'wordbank', title: 'Sport',
    body: [
      'win (a match / a medal) — to be the best; beat (a team / a person) — to win against them.',
      'score a goal — to get a point in football.',
      'coach — a person who trains a sports team or player.',
      'opponent — the person or team you play against.',
      'tournament — a competition with many games.',
      'draw — a game where both sides have the same score.',
      'train — to practise a sport to get better.'
    ],
    words: [['score', 'гол соғу, ұпай алу'], ['opponent', 'қарсылас'], ['draw', 'тең ойын']],
    qs: [
      { q: 'Kazakhstan ___ Poland 2–1 last night.', c: ['won', 'beat', 'scored', 'drew'], k: 1, sk: 'words',
        why: 'Командаға қарсы жеңу — beat (a team).', ev: 'beat (a team / a person) — to win against them' },
      { q: 'The match ended in a ___ : 1–1.', c: ['win', 'draw', 'goal', 'beat'], k: 1, sk: 'words',
        why: 'Тең есеп — draw.', ev: 'draw — a game where both sides have the same score.' },
      { q: 'Our ___ makes us run ten kilometres every Saturday.', c: ['opponent', 'coach', 'referee', 'fan'], k: 1, sk: 'words',
        why: 'Жаттықтырушы — coach.', ev: 'coach — a person who trains a sports team or player.' },
      { q: 'Messi ___ two goals in the final.', c: ['won', 'scored', 'beat', 'trained'], k: 1, sk: 'words',
        why: 'score a goal — гол соғу.', ev: 'score a goal — to get a point in football.' }
    ]
  },

  /* ---------- 11: 1-мини-тест (қайталау 2–10) ---------- */
  {
    id: 'a11r', type: 'notice', lv: 'A2+', title: 'Winter sports week',
    body: [
      'From 25 to 29 January our school is holding its first Winter Sports Week. Every afternoon there will be activities on the school field and at the city ice rink.',
      'On Monday and Tuesday there will be ice skating. Skates can be borrowed free of charge, but students must bring their own helmets.',
      'On Wednesday the field will be used for a snowman competition. Teams of four will have one hour. The most creative snowman wins a prize.',
      'On Thursday and Friday there will be cross-country skiing for students in grades 8–10 only. If the temperature is below −20°C, activities will be moved indoors.'
    ],
    words: [['hold', 'өткізу'], ['free of charge', 'тегін'], ['creative', 'шығармашыл'], ['indoors', 'ғимарат ішінде']],
    qs: [
      { q: 'What must students bring for ice skating?', c: ['Skates', 'A helmet', 'Money', 'Warm gloves'], k: 1, sk: 'detail',
        why: 'Коньки тегін беріледі, бірақ дулығаны өздері әкелуі керек.', ev: 'students must bring their own helmets' },
      { q: 'A seventh-grade student can take part in skiing.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Шаңғы тек 8–10-сыныптарға. False.', ev: 'for students in grades 8–10 only' },
      { q: 'The winning snowman team will get a medal.', c: ['True', 'False', 'Not Given'], k: 2, sk: 'tfng',
        why: '«a prize» деп қана айтылған, медаль ба белгісіз. Not Given.', ev: 'The most creative snowman wins a prize.' },
      { q: 'What will happen if it is extremely cold?', c: ['The week will be cancelled.', 'The activities will take place inside.', 'Only skiing will continue.', 'Students will go home early.'], k: 1, sk: 'detail',
        why: '−20°C-тан төмен болса, іс-шаралар ғимарат ішіне көшіріледі.', ev: 'activities will be moved indoors' }
    ]
  },
  {
    id: 'a11g', type: 'rule', title: 'Review: tenses and forms',
    body: [
      'Present Simple — habits: She walks to school every day.',
      'Present Continuous — now: She is walking to school right now.',
      'Past Simple — finished past: She walked to school yesterday.',
      'Past Continuous — in progress in the past: She was walking when it started to snow.',
      'Present Perfect — experience / result: She has walked there many times.',
      'Comparatives — two things: A is bigger than B.'
    ],
    words: [['review', 'қайталау']],
    qs: [
      { q: 'Water ___ at 0°C.', c: ['freezes', 'is freezing', 'froze', 'has frozen'], k: 0, sk: 'grammar',
        why: 'Ғылыми факт — Present Simple.', ev: 'Present Simple — habits: She walks to school every day.' },
      { q: 'They ___ football when the rain started.', c: ['played', 'were playing', 'have played', 'play'], k: 1, sk: 'grammar',
        why: 'Ұзақ әрекетті жаңбыр бөлді — Past Continuous.', ev: 'Past Continuous — in progress in the past' },
      { q: 'I ___ this film three times!', c: ['saw yesterday', 'have seen', 'am seeing', 'was seeing'], k: 1, sk: 'grammar',
        why: 'Тәжірибе, уақытсыз — Present Perfect.', ev: 'Present Perfect — experience / result' },
      { q: 'A train is ___ than a bus.', c: ['fast', 'faster', 'the fastest', 'more fast'], k: 1, sk: 'grammar',
        why: 'Екі нәрсені салыстыру: faster than.', ev: 'Comparatives — two things: A is bigger than B.' }
    ]
  },
  {
    id: 'a11v', type: 'wordbank', title: 'Review: vocabulary',
    body: [
      'catch the bus · do homework · take notes · make a mistake',
      'heavy rain · strong wind · traffic jam · junk food',
      'get on well with · take after · look like',
      'win a match · beat a team · score a goal',
      'book a hotel · pass an exam · celebrate a holiday'
    ],
    words: [['collocation', 'тұрақты тіркес']],
    qs: [
      { q: 'I always ___ notes in history lessons.', c: ['make', 'do', 'take', 'have'], k: 2, sk: 'words',
        why: 'take notes.', ev: 'catch the bus · do homework · take notes · make a mistake' },
      { q: 'We got stuck in a ___ on the way to the airport.', c: ['traffic jam', 'heavy rain', 'junk food', 'strong wind'], k: 0, sk: 'words',
        why: 'Жолда тұрып қалу — traffic jam.', ev: 'heavy rain · strong wind · traffic jam · junk food' },
      { q: 'Kairat ___ his dad — they are both very kind.', c: ['takes after', 'looks after', 'gets on', 'looks like'], k: 0, sk: 'words',
        why: 'Мінезі ұқсас — takes after.', ev: 'get on well with · take after · look like' },
      { q: 'Have you ___ a hotel for the trip yet?', c: ['booked', 'passed', 'beaten', 'celebrated'], k: 0, sk: 'words',
        why: 'book a hotel.', ev: 'book a hotel · pass an exam · celebrate a holiday' }
    ]
  },

  /* ---------- 12: Future forms · Technology ---------- */
  {
    id: 'a12r', type: 'article', lv: 'B1', title: 'Will robots be our teachers?',
    body: [
      'Some people believe that by 2040 robots will teach in many classrooms. Several schools in South Korea and Japan are already testing small robots that help children practise English pronunciation.',
      'Supporters say robots never get tired, they can repeat the same explanation a hundred times, and they can give every student personal attention.',
      'However, many teachers are not worried about losing their jobs. "A robot can check grammar," says Ms Lee, an English teacher in Seoul, "but it cannot notice that a child is sad or help two students stop arguing."',
      'Most experts agree that the future classroom will probably have both: technology for practice and human teachers for everything else.'
    ],
    words: [['pronunciation', 'айтылым'], ['supporter', 'жақтаушы'], ['personal attention', 'жеке назар'], ['argue', 'дауласу']],
    qs: [
      { q: 'What are the robots in Korea and Japan used for now?', c: ['Teaching maths', 'Helping with English pronunciation', 'Replacing teachers completely', 'Checking homework'], k: 1, sk: 'detail',
        why: 'Олар балаларға ағылшын айтылымын жаттықтыруға көмектеседі.', ev: 'help children practise English pronunciation' },
      { q: 'Ms Lee thinks robots will take teachers\' jobs.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Мұғалімдер алаңдамайды, Ли ханым роботтың адами қасиеттері жоқ дейді. False.', ev: 'many teachers are not worried about losing their jobs' },
      { q: 'According to Ms Lee, a robot cannot…', c: ['check grammar', 'understand students\' feelings', 'repeat explanations', 'work for a long time'], k: 1, sk: 'infer',
        why: 'Баланың қайғылы екенін байқай алмайды — яғни сезімін түсінбейді.', ev: 'it cannot notice that a child is sad' },
      { q: 'What do most experts expect?', c: ['Only robots will teach.', 'Robots will disappear from schools.', 'Robots and teachers will work together.', 'Teachers will learn from robots.'], k: 2, sk: 'main',
        why: 'Болашақ сыныпта екеуі де болады: технология және адам-мұғалім.', ev: 'the future classroom will probably have both' }
    ]
  },
  {
    id: 'a12g', type: 'rule', title: 'Future forms',
    body: [
      'be going to + verb: plans and intentions decided before. I\'m going to study medicine.',
      'be going to: predictions based on what we can see now. Look at those clouds — it\'s going to rain.',
      'will + verb: decisions made at the moment of speaking. "The phone\'s ringing." — "I\'ll answer it."',
      'will: predictions based on opinion (I think…, probably). I think robots will teach in schools.',
      'Present Continuous: fixed arrangements with a time and place. I\'m meeting Dana at 5 tomorrow.'
    ],
    words: [['intention', 'ниет'], ['arrangement', 'келісілген кездесу'], ['prediction', 'болжам']],
    qs: [
      { q: '"I\'m thirsty." — "Wait, I ___ you some water."', c: ['am going to get', 'will get', 'get', 'am getting'], k: 1, sk: 'grammar',
        why: 'Сөйлеу сәтінде қабылданған шешім — will.', ev: 'will + verb: decisions made at the moment of speaking' },
      { q: 'Be careful! You ___ fall!', c: ['will', 'are going to', 'are', 'going'], k: 1, sk: 'grammar',
        why: 'Көріп тұрған белгіге негізделген болжам — going to.', ev: 'be going to: predictions based on what we can see now' },
      { q: 'We ___ our cousins on Saturday. We\'ve already bought the tickets.', c: ['visit', 'will visit maybe', 'are visiting', 'visited'], k: 2, sk: 'grammar',
        why: 'Нақты келісілген жоспар — Present Continuous.', ev: 'Present Continuous: fixed arrangements' },
      { q: 'I think people ___ on Mars one day.', c: ['will live', 'are living', 'live', 'are going live'], k: 0, sk: 'grammar',
        why: '«I think» — пікірге негізделген болжам: will.', ev: 'will: predictions based on opinion' }
    ]
  },
  {
    id: 'a12v', type: 'wordbank', title: 'Technology',
    body: [
      'device — a piece of equipment like a phone or tablet.',
      'download — to copy files from the internet to your device.',
      'charge — to put electricity into a battery.',
      'password — a secret word that lets you use an account.',
      'app — a program you use on a phone or tablet.',
      'screen time — the time you spend looking at screens.',
      'artificial intelligence (AI) — computer systems that can do tasks that need human intelligence.'
    ],
    words: [['charge', 'зарядтау'], ['password', 'құпиясөз'], ['screen time', 'экран алдындағы уақыт'], ['artificial intelligence', 'жасанды интеллект']],
    qs: [
      { q: 'My phone is dead. I need to ___ it.', c: ['download', 'charge', 'install', 'delete'], k: 1, sk: 'words',
        why: 'Батарея отырды — charge.', ev: 'charge — to put electricity into a battery.' },
      { q: 'Never share your ___ with anyone.', c: ['app', 'password', 'screen', 'device'], k: 1, sk: 'words',
        why: 'Құпия сөз — password.', ev: 'password — a secret word that lets you use an account.' },
      { q: 'Doctors say children should limit their ___ to two hours a day.', c: ['screen time', 'downloads', 'devices', 'apps'], k: 0, sk: 'words',
        why: 'Экран алдындағы уақыт — screen time.', ev: 'screen time — the time you spend looking at screens.' },
      { q: 'You can ___ this English dictionary for free.', c: ['charge', 'download', 'password', 'screen'], k: 1, sk: 'words',
        why: 'Интернеттен жүктеу — download.', ev: 'download — to copy files from the internet to your device.' }
    ]
  },

  /* ---------- 13: Modals: can, must, have to · Health ---------- */
  {
    id: 'a13r', type: 'article', lv: 'B1', title: 'Why teenagers need more sleep',
    body: [
      'Teenagers need between eight and ten hours of sleep a night, but surveys show that most of them get less than seven. Why?',
      'Part of the answer is biology. During puberty, the body starts producing the sleep hormone melatonin about two hours later than in childhood. This means that many teenagers simply cannot fall asleep before eleven, even if they go to bed early.',
      'Phones make the problem worse. The blue light from screens tells the brain that it is still daytime.',
      'Lack of sleep can affect memory, mood and even sports performance. Doctors suggest that teenagers should stop using screens an hour before bed and get up at the same time every day — even at weekends.'
    ],
    words: [['survey', 'сауалнама'], ['puberty', 'жыныстық жетілу кезеңі'], ['hormone', 'гормон'], ['lack of', 'жетіспеушілік'], ['mood', 'көңіл-күй']],
    qs: [
      { q: 'How much sleep do most teenagers actually get?', c: ['Eight to ten hours', 'Less than seven hours', 'Exactly seven hours', 'More than ten hours'], k: 1, sk: 'detail',
        why: 'Көпшілігі жетіден аз ұйықтайды.', ev: 'most of them get less than seven' },
      { q: 'Why do many teenagers fall asleep late?', c: ['They are lazy.', 'Their body produces melatonin later.', 'They drink too much coffee.', 'Their parents let them.'], k: 1, sk: 'detail',
        why: 'Мелатонин балалық шаққа қарағанда шамамен екі сағат кешірек бөлінеді.', ev: 'the body starts producing the sleep hormone melatonin about two hours later' },
      { q: 'Blue light helps the brain to relax.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Керісінше, миға әлі күндіз деп «айтады». False.', ev: 'The blue light from screens tells the brain that it is still daytime.' },
      { q: 'Doctors advise teenagers to sleep longer at weekends.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Дәрігерлер демалыста да бір уақытта тұруды ұсынады. False.', ev: 'get up at the same time every day — even at weekends' }
    ]
  },
  {
    id: 'a13g', type: 'rule', title: 'can / could / must / have to',
    body: [
      'can / can\'t: ability or permission now. I can swim. You can\'t park here.',
      'could / couldn\'t: ability in the past. She could read when she was four.',
      'must: strong obligation, often from the speaker. I must call Mum tonight.',
      'have to / has to: obligation from rules or other people. We have to wear a uniform.',
      'mustn\'t = it is not allowed. don\'t have to = it is not necessary.'
    ],
    words: [['ability', 'қабілет'], ['permission', 'рұқсат'], ['obligation', 'міндет']],
    qs: [
      { q: 'You ___ use your phone during the exam. It\'s against the rules.', c: ['don\'t have to', 'mustn\'t', 'can', 'could'], k: 1, sk: 'grammar',
        why: 'Ережеге қайшы — тыйым: mustn\'t.', ev: 'mustn\'t = it is not allowed.' },
      { q: 'When I was six I ___ ride a bike.', c: ['can', 'could', 'must', 'have to'], k: 1, sk: 'grammar',
        why: 'Өткендегі қабілет — could.', ev: 'could / couldn\'t: ability in the past.' },
      { q: 'My brother ___ get up at 5 because he works in a bakery.', c: ['has to', 'have to', 'must to', 'can'], k: 0, sk: 'grammar',
        why: 'Жұмыстан туған міндет, he → has to.', ev: 'have to / has to: obligation from rules or other people.' },
      { q: 'You ___ bring food — we\'ll have lunch at the café.', c: ['mustn\'t', 'don\'t have to', 'can\'t', 'couldn\'t'], k: 1, sk: 'grammar',
        why: 'Қажет емес — don\'t have to.', ev: 'don\'t have to = it is not necessary.' }
    ]
  },
  {
    id: 'a13v', type: 'wordbank', title: 'Health & body',
    body: [
      'have a headache / a sore throat / a temperature — common illnesses.',
      'catch a cold — to become ill with a cold.',
      'prescription — a doctor\'s written order for medicine.',
      'recover — to become healthy again after an illness.',
      'injury — damage to the body, for example in sport.',
      'symptom — a sign of illness.',
      'stay in shape — to keep your body fit.'
    ],
    words: [['sore throat', 'тамақ ауруы'], ['recover', 'сауығу'], ['injury', 'жарақат'], ['symptom', 'белгі (аурудың)']],
    qs: [
      { q: 'I ___ a cold because I went out without a hat.', c: ['caught', 'took', 'got up', 'made'], k: 0, sk: 'words',
        why: 'catch a cold → caught.', ev: 'catch a cold — to become ill with a cold.' },
      { q: 'It took him three weeks to ___ from the flu.', c: ['injure', 'recover', 'catch', 'prescribe'], k: 1, sk: 'words',
        why: 'Сауығу — recover.', ev: 'recover — to become healthy again after an illness.' },
      { q: 'A high temperature and a cough are ___ of flu.', c: ['injuries', 'symptoms', 'prescriptions', 'shapes'], k: 1, sk: 'words',
        why: 'Ауру белгілері — symptoms.', ev: 'symptom — a sign of illness.' },
      { q: 'He missed the season because of a knee ___ .', c: ['injury', 'symptom', 'temperature', 'recovery'], k: 0, sk: 'words',
        why: 'Спорттағы жарақат — injury.', ev: 'injury — damage to the body, for example in sport.' }
    ]
  },

  /* ---------- 14: should / might · Environment ---------- */
  {
    id: 'a14r', type: 'report', lv: 'B1', title: 'The return of the Aral Sea',
    body: [
      'In the 1960s the Aral Sea was the fourth largest lake in the world. Then large amounts of water from the rivers that fed it were taken for cotton farming. By the 2000s the sea had lost most of its water and split into several parts.',
      'In 2005 Kazakhstan built the Kokaral Dam to save the northern part, now called the Small Aral. The results were better than expected: the water level rose by several metres in just a few years.',
      'Fish have returned, and fishing has become an important source of income again for local villages. Some families who left in the 1990s have even come back.',
      'However, the southern part, the Large Aral, has continued to shrink. Scientists say it might never recover completely.'
    ],
    words: [['amount', 'мөлшер'], ['split', 'бөлінді'], ['dam', 'бөгет'], ['source of income', 'табыс көзі'], ['shrink', 'кішірею']],
    qs: [
      { q: 'Why did the Aral Sea lose its water?', c: ['Climate change only', 'River water was used for farming.', 'An earthquake', 'A dam blocked the rivers in 2005.'], k: 1, sk: 'detail',
        why: 'Өзен сулары мақта шаруашылығына алынды.', ev: 'large amounts of water from the rivers that fed it were taken for cotton farming' },
      { q: 'The Kokaral Dam was built to protect the northern part.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: '«to save the northern part» = protect. True.', ev: 'built the Kokaral Dam to save the northern part' },
      { q: 'The phrase "better than expected" suggests that…', c: ['nobody believed the dam would be built', 'the results surprised people in a positive way', 'the dam was very expensive', 'the water level fell'], k: 1, sk: 'infer',
        why: 'Нәтиже күткеннен жақсы — адамдарды жағымды таңғалдырды.', ev: 'The results were better than expected' },
      { q: 'The Large Aral is now growing again.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Оңтүстік бөлігі кішірейіп жатыр (continued to shrink). False.', ev: 'the southern part, the Large Aral, has continued to shrink' }
    ]
  },
  {
    id: 'a14g', type: 'rule', title: 'should / might / may',
    body: [
      'should / shouldn\'t + verb: advice or opinion. You should drink more water.',
      'might / may + verb: something is possible (about 50%). It might rain later.',
      'might not / may not: maybe not. She may not come today.',
      'Modals have no -s and no "to": He should go (NOT He shoulds go / He should to go).'
    ],
    words: [['advice', 'кеңес'], ['possible', 'мүмкін']],
    qs: [
      { q: 'You look tired. You ___ go to bed earlier.', c: ['should', 'might', 'mustn\'t', 'should to'], k: 0, sk: 'grammar',
        why: 'Кеңес — should.', ev: 'should / shouldn\'t + verb: advice or opinion.' },
      { q: 'Take an umbrella. It ___ rain this afternoon.', c: ['should to', 'might', 'mights', 'must to'], k: 1, sk: 'grammar',
        why: 'Мүмкіндік — might.', ev: 'might / may + verb: something is possible' },
      { q: 'He ___ more vegetables.', c: ['should eats', 'should eat', 'should to eat', 'shoulds eat'], k: 1, sk: 'grammar',
        why: 'Модальдан кейін етістіктің бастапқы түрі, -s жоқ.', ev: 'Modals have no -s and no "to"' },
      { q: 'I\'m not sure, but we ___ not have time to visit the museum.', c: ['should', 'may', 'must', 'can'], k: 1, sk: 'grammar',
        why: 'Сенімсіздік — may not.', ev: 'might not / may not: maybe not.' }
    ]
  },
  {
    id: 'a14v', type: 'wordbank', title: 'Environment',
    body: [
      'pollution — harmful substances in air, water or land.',
      'recycle — to use materials again: paper, glass, plastic.',
      'endangered — an animal or plant that may soon disappear.',
      'climate change — long-term changes in the Earth\'s temperature and weather.',
      'renewable energy — energy from the sun, wind or water that does not run out.',
      'waste — rubbish; things people throw away.',
      'protect — to keep safe from harm.'
    ],
    words: [['recycle', 'қайта өңдеу'], ['endangered', 'жойылу қаупі бар'], ['renewable', 'жаңартылатын'], ['waste', 'қалдық']],
    qs: [
      { q: 'The snow leopard is an ___ animal; there are very few left.', c: ['endangered', 'renewable', 'recycled', 'polluted'], k: 0, sk: 'words',
        why: 'Жойылу қаупі бар — endangered.', ev: 'endangered — an animal or plant that may soon disappear.' },
      { q: 'Please put plastic bottles in the blue bin so we can ___ them.', c: ['protect', 'recycle', 'pollute', 'waste'], k: 1, sk: 'words',
        why: 'Қайта өңдеу — recycle.', ev: 'recycle — to use materials again: paper, glass, plastic.' },
      { q: 'Solar and wind power are types of ___ .', c: ['pollution', 'renewable energy', 'climate change', 'waste'], k: 1, sk: 'words',
        why: 'Күн мен жел энергиясы — renewable energy.', ev: 'renewable energy — energy from the sun, wind or water that does not run out.' },
      { q: 'National parks help to ___ wild animals.', c: ['recycle', 'protect', 'waste', 'endanger'], k: 1, sk: 'words',
        why: 'Қорғау — protect.', ev: 'protect — to keep safe from harm.' }
    ]
  },

  /* ---------- 15: Articles · Animals & nature ---------- */
  {
    id: 'a15r', type: 'article', lv: 'B1', title: 'The clever crow',
    body: [
      'Crows are some of the most intelligent birds on Earth. Scientists have discovered that they can solve problems that are difficult even for young children.',
      'In one famous experiment, a crow saw a piece of meat floating in a narrow tube of water. The water was too low for its beak to reach. The bird dropped stones into the tube until the water rose and it could take the food.',
      'Crows can also recognise human faces. In a study in the USA, researchers wearing a certain mask caught some crows and then let them go. Years later, crows in the area still shouted angrily at anyone wearing that mask — even birds that had never been caught.',
      'This suggests that crows can pass information to each other.'
    ],
    words: [['solve', 'шешу'], ['narrow', 'тар'], ['beak', 'тұмсық'], ['recognise', 'тану'], ['pass information', 'ақпарат жеткізу']],
    qs: [
      { q: 'Why did the crow drop stones into the tube?', c: ['To break the tube', 'To make the water level higher', 'To play a game', 'To clean the water'], k: 1, sk: 'detail',
        why: 'Тас салып, судың деңгейін көтерді — тамаққа жету үшін.', ev: 'dropped stones into the tube until the water rose' },
      { q: 'Young children solved the tube problem faster than the crow.', c: ['True', 'False', 'Not Given'], k: 2, sk: 'tfng',
        why: 'Балалар мен құзғынның жылдамдығы салыстырылмаған. Not Given.', ev: 'difficult even for young children' },
      { q: 'Only the crows that were caught reacted to the mask.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Ешқашан ұсталмаған құстар да айқайлады. False.', ev: 'even birds that had never been caught' },
      { q: 'What does the last sentence suggest?', c: ['Crows are dangerous.', 'Crows may communicate with each other.', 'Masks frighten all birds.', 'Scientists should stop the study.'], k: 1, sk: 'infer',
        why: 'Құзғындар ақпаратты бір-біріне жеткізе алады.', ev: 'crows can pass information to each other' }
    ]
  },
  {
    id: 'a15g', type: 'rule', title: 'Articles: a / an / the / no article',
    body: [
      'a / an: one thing, mentioned for the first time. I saw a crow. an + vowel sound: an apple, an hour.',
      'the: something already mentioned or known to both speakers. The crow was very clever.',
      'the: unique things: the sun, the moon, the Earth, the internet.',
      'No article: general plural or uncountable nouns. Cats like milk. Information is important.',
      'Jobs take a / an: She is a doctor. He is an engineer.'
    ],
    words: [['vowel sound', 'дауысты дыбыс'], ['unique', 'жалғыз, бірегей']],
    qs: [
      { q: 'My mother is ___ engineer.', c: ['a', 'an', 'the', '—'], k: 1, sk: 'grammar',
        why: 'Мамандық + дауыстыдан басталады: an engineer.', ev: 'He is an engineer.' },
      { q: '___ moon goes around the Earth.', c: ['A', 'An', 'The', '—'], k: 2, sk: 'grammar',
        why: 'Жалғыз нәрсе — the moon.', ev: 'the: unique things: the sun, the moon, the Earth' },
      { q: 'I love ___ dogs. They\'re so friendly.', c: ['a', 'the', '—', 'an'], k: 2, sk: 'grammar',
        why: 'Жалпы көпше — артикль жоқ.', ev: 'No article: general plural or uncountable nouns.' },
      { q: 'We bought a new sofa. ___ sofa is blue.', c: ['A', 'The', '—', 'An'], k: 1, sk: 'grammar',
        why: 'Бұрын аталды — the.', ev: 'the: something already mentioned' }
    ]
  },
  {
    id: 'a15v', type: 'wordbank', title: 'Animals & nature',
    body: [
      'habitat — the natural home of an animal or plant.',
      'species — a group of animals or plants of the same type.',
      'wildlife — animals and plants living in natural conditions.',
      'predator — an animal that kills and eats other animals.',
      'prey — an animal that is hunted by another animal.',
      'migrate — to move to another place at a certain time of year.',
      'extinct — no longer existing.'
    ],
    words: [['habitat', 'мекендейтін орта'], ['species', 'түр'], ['predator / prey', 'жыртқыш / жем'], ['extinct', 'жойылып кеткен']],
    qs: [
      { q: 'Dinosaurs became ___ about 66 million years ago.', c: ['endangered', 'extinct', 'wild', 'migrated'], k: 1, sk: 'words',
        why: 'Мүлде жойылған — extinct.', ev: 'extinct — no longer existing.' },
      { q: 'Many birds ___ south in autumn.', c: ['migrate', 'hunt', 'protect', 'extinct'], k: 0, sk: 'words',
        why: 'Маусымдық көшу — migrate.', ev: 'migrate — to move to another place at a certain time of year.' },
      { q: 'The wolf is a ___ ; rabbits are its prey.', c: ['habitat', 'predator', 'species', 'wildlife'], k: 1, sk: 'words',
        why: 'Басқаларды аулайтын — predator.', ev: 'predator — an animal that kills and eats other animals.' },
      { q: 'Cutting down forests destroys the ___ of many animals.', c: ['species', 'prey', 'habitat', 'migration'], k: 2, sk: 'words',
        why: 'Мекен ету ортасы — habitat.', ev: 'habitat — the natural home of an animal or plant.' }
    ]
  },

  /* ---------- 16: Prepositions · Home & housing ---------- */
  {
    id: 'a16r', type: 'article', lv: 'B1', title: 'Living in a tiny house',
    body: [
      'A. Across the world, more young people are choosing to live in "tiny houses" — homes smaller than 40 square metres. Some are built on wheels, so owners can move them from place to place.',
      'B. The main reason is money. In many cities, rent and house prices have risen much faster than salaries. A tiny house can cost less than a car.',
      'C. Owners also say that living with fewer things makes them happier. "I used to spend my weekends shopping," says Aigerim, 26. "Now I spend them hiking."',
      'D. But tiny houses are not for everyone. There is little space for guests, and in some countries it is difficult to get permission to park a house on land.'
    ],
    words: [['square metre', 'шаршы метр'], ['rent', 'жалдау ақысы'], ['salary', 'жалақы'], ['permission', 'рұқсат']],
    qs: [
      { q: 'Which paragraph talks about the disadvantages of tiny houses?', c: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'], k: 3, sk: 'main',
        why: 'D абзацы: «not for everyone» — кемшіліктер: орын аз, рұқсат алу қиын.', ev: 'But tiny houses are not for everyone.' },
      { q: 'Which is the best heading for paragraph B?', c: ['A cheaper way to live', 'Houses on wheels', 'Happiness without shopping', 'Problems with land'], k: 0, sk: 'main',
        why: 'B абзацы — ақша: шағын үй көліктен де арзан.', ev: 'The main reason is money.' },
      { q: 'All tiny houses can be moved.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: '«Some are built on wheels» — тек кейбіреуі. False.', ev: 'Some are built on wheels' },
      { q: 'What has changed in Aigerim\'s life?', c: ['She earns more money.', 'She spends free time outdoors instead of shopping.', 'She has more guests.', 'She moved to a big city.'], k: 1, sk: 'detail',
        why: 'Бұрын демалысын дүкенде өткізетін, қазір тауда серуендейді.', ev: 'Now I spend them hiking.' }
    ]
  },
  {
    id: 'a16g', type: 'rule', title: 'Prepositions of time & place',
    body: [
      'at + clock times and points: at 7 o\'clock, at night, at the weekend.',
      'on + days and dates: on Monday, on 5 March, on my birthday.',
      'in + months, years, seasons, parts of the day: in July, in 2027, in winter, in the morning.',
      'Place: at (a point: at home, at school), on (a surface: on the wall, on the table), in (inside: in the box, in Almaty).',
      'Other place prepositions: next to, between, opposite, behind, in front of, under.'
    ],
    words: [['surface', 'бет, үсті'], ['opposite', 'қарсы бетте']],
    qs: [
      { q: 'My birthday is ___ 14 May.', c: ['in', 'on', 'at', 'by'], k: 1, sk: 'grammar',
        why: 'Нақты күн — on.', ev: 'on + days and dates' },
      { q: 'I usually read ___ night.', c: ['in', 'on', 'at', 'during the'], k: 2, sk: 'grammar',
        why: 'at night — тұрақты тіркес.', ev: 'at 7 o\'clock, at night, at the weekend' },
      { q: 'There\'s a picture ___ the wall.', c: ['in', 'on', 'at', 'under'], k: 1, sk: 'grammar',
        why: 'Беттің үстінде — on.', ev: 'on (a surface: on the wall, on the table)' },
      { q: 'The pharmacy is ___ the bank and the café.', c: ['between', 'opposite of', 'next', 'in front'], k: 0, sk: 'grammar',
        why: 'Екі нәрсенің арасы — between.', ev: 'next to, between, opposite' }
    ]
  },
  {
    id: 'a16v', type: 'wordbank', title: 'Home & housing',
    body: [
      'flat (UK) / apartment (US) — a home on one floor of a building.',
      'rent — money you pay to live in a place you don\'t own.',
      'landlord — a person who owns a home and rents it to others.',
      'neighbour — a person who lives next to you.',
      'move house — to go to live in a different home.',
      'furniture — tables, chairs, beds, sofas.',
      'cosy — warm and comfortable.'
    ],
    words: [['landlord', 'үй иесі'], ['move house', 'көшу'], ['furniture', 'жиһаз'], ['cosy', 'жайлы']],
    qs: [
      { q: 'We ___ last month, so I have a new address.', c: ['moved house', 'rented', 'furnished', 'neighboured'], k: 0, sk: 'words',
        why: 'Басқа үйге көшу — move house.', ev: 'move house — to go to live in a different home.' },
      { q: 'Our ___ lives in another city, so we send him the rent online.', c: ['neighbour', 'landlord', 'flatmate', 'guest'], k: 1, sk: 'words',
        why: 'Үй иесі — landlord.', ev: 'landlord — a person who owns a home and rents it to others.' },
      { q: 'The room was small but ___ , with soft lights and a warm carpet.', c: ['cosy', 'crowded', 'empty', 'noisy'], k: 0, sk: 'words',
        why: 'Жылы, жайлы — cosy.', ev: 'cosy — warm and comfortable.' },
      { q: 'We need new ___ : a table, four chairs and a bed.', c: ['furnitures', 'furniture', 'a furniture', 'furnishes'], k: 1, sk: 'words',
        why: 'furniture — саналмайтын, -s жоқ.', ev: 'furniture — tables, chairs, beds, sofas.' }
    ]
  }
);
