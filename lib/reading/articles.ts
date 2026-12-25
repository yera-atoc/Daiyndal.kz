// «BELES Journal» · Күннің мақаласы: күн сайын бір қысқа, қызық мақала (қазақша → орысша → ағылшынша кезектеседі).
// Мақсаты — мәтінді сүйсініп оқуға үйрету: кругозор + НИШ форматындағы 3 сұрақ (негізгі ой, дерек, ой қорыту).
// Барлық мәтін — Белестің өз мазмұны.

export type Lang = 'kz' | 'ru' | 'en'
export type ArtQ = [string, string, string, string, string, string] // сұрақ, дұрыс, қате×3, түсіндірме
export type Article = {
  lang: Lang
  rubric: string
  emoji: string
  title: string
  lead: string
  body: string[]
  words: [string, string][]
  fact: string
  think: string
  q: ArtQ[]
}

export const ARTICLES: Article[] = [
  {
    lang: 'kz',
    rubric: 'Табиғат',
    emoji: '🦌',
    title: 'Даланың оралған тұрғыны: сайғақ',
    lead: 'Бір кездері жойылып кете жаздаған жануар бүгін Қазақстан даласында қайтадан мыңдап жүр.',
    body: [
      'Сайғақ — мұзды дәуірде мамонттармен қатар өмір сүрген ежелгі жануар. Оның ерекше «тұмсығы» шаңды жазда ауаны сүзіп, аязды қыста тыныс алатын ауаны жылытады. Яғни бұл — табиғаттың өзі ойлап тапқан кондиционер.',
      '2000 жылдардың басында сайғақтар саны апатты түрде азайды. Браконьерлер еркек сайғақтардың мүйізін аулады, ал 2015 жылы белгісіз ауру бірнеше аптада жүз мыңдаған жануарды жалмады. Ғалымдар бұл түр жойылып кетуі мүмкін деп қорықты.',
      'Бірақ оқиға басқаша өрбіді. Мемлекет қорғау аймақтарын кеңейтті, инспекторлар браконьерлерге қарсы күресті, ғалымдар әр көктемде сайғақтарды тікұшақтан санап отырды. Нәтижесінде соңғы жылдары олардың саны миллионнан асып кетті.',
      'Енді жаңа мәселе туды: сайғақтар көбейіп, кейбір жерде шаруалардың егістігіне түсе бастады. Табиғат пен адамның арасындағы тепе-теңдікті сақтау — бүгінгі ғалымдардың басты міндеті.',
    ],
    words: [['апат', 'өте үлкен қасірет'], ['браконьер', 'заңсыз аң аулайтын адам'], ['тепе-теңдік', 'екі жақтың теңдей сақталуы']],
    fact: 'Сайғақ сағатына 80 км жылдамдықпен жүгіре алады.',
    think: 'Сайғақтар тым көбейіп кетсе, оны қалай шешуге болар еді? Өз ұсынысыңды ойлап көр.',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Жойылуға жақын қалған сайғақтар қорғаудың арқасында қайта көбейді', 'Сайғақтар тек мұзды дәуірде өмір сүрген', 'Сайғақтарды тікұшақпен аулайды', 'Сайғақтар шаруаларға пайда әкеледі', 'Мәтін сайғақтардың азаюы мен қорғау шараларының нәтижесін баяндайды.'],
      ['Сайғақтың тұмсығы не үшін қажет?', 'Ауаны сүзіп, қыста жылыту үшін', 'Шөпті жұлу үшін', 'Жау мен күресу үшін', 'Дыбыс шығару үшін', 'Бірінші абзацта: жазда шаңды сүзеді, қыста ауаны жылытады.'],
      ['Автор неге «табиғаттың өзі ойлап тапқан кондиционер» дейді?', 'Тұмсық ауаны тазартып, температурасын реттейді', 'Сайғақ суық жерде ғана тұрады', 'Ғалымдар сайғаққа құрал орнатқан', 'Сайғақ ауаны салқындатпайды', 'Кондиционер ауаны тазартып, жылуын реттейді — тұмсық та солай.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Наука',
    emoji: '🌤️',
    title: 'Почему небо голубое, а закат — красный?',
    lead: 'Ответ на детский вопрос, над которым учёные думали несколько веков.',
    body: [
      'Солнечный свет кажется белым, но на самом деле это смесь всех цветов радуги. Когда свет попадает в атмосферу, он сталкивается с мельчайшими молекулами воздуха. Эти молекулы рассеивают свет в разные стороны — как шарики в пинболе.',
      'Важно вот что: синие и фиолетовые лучи рассеиваются гораздо сильнее, чем красные и жёлтые. Поэтому, куда бы мы ни посмотрели, к нашим глазам отовсюду приходит рассеянный синий свет. Фиолетового тоже много, но наш глаз к нему менее чувствителен, и в итоге небо выглядит голубым.',
      'А почему закат красный? Вечером солнце стоит низко, и его лучам приходится проходить через гораздо более толстый слой воздуха. По дороге почти весь синий свет рассеивается в стороны, и до нас доходят в основном красные и оранжевые лучи.',
      'Это явление называется рэлеевским рассеянием — в честь британского физика лорда Рэлея. На Марсе, кстати, всё наоборот: днём небо там рыжеватое, а закаты — голубые.',
    ],
    words: [['рассеивать', 'направлять в разные стороны'], ['атмосфера', 'воздушная оболочка Земли'], ['явление', 'то, что происходит в природе']],
    fact: 'Если бы на Земле не было атмосферы, небо днём было бы чёрным, как в космосе.',
    think: 'Как ты думаешь, какого цвета было бы небо, если бы сильнее всего рассеивался красный свет?',
    q: [
      ['О чём этот текст в целом?', 'Почему небо и закат имеют разные цвета', 'Как устроена жизнь на Марсе', 'Почему солнечный свет белый', 'Кто такой лорд Рэлей', 'Весь текст объясняет причины голубого неба и красного заката.'],
      ['Почему вечером небо становится красным?', 'Свет проходит через более толстый слой воздуха, и синий рассеивается по дороге', 'Солнце вечером становится холоднее', 'Вечером в воздухе меньше молекул', 'Красные лучи рассеиваются сильнее синих', 'Третий абзац: лучам приходится проходить больше воздуха.'],
      ['Зачем автор упоминает пинбол?', 'Чтобы наглядно показать, как молекулы разбрасывают свет', 'Чтобы рассказать об игре', 'Чтобы доказать, что свет — это шарики', 'Чтобы объяснить цвет Марса', 'Сравнение помогает представить рассеивание.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Animals',
    emoji: '🐙',
    title: 'The Octopus: An Alien on Our Planet',
    lead: 'Three hearts, blue blood and arms that can think for themselves.',
    body: [
      'If scientists were asked to describe an alien, they might simply describe an octopus. This sea creature has three hearts, blue blood and no bones at all, which allows it to squeeze through a hole the size of a coin.',
      'But its most surprising feature is its brain. An octopus has about 500 million neurons, and around two-thirds of them are not in its head but in its eight arms. Each arm can taste, touch and even make simple decisions on its own. In a way, an octopus has nine brains working together.',
      'Octopuses are also clever problem-solvers. In aquariums, they have learned to open jars, escape from their tanks at night and even turn off lights by squirting water at them. Some have been seen carrying coconut shells to use as portable shelters.',
      'Sadly, most octopuses live only one or two years. Scientists still wonder how an animal with such a short life became so intelligent. Every new study shows that intelligence on Earth can develop in very different ways.',
    ],
    words: [['squeeze', 'to push through a small space'], ['neuron', 'a nerve cell that carries signals'], ['shelter', 'a place that protects you']],
    fact: 'An octopus can change the colour of its skin in less than a second.',
    think: 'Do you think an animal can be intelligent if it lives only one year? Why?',
    q: [
      ['What is the main idea of the text?', 'The octopus is an unusual and very intelligent animal', 'Octopuses are dangerous for people', 'Octopuses live for a very long time', 'Aquariums are bad places for octopuses', 'The text describes the octopus\u2019s strange body and intelligence.'],
      ['Where are most of an octopus\u2019s neurons?', 'In its arms', 'In its head', 'In its hearts', 'In its blood', 'Paragraph 2: around two-thirds are in its eight arms.'],
      ['Why does the writer say an octopus has "nine brains"?', 'Its head and each of its eight arms can process information', 'It has nine hearts', 'It can think nine times faster than humans', 'Scientists found nine heads', 'One central brain + eight arms that make decisions = nine.'],
    ],
  },
  {
    lang: 'kz',
    rubric: 'Ғарыш',
    emoji: '🚀',
    title: 'Ғарышқа жол Қазақ даласынан басталған',
    lead: 'Адамзаттың жұлдыздарға алғашқы қадамы Байқоңырдан жасалды.',
    body: [
      '1961 жылғы 12 сәуірде Қызылорда облысындағы Байқоңыр ғарыш айлағынан «Восток» кемесі ұшырылды. Оның ішінде отырған Юрий Гагарин 108 минутта Жерді бір рет айналып шықты. Осылайша адамзат тарихындағы алғашқы ғарышқа ұшу Қазақ даласынан басталды.',
      'Ол кезде қазақ ғарышкерлері әлі жоқ еді. Тек 1991 жылы Тоқтар Әубәкіров ғарышқа ұшқан тұңғыш қазақ атанды. Ол ғарыш станциясында бір аптадай болып, түрлі ғылыми тәжірибелер жасады. Кейін, 2001 жылы, Талғат Мұсабаев ғарышқа үшінші рет ұшты, ал 2015 жылы Айдын Айымбетов те Халықаралық ғарыш станциясына барды.',
      'Бүгінде Байқоңыр — әлемдегі ең ірі ғарыш айлақтарының бірі. Мұнда зымырандар әлі күнге дейін ұшырылады. Ал Қазақстан өз жер серіктерін жасап, ғарыштан алынған суреттер арқылы егіс алқаптарын, су тасқынын, өрттерді бақылайды.',
      'Ғарыш — тек ғарышкерлер үшін емес. Бүгінгі инженерлер, бағдарламашылар, физиктер мен дәрігерлер де ғарыш саласында жұмыс істейді. Кім біледі, келесі қазақ ғарышкері осы мақаланы оқып отырған сен шығарсың?',
    ],
    words: [['ғарыш айлағы', 'зымыран ұшырылатын орын'], ['жер серігі', 'Жерді айналып ұшатын құрылғы'], ['тәжірибе', 'ғылыми сынақ']],
    fact: 'Гагарин ұшқан кеменің салмағы шамамен 4,7 тонна болған.',
    think: 'Егер ғарышқа ұшсаң, ғарыш станциясында қандай тәжірибе жасар едің?',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Қазақстан ғарышты игеру тарихында маңызды орын алады', 'Гагарин — тұңғыш қазақ ғарышкері', 'Ғарышқа тек ғарышкерлер ғана бара алады', 'Байқоңыр жабылып қалды', 'Мәтін Байқоңыр мен қазақ ғарышкерлерінің рөлін көрсетеді.'],
      ['Ғарышқа ұшқан тұңғыш қазақ кім?', 'Тоқтар Әубәкіров', 'Юрий Гагарин', 'Айдын Айымбетов', 'Талғат Мұсабаев', 'Екінші абзацта: 1991 жылы Тоқтар Әубәкіров.'],
      ['Соңғы абзацта автор оқырманға қандай ой салғысы келеді?', 'Ғарыш саласында кез келген талантты адамға орын бар', 'Ғарышкер болу мүмкін емес', 'Тек дәрігерлер ғарышқа ұшады', 'Ғарыш — қауіпті сала', 'Автор түрлі мамандықтарды атап, оқырманды шабыттандырады.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Мозг',
    emoji: '🧠',
    title: 'Как запомнить что угодно: секреты памяти',
    lead: 'Учёные выяснили, почему мы забываем и как этому помешать.',
    body: [
      'Более ста лет назад немецкий учёный Герман Эббингауз проводил на себе необычный опыт. Он заучивал бессмысленные слоги вроде «зоф» или «киб» и проверял, сколько помнит через час, день и неделю. Оказалось, что уже через сутки мы забываем большую часть нового. Эту зависимость назвали «кривой забывания».',
      'Но у забывания есть противоядие — повторение. Причём повторять лучше не десять раз подряд, а с перерывами: через день, через три дня, через неделю. Каждый раз мозг укрепляет связь, и знание держится всё дольше. Этот метод называется интервальным повторением.',
      'Второй секрет — сон. Пока мы спим, мозг «перематывает» события дня и переносит важное в долговременную память. Поэтому ночь перед экзаменом лучше потратить на сон, а не на зубрёжку.',
      'И третий секрет — проверять себя. Когда ты пытаешься вспомнить ответ, а не просто перечитываешь учебник, память работает гораздо сильнее. Именно поэтому тесты помогают не только оценивать знания, но и запоминать.',
    ],
    words: [['противоядие', 'средство против вредного действия'], ['интервал', 'промежуток времени'], ['зубрёжка', 'механическое заучивание']],
    fact: 'Мозг весит около 1,4 кг, но тратит примерно пятую часть всей энергии организма.',
    think: 'Какой из трёх секретов ты попробуешь первым? Почему?',
    q: [
      ['Какова главная мысль текста?', 'Существуют научные способы лучше запоминать', 'Эббингауз плохо запоминал слоги', 'Сон мешает учёбе', 'Тесты нужны только для оценок', 'Текст рассказывает о трёх способах улучшить память.'],
      ['Что такое интервальное повторение?', 'Повторение с перерывами, которые постепенно увеличиваются', 'Повторение десять раз подряд', 'Чтение учебника перед сном', 'Заучивание бессмысленных слогов', 'Второй абзац: через день, через три дня, через неделю.'],
      ['Почему, по мнению автора, ночь перед экзаменом лучше спать?', 'Во сне мозг закрепляет знания в долговременной памяти', 'Ночью нельзя читать', 'Экзамены всегда проходят утром', 'Сон заменяет учёбу полностью', 'Третий абзац: мозг переносит важное в долговременную память.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Nature',
    emoji: '🌲',
    title: 'Older Than the Pyramids',
    lead: 'A tree in California was already old when the first pyramids were built.',
    body: [
      'High in the White Mountains of California grows a twisted, half-dead-looking tree. Few tourists would look at it twice. Yet this Great Basin bristlecone pine, nicknamed "Methuselah", is more than 4,800 years old. It started growing before the Great Pyramid of Giza was finished.',
      'How can a tree live so long? Surprisingly, its harsh home helps. The mountains are cold, dry and windy, so the tree grows extremely slowly. Its wood becomes very dense and full of resin, which protects it from insects and disease. Very few other plants can survive there, so there is little competition.',
      'Scientists use these ancient trees as natural history books. By counting and studying their growth rings, they can tell which years were wet, dry, warm or cold thousands of years ago.',
      'To protect Methuselah, park officials keep its exact location secret. Visitors can walk among the ancient pines, but nobody is told which one is the famous record-holder.',
    ],
    words: [['twisted', 'bent and turned in many directions'], ['dense', 'heavy and tightly packed'], ['growth ring', 'a circle in a tree trunk that shows one year']],
    fact: 'Some bristlecone pines have only a thin strip of living bark, yet they keep growing.',
    think: 'Why do you think officials keep the tree\u2019s location secret? Would you do the same?',
    q: [
      ['What is the text mainly about?', 'An extremely old tree and why it has lived so long', 'The history of the pyramids', 'Tourism in California', 'How to plant pine trees', 'The text explains Methuselah\u2019s age and the reasons for it.'],
      ['Why does the tree grow so slowly?', 'Its home is cold, dry and windy', 'Tourists damage it', 'It has too much competition', 'Insects eat its leaves', 'Paragraph 2 explains the harsh conditions.'],
      ['What can be inferred about the harsh conditions?', 'They are a disadvantage that actually helps the tree survive', 'They will soon kill the tree', 'They make the tree grow faster', 'They attract more plants', 'The writer says "Surprisingly, its harsh home helps".'],
    ],
  },
  {
    lang: 'kz',
    rubric: 'Қазақстан',
    emoji: '🍎',
    title: 'Әлемдегі алманың атамекені — Алатау',
    lead: 'Дүкендегі әрбір алманың тамыры Қазақстанның тауларында жатыр.',
    body: [
      'Сіз жеген кез келген алманың — қызыл, жасыл не сары болсын — арғы атасы Іле Алатауы мен Жоңғар Алатауының баурайында өсетін жабайы алма. Ғалымдар оны Сиверс алмасы деп атайды.',
      'Мұны генетиктер дәлелдеді. Олар әлемдегі мыңдаған алма сорттарының ДНҚ-сын салыстырып, олардың басым бөлігі осы жабайы алмадан тарағанын анықтады. Ежелгі Жібек жолымен жүрген керуендер алманы батысқа — Еуропаға, кейін Америкаға дейін жеткізген.',
      'Алматы қаласының аты да осы жемістен шыққан деген пікір кең тараған. Ертеде қала маңындағы таулар алма ағаштарына толы болған. Бүгін ол ормандардың едәуір бөлігі жойылғанымен, жабайы алманы сақтап қалу үшін қорықтар мен арнайы бақтар құрылуда.',
      'Неге бұл маңызды? Жабайы алма ағаштары ауруға, аязға және құрғақшылыққа төзімді. Болашақта ғалымдар олардың гендері арқылы климаттың өзгеруіне шыдайтын жаңа сорттар шығаруы мүмкін. Демек, Алатаудағы бір түп ағаш бүкіл әлемнің бағын құтқаруы ғажап емес.',
    ],
    words: [['атамекен', 'шыққан, туған жер'], ['генетик', 'тұқым қуалауды зерттейтін ғалым'], ['төзімді', 'қиындыққа шыдамды']],
    fact: 'Әлемде алманың 7 мыңнан астам сорты бар.',
    think: 'Жабайы алма ормандарын сақтау үшін сен не істей алар едің?',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Мәдени алманың шығу тегі — Қазақстандағы жабайы алма, оны сақтау маңызды', 'Алматыда алма өспейді', 'Алманы Еуропада ойлап тапқан', 'Жабайы алма дәмсіз болады', 'Мәтін алманың атамекені мен жабайы алманы сақтаудың маңызын айтады.'],
      ['Алманың шығу тегін кім дәлелдеді?', 'Генетиктер ДНҚ-ны салыстырып', 'Жібек жолындағы саудагерлер', 'Алматы тұрғындары', 'Тарихшылар кітаптан', 'Екінші абзацта: генетиктер ДНҚ-ны салыстырған.'],
      ['Автор неге «бір түп ағаш бүкіл әлемнің бағын құтқаруы мүмкін» дейді?', 'Жабайы алманың төзімді гендері жаңа сорттар жасауға көмектеседі', 'Бір ағаштан миллион алма шығады', 'Жабайы алманы бүкіл әлемге отырғызады', 'Әлемдегі бақтардың бәрі Алматыда', 'Төртінші абзацта: гендер климатқа төзімді сорттар үшін керек.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Экология',
    emoji: '🌊',
    title: 'Арал: море, которое учится жить заново',
    lead: 'История о том, как люди почти уничтожили море — и как начали его спасать.',
    body: [
      'Ещё в 1960-х годах Аральское море было четвёртым по величине озером в мире. В нём ловили рыбу, по нему ходили корабли, а портовый город Аральск жил морем. Но реки Амударья и Сырдарья, которые питали Арал, начали забирать для полей хлопка и риса.',
      'Без воды море стало быстро высыхать. Через несколько десятилетий оно разделилось на части, а корабли остались ржаветь посреди пустыни. Ветер поднимал со дна соль и пыль и разносил их на сотни километров.',
      'Однако у этой истории есть и хорошая глава. В 2005 году Казахстан построил Кокаральскую плотину, которая отделила и сохранила северную часть моря — Малый Арал. Вода в нём поднялась, стала менее солёной, и туда вернулась рыба. Рыбаки снова выходят на лов.',
      'Малый Арал — маленькая, но очень важная победа. Он показывает, что природа умеет восстанавливаться, если люди дают ей шанс.',
    ],
    words: [['питать', 'наполнять водой (о реках)'], ['плотина', 'сооружение, которое задерживает воду'], ['восстанавливаться', 'возвращаться в прежнее состояние']],
    fact: 'В Малый Арал вернулись промысловые рыбы — например, сазан и судак, и рыбаки снова везут улов на рынки.',
    think: 'Какие ещё природные места можно спасти, если действовать вовремя?',
    q: [
      ['О чём текст в целом?', 'О высыхании Арала и о частичном спасении его северной части', 'О выращивании хлопка', 'О городе Аральске в наши дни', 'О кораблях в пустыне', 'Текст рассказывает и о беде, и о спасении Малого Арала.'],
      ['Почему Аральское море стало высыхать?', 'Воду рек забрали для полей', 'Пошло слишком мало дождей', 'Море ушло под землю', 'Плотина перекрыла реки', 'Первый абзац: реки начали забирать для полей хлопка и риса.'],
      ['Что автор хочет сказать последним абзацем?', 'Природа может восстановиться, если люди помогут', 'Аральское море уже полностью спасено', 'Рыбалка запрещена', 'Плотину нужно разрушить', 'Малый Арал — пример того, что природа восстанавливается.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Science',
    emoji: '🌙',
    title: 'Why Do We Dream?',
    lead: 'Every night your brain makes its own films. Scientists are still trying to understand why.',
    body: [
      'On average, people dream for about two hours every night, even if they remember nothing in the morning. Most vivid dreams happen during a stage of sleep called REM, which stands for "rapid eye movement". During REM, your eyes move quickly under your eyelids while your body stays almost completely still.',
      'Why do we dream at all? Scientists have several ideas. One theory says dreams help the brain sort and store memories from the day. Another suggests that dreams are a kind of training: by imagining dangerous or difficult situations, the brain practises how to react to them.',
      'There is also evidence that dreams help us deal with emotions. People who sleep well after a stressful event often feel calmer the next day, as if the brain has "processed" their feelings during the night.',
      'Interestingly, some people can become aware that they are dreaming and even control what happens. These are called lucid dreams. Researchers hope that studying them will help us understand one of the brain\u2019s greatest mysteries.',
    ],
    words: [['vivid', 'very clear and bright'], ['theory', 'an idea that tries to explain something'], ['aware', 'knowing that something is happening']],
    fact: 'Within five minutes of waking up, we usually forget about half of a dream.',
    think: 'Which theory about dreams do you find most convincing? Why?',
    q: [
      ['What is the main purpose of the text?', 'To present different ideas about why we dream', 'To prove that dreams have no meaning', 'To teach readers how to stop dreaming', 'To describe one famous dream', 'The text lists several theories about dreaming.'],
      ['What happens during REM sleep?', 'The eyes move quickly while the body stays still', 'The body moves a lot', 'People wake up every few minutes', 'The brain stops working', 'Paragraph 1 describes REM.'],
      ['Why does the writer put "processed" in quotation marks?', 'The word is used in a figurative way, like a computer', 'It is a medical term that must be quoted', 'The word is spelled incorrectly', 'Someone said it in an interview', 'The brain doesn\u2019t literally process like a machine — it is a comparison.'],
    ],
  },
  {
    lang: 'kz',
    rubric: 'Тарих',
    emoji: '🐎',
    title: 'Жылқыны алғаш қолға үйреткен кім?',
    lead: 'Солтүстік Қазақстандағы Ботай қонысы адамзат тарихының бір құпиясын ашты.',
    body: [
      'Ақмола облысындағы Ботай деген жерде археологтар шамамен 5500 жыл бұрын өмір сүрген адамдардың қонысын тапты. Онда жүз мыңдаған жылқы сүйегі шықты. Бұл — бір қоныс үшін өте көп.',
      'Ең қызығы — ғалымдар ежелгі ыдыстардың қабырғасынан бие сүтінің іздерін анықтады. Демек, ботайлықтар жылқыны тек аулап қана қоймай, оны сауып, сүтін пайдаланған. Кейбір жылқы тістерінде ауыздықтың іздеріне ұқсас белгілер де табылды.',
      'Сондықтан көп ғалым жылқыны алғаш қолға үйреткен адамдардың бірі Қазақ даласында өмір сүрген деп есептейді. Кейінгі генетикалық зерттеулер бұл мәселені күрделендірді: қазіргі үй жылқылары басқа өңірден тараған болуы мүмкін. Бірақ Ботай адам мен жылқы арасындағы ең ежелгі достықтың куәсі болып қала береді.',
      'Жылқы көшпелі өмірді мүмкін етті: алыс жерлерге жылдам жетуге, мал бағуға, жау қуып жетуге болды. Қымыз, ат спорты, «Ат — ер қанаты» деген мақал — бәрі осы ежелгі байланыстың жалғасы.',
    ],
    words: [['қоныс', 'адамдар тұрақтап өмір сүрген жер'], ['археолог', 'ежелгі заттарды қазып зерттейтін ғалым'], ['куә', 'бір оқиғаны дәлелдейтін нәрсе не адам']],
    fact: 'Жылқы ұйықтағанда да тік тұра алады: оның аяғында арнайы «құлып» бар.',
    think: 'Жылқы болмаса, көшпелілердің өмірі қалай өзгерер еді?',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Ботай қонысы адам мен жылқы арасындағы ең ежелгі байланысты көрсетеді', 'Ботайда тек жылқы аулаған', 'Жылқыны Еуропада қолға үйреткені дәлелденді', 'Ботай — қазіргі қала', 'Мәтін Ботай табылымдары мен олардың маңызын айтады.'],
      ['Ботайлықтардың жылқыны сауғанын қалай білді?', 'Ыдыстардан бие сүтінің іздері табылды', 'Тастағы суреттерден', 'Ежелгі кітаптардан', 'Жылқы сүйектерінің санынан', 'Екінші абзацта: ыдыстардан бие сүтінің іздері.'],
      ['«Кейінгі генетикалық зерттеулер бұл мәселені күрделендірді» деген сөйлем нені білдіреді?', 'Ғалымдардың арасында бұл туралы біржақты пікір жоқ', 'Генетика Ботайды жоққа шығарды', 'Барлық ғалымдар келісті', 'Зерттеу тоқтатылды', 'Автор мәселенің әлі толық шешілмегенін көрсетеді.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Животные',
    emoji: '🐝',
    title: 'Пчелиный танец: язык без слов',
    lead: 'Пчёлы умеют рассказывать друг другу, где искать цветы. И делают это танцем.',
    body: [
      'Когда пчела-разведчица находит поле, полное цветов, она возвращается в улей и начинает странный танец. Она бежит по прямой, быстро виляя брюшком, затем делает круг и повторяет всё снова.',
      'Учёный Карл фон Фриш много лет наблюдал за пчёлами и понял, что этот танец — настоящее сообщение. Направление прямой линии показывает, куда лететь относительно солнца. А длительность виляния сообщает, насколько далеко находится цель: чем дольше танец, тем дальше цветы.',
      'Другие пчёлы внимательно «читают» танец, касаясь танцовщицы усиками, а затем вылетают точно в нужное место. За это открытие фон Фриш в 1973 году получил Нобелевскую премию.',
      'Получается, что у насекомого с мозгом размером с кунжутное семечко есть свой язык с «грамматикой». Наблюдение за пчёлами напоминает: общаться можно не только словами.',
    ],
    words: [['разведчица', 'та, кто ищет и узнаёт новое'], ['вилять', 'двигаться из стороны в сторону'], ['длительность', 'сколько времени что-то длится']],
    fact: 'Чтобы собрать полкилограмма мёда, пчёлы должны облететь миллионы цветков.',
    think: 'Какие ещё способы общения без слов ты знаешь у людей или животных?',
    q: [
      ['Какова главная мысль текста?', 'Пчёлы передают информацию о цветах с помощью танца', 'Пчёлы любят танцевать', 'Карл фон Фриш был танцором', 'Мёд делают из кунжута', 'Текст объясняет пчелиный танец как способ общения.'],
      ['Что сообщает длительность виляния?', 'Расстояние до цветов', 'Цвет цветов', 'Количество пчёл в улье', 'Время суток', 'Второй абзац: чем дольше танец, тем дальше цветы.'],
      ['Почему автор пишет слово «грамматика» в кавычках?', 'Это сравнение: у танца есть правила, похожие на правила языка', 'Пчёлы изучают грамматику', 'Это научный термин', 'Автор ошибся', 'Кавычки показывают переносное значение.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'People',
    emoji: '🌍',
    title: 'A Teenager Who Decided to Clean the Ocean',
    lead: 'At 16, Boyan Slat saw more plastic than fish. He decided to do something about it.',
    body: [
      'In 2011, a Dutch teenager named Boyan Slat went diving in Greece. He expected to see colourful fish, but he saw plastic bags and bottles instead. He was shocked and asked himself a simple question: why can\u2019t we just clean it up?',
      'Many experts told him it was impossible. The ocean is huge, the plastic moves with the currents, and boats with nets would need thousands of years to collect it all. But Boyan had an idea: what if we let the currents bring the plastic to us?',
      'In 2013, at the age of 18, he founded an organisation called The Ocean Cleanup. His team designed long floating barriers that collect plastic as the ocean moves. The first versions failed and broke apart, but the team kept improving them. Today their systems remove large amounts of plastic from the sea and from rivers before it reaches the ocean.',
      'Boyan\u2019s story shows that a good question can be the start of a big change. Sometimes the people who say "it\u2019s impossible" are simply looking at the problem in the wrong way.',
    ],
    words: [['current', 'a steady movement of water in the sea'], ['barrier', 'something that stops or collects things'], ['found', 'to start an organisation']],
    fact: 'Scientists estimate that millions of tonnes of plastic enter the ocean every year.',
    think: 'What problem in your town would you like to solve? What is your first step?',
    q: [
      ['What is the main message of the story?', 'A young person\u2019s idea and persistence can help solve a big problem', 'Diving in Greece is dangerous', 'Plastic cannot be removed from the ocean', 'Experts are always right', 'The story focuses on Boyan\u2019s idea and determination.'],
      ['What was special about Boyan\u2019s idea?', 'Using ocean currents to bring plastic to the barriers', 'Using thousands of boats', 'Banning all plastic', 'Burning plastic at sea', 'Paragraph 2: let the currents bring the plastic to us.'],
      ['What does the failure of the first versions show?', 'Success often requires trying again after mistakes', 'The idea was useless', 'The team gave up', 'Experts stopped the project', 'They "kept improving them" after failures.'],
    ],
  },
  {
    lang: 'kz',
    rubric: 'Тұлға',
    emoji: '📜',
    title: 'Әл-Фараби: Отырардан шыққан «Екінші ұстаз»',
    lead: 'Мың жыл бұрын өмір сүрген ойшылдың еңбектерін бүкіл әлем оқыған.',
    body: [
      'Әбу Насыр әл-Фараби шамамен 870 жылы Сырдария бойындағы Фараб (Отырар) өңірінде дүниеге келген. Жас кезінде ол білім іздеп Бағдадқа барды. Ол кезде Бағдад ғалымдар мен кітапханалардың орталығы болатын.',
      'Әл-Фараби философия, математика, астрономия, медицина және музыка салаларында жүздеген еңбек жазды. Ол ежелгі грек ойшылы Аристотельдің шығармаларын терең түсіндіргені үшін «Екінші ұстаз» деп аталды. «Бірінші ұстаз» — Аристотельдің өзі.',
      'Оның «Музыканың ұлы кітабы» — музыка теориясы туралы ең маңызды ортағасырлық еңбектердің бірі. Әл-Фараби дыбыстың табиғатын математикамен түсіндіріп, музыка адамның көңіл-күйіне әсер ететінін жазған. Аңыз бойынша, ол бір әуенмен тыңдаушыларды күлдіріп, екінші әуенмен жылатып, үшіншісімен ұйықтатып жіберген екен.',
      'Әл-Фараби бақытты қоғам туралы да ойланды. Оның ойынша, нағыз бақытқа білім мен ізгілік арқылы жетуге болады. Бүгін Алматыдағы ең ірі университет оның есімімен аталады.',
    ],
    words: [['ойшыл', 'терең ойлайтын ғалым, философ'], ['ортағасыр', 'шамамен V–XV ғасырлар аралығы'], ['ізгілік', 'жақсылық, адамгершілік']],
    fact: 'Әл-Фараби 70-тен астам тіл білген деген аңыз бар, бірақ ғалымдар оны дәлелденбеген дейді.',
    think: 'Әл-Фарабидің ойынша бақытқа білім арқылы жетуге болады. Сен келісесің бе?',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Әл-Фараби көп салада әлемге танылған ұлы ойшыл болған', 'Әл-Фараби тек музыкант болған', 'Бағдад — Отырардың бір бөлігі', 'Аристотель Отырарда туған', 'Мәтін ойшылдың өмірі мен еңбектерін баяндайды.'],
      ['Әл-Фараби неге «Екінші ұстаз» атанды?', 'Аристотельдің шығармаларын терең түсіндіргені үшін', 'Мектепте екінші мұғалім болғаны үшін', 'Екінші кітабы танымал болғаны үшін', 'Отырарда екінші туғаны үшін', 'Екінші абзацта жауабы бар.'],
      ['Автор аңызды не үшін келтіреді?', 'Музыканың адамға қатты әсер ететінін көрсету үшін', 'Әл-Фарабидің ұйқысын сипаттау үшін', 'Аңыздың шындық екенін дәлелдеу үшін', 'Тыңдаушыларды сынау үшін', 'Аңыз музыканың көңіл-күйге әсерін суреттейді.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Космос',
    emoji: '🕳️',
    title: 'Как сфотографировали чёрную дыру',
    lead: 'Объект, который ничего не выпускает наружу — даже свет, — удалось увидеть.',
    body: [
      'Чёрная дыра — это место в космосе, где гравитация настолько сильна, что из него не может вырваться ничто, даже свет. Поэтому увидеть её саму невозможно. Но вокруг неё вращается раскалённый газ, который ярко светится. Именно его тень и пытались сфотографировать учёные.',
      'Задача была почти невыполнимой. Чёрная дыра в галактике M87 находится так далеко, что увидеть её — всё равно что разглядеть апельсин на Луне. Для этого понадобился бы телескоп размером с Землю.',
      'Учёные нашли решение: они объединили восемь радиотелескопов в разных странах — от Гавайев до Антарктиды. Телескопы одновременно наблюдали за одной точкой, а затем суперкомпьютеры несколько лет обрабатывали данные. Проект назвали «Телескоп горизонта событий».',
      'В апреле 2019 года мир увидел первое изображение: тёмное пятно в огненном кольце. Это фото стало доказательством того, что чёрные дыры — не фантастика, а реальность.',
    ],
    words: [['гравитация', 'сила притяжения'], ['раскалённый', 'очень горячий'], ['объединить', 'соединить в одно целое']],
    fact: 'Чёрная дыра в M87 в 6,5 миллиардов раз тяжелее Солнца.',
    think: 'Почему для этого проекта понадобилось сотрудничество многих стран?',
    q: [
      ['О чём этот текст?', 'О том, как учёные получили первое изображение чёрной дыры', 'О том, как построить телескоп дома', 'О жизни на Гавайях', 'Об апельсинах на Луне', 'Текст описывает проект и его результат.'],
      ['Как учёные решили проблему «телескопа размером с Землю»?', 'Объединили радиотелескопы в разных частях планеты', 'Построили огромный телескоп', 'Отправили камеру к чёрной дыре', 'Сфотографировали Луну', 'Третий абзац: восемь телескопов работали вместе.'],
      ['Зачем автор сравнивает задачу с апельсином на Луне?', 'Чтобы показать, насколько мала и далека цель', 'Чтобы рассказать о Луне', 'Чтобы объяснить цвет чёрной дыры', 'Чтобы пошутить о еде', 'Сравнение помогает представить масштаб задачи.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Health',
    emoji: '😴',
    title: 'Your Secret Superpower: Sleep',
    lead: 'Teenagers who sleep well learn faster, feel happier and even grow taller.',
    body: [
      'Doctors say that teenagers need eight to ten hours of sleep every night. Yet many students go to bed after midnight, scrolling through their phones, and wake up tired. They often think that sleep is wasted time. Science says the opposite.',
      'While you sleep, your brain is busy. It moves new information into long-term memory, so what you studied in the evening is easier to remember in the morning. In one experiment, students who slept after learning remembered much more than those who stayed awake.',
      'Sleep also helps your body grow. Much of the growth hormone is released during deep sleep. A lack of sleep, on the other hand, makes it harder to concentrate, increases stress and can even make you more likely to catch a cold.',
      'So what can you do? Try to go to bed at the same time every day, put your phone away an hour before sleep and keep your room dark and cool. It may be the easiest way to get better results at school.',
    ],
    words: [['scroll', 'to move up and down on a screen'], ['hormone', 'a chemical that controls body processes'], ['concentrate', 'to give all your attention to something']],
    fact: 'The light from phone screens can make the brain think it is still daytime.',
    think: 'How many hours did you sleep last night? What could you change this week?',
    q: [
      ['What is the writer\u2019s main point?', 'Sleep is very important for learning, health and growth', 'Phones are always bad', 'Teenagers sleep too much', 'Experiments about sleep are boring', 'The text explains the benefits of sleep.'],
      ['What happens to new information while we sleep?', 'It moves into long-term memory', 'It is deleted', 'It turns into dreams only', 'Nothing happens', 'Paragraph 2 explains this.'],
      ['Why does the writer call sleep a "secret superpower"?', 'It gives many benefits that people often don\u2019t notice', 'It lets you fly in dreams', 'Only a few people can sleep', 'It is a secret medicine', 'The title suggests hidden, powerful benefits.'],
    ],
  },
]

export const READING_START = '2026-12-26'
export const LANG_NAME: Record<Lang, string> = { kz: 'Қазақша', ru: 'Орысша', en: 'English' }
export const wordCount = (a: Article) => a.body.join(' ').split(/\s+/).filter(Boolean).length
/** Оқу уақыты (минут): ~120 сөз/минут */
export const readMinutes = (a: Article) => Math.max(1, Math.round(wordCount(a) / 120))
