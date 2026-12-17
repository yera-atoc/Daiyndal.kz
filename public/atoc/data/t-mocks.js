/* AtoC · Pre-IELTS — ай сайынғы сынақтар. Әр сынақ: Reading 8 + Grammar 6 + Vocabulary 6 = 20 сұрақ. */
window.DE_MOCKS = window.DE_MOCKS || [];
window.DE_MOCKS.push(
  { id: '1', title: '1-сынақ · диагностика', texts: ['m1r', 'm1g', 'm1v'] },
  { id: '2', title: '2-сынақ · қаңтар', texts: ['m2r', 'm2g', 'm2v'] }
);
(window.DE_T = window.DE_T || []).push(
  /* ===================== 1-сынақ: диагностика ===================== */
  {
    id: 'm1r', type: 'article', lv: 'A2+', title: 'The boy who planted a forest',
    body: [
      'In 1979, a sixteen-year-old boy called Jadav Payeng saw hundreds of dead snakes on a sandy island in the Brahmaputra River in India. There were no trees, so the animals had no shade from the hot sun.',
      'Jadav decided to do something. He started planting bamboo on the island, and every day he carried water to the young plants. Later he planted other kinds of trees too.',
      'Today the forest covers more than 500 hectares — bigger than Central Park in New York. It is home to deer, rhinos, tigers and even elephants, which visit every year.',
      'For many years nobody outside his village knew about Jadav\'s work. Then in 2007 a photographer discovered the forest by chance. Since then Jadav has received many awards, and people call him "the Forest Man of India".',
      'Jadav still lives near the forest with his family. He says he will continue planting trees until his last breath.'
    ],
    words: [['shade', 'көлеңке'], ['bamboo', 'бамбук'], ['cover', 'алып жату'], ['by chance', 'кездейсоқ'], ['award', 'марапат'], ['breath', 'тыныс']],
    qs: [
      { q: 'Why did the snakes die?', c: ['There was no water on the island.', 'There was nowhere to hide from the heat.', 'People killed them.', 'A flood destroyed the island.'], k: 1, sk: 'detail',
        why: 'Ағаш болмағандықтан, жануарларға күннен көлеңке болмады — «no shade from the hot sun».', ev: 'There were no trees, so the animals had no shade from the hot sun.' },
      { q: 'The first plants Jadav grew were bamboo.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: 'Ол бамбуктан бастады, басқа ағаштарды кейін отырғызды (Later). True.', ev: 'He started planting bamboo on the island' },
      { q: 'The forest is larger than Central Park.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng',
        why: '«bigger than Central Park» = larger than. Синоним — True.', ev: 'bigger than Central Park in New York' },
      { q: 'Elephants live in the forest all year round.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Пілдер жыл сайын келіп кетеді (visit every year), тұрақты тұрмайды. False.', ev: 'even elephants, which visit every year' },
      { q: 'How did the world learn about the forest?', c: ['Jadav wrote to a newspaper.', 'A photographer found it accidentally.', 'Scientists studied the island.', 'His village made a film.'], k: 1, sk: 'detail',
        why: '«by chance» = accidentally — фотограф кездейсоқ тапты.', ev: 'a photographer discovered the forest by chance' },
      { q: 'The word "discovered" in paragraph 4 is closest in meaning to…', c: ['found', 'destroyed', 'bought', 'planted'], k: 0, sk: 'vocab',
        why: 'discover — бірінші рет табу, ашу = found.', ev: 'a photographer discovered the forest by chance' },
      { q: 'Jadav has got money from the government for his forest.', c: ['True', 'False', 'Not Given'], k: 2, sk: 'tfng',
        why: 'Мәтінде марапаттар (awards) айтылған, бірақ үкіметтен ақша туралы ештеңе жоқ. Not Given.', ev: 'Jadav has received many awards' },
      { q: 'What is the text mainly about?', c: ['Dangerous animals in India', 'How one person changed a place', 'The history of Central Park', 'Why bamboo grows quickly'], k: 1, sk: 'main',
        why: 'Мәтін бір адамның қу аралды орманға айналдырғаны туралы.', ev: 'Today the forest covers more than 500 hectares' }
    ]
  },
  {
    id: 'm1g', type: 'rule', title: 'Grammar check',
    body: [
      'Present Simple: habits and facts. She works in a bank.',
      'Present Continuous: actions now. They are watching a film.',
      'Past Simple: finished past actions. We visited Astana last year.',
      'Questions: auxiliary before subject. Where do you study?',
      'Comparatives: short adjective + -er (than); long adjective: more + adjective (than).',
      'Plural: child → children, person → people, man → men.'
    ],
    words: [['comparative', 'салыстырмалы шырай'], ['plural', 'көпше түр']],
    qs: [
      { q: 'Erlan ___ football every Sunday.', c: ['play', 'plays', 'is playing', 'played yesterday'], k: 1, sk: 'grammar',
        why: 'every Sunday — әдет; he → plays.', ev: 'Present Simple: habits and facts.' },
      { q: 'Shh! I ___ to the news.', c: ['listen', 'listens', 'am listening', 'listened'], k: 2, sk: 'grammar',
        why: 'Дәл қазір тыңдап отыр — Present Continuous.', ev: 'Present Continuous: actions now.' },
      { q: 'We ___ a great film yesterday.', c: ['see', 'saw', 'seen', 'are seeing'], k: 1, sk: 'grammar',
        why: 'yesterday — Past Simple; see → saw.', ev: 'Past Simple: finished past actions.' },
      { q: '___ does your mother work?', c: ['Where', 'Who', 'What time is', 'Whose'], k: 0, sk: 'grammar',
        why: 'Жұмыс орнын сұрау: Where does your mother work?', ev: 'Where do you study?' },
      { q: 'This book is ___ than that one.', c: ['interesting', 'more interesting', 'interestinger', 'most interesting'], k: 1, sk: 'grammar',
        why: 'Ұзын сын есім: more + adjective + than.', ev: 'long adjective: more + adjective (than)' },
      { q: 'There are thirty ___ in our class.', c: ['childs', 'children', 'childrens', 'child'], k: 1, sk: 'grammar',
        why: 'child-тың көпше түрі — children.', ev: 'child → children' }
    ]
  },
  {
    id: 'm1v', type: 'wordbank', title: 'Vocabulary check',
    body: [
      'get on well with — to have a good relationship with someone.',
      'catch a bus / train — to get on it in time.',
      'do homework / make a mistake — fixed collocations.',
      'pass an exam — to succeed in an exam.',
      'invite — to ask someone to come to an event.',
      'take after — to be similar in character to an older relative.'
    ],
    words: [['collocation', 'тұрақты тіркес']],
    qs: [
      { q: 'I ___ a mistake in the last question.', c: ['did', 'made', 'had', 'took'], k: 1, sk: 'words',
        why: 'make a mistake — тұрақты тіркес.', ev: 'do homework / make a mistake — fixed collocations.' },
      { q: 'If you run, you can still ___ the train.', c: ['catch', 'get up', 'pass', 'take after'], k: 0, sk: 'words',
        why: 'catch a train — пойызға үлгеру.', ev: 'catch a bus / train — to get on it in time.' },
      { q: 'Do you ___ well with your neighbours?', c: ['take', 'get on', 'go on', 'look'], k: 1, sk: 'words',
        why: 'get on well with — тіл табысу.', ev: 'get on well with — to have a good relationship with someone.' },
      { q: 'She is clever and funny — she ___ her father.', c: ['takes after', 'looks for', 'gets on', 'invites'], k: 0, sk: 'words',
        why: 'Мінезі ұқсас — takes after.', ev: 'take after — to be similar in character to an older relative.' },
      { q: 'Did you ___ all your friends to the party?', c: ['celebrate', 'invite', 'decorate', 'pass'], k: 1, sk: 'words',
        why: 'Шақыру — invite.', ev: 'invite — to ask someone to come to an event.' },
      { q: 'Congratulations! You ___ your driving test!', c: ['failed', 'passed', 'revised', 'did'], k: 1, sk: 'words',
        why: 'Құттықтау — демек сәтті тапсырды: passed.', ev: 'pass an exam — to succeed in an exam.' }
    ]
  },

  /* ===================== 2-сынақ: қаңтар ===================== */
  {
    id: 'm2r', type: 'report', lv: 'B1', title: 'Why do we forget our dreams?',
    body: [
      'Most people dream four to six times every night, yet the majority of us remember almost nothing in the morning. Scientists have tried to explain this for many years.',
      'One reason is connected to a chemical in the brain called noradrenaline. It helps us to store new memories. During the stage of sleep when we dream most, the level of this chemical is very low, so the brain cannot easily save what it experiences.',
      'Another reason is how we wake up. People who wake up slowly and stay in bed for a few minutes usually remember more than those who jump out of bed because of a loud alarm.',
      'Some researchers suggest keeping a notebook next to the bed. If you write your dream down immediately, you have a much better chance of remembering it later. Interestingly, people who do this regularly often begin to remember more dreams in general.',
      'However, forgetting dreams is not a problem. Experts believe it may actually be useful: if we remembered every dream, we might confuse dreams with real events.'
    ],
    words: [['majority', 'көпшілігі'], ['store', 'сақтау'], ['stage', 'кезең'], ['immediately', 'бірден'], ['confuse', 'шатастыру']],
    qs: [
      { q: 'How many times do most people dream each night?', c: ['Once or twice', 'Two or three times', 'Four to six times', 'More than ten times'], k: 2, sk: 'detail',
        why: 'Мәтінде тікелей: four to six times.', ev: 'Most people dream four to six times every night' },
      { q: 'Noradrenaline is high when we dream most.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Керісінше, деңгейі өте төмен (very low). False.', ev: 'the level of this chemical is very low' },
      { q: 'Noradrenaline helps the brain to…', c: ['fall asleep', 'save new memories', 'create dreams', 'wake up quickly'], k: 1, sk: 'detail',
        why: '«store new memories» = save new memories.', ev: 'It helps us to store new memories.' },
      { q: 'Using a loud alarm clock is bad for your health.', c: ['True', 'False', 'Not Given'], k: 2, sk: 'tfng',
        why: 'Мәтін тек ояту тәсілі түсті есте сақтауға әсер етеді дейді. Денсаулық туралы айтылмаған — Not Given.', ev: 'those who jump out of bed because of a loud alarm' },
      { q: 'What does the writer suggest to remember dreams?', c: ['Sleeping longer', 'Writing them down at once', 'Taking medicine', 'Going to bed earlier'], k: 1, sk: 'detail',
        why: '«write your dream down immediately» — immediately = at once.', ev: 'If you write your dream down immediately' },
      { q: 'The word "regularly" in paragraph 4 means…', c: ['rarely', 'often and repeatedly', 'quickly', 'only once'], k: 1, sk: 'vocab',
        why: 'regularly — тұрақты түрде, жиі қайталап.', ev: 'people who do this regularly' },
      { q: 'According to experts, forgetting dreams…', c: ['is a sign of illness', 'may help us', 'happens only to adults', 'can be stopped with practice'], k: 1, sk: 'infer',
        why: '«may actually be useful» — пайдалы болуы мүмкін.', ev: 'Experts believe it may actually be useful' },
      { q: 'Which is the best title for paragraph 3?', c: ['The chemistry of sleep', 'The way we wake up matters', 'Keeping a dream diary', 'Dreams and real life'], k: 1, sk: 'main',
        why: '3-абзац оянудың тәсілі туралы: баяу ояну vs ояту сағаты.', ev: 'Another reason is how we wake up.' }
    ]
  },
  {
    id: 'm2g', type: 'rule', title: 'Grammar check',
    body: [
      'Past Continuous: was / were + -ing for an action in progress in the past.',
      'Present Perfect: have / has + past participle; experience or result. I have never been to Paris.',
      'Past Simple with a finished time: yesterday, in 2019, last week.',
      'much + uncountable, many + countable.',
      'Superlatives: the + -est / the most + adjective.',
      'must = necessary; mustn\'t = not allowed; don\'t have to = not necessary.'
    ],
    words: [['past participle', 'үшінші форма (V3)']],
    qs: [
      { q: 'I ___ dinner when the lights went out.', c: ['cooked', 'was cooking', 'have cooked', 'am cooking'], k: 1, sk: 'grammar',
        why: 'Өткенде жүріп жатқан әрекетті басқа оқиға бөлді — Past Continuous.', ev: 'Past Continuous: was / were + -ing' },
      { q: 'She ___ to London three times.', c: ['has been', 'was', 'is', 'have been'], k: 0, sk: 'grammar',
        why: 'Өмірлік тәжірибе, уақыт айтылмаған — Present Perfect; she → has.', ev: 'Present Perfect: have / has + past participle' },
      { q: 'We ___ the museum in 2019.', c: ['have visited', 'visited', 'were visit', 'has visited'], k: 1, sk: 'grammar',
        why: 'Нақты уақыт (in 2019) — Past Simple.', ev: 'Past Simple with a finished time' },
      { q: 'How ___ sugar do you need?', c: ['many', 'much', 'few', 'a lot'], k: 1, sk: 'grammar',
        why: 'sugar — саналмайтын: much.', ev: 'much + uncountable' },
      { q: 'It\'s ___ day of the year.', c: ['the hotter', 'hottest', 'the hottest', 'the most hot'], k: 2, sk: 'grammar',
        why: 'Қысқа сын есім: the + -est.', ev: 'Superlatives: the + -est' },
      { q: 'It\'s Saturday tomorrow, so I ___ get up early.', c: ['mustn\'t', 'don\'t have to', 'must', 'can\'t to'], k: 1, sk: 'grammar',
        why: 'Ертең сенбі — ерте тұру міндетті емес: don\'t have to. mustn\'t — тыйым.', ev: 'don\'t have to = not necessary' }
    ]
  },
  {
    id: 'm2v', type: 'wordbank', title: 'Vocabulary check',
    body: [
      'heavy rain / strong wind — weather collocations.',
      'healthy — good for your body; unhealthy — bad for your body.',
      'pollution — dirty air, water or land.',
      'abroad — in or to another country.',
      'win a match / beat a team — sport collocations.',
      'device — a small machine, like a phone or tablet.'
    ],
    words: [['pollution', 'ластану'], ['abroad', 'шетелде'], ['device', 'құрылғы']],
    qs: [
      { q: 'There was ___ rain all night.', c: ['strong', 'heavy', 'big', 'hard wind'], k: 1, sk: 'words',
        why: 'Тұрақты тіркес: heavy rain.', ev: 'heavy rain / strong wind' },
      { q: 'Cars and factories cause air ___ .', c: ['pollution', 'population', 'protection', 'production'], k: 0, sk: 'words',
        why: 'Ауаның ластануы — pollution.', ev: 'pollution — dirty air, water or land.' },
      { q: 'My cousin is studying ___ , in Germany.', c: ['abroad', 'aboard', 'outside', 'away from'], k: 0, sk: 'words',
        why: 'Шетелде — abroad.', ev: 'abroad — in or to another country.' },
      { q: 'Our team ___ the match 3–1.', c: ['beat', 'won', 'scored', 'gained'], k: 1, sk: 'words',
        why: 'win a match, beat a team. Мұнда «the match» — won.', ev: 'win a match / beat a team' },
      { q: 'Fast food is ___ if you eat it every day.', c: ['healthy', 'unhealthy', 'helpful', 'useful'], k: 1, sk: 'words',
        why: 'Күнде жеу денсаулыққа зиян — unhealthy.', ev: 'unhealthy — bad for your body' },
      { q: 'Please turn off all electronic ___ during the exam.', c: ['devices', 'machines tools', 'engines', 'tables'], k: 0, sk: 'words',
        why: 'Телефон, планшет — devices.', ev: 'device — a small machine, like a phone or tablet.' }
    ]
  }
);

/* ===================== 3–6-сынақтар ===================== */
window.DE_MOCKS.push(
  { id: '3', title: '3-сынақ · ақпан', texts: ['m3r', 'm3g', 'm3v'] },
  { id: '4', title: '4-сынақ · наурыз', texts: ['m4r', 'm4g', 'm4v'] },
  { id: '5', title: '5-сынақ · сәуір', texts: ['m5r', 'm5g', 'm5v'] },
  { id: '6', title: '6-сынақ · қорытынды', texts: ['m6r', 'm6g', 'm6v'] }
);
(window.DE_T = window.DE_T || []).push(
  /* ---------- 3-сынақ ---------- */
  {
    id: 'm3r', type: 'article', lv: 'B1', title: 'The four-day school week',
    body: [
      'A. In some rural parts of the United States, hundreds of schools have moved to a four-day week. Students attend from Monday to Thursday, with slightly longer school days, and stay at home on Fridays.',
      'B. The main reason is money. Schools save on transport, heating and cleaning. In addition, some head teachers say it is easier to hire teachers, because many are attracted by the idea of a three-day weekend.',
      'C. But the results for learning are mixed. A large study found that students in four-day schools made slightly less progress in maths and reading than similar students in five-day schools, although the difference was small.',
      'D. Working parents also face problems: they have to find someone to look after younger children on Fridays. Some schools offer optional Friday clubs, but these are not always free.',
      'E. Supporters say students are more rested and attendance has improved. Critics reply that a longer school day can be very tiring, especially for young children.'
    ],
    words: [['rural', 'ауылдық'], ['hire', 'жұмысқа алу'], ['attract', 'тарту, қызықтыру'], ['optional', 'міндетті емес'], ['attendance', 'сабаққа қатысу']],
    qs: [
      { q: 'Which paragraph describes a difficulty for families?', c: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'], k: 2, sk: 'main',
        why: 'D: жұмыс істейтін ата-аналарға жұма күні баланы қарайтын адам керек.', ev: 'Working parents also face problems' },
      { q: 'School days are shorter in four-day schools.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: 'Сабақ күндері сәл ұзағырақ. False.', ev: 'with slightly longer school days' },
      { q: 'Why is it easier to find teachers?', c: ['Salaries are higher.', 'Teachers like a longer weekend.', 'Classes are smaller.', 'Schools are in cities.'], k: 1, sk: 'detail',
        why: 'Үш күндік демалыс тартымды.', ev: 'many are attracted by the idea of a three-day weekend' },
      { q: 'How did four-day students do in maths and reading?', c: ['Much better', 'A little worse', 'Exactly the same', 'Much worse'], k: 1, sk: 'detail',
        why: '«slightly less progress… the difference was small».', ev: 'made slightly less progress in maths and reading' },
      { q: 'Friday clubs are free in all schools.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng',
        why: '«not always free». False.', ev: 'these are not always free' },
      { q: 'The word "optional" in paragraph D means…', c: ['compulsory', 'not required', 'expensive', 'boring'], k: 1, sk: 'vocab',
        why: 'optional — міндетті емес.', ev: 'Some schools offer optional Friday clubs' },
      { q: 'Teachers in four-day schools earn less money.', c: ['True', 'False', 'Not Given'], k: 2, sk: 'tfng',
        why: 'Жалақы туралы айтылмаған. Not Given.', ev: 'it is easier to hire teachers' },
      { q: 'What do critics say about the four-day week?', c: ['It saves too little money.', 'Long days can tire young children.', 'Students miss their friends.', 'Transport is worse.'], k: 1, sk: 'detail',
        why: 'Ұзақ күн кіші балаларды шаршатады.', ev: 'a longer school day can be very tiring, especially for young children' }
    ]
  },
  {
    id: 'm3g', type: 'rule', title: 'Grammar check',
    body: [
      'First conditional: If + Present, will. Second: If + Past, would.',
      'enjoy / avoid + -ing; decide / want + to + verb.',
      'Passive: is / are / was / were + V3.',
      'who / which / where / whose.',
      'used to + verb: past habits.',
      'although + clause; despite + noun / -ing.'
    ],
    words: [['check', 'тексеру']],
    qs: [
      { q: 'If I ___ rich, I would travel the world.', c: ['am', 'were', 'will be', 'had been'], k: 1, sk: 'grammar', why: 'Екінші шарт: If I were.', ev: 'Second: If + Past, would.' },
      { q: 'She avoids ___ sweets.', c: ['to eat', 'eating', 'eat', 'ate'], k: 1, sk: 'grammar', why: 'avoid + -ing.', ev: 'enjoy / avoid + -ing' },
      { q: 'This house ___ in 1920.', c: ['built', 'was built', 'is build', 'has built'], k: 1, sk: 'grammar', why: 'Ырықсыз өткен.', ev: 'Passive: is / are / was / were + V3.' },
      { q: 'That\'s the girl ___ brother plays for the national team.', c: ['who', 'whose', 'which', 'where'], k: 1, sk: 'grammar', why: 'Тиесілік — whose.', ev: 'who / which / where / whose.' },
      { q: 'I ___ be afraid of dogs, but now I love them.', c: ['use to', 'used to', 'was used', 'using to'], k: 1, sk: 'grammar', why: 'Бұрынғы күй — used to.', ev: 'used to + verb: past habits.' },
      { q: '___ the traffic, we arrived on time.', c: ['Although', 'Despite', 'However', 'Because'], k: 1, sk: 'grammar', why: 'Зат есім алдында — despite.', ev: 'despite + noun / -ing' }
    ]
  },
  {
    id: 'm3v', type: 'wordbank', title: 'Vocabulary check',
    body: [
      'afford · discount · bargain · receipt',
      'apply for · salary · employee · experience',
      'take up · give up · spare time',
      'invent · discover · experiment',
      'reliable · generous · patient · selfish',
      'persuade · complain · apologise'
    ],
    words: [['check', 'тексеру']],
    qs: [
      { q: 'We can\'t ___ a holiday this year.', c: ['afford', 'spend', 'bargain', 'discount'], k: 0, sk: 'words', why: 'Шамасы жетпейді.', ev: 'afford · discount · bargain · receipt' },
      { q: 'You need some ___ to get this job.', c: ['experience', 'employee', 'salary', 'receipt'], k: 0, sk: 'words', why: 'Тәжірибе.', ev: 'apply for · salary · employee · experience' },
      { q: 'I\'ve ___ photography — I take pictures every day now.', c: ['taken up', 'given up', 'spared', 'discovered'], k: 0, sk: 'words', why: 'Жаңа хобби бастау.', ev: 'take up · give up · spare time' },
      { q: 'Who ___ the light bulb?', c: ['invented', 'discovered', 'experimented', 'found out'], k: 0, sk: 'words', why: 'Жаңа нәрсе ойлап табу.', ev: 'invent · discover · experiment' },
      { q: 'You can trust him — he\'s very ___ .', c: ['reliable', 'selfish', 'generous with', 'patient for'], k: 0, sk: 'words', why: 'Сенімді.', ev: 'reliable · generous · patient · selfish' },
      { q: 'She ___ for being late.', c: ['apologised', 'persuaded', 'complained', 'blamed'], k: 0, sk: 'words', why: 'Кешірім сұрады.', ev: 'persuade · complain · apologise' }
    ]
  },

  /* ---------- 4-сынақ ---------- */
  {
    id: 'm4r', type: 'report', lv: 'B1+', title: 'Why do cats purr?',
    body: [
      'Almost everyone knows the soft, rumbling sound a cat makes when it is stroked. For a long time, people assumed that purring simply meant a cat was happy. Scientists now know the story is more complicated.',
      'Cats also purr when they are injured, giving birth, or even close to death — hardly moments of happiness. One theory is that purring helps cats calm themselves down, in a similar way to humans humming when they are nervous.',
      'Another interesting idea concerns healing. Most purring happens at frequencies between 25 and 150 Hertz. Some studies have shown that vibrations at these frequencies can help bones and tissues to repair. This might explain an old saying among vets: "Put a cat in a room with broken bones, and the bones will heal."',
      'Researchers have also found that some cats use a special "soliciting purr" when they want food. It includes a high-pitched sound, similar to a baby\'s cry, which humans find difficult to ignore.',
      'Exactly how cats produce the sound was also unclear until recently. A 2023 study suggested that special tissue in the cat\'s voice box allows it to purr without much effort.'
    ],
    words: [['stroke', 'сипау'], ['assume', 'деп болжау'], ['hum', 'ыңылдау'], ['frequency', 'жиілік'], ['tissue', 'тін'], ['ignore', 'елемеу']],
    qs: [
      { q: 'People used to believe that purring…', c: ['showed illness', 'only meant happiness', 'was a way to hunt', 'happened only at night'], k: 1, sk: 'detail', why: 'Тек бақыттың белгісі деп ойлаған.', ev: 'people assumed that purring simply meant a cat was happy' },
      { q: 'Cats purr only when they feel good.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng', why: 'Жарақат алғанда да, өлер алдында да. False.', ev: 'Cats also purr when they are injured' },
      { q: 'Purring may help cats to…', c: ['see in the dark', 'calm themselves', 'find other cats', 'keep warm'], k: 1, sk: 'detail', why: 'Өздерін тыныштандыру.', ev: 'purring helps cats calm themselves down' },
      { q: 'Vibrations at purring frequencies have been proven to cure all injuries.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng', why: 'Кейбір зерттеулер көмектесуі мүмкін дейді, «бәрін емдейді» емес. False.', ev: 'Some studies have shown that vibrations at these frequencies can help bones and tissues to repair.' },
      { q: 'Why is the "soliciting purr" effective?', c: ['It is very loud.', 'It sounds a little like a crying baby.', 'It is very quiet.', 'Cats use it at night.'], k: 1, sk: 'infer', why: 'Нәрестенің жылауына ұқсас — адам елемей алмайды.', ev: 'similar to a baby\'s cry, which humans find difficult to ignore' },
      { q: 'The word "ignore" in paragraph 4 means…', c: ['pay no attention to', 'listen carefully to', 'copy', 'enjoy'], k: 0, sk: 'vocab', why: 'ignore — елемеу.', ev: 'which humans find difficult to ignore' },
      { q: 'Scientists fully understood how cats purr before 2023.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng', why: 'Жуырға дейін түсініксіз болған. False.', ev: 'Exactly how cats produce the sound was also unclear until recently.' },
      { q: 'What is the text mainly about?', c: ['How to look after cats', 'The different reasons and ways cats purr', 'Why vets like cats', 'Cats and babies'], k: 1, sk: 'main', why: 'Мысықтың неге және қалай пырылдайтыны туралы.', ev: 'Scientists now know the story is more complicated.' }
    ]
  },
  {
    id: 'm4g', type: 'rule', title: 'Grammar check',
    body: [
      'Present Perfect Continuous: have / has been + -ing.',
      'Past Perfect: had + V3.',
      'Third conditional: If + had V3, would have V3.',
      'wish + Past Simple / Past Perfect.',
      'Passive with modals: must be done, can be seen.',
      '-ed (feeling) vs -ing (cause).'
    ],
    words: [['check', 'тексеру']],
    qs: [
      { q: 'I ___ for you for an hour! Where were you?', c: ['wait', 'have been waiting', 'had waited', 'am waiting'], k: 1, sk: 'grammar', why: 'Әлі жалғасып тұр.', ev: 'Present Perfect Continuous: have / has been + -ing.' },
      { q: 'When I got home, everyone ___ to bed.', c: ['went', 'had gone', 'has gone', 'goes'], k: 1, sk: 'grammar', why: 'Ертерек өткен.', ev: 'Past Perfect: had + V3.' },
      { q: 'If she ___ harder, she would have won.', c: ['trained', 'had trained', 'would train', 'trains'], k: 1, sk: 'grammar', why: 'Үшінші шарт.', ev: 'Third conditional: If + had V3, would have V3.' },
      { q: 'I wish I ___ that. I\'m sorry.', c: ['didn\'t say', 'hadn\'t said', 'don\'t say', 'won\'t say'], k: 1, sk: 'grammar', why: 'Өткенге өкініш.', ev: 'wish + Past Simple / Past Perfect.' },
      { q: 'The stars can ___ clearly from here.', c: ['see', 'be seen', 'been seen', 'seeing'], k: 1, sk: 'grammar', why: 'Модаль + be + V3.', ev: 'Passive with modals: must be done, can be seen.' },
      { q: 'The journey was very ___ .', c: ['tired', 'tiring', 'tire', 'tiredness'], k: 1, sk: 'grammar', why: 'Сапар шаршатады — tiring.', ev: '-ed (feeling) vs -ing (cause).' }
    ]
  },
  {
    id: 'm4v', type: 'wordbank', title: 'Vocabulary check',
    body: [
      'commute · rush hour · fare',
      'plot · twist · eventually',
      'achieve · determined · make progress',
      'look after · run out of · put off · find out',
      'deadline · concentrate · procrastinate',
      'relieved · proud · embarrassed'
    ],
    words: [['check', 'тексеру']],
    qs: [
      { q: 'We\'ve ___ bread. Can you buy some?', c: ['run out of', 'looked after', 'put off', 'found out'], k: 0, sk: 'words', why: 'Таусылды.', ev: 'look after · run out of · put off · find out' },
      { q: 'I can\'t ___ with the TV on.', c: ['concentrate', 'procrastinate', 'deadline', 'commute'], k: 0, sk: 'words', why: 'Зейін қою.', ev: 'deadline · concentrate · procrastinate' },
      { q: 'She was ___ to pass the exam and studied every day.', c: ['determined', 'achieved', 'progressed', 'relieved'], k: 0, sk: 'words', why: 'Табанды.', ev: 'achieve · determined · make progress' },
      { q: 'I was so ___ when I found my keys.', c: ['relieved', 'embarrassed', 'proud of', 'procrastinated'], k: 0, sk: 'words', why: 'Жеңілдеп қалды.', ev: 'relieved · proud · embarrassed' },
      { q: 'After hours of waiting, the bus ___ came.', c: ['eventually', 'suddenly', 'twist', 'plot'], k: 0, sk: 'words', why: 'Ақыры.', ev: 'plot · twist · eventually' },
      { q: 'Avoid travelling at ___ if you can.', c: ['rush hour', 'fare', 'commute', 'deadline'], k: 0, sk: 'words', why: 'Қарбалас уақыт.', ev: 'commute · rush hour · fare' }
    ]
  },

  /* ---------- 5-сынақ ---------- */
  {
    id: 'm5r', type: 'report', lv: 'B1+', title: 'Underground cities',
    body: [
      'A. As cities run out of space, some engineers are looking down instead of up. Building underground is not a new idea: in Cappadocia, Turkey, ancient people dug whole towns into soft rock, with room for thousands of people and their animals.',
      'B. Today, Helsinki in Finland has one of the most ambitious underground plans in the world. Beneath the city there are swimming pools, a church, sports halls, car parks and even a data centre whose waste heat is used to warm homes.',
      'C. Underground spaces have clear advantages. Temperatures stay almost the same all year, which reduces heating and cooling costs. They also protect against storms and noise, and free up land on the surface for parks.',
      'D. However, there are disadvantages. Digging is expensive, and people often feel uncomfortable without natural light. Designers try to solve this with bright colours, high ceilings and special lamps that imitate daylight.',
      'E. Experts believe that most cities will never move completely underground, but that more and more services — transport, storage and utilities — will be placed beneath our feet.'
    ],
    words: [['ambitious', 'өршіл, ауқымды'], ['beneath', 'астында'], ['waste heat', 'қалдық жылу'], ['free up', 'босату'], ['imitate', 'еліктеу'], ['utilities', 'коммуналдық қызметтер']],
    qs: [
      { q: 'Which paragraph gives an example from ancient history?', c: ['Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D'], k: 0, sk: 'main', why: 'A: Каппадокиядағы көне қалалар.', ev: 'in Cappadocia, Turkey, ancient people dug whole towns into soft rock' },
      { q: 'Which paragraph explains how designers deal with a lack of daylight?', c: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'], k: 2, sk: 'main', why: 'D: ашық түстер, биік төбе, күн жарығына еліктейтін шамдар.', ev: 'special lamps that imitate daylight' },
      { q: 'Helsinki\'s underground data centre helps to heat homes.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng', why: 'Қалдық жылуы үйлерді жылытады. True.', ev: 'a data centre whose waste heat is used to warm homes' },
      { q: 'Underground temperatures change a lot between seasons.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng', why: 'Жыл бойы дерлік бірдей. False.', ev: 'Temperatures stay almost the same all year' },
      { q: 'Helsinki\'s underground church is the largest in Europe.', c: ['True', 'False', 'Not Given'], k: 2, sk: 'tfng', why: 'Шіркеудің өлшемі айтылмаған. Not Given.', ev: 'swimming pools, a church, sports halls' },
      { q: 'Which is NOT mentioned as an advantage of building underground?', c: ['Lower heating costs', 'Protection from noise', 'Cheaper construction', 'More land for parks'], k: 2, sk: 'detail', why: 'Керісінше, қазу қымбат.', ev: 'Digging is expensive' },
      { q: 'The phrase "free up" in paragraph C is closest in meaning to…', c: ['make available', 'pay for', 'cover', 'destroy'], k: 0, sk: 'vocab', why: 'free up land — жерді босату, қолжетімді ету.', ev: 'free up land on the surface for parks' },
      { q: 'What do experts predict?', c: ['Cities will move completely underground.', 'More services will be built below ground.', 'Underground building will stop.', 'Only Helsinki will build underground.'], k: 1, sk: 'infer', why: 'Көбірек қызмет жер астына орналасады.', ev: 'more and more services — transport, storage and utilities — will be placed beneath our feet' }
    ]
  },
  {
    id: 'm5g', type: 'rule', title: 'Grammar check',
    body: [
      'Modal perfects: should have / must have / can\'t have + V3.',
      'Non-defining clauses: commas, who / which, no that.',
      'Causative: have / get + object + V3.',
      'Comparison: the more…, the more…; not as … as.',
      'Linking: because of / due to + noun; whereas for contrast.',
      'Future perfect: will have + V3.'
    ],
    words: [['check', 'тексеру']],
    qs: [
      { q: 'You look ill. You ___ gone out in the rain.', c: ['shouldn\'t have', 'must have', 'can\'t have', 'mustn\'t'], k: 0, sk: 'grammar', why: 'Сын/өкініш — shouldn\'t have.', ev: 'Modal perfects: should have / must have / can\'t have + V3.' },
      { q: 'Almaty, ___ is the largest city, is in the south.', c: ['that', 'which', 'who', 'where'], k: 1, sk: 'grammar', why: 'Үтірмен — which.', ev: 'Non-defining clauses: commas, who / which, no that.' },
      { q: 'I need to ___ my eyes tested.', c: ['have', 'make', 'do', 'take'], k: 0, sk: 'grammar', why: 'have + зат + V3.', ev: 'Causative: have / get + object + V3.' },
      { q: 'The more you sleep, ___ you feel.', c: ['the better', 'better', 'the best', 'more good'], k: 0, sk: 'grammar', why: 'the + comparative.', ev: 'the more…, the more…' },
      { q: 'The match was cancelled ___ the storm.', c: ['because', 'due to', 'whereas', 'although'], k: 1, sk: 'grammar', why: 'Зат есім алдында — due to.', ev: 'because of / due to + noun' },
      { q: 'By June, I ___ all my exams.', c: ['will finish', 'will have finished', 'finished', 'have finished'], k: 1, sk: 'grammar', why: 'by + болашақ — will have + V3.', ev: 'Future perfect: will have + V3.' }
    ]
  },
  {
    id: 'm5v', type: 'wordbank', title: 'Vocabulary check',
    body: [
      'significant · factor · approach · require · available',
      'orbit · gravity · launch',
      'drought · flood · adapt · carbon footprint',
      'access · privacy · addicted',
      'increase = rise · decrease = decline · show = reveal'
    ],
    words: [['check', 'тексеру']],
    qs: [
      { q: 'The results ___ that the plan works. ("show")', c: ['reveal', 'decline', 'require', 'launch'], k: 0, sk: 'words', why: 'show = reveal.', ev: 'show = reveal' },
      { q: 'This course ___ a good level of English.', c: ['requires', 'adapts', 'launches', 'declines'], k: 0, sk: 'words', why: 'Талап етеді.', ev: 'significant · factor · approach · require · available' },
      { q: 'Plants must ___ to dry conditions in a ___ .', c: ['adapt / drought', 'launch / flood', 'decline / orbit', 'access / gravity'], k: 0, sk: 'words', why: 'Құрғақшылыққа бейімделу.', ev: 'drought · flood · adapt · carbon footprint' },
      { q: 'Prices ___ by 10% last year. ("fell")', c: ['declined', 'rose', 'increased', 'revealed'], k: 0, sk: 'words', why: 'fall = decline.', ev: 'decrease = decline' },
      { q: 'Satellites stay in ___ around the Earth.', c: ['orbit', 'gravity', 'launch', 'access'], k: 0, sk: 'words', why: 'Орбита.', ev: 'orbit · gravity · launch' },
      { q: 'Never share your password — protect your ___ .', c: ['privacy', 'access', 'addiction', 'approach'], k: 0, sk: 'words', why: 'Жеке өмір.', ev: 'access · privacy · addicted' }
    ]
  },

  /* ---------- 6-сынақ: қорытынды ---------- */
  {
    id: 'm6r', type: 'report', lv: 'B1+', title: 'The language of bees',
    body: [
      'A. A honeybee that finds a good source of flowers faces a problem: how can it tell thousands of other bees exactly where to go? In the 1940s the Austrian scientist Karl von Frisch discovered the answer — bees dance.',
      'B. When a bee returns to the hive, it performs a "waggle dance" on the honeycomb. It runs in a straight line while shaking its body, then circles back and repeats the movement. The direction of the straight run shows the direction of the flowers in relation to the sun.',
      'C. The length of the waggle run tells the distance: the longer the run, the further away the food. Other bees follow the dancer closely, feeling the movements with their antennae because it is dark inside the hive.',
      'D. Von Frisch\'s ideas were not immediately accepted. Some scientists argued that bees simply followed smells. It was only decades later, using robot bees and radar tracking, that researchers proved the dance really carries information.',
      'E. In 1973 von Frisch shared the Nobel Prize for his work. Today, his discovery helps beekeepers and farmers understand how bees use the landscape — knowledge that is important because many bee populations are declining.'
    ],
    words: [['hive', 'ұя (ара)'], ['honeycomb', 'ара ұясының ұялары'], ['waggle', 'бұлғаңдау'], ['antennae', 'мұрттар (жәндік)'], ['tracking', 'бақылау, қадағалау'], ['beekeeper', 'ара өсіруші']],
    qs: [
      { q: 'Which paragraph explains how bees show distance?', c: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'], k: 1, sk: 'main', why: 'C: ұзын жүгіріс — алыс.', ev: 'The length of the waggle run tells the distance' },
      { q: 'Which paragraph describes doubts about von Frisch\'s theory?', c: ['Paragraph A', 'Paragraph C', 'Paragraph D', 'Paragraph E'], k: 2, sk: 'main', why: 'D: идеялары бірден қабылданбады.', ev: 'Von Frisch\'s ideas were not immediately accepted.' },
      { q: 'The direction of the dance is linked to the position of the sun.', c: ['True', 'False', 'Not Given'], k: 0, sk: 'tfng', why: 'Күнге қатысты бағыт. True.', ev: 'shows the direction of the flowers in relation to the sun' },
      { q: 'A short waggle run means the food is far away.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng', why: 'Ұзын жүгіріс — алыс; қысқа — жақын. False.', ev: 'the longer the run, the further away the food' },
      { q: 'Why do bees use their antennae to follow the dance?', c: ['Because they cannot see in the dark hive', 'Because they are very small', 'Because the dancer is noisy', 'To smell the flowers'], k: 0, sk: 'detail', why: 'Ұяның іші қараңғы.', ev: 'because it is dark inside the hive' },
      { q: 'How was the dance theory finally proved?', c: ['By studying smells', 'With robot bees and radar', 'By asking beekeepers', 'With photographs'], k: 1, sk: 'detail', why: 'Робот аралар мен радар арқылы.', ev: 'using robot bees and radar tracking' },
      { q: 'Von Frisch won the Nobel Prize alone.', c: ['True', 'False', 'Not Given'], k: 1, sk: 'tfng', why: '«shared» — бөлісті. False.', ev: 'In 1973 von Frisch shared the Nobel Prize' },
      { q: 'Why is this knowledge important today?', c: ['Honey is expensive.', 'Many bee populations are falling.', 'Robots will replace bees.', 'Bees are dangerous.'], k: 1, sk: 'infer', why: 'Аралар саны азайып жатыр.', ev: 'many bee populations are declining' }
    ]
  },
  {
    id: 'm6g', type: 'rule', title: 'Final grammar check',
    body: [
      'Tenses: Present Perfect with since / for; Past Perfect for an earlier past.',
      'Conditionals 1–3.',
      'Passive in all tenses.',
      'Reported speech: tense back; reported questions in normal word order.',
      'Gerund after prepositions; to-infinitive after decide / want.',
      'Articles: the for unique things.'
    ],
    words: [['final', 'қорытынды']],
    qs: [
      { q: 'She ___ in this school for six years.', c: ['teaches', 'has taught', 'taught yesterday', 'is teaching since'], k: 1, sk: 'grammar', why: 'for six years — Present Perfect.', ev: 'Present Perfect with since / for' },
      { q: 'If it ___ tomorrow, we will cancel the trip.', c: ['rains', 'rained', 'will rain', 'had rained'], k: 0, sk: 'grammar', why: 'Бірінші шарт.', ev: 'Conditionals 1–3.' },
      { q: 'The results ___ next week.', c: ['will publish', 'will be published', 'are publishing', 'published'], k: 1, sk: 'grammar', why: 'Болашақ ырықсыз.', ev: 'Passive in all tenses.' },
      { q: 'He asked me where ___ .', c: ['did I live', 'I lived', 'do I live', 'I do live'], k: 1, sk: 'grammar', why: 'Кәдімгі тәртіп.', ev: 'reported questions in normal word order' },
      { q: 'Thank you for ___ me.', c: ['help', 'to help', 'helping', 'helped'], k: 2, sk: 'grammar', why: 'Предлогтан кейін -ing.', ev: 'Gerund after prepositions' },
      { q: '___ sun rises in the east.', c: ['A', 'The', '—', 'An'], k: 1, sk: 'grammar', why: 'Жалғыз нәрсе — the.', ev: 'Articles: the for unique things.' }
    ]
  },
  {
    id: 'm6v', type: 'wordbank', title: 'Final vocabulary check',
    body: [
      'make a decision · do research · take notes · have a break',
      'career · promotion · retire',
      'conservation · poaching · reserve',
      'accommodation · souvenir · peak season',
      'motivation · attitude · resilience',
      'skim · scan · keyword'
    ],
    words: [['final', 'қорытынды']],
    qs: [
      { q: 'It\'s hard to ___ a decision when you\'re tired.', c: ['make', 'do', 'take on', 'have'], k: 0, sk: 'words', why: 'make a decision.', ev: 'make a decision · do research · take notes · have a break' },
      { q: 'He worked hard and got a ___ .', c: ['promotion', 'retire', 'career of', 'reserve'], k: 0, sk: 'words', why: 'Қызметте өсу.', ev: 'career · promotion · retire' },
      { q: '___ is a serious threat to snow leopards.', c: ['Poaching', 'Conservation', 'Reserve', 'Accommodation'], k: 0, sk: 'words', why: 'Браконьерлік.', ev: 'conservation · poaching · reserve' },
      { q: 'Flights are most expensive in ___ .', c: ['peak season', 'souvenir', 'accommodation', 'off'], k: 0, sk: 'words', why: 'Қызу маусым.', ev: 'accommodation · souvenir · peak season' },
      { q: 'She has a great ___ — she never gives up.', c: ['resilience', 'motivation of', 'attitude to', 'habit'], k: 0, sk: 'words', why: 'Төзімділік, қайта тұру.', ev: 'motivation · attitude · resilience' },
      { q: 'To find a name quickly in a list, ___ it.', c: ['scan', 'skim', 'keyword', 'cram'], k: 0, sk: 'words', why: 'Нақты ақпарат іздеу — scan.', ev: 'skim · scan · keyword' }
    ]
  }
);
