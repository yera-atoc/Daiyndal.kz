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
