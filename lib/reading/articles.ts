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
    rubric: 'Технология',
    emoji: '🤖',
    title: 'Жасанды интеллект шынымен «ойлай» ма?',
    lead: 'Чат-бот сабағыңды түсіндіріп, өлең жазып береді. Бірақ оның ішінде не болып жатыр?',
    body: [
      'Бүгін миллиондаған адам жасанды интеллектімен (ЖИ) күнде сөйлеседі. Ол сұраққа жауап береді, мәтін аударады, тіпті сурет салады. Сырттай қарағанда, ол біз сияқты ойлайтындай көрінеді.',
      'Шын мәнінде, мұндай чат-боттар — өте үлкен «болжағыш». Олар интернеттегі миллиардтаған мәтінді оқып үйренген. Сен сұрақ жазғанда, жүйе келесі қандай сөз келуі ықтимал екенін есептеп, жауапты сөзбе-сөз құрастырады. Бұл — адамның ойлауына ұқсамайтын, бірақ таңғаларлық күшті тәсіл.',
      'Сондықтан ЖИ кейде қателеседі. Ол жоқ кітаптың атын немесе болмаған оқиғаны сенімді түрде айтып жіберуі мүмкін. Ғалымдар мұны «галлюцинация» деп атайды. Демек, ЖИ айтқанның бәріне соқыр сенуге болмайды — маңызды деректі әрқашан тексеру керек.',
      'ЖИ — керемет көмекші, бірақ ол сенің орныңа ойламайды. Оны дұрыс сұрақ қоюға, түсінбегенді түсіндіруге пайдалан. Ал үй жұмысын толық соған жаздырсаң, ең бастысы — өз миыңның жаттығуы — жоғалады.',
    ],
    words: [['ықтимал', 'болуы мүмкін'], ['галлюцинация', 'жоқ нәрсені бар деп айту'], ['соқыр сену', 'тексермей сене салу']],
    fact: 'Қазіргі үлкен тілдік модельдерді үйрету үшін мыңдаған қуатты компьютер бірнеше апта бойы жұмыс істейді.',
    think: 'ЖИ-ді оқуда қалай пайдалансаң, ол саған шынымен көмектеседі? Бір мысал ойлап тап.',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'ЖИ — күшті көмекші, бірақ оның жауабын тексеріп, ақылмен пайдалану керек', 'ЖИ адамнан ақылды, оған толық сенуге болады', 'ЖИ ешқашан қателеспейді', 'ЖИ-ді мектепте пайдалануға тыйым салу керек', 'Мәтін ЖИ-дің күші мен шектеулерін көрсетеді.'],
      ['Чат-бот жауапты қалай құрастырады?', 'Келесі ықтимал сөзді есептеп, сөзбе-сөз құрайды', 'Адам сияқты ойланып шешім қабылдайды', 'Дайын жауаптарды кітаптан көшіреді', 'Мұғалімдерден сұрайды', 'Екінші абзацта: келесі сөзді болжайды.'],
      ['Автор неге «өз миыңның жаттығуы жоғалады» дейді?', 'Тапсырманы өзің орындамасаң, ойлау қабілетің дамымайды', 'ЖИ миға зиян келтіреді', 'Үй жұмысы жоқ болып кетеді', 'Мұғалім бәрібір біледі', 'Ойлау да бұлшықет сияқты — жаттықпаса әлсірейді.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Мозг и гаджеты',
    emoji: '📱',
    title: 'Почему так трудно оторваться от ленты коротких видео',
    lead: 'Ты открыл приложение «на минутку», а прошёл час. Это не случайность.',
    body: [
      'Приложения с короткими видео устроены очень хитро. Алгоритм следит за каждым твоим действием: сколько секунд ты смотрел ролик, пересматривал ли его, поставил ли лайк. Уже через несколько десятков видео система довольно точно понимает, что тебя цепляет, и показывает именно это.',
      'Второй секрет — непредсказуемость. Ты не знаешь, будет ли следующее видео скучным или невероятно смешным. Мозг обожает такие «сюрпризы»: в ожидании награды он выделяет дофамин — вещество, которое создаёт желание продолжать. Тот же принцип используют игровые автоматы.',
      'К тому же у ленты нет конца. В книге есть последняя страница, у серии — финальные титры, а лента бесконечна. Поэтому остановиться приходится усилием воли.',
      'Что помогает? Ставить таймер, убирать телефон во время учёбы и заранее решать, сколько времени ты потратишь. Важно не запрещать себе всё, а управлять вниманием самому — а не отдавать его алгоритму.',
    ],
    words: [['алгоритм', 'набор правил, по которым работает программа'], ['дофамин', 'вещество в мозге, связанное с желанием и наградой'], ['усилие воли', 'решение, которое требует силы характера']],
    fact: 'Исследователи считают, что после отвлечения на телефон мозгу нужно несколько минут, чтобы снова полностью сосредоточиться.',
    think: 'Сколько времени в день ты проводишь в коротких видео? Хотел бы ты это изменить?',
    q: [
      ['Какова главная мысль текста?', 'Ленты коротких видео специально устроены так, чтобы удерживать внимание', 'Короткие видео полезны для учёбы', 'Дофамин вреден для мозга', 'Алгоритмы не знают ничего о пользователях', 'Текст объясняет, почему от ленты трудно оторваться.'],
      ['Что делает алгоритм?', 'Изучает поведение пользователя и подбирает видео', 'Выбирает видео случайно', 'Показывает только новости', 'Блокирует скучные ролики навсегда', 'Первый абзац: следит за действиями и показывает то, что цепляет.'],
      ['Зачем автор сравнивает ленту с игровым автоматом?', 'Оба используют непредсказуемую награду', 'В ленте можно выиграть деньги', 'Оба запрещены детям', 'У обоих есть последняя страница', 'Второй абзац: тот же принцип ожидания награды.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Gaming',
    emoji: '🎮',
    title: 'Esports: Can Playing Games Be a Real Job?',
    lead: 'Professional gamers train like athletes — and the best of them play in front of huge crowds.',
    body: [
      'Twenty years ago, most parents would laugh at the idea that playing video games could be a career. Today, esports tournaments fill large arenas, millions of fans watch them online, and the top players earn prize money and salaries.',
      'But being a pro gamer is not just "playing all day". Professional teams have coaches, analysts and sometimes even psychologists. Players practise strategies for many hours, watch videos of their opponents and study every mistake. Fast reactions matter, but so do teamwork, calm thinking under pressure and good communication.',
      'Health is a big part of the job too. Sitting for hours can cause back and wrist problems, so many teams include physical exercise, healthy food and regular sleep in their training plans. In 2023, the International Olympic Committee even held its first Olympic Esports Week in Singapore.',
      'Still, very few players reach the top, and careers are often short. That is why many young gamers choose related jobs instead: game design, programming, streaming, event management or sports journalism. Loving games can lead to many professions.',
    ],
    words: [['arena', 'a large building for sports or shows'], ['opponent', 'the person or team you play against'], ['pressure', 'stress when something important depends on you']],
    fact: 'Some professional esports players retire in their mid-twenties because reaction speed starts to slow down.',
    think: 'Which job connected to games would suit you best: player, designer, programmer or commentator? Why?',
    q: [
      ['What is the main idea of the text?', 'Esports is a real but very demanding career with many related jobs', 'Playing games all day is the easiest job', 'Esports will replace traditional sports', 'Parents should stop children from gaming', 'The text shows both the opportunities and the difficulties.'],
      ['Which skill is NOT mentioned as important for pro gamers?', 'Drawing pictures', 'Teamwork', 'Calm thinking under pressure', 'Good communication', 'Paragraph 2 lists teamwork, calm thinking and communication.'],
      ['Why does the writer mention game design and programming?', 'To show other career paths for people who love games', 'To prove that pro gaming is boring', 'To explain how tournaments work', 'To describe Olympic Esports Week', 'The last paragraph lists related professions.'],
    ],
  },
  {
    lang: 'kz',
    rubric: 'Технология',
    emoji: '📲',
    title: 'Қалтаңдағы суперкомпьютер: смартфонның ішінде не бар?',
    lead: 'Адамды Айға жеткізген компьютерлерден мыңдаған есе күшті құрылғы күнде қолыңда жүр.',
    body: [
      '1969 жылы адамдарды Айға жеткізген «Аполлон» кемесінің компьютері бүгінгі арзан смартфоннан мыңдаған есе әлсіз болған. Ал қазір мұндай қуат әр оқушының қалтасында жүр.',
      'Смартфонның «миы» — процессор. Ол тырнақтай ғана чип, бірақ ішінде миллиардтаған кішкентай транзистор бар. Олар секундына миллиардтаған есептеу жасап, ойынды, бейнені, камераны басқарады.',
      'Телефонның ішінде сирек металдар да көп. Батареяда литий мен кобальт, экранда индий, ал электр тізбектерінде тіпті алтынның аз мөлшері болады. Бұл металдарды жер астынан өндіру қиын әрі табиғатқа зиянды.',
      'Сондықтан ескі телефонды қоқысқа лақтыру — үлкен ысырап. Әлемде жыл сайын миллиондаған тонна электрондық қалдық жиналады, ал оның аз бөлігі ғана қайта өңделеді. Ескі құрылғыны арнайы қабылдау орнына тапсыру — кішкене болса да, планетаға көмек.',
    ],
    words: [['процессор', 'компьютердің есептейтін басты бөлігі'], ['сирек металл', 'табиғатта аз кездесетін металл'], ['ысырап', 'бекер шашылу, жоғалту']],
    fact: 'Бір тонна ескі смартфоннан бір тонна алтын кенінен гөрі көбірек алтын алуға болады деп есептеледі.',
    think: 'Үйіңде қолданылмайтын ескі телефон бар ма? Оны не істеуге болар еді?',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Смартфон — өте күшті, құнды металдарға толы құрылғы, оны дұрыс тастау керек', 'Смартфон тек ойын ойнауға арналған', '«Аполлон» компьютері смартфоннан күшті болған', 'Телефонда металл жоқ', 'Мәтін смартфонның күші мен ішіндегі ресурстар туралы.'],
      ['Смартфонның батареясында қандай металдар бар?', 'Литий мен кобальт', 'Алтын мен күміс', 'Темір мен мыс', 'Индий мен алюминий', 'Үшінші абзацта жазылған.'],
      ['Автор неге ескі телефонды тастауды «ысырап» дейді?', 'Ішіндегі құнды металдар жоғалады', 'Телефон қымбат тұрады', 'Ескі телефон әлі жұмыс істейді', 'Қоқыс жәшігі тез толады', 'Құнды, өндіруі қиын металдар бекер кетеді.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Технологии',
    emoji: '🎨',
    title: 'Как нейросеть рисует картинку из слов',
    lead: 'Пишешь «кот-космонавт на Луне» — и через несколько секунд получаешь картинку. Как это возможно?',
    body: [
      'Нейросети, которые рисуют по описанию, обучали на огромном количестве изображений с подписями. Глядя на миллионы пар «картинка — текст», программа научилась связывать слова с формами, цветами и стилями.',
      'Самое удивительное — как рождается изображение. Многие такие системы начинают не с пустого листа, а с «шума» — хаотичных цветных точек, как на экране старого телевизора без сигнала. Затем шаг за шагом нейросеть убирает лишнее, будто скульптор, отсекающий куски камня, пока не появится то, что ты описал.',
      'Но вместе с возможностями появились и споры. Художники спрашивают: честно ли обучать программы на их работах без разрешения? А ещё такие картинки могут использовать для обмана — например, создать фальшивое фото события, которого не было.',
      'Поэтому важно уметь пользоваться этой технологией честно: указывать, что изображение создано нейросетью, и не выдавать его за настоящее фото.',
    ],
    words: [['хаотичный', 'беспорядочный, без системы'], ['отсекать', 'отрезать лишнее'], ['фальшивый', 'ненастоящий, поддельный']],
    fact: 'Чтобы создать одну картинку, нейросеть может делать несколько десятков шагов «очистки» от шума.',
    think: 'Нужно ли всегда подписывать картинки, созданные нейросетью? Почему?',
    q: [
      ['О чём текст в целом?', 'Как нейросети создают изображения и какие споры это вызывает', 'Как стать художником', 'История старых телевизоров', 'Как фотографировать котов', 'Текст объясняет принцип работы и проблемы.'],
      ['С чего начинают многие нейросети при создании картинки?', 'С шума из хаотичных точек', 'С чистого белого листа', 'С фотографии автора', 'С готового рисунка художника', 'Второй абзац: начинают с «шума».'],
      ['Зачем автор сравнивает нейросеть со скульптором?', 'Чтобы показать, что изображение появляется постепенно, через удаление лишнего', 'Потому что нейросеть работает с камнем', 'Чтобы рассказать об истории скульптуры', 'Потому что скульпторы создали нейросети', 'Скульптор отсекает лишнее — так и нейросеть убирает шум.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Space',
    emoji: '🚀',
    title: 'Space Tourism: Would You Buy a Ticket to Space?',
    lead: 'For sixty years only astronauts could go to space. Now tourists are joining them.',
    body: [
      'For most of history, space was only for highly trained astronauts chosen by governments. But in the last few years, private companies have started selling trips to people who simply want to see the Earth from above.',
      'There are two main types of trips. A short suborbital flight lasts from about ten minutes to an hour: the rocket goes up past the edge of space, passengers float without gravity for a few minutes, look at the curve of the Earth, and then come back down. An orbital trip is much longer and more expensive — the spacecraft circles the planet for days.',
      'In 2021, the actor William Shatner, famous for playing a starship captain, flew to space at the age of 90. In the same year, four people with no professional astronaut training spent three days orbiting the Earth on a private mission.',
      'Today a ticket still costs hundreds of thousands of dollars, so very few people can afford it. But the same happened with air travel a hundred years ago. Many experts believe that one day a trip to space might be as normal as a long flight.',
    ],
    words: [['suborbital', 'going up to space but not circling the Earth'], ['curve', 'a line that bends'], ['afford', 'to have enough money for something']],
    fact: 'From space, astronauts can see sixteen sunrises and sixteen sunsets every day while orbiting the Earth.',
    think: 'If space trips became cheap, would you go? What would you want to see?',
    q: [
      ['What is the text mainly about?', 'How space travel is becoming possible for ordinary people', 'The life of William Shatner', 'How to train to be an astronaut', 'The history of air travel', 'The text describes the beginning of space tourism.'],
      ['What happens on a suborbital flight?', 'Passengers float for a few minutes and return', 'Passengers circle the Earth for days', 'The rocket lands on the Moon', 'Passengers stay at a space station', 'Paragraph 2 explains the short flight.'],
      ['Why does the writer mention air travel a hundred years ago?', 'To suggest that space trips may become cheaper and more common', 'To show that planes are dangerous', 'To compare ticket prices exactly', 'To explain how rockets fly', 'Air travel was once rare and expensive too.'],
    ],
  },
  {
    lang: 'kz',
    rubric: 'Болашақ',
    emoji: '🔋',
    title: 'Электромобиль: болашақ па, әлде сән бе?',
    lead: 'Көшеде түтінсіз, үнсіз жүретін көліктер көбейіп келеді. Олар шынымен әлемді құтқара ма?',
    body: [
      'Электромобильде бензин құятын бак жоқ: оның орнына үлкен аккумулятор бар. Ол электр қозғалтқышын қозғалтады. Сондықтан мұндай көлік жүргенде түтін шығармайды, шу да аз болады.',
      'Бірақ бәрі соншалықты қарапайым емес. Біріншіден, аккумуляторды жасау үшін литий, никель сияқты металдар өндіріледі — бұл да табиғатқа әсер етеді. Екіншіден, көлікті зарядтайтын электр қайдан келеді? Егер ол көмір жағатын станциядан келсе, ауа бәрібір ластанады.',
      'Үшінші мәселе — аяз. Қатты суықта аккумулятордың қуаты тез таусылады, сондықтан Астана сияқты суық қалаларда электромобиль бір зарядпен азырақ жол жүреді. Зарядтау станциялары да әлі барлық жерде жоқ.',
      'Соған қарамастан, инженерлер аккумуляторды жылдам әрі арзан етуге тырысуда, ал күн мен жел станциялары көбейіп келеді. Мүмкін, сен көлік жүргізетін кезде, бензинмен жүретін машина сирек кездесетін болар.',
    ],
    words: [['аккумулятор', 'электр энергиясын жинайтын құрылғы'], ['ластану', 'кірлену, зиянды заттарға толу'], ['заряд', 'аккумулятордағы электр қуаты']],
    fact: 'Электромобильдің қозғалтқышы бензин қозғалтқышынан әлдеқайда аз бөлшектен тұрады.',
    think: 'Сенің қалаңда электромобильге не кедергі болуы мүмкін? Қалай шешер едің?',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Электромобильдің пайдасы да, шешілмеген мәселелері де бар', 'Электромобиль — мүлдем зиянсыз', 'Электромобиль суықта жақсы жүреді', 'Бензинді көліктер жоғалып кетті', 'Мәтін артықшылықтар мен кемшіліктерді салыстырады.'],
      ['Неге суық қалада электромобиль азырақ жүреді?', 'Аязда аккумулятордың қуаты тез таусылады', 'Суықта жол тайғақ', 'Қалада зарядтау станциясы көп', 'Қозғалтқыш қатып қалады', 'Үшінші абзацта жазылған.'],
      ['Автор «электр қайдан келеді?» деп неге сұрайды?', 'Электр көмірден алынса, ауа бәрібір ластанатынын көрсету үшін', 'Электрдің бағасын білу үшін', 'Оқырманды шатастыру үшін', 'Электромобильдің жылдамдығын анықтау үшін', 'Көліктің тазалығы электр көзіне байланысты.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Роботы',
    emoji: '🦾',
    title: 'Как роботы учатся ходить и не падать',
    lead: 'Видео с танцующими роботами набирают миллионы просмотров. Но научить робота ходить — очень трудно.',
    body: [
      'Для человека ходьба кажется простой: мы не думаем о каждом шаге. Но на самом деле мозг каждую секунду решает сложнейшую задачу — удерживает равновесие, учитывает неровности дороги и скорость. Научить этому машину инженеры пытались десятилетиями.',
      'Раньше каждое движение робота программировали вручную: «подними ногу на 10 сантиметров, перенеси вес вперёд». Такие роботы падали от малейшего толчка. Сейчас используют другой подход — обучение методом проб и ошибок.',
      'Робота сначала «запускают» в виртуальный мир на компьютере. Там его цифровая копия миллионы раз пытается идти, падает, получает «штраф» и пробует снова. За несколько часов в симуляции робот набирает опыт, на который в реальности ушли бы годы. Потом эти навыки переносят в настоящее железное тело.',
      'Так появились роботы, которые поднимаются по лестнице, открывают двери и даже делают сальто. В будущем они смогут помогать спасателям в завалах, работать на складах и ухаживать за пожилыми людьми.',
    ],
    words: [['равновесие', 'состояние, когда не падаешь'], ['симуляция', 'модель реального мира на компьютере'], ['завал', 'груда обломков после разрушения']],
    fact: 'В симуляции можно одновременно обучать тысячи копий одного робота.',
    think: 'В какой профессии робот был бы самым полезным помощником? А где он не заменит человека?',
    q: [
      ['Какова главная мысль текста?', 'Современные роботы учатся ходить методом проб и ошибок в виртуальном мире', 'Роботы ходят лучше людей', 'Ходьба — очень простая задача', 'Роботов нельзя научить ходить', 'Текст описывает новый способ обучения роботов.'],
      ['Почему старые роботы часто падали?', 'Их движения программировали вручную, и они не умели подстраиваться', 'Они были слишком тяжёлыми', 'У них не было ног', 'Их обучали в симуляции', 'Второй абзац: падали от малейшего толчка.'],
      ['Почему обучение в симуляции такое быстрое?', 'Цифровая копия может пробовать миллионы раз за короткое время', 'В симуляции нет гравитации', 'Робот не падает в симуляции', 'Инженеры управляют каждым шагом', 'Третий абзац: опыт лет за несколько часов.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Internet',
    emoji: '😂',
    title: 'Why Do Memes Spread So Fast?',
    lead: 'A funny picture can travel around the world in a day. Scientists have studied why.',
    body: [
      'The word "meme" is older than the internet. In 1976, the biologist Richard Dawkins used it in his book "The Selfish Gene" to describe ideas, songs or habits that spread from person to person, a bit like genes pass from parents to children.',
      'Internet memes follow the same rule: the ones that are easy to copy and change survive. A good meme usually has a simple template — a picture with a short caption — so anyone can make their own version in seconds. Each new version helps the meme travel further.',
      'Memes also spread because they make us feel something. When people share a meme, they often say, "That\u2019s so me!" Memes help us joke about stress, school or everyday problems and show friends that we understand each other. In a way, they are a new kind of inside joke for millions of people.',
      'However, memes can also spread false information or hurt people. Before you share something, it is worth asking: is it true, and is it kind?',
    ],
    words: [['template', 'a basic pattern that you can fill in'], ['caption', 'short text under or on a picture'], ['inside joke', 'a joke only a group of friends understands']],
    fact: 'Some memes have been popular for more than ten years by constantly changing their captions.',
    think: 'What makes a meme funny to you? Can a meme ever be harmful?',
    q: [
      ['What is the main idea of the text?', 'Memes spread because they are easy to copy and connect people emotionally', 'Memes were invented by internet companies', 'Memes are always harmless', 'Richard Dawkins created the first internet meme', 'The text explains the reasons memes spread.'],
      ['Where did the word "meme" first appear?', 'In a biology book from 1976', 'On a social network', 'In a dictionary of slang', 'In a school textbook', 'Paragraph 1: Dawkins, "The Selfish Gene".'],
      ['Why does the writer end with two questions?', 'To encourage readers to think before sharing', 'To test readers\u2019 knowledge', 'To start a new meme', 'To criticise Richard Dawkins', 'The questions remind readers to check truth and kindness.'],
    ],
  },
  {
    lang: 'kz',
    rubric: 'Мамандық',
    emoji: '🚁',
    title: 'Дрон: ойыншықтан мамандыққа дейін',
    lead: 'Бір кездері тек ойыншық болған ұшқышсыз аппараттар бүгін егін егіп, адам құтқарып жүр.',
    body: [
      'Дрон — ұшқышсыз ұшатын аппарат. Оны жерден пульт немесе бағдарлама арқылы басқарады. Он жыл бұрын дрон көбіне қымбат ойыншық саналатын, ал қазір ол көптеген салада нағыз көмекшіге айналды.',
      'Ауыл шаруашылығында дрондар егістікті аралап, өсімдіктердің ауырғанын суреттерден анықтайды және тыңайтқышты дәл қажет жерге себеді. Бұл уақыт пен ақшаны үнемдейді. Құрылыста олар биік ғимараттарды тексереді, ал кино түсірушілер олармен әдемі әуе кадрларын түсіреді.',
      'Ең маңыздысы — дрондар адам өмірін сақтауға көмектеседі. Тауда адасқан туристі жылу түсіретін камерамен түнде іздеуге, су тасқыны кезінде көмек жеткізуге, өрттің қай бағытта таралып жатқанын бақылауға болады.',
      'Сондықтан «дрон операторы» — жаңа әрі сұранысқа ие мамандық. Бұл үшін физика, математика, бағдарламалау және ағылшын тілін білу керек. Бірақ есте сақта: дронды кез келген жерде ұшыруға болмайды, оның да өз ережелері мен заңдары бар.',
    ],
    words: [['ұшқышсыз', 'ішінде ұшқышы жоқ'], ['тыңайтқыш', 'өсімдікке берілетін қоректік зат'], ['сұраныс', 'көп адамға керек болу']],
    fact: 'Кейбір дрондар жылу түсіретін камера арқылы түнде де адамды тауып алады.',
    think: 'Дронды сенің қалаңда немесе ауылыңда қандай пайдалы іске қолдануға болар еді?',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Дрондар көп салада пайдалы құралға және жаңа мамандыққа айналды', 'Дрон — тек балаларға арналған ойыншық', 'Дронды кез келген жерде ұшыруға болады', 'Дрондар тек кино түсіреді', 'Мәтін дрондардың түрлі салада қолданылуын көрсетеді.'],
      ['Ауыл шаруашылығында дрон не істейді?', 'Өсімдіктердің ауруын анықтап, тыңайтқыш себеді', 'Жерді жыртады', 'Малды бағады', 'Астықты дүкенге жеткізеді', 'Екінші абзацта жазылған.'],
      ['Автор соңында ережелер туралы неге ескертеді?', 'Дрон пайдалы болса да, оны жауапкершілікпен қолдану керек', 'Дрондарға тыйым салынған', 'Ережелер өте оңай', 'Дронның бағасы қымбат', 'Пайдалы құралдың да шектеуі бар.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Внимание',
    emoji: '🎯',
    title: 'Миф о многозадачности: почему нельзя делать всё сразу',
    lead: 'Музыка, чат и домашка одновременно? Учёные говорят, что так работает хуже.',
    body: [
      'Многим кажется, что они умеют делать несколько дел одновременно: решать задачи, отвечать в чате и смотреть видео. На самом деле мозг почти не умеет по-настоящему думать о двух сложных вещах сразу. Он просто очень быстро переключается между ними.',
      'И каждое переключение стоит дорого. После того как ты отвлёкся на сообщение, мозгу нужно время, чтобы снова вспомнить, на чём ты остановился. В итоге задание занимает больше времени, а ошибок становится больше. Исследования показывают, что люди, которые постоянно переключаются, хуже запоминают новое.',
      'Хорошая новость: концентрацию можно тренировать, как мышцу. Один из популярных способов — «метод помидора». Ты ставишь таймер на 25 минут и работаешь только над одним делом, без телефона. Потом — короткий перерыв на 5 минут. После четырёх таких циклов — длинный отдых.',
      'Попробуй сделать домашнее задание так хотя бы один раз. Скорее всего, ты удивишься, насколько быстрее всё получится.',
    ],
    words: [['переключаться', 'переходить от одного дела к другому'], ['концентрация', 'умение сосредоточиться'], ['цикл', 'повторяющийся круг действий']],
    fact: 'Метод получил название от кухонного таймера в форме помидора, которым пользовался его автор.',
    think: 'Что отвлекает тебя чаще всего, когда ты учишься? Как это убрать?',
    q: [
      ['Какова главная мысль текста?', 'Делать несколько дел сразу менее эффективно, а концентрацию можно тренировать', 'Многозадачность — лучший способ учиться', 'Телефон помогает делать домашнее задание', 'Перерывы мешают работе', 'Текст опровергает миф и даёт совет.'],
      ['Что на самом деле делает мозг при «многозадачности»?', 'Быстро переключается между делами', 'Думает о двух делах одновременно', 'Отключается', 'Работает в два раза быстрее', 'Первый абзац.'],
      ['Почему автор сравнивает концентрацию с мышцей?', 'Её можно развить регулярной тренировкой', 'Она находится в руках', 'Она устаёт от спорта', 'Её нельзя изменить', 'Как мышцу, концентрацию тренируют.'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Media',
    emoji: '🕵️',
    title: 'Deepfakes: Can You Still Believe Your Eyes?',
    lead: 'Artificial intelligence can now make videos of people saying things they never said.',
    body: [
      'A "deepfake" is a fake video, photo or voice recording made with artificial intelligence. The computer studies many real images or recordings of a person and then creates new ones that look and sound almost exactly like them.',
      'Some deepfakes are harmless fun, like putting your face on a film character. But others are dangerous. Fake videos of politicians can spread false news, and criminals have used copied voices to trick people into sending money, pretending to be a relative in trouble.',
      'So how can you protect yourself? First, check the source: who posted the video, and do trusted news websites report the same thing? Second, look carefully — some fakes still have strange lighting, blurry edges around the face or unnatural mouth movements. Third, if a message asks for money urgently, call the person back on a number you already know.',
      'The most important skill is not technical. It is the habit of stopping for a moment and asking, "Is this real?" before believing or sharing.',
    ],
    words: [['harmless', 'not dangerous'], ['trick', 'to make someone believe something false'], ['urgently', 'needing to be done very quickly']],
    fact: 'Some companies are developing digital "watermarks" to show when an image was made by AI.',
    think: 'Have you ever seen a video online and later found out it was fake? How could you have checked?',
    q: [
      ['What is the main purpose of the text?', 'To explain what deepfakes are and how to protect yourself', 'To teach how to make deepfakes', 'To prove that all videos are fake', 'To advertise a news website', 'The text explains the danger and gives advice.'],
      ['What should you do if a message asks for money urgently?', 'Call the person back on a number you already know', 'Send the money quickly', 'Share the message with friends', 'Ignore all messages forever', 'Paragraph 3, third tip.'],
      ['What does the writer mean by "the most important skill is not technical"?', 'Critical thinking matters more than special software', 'You need to be a programmer', 'Technology cannot help at all', 'Deepfakes are easy to spot', 'The habit of checking is the key.'],
    ],
  },
  {
    lang: 'kz',
    rubric: 'Медиа',
    emoji: '🎬',
    title: 'Блогер болу оңай ма? Камераның арғы жағы',
    lead: 'Бір минуттық бейненің артында сағаттар бойғы еңбек тұр.',
    body: [
      'Көп оқушы блогер болуды армандайды: үйден шықпай-ақ танымал болып, ақша табу оңай сияқты көрінеді. Бірақ табысты блогерлердің өздері мұны нағыз жұмыс деп атайды.',
      'Бір қысқа бейне үшін алдымен идея ойлап табу, сценарий жазу, бірнеше рет түсіру, монтаждау, мәтін мен музыка қосу керек. Көрермен бір минут көретін нәрсеге кейде бір күн кетеді. Ең бастысы — тұрақтылық: аптасына бірнеше рет сапалы контент шығарып тұру.',
      'Әлеуметтік желінің алгоритмі де оңай емес. Бүгін бейнең миллион қаралым жинап, ертең ешкім көрмеуі мүмкін. Сондықтан блогерлер статистиканы талдап, аудиториясын зерттеп, үнемі жаңа нәрсе үйренеді. Бұл маркетинг, психология және дизайн дағдыларын талап етеді.',
      'Тағы бір маңызды нәрсе — цифрлық із. Интернетке жүктелген бейне жылдар бойы сақталады. Сондықтан бүгін не жариялайтыныңды ойлан: болашақта сені университет, жұмыс беруші немесе өз балаң көруі мүмкін.',
    ],
    words: [['сценарий', 'бейненің алдын ала жазылған жоспары'], ['монтаж', 'түсірілген кадрларды кесіп, біріктіру'], ['цифрлық із', 'интернетте қалатын сен туралы ақпарат']],
    fact: 'Көп блогер бір бейнені жариялау үшін ондаған дубль түсіреді.',
    think: 'Егер өз арнаңды ашсаң, қандай пайдалы тақырыпта бейне түсірер едің?',
    q: [
      ['Мәтіннің негізгі ойы қандай?', 'Блогерлік — көп еңбек пен жауапкершілікті талап ететін жұмыс', 'Блогер болу өте оңай', 'Блогерлер ешқашан жұмыс істемейді', 'Бейнені интернеттен өшіру оңай', 'Мәтін блогерліктің шын келбетін көрсетеді.'],
      ['Мәтін бойынша блогерге ең маңыздысы не?', 'Тұрақты түрде сапалы контент шығару', 'Қымбат камера сатып алу', 'Тек бір рет танымал болу', 'Алгоритмді елемеу', 'Екінші абзац: ең бастысы — тұрақтылық.'],
      ['Автор «цифрлық із» туралы не үшін айтады?', 'Жарияланған нәрсе ұзақ сақталып, болашақта әсер етуі мүмкін екенін ескерту үшін', 'Бейнелердің сапасын жақсарту үшін', 'Блогерлердің табысын есептеу үшін', 'Алгоритмді түсіндіру үшін', 'Төртінші абзацта ескерту бар.'],
    ],
  },
  {
    lang: 'ru',
    rubric: 'Наука будущего',
    emoji: '⚛️',
    title: 'Квантовый компьютер простыми словами',
    lead: 'Его называют компьютером будущего. Чем он отличается от того, что у тебя на столе?',
    body: [
      'Обычный компьютер думает с помощью битов. Бит похож на выключатель: он может быть либо «0», либо «1». Все фотографии, игры и видео — это огромные цепочки нулей и единиц.',
      'В квантовом компьютере вместо битов используют кубиты. Благодаря законам квантовой физики кубит может находиться в особом состоянии, которое как бы объединяет «0» и «1» одновременно, пока его не измерили. Представь монетку, которая крутится на столе: пока она вращается, она ни орёл, ни решка.',
      'Это свойство позволяет квантовым компьютерам решать некоторые особые задачи гораздо быстрее обычных — например, моделировать молекулы для новых лекарств или искать лучшие маршруты среди миллионов вариантов.',
      'Но построить такой компьютер очень сложно. Кубиты очень «нежные»: малейшее тепло или вибрация разрушают их состояние. Поэтому многие квантовые компьютеры охлаждают почти до абсолютного нуля — это холоднее, чем в открытом космосе. Учёным ещё предстоит много работы, и, возможно, кто-то из вас её продолжит.',
    ],
    words: [['бит', 'самая маленькая единица информации'], ['вибрация', 'дрожание, мелкие колебания'], ['абсолютный ноль', 'самая низкая возможная температура']],
    fact: 'Абсолютный ноль — это примерно −273 °C.',
    think: 'Какую задачу человечества ты бы решил с помощью сверхмощного компьютера?',
    q: [
      ['О чём этот текст?', 'Чем квантовый компьютер отличается от обычного и почему его трудно построить', 'Как купить квантовый компьютер', 'Как устроены монеты', 'Почему в космосе холодно', 'Текст объясняет принцип и сложности.'],
      ['Чем кубит отличается от бита?', 'Может находиться в состоянии, объединяющем 0 и 1', 'Бывает только 0', 'Бывает только 1', 'Он больше по размеру', 'Второй абзац.'],
      ['Зачем автор приводит пример с монеткой?', 'Чтобы наглядно объяснить сложное квантовое состояние', 'Чтобы рассказать об азартных играх', 'Чтобы показать, что кубиты сделаны из металла', 'Чтобы объяснить охлаждение', 'Вращающаяся монетка — образ «и 0, и 1».'],
    ],
  },
  {
    lang: 'en',
    rubric: 'Sport',
    emoji: '⚽',
    title: 'Football Meets Data: The Numbers Behind the Goals',
    lead: 'Modern football clubs hire mathematicians as well as coaches.',
    body: [
      'Watch a professional football match closely and you might notice that players wear something like a small vest under their shirts. Inside is a GPS tracker that records how far and how fast each player runs. In a single match, a midfielder can cover more than ten kilometres.',
      'All this information goes to data analysts. They study which areas of the pitch a team controls, how often a player loses the ball and how tired the players become. Coaches use these numbers to plan training, prevent injuries and choose tactics for the next game.',
      'One popular statistic is called "expected goals", or xG. It shows how likely a shot is to become a goal, based on thousands of similar shots in the past. A shot from close range in front of the goal might have a high xG, while a shot from far away has a very low one.',
      'Data does not replace talent or passion, but it helps clubs make smarter decisions — and it has created new jobs for people who love both sport and maths.',
    ],
    words: [['tracker', 'a device that records movement'], ['pitch', 'the field where football is played'], ['injury', 'physical harm to the body']],
    fact: 'Some clubs now use data to find young talented players in leagues all over the world.',
    think: 'Which statistic would you like to track about yourself — in sport or in study?',
    q: [
      ['What is the main idea of the text?', 'Data analysis has become an important part of modern football', 'Football players do not need training', 'GPS trackers are used to find lost players', 'Mathematicians play football better', 'The text shows how data is used in football.'],
      ['What does "expected goals" (xG) show?', 'How likely a shot is to become a goal', 'How many goals a team will score in a season', 'How fast a player runs', 'How many fans watch a match', 'Paragraph 3 explains xG.'],
      ['Why does the writer say data "does not replace talent"?', 'Numbers help decisions, but players\u2019 skills and passion still matter most', 'Data is always wrong', 'Talent can be measured with GPS', 'Coaches don\u2019t use data', 'The last paragraph balances data and talent.'],
    ],
  },
]

export const READING_START = '2026-12-26'
export const LANG_NAME: Record<Lang, string> = { kz: 'Қазақша', ru: 'Орысша', en: 'English' }
export const wordCount = (a: Article) => a.body.join(' ').split(/\s+/).filter(Boolean).length
/** Оқу уақыты (минут): ~120 сөз/минут */
export const readMinutes = (a: Article) => Math.max(1, Math.round(wordCount(a) / 120))
