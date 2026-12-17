/*
 * AtoC · Pre-IELTS — курс жоспары: 21 желтоқсан – 28 мамыр, аптасына 3 сабақ (Дс / Ср / Жм).
 * Мереке күндері сабақ жоқ (1 қаңтар, 8 наурыз, 22 наурыз, 7 және 10 мамыр).
 * Әр сабақ: Reading (IELTS сұрақ түрлері) + Grammar + Vocabulary. Ай сайын толық сынақ.
 *
 * n, d, title, sk, goal, tip[], texts[] (немесе mock), gr — грамматика тақырыбы, vo — сөздік тақырыбы
 */
window.DE_COURSE = (() => {
  const EXAM_DAY = '2027-05-28';
  const MONTHS = [
    { id: '2026-12', name: 'Желтоқсан', aim: 'Деңгейді анықтау. Осы шақтар, сұрақ құру, өткен шақ. Отбасы, мектеп, мерекелер.' },
    { id: '2027-01', name: 'Қаңтар', aim: 'Өткен шақтар, Present Perfect, салыстыру, модаль етістіктер. IELTS-тің True / False / Not Given сұрағы.' },
    { id: '2027-02', name: 'Ақпан', aim: 'Шартты сөйлемдер, ырықсыз етіс, қатыстық сөйлемдер, төл және төлеу сөз. Тақырыптарды сәйкестендіру.' },
    { id: '2027-03', name: 'Наурыз', aim: 'Past Perfect, үшінші шарт, фразалық етістіктер, сөзжасам, коллокациялар. B1 деңгейіндегі мәтіндер.' },
    { id: '2027-04', name: 'Сәуір', aim: 'IELTS Reading тапсырма түрлері, парафраз, академиялық сөздік, уақытпен жұмыс.' },
    { id: '2027-05', name: 'Мамыр', aim: 'Қайталау, ұзын мәтіндер, қорытынды сынақ.' }
  ];

  const L = (n, d, title, sk, gr, vo, goal, tip, extra) => ({ n, d, title, sk, gr, vo, goal, tip, texts: extra && extra.mock ? undefined : [`a${n}r`, `a${n}g`, `a${n}v`], ...(extra || {}) });
  const MOCK = (n, d, title, id, goal) => ({ n, d, title, sk: 'mix', mock: id, goal, tip: ['Бір отырыста, таймермен, сөздіксіз тапсырыңыз.', 'Білмеген сұрақты бос қалдырмаңыз.', 'Нәтижені алдыңғы сынақпен салыстырыңыз.'] });
  const MINI = (n, d, title) => ({ n, d, title, sk: 'mix', goal: 'Соңғы апталардағы грамматика мен сөздікті аралас тексеру.', tip: ['Әр сұраққа 1 минут.', 'Қате жауаптың түсіндірмесін міндетті түрде оқыңыз.'], texts: [`a${n}r`, `a${n}g`, `a${n}v`] });

  const LESSONS = [
    /* ---------- Желтоқсан ---------- */
    MOCK(1, '2026-12-21', 'Диагностикалық сынақ', '1', 'Бастапқы деңгейді анықтау: Reading + Grammar + Vocabulary, 20 сұрақ.'),
    L(2, '2026-12-23', 'Present Simple · Daily routines', 'detail', 'Present Simple', 'Daily routines',
      'Күнделікті әрекетті сипаттау және мәтіннен нақты ақпарат табу.',
      ['he/she/it кезінде етістікке -s/-es жалғанады: she works, he watches.', 'Reading: сұрақтағы кілт сөзді мәтіннен іздеңіз — жауап сол маңда.']),
    L(3, '2026-12-25', 'Present Continuous · Family & friends', 'tfng', 'Present Simple vs Continuous', 'Family & friends',
      'Қазір болып жатқан әрекет пен әдеттегі әрекетті ажырату. True / False / Not Given-мен танысу.',
      ['now, at the moment, look! → Present Continuous; usually, every day → Present Simple.', 'TRUE — мәтін дәл осыны айтады; FALSE — мәтін керісінше айтады; NOT GIVEN — мәтінде бұл туралы ақпарат жоқ.']),
    L(4, '2026-12-28', 'Question forms · School life', 'main', 'Question forms', 'School life',
      'Сұрақты дұрыс құру және мәтіннің негізгі ойын табу.',
      ['Сұрақ реті: (Wh-) + көмекші етістік + бастауыш + етістік: Where do you live?', 'Негізгі ой — бүкіл мәтінді қамтитын сөйлем, бір абзацтың деталі емес.']),
    L(5, '2026-12-30', 'Past Simple · Holidays & celebrations', 'detail', 'Past Simple', 'Holidays & celebrations',
      'Өткен оқиғаны айту, бұрыс етістіктерді білу.',
      ['Дұрыс етістік: -ed (played); бұрыс етістік: go → went, see → saw.', 'Болымсыз және сұрақта did + етістіктің бірінші формасы: Did you go? I didn\'t see.']),

    /* ---------- Қаңтар ---------- */
    L(6, '2027-01-04', 'Past Continuous · Weather', 'tfng', 'Past Continuous', 'Weather',
      'Өткендегі ұзақ әрекетті және оны бөлген оқиғаны сипаттау.',
      ['was/were + -ing: I was walking when it started to rain.', 'TFNG: сөздің синонимін іздеңіз — сұрақ мәтіннің сөзін сирек қайталайды.']),
    L(7, '2027-01-06', 'Countable / uncountable · Food', 'vocab', 'some / any / much / many', 'Food & cooking',
      'Саналатын және саналмайтын зат есімдермен дұрыс сөз қолдану.',
      ['many — саналатын (many apples), much — саналмайтын (much water).', 'some — болымды сөйлемде, any — сұрақ пен болымсызда.']),
    L(8, '2027-01-08', 'Comparatives & superlatives · Cities', 'detail', 'Comparatives & superlatives', 'Cities & places',
      'Заттарды салыстыру, кесте мен мәтіннен ең үлкен/кішісін табу.',
      ['Қысқа сын есім: bigger, the biggest; ұзын: more expensive, the most expensive.', 'Ерекшелер: good → better → the best; bad → worse → the worst.']),
    L(9, '2027-01-11', 'Present Perfect · Travel', 'tfng', 'Present Perfect', 'Travel',
      'Өмірлік тәжірибе мен нәтижесі қазірге әсер ететін әрекетті айту.',
      ['have/has + V3: I have visited Turkey. ever, never, just, already, yet.', 'NOT GIVEN мен FALSE-ты шатастырмаңыз: мәтін қарсы айтса — FALSE, мүлде айтпаса — NOT GIVEN.']),
    L(10, '2027-01-13', 'Present Perfect vs Past Simple · Sport', 'main', 'Present Perfect vs Past Simple', 'Sport',
      'Нақты уақыт бар/жоқ сөйлемдерде шақты дұрыс таңдау. Абзацқа тақырып табу.',
      ['Нақты уақыт (yesterday, in 2020) → Past Simple. Уақыт айтылмаса / since, for → Present Perfect.', 'Абзац тақырыбы: бірінші сөйлем жиі негізгі ойды береді.']),
    MINI(11, '2027-01-15', 'Қайталау: 1-мини-тест'),
    L(12, '2027-01-18', 'Future forms · Technology', 'infer', 'will / going to / Present Continuous', 'Technology',
      'Болашақты білдірудің үш тәсілін ажырату. Мәтіннен қорытынды шығару.',
      ['going to — жоспар; will — сол сәттегі шешім, болжам; Present Continuous — келісілген кездесу.', 'Inference: жауап тура жазылмаған, бірақ мәтіннен логикалық шығады.']),
    L(13, '2027-01-20', 'Modals: can, must, have to · Health', 'detail', 'can / could / must / have to', 'Health & body',
      'Қабілет, міндет және ереже туралы айту.',
      ['must — сөйлеушінің өз пікірі бойынша міндет; have to — сырттан қойылған ереже.', 'mustn\'t — тыйым; don\'t have to — міндетті емес. Бұлар әртүрлі!']),
    L(14, '2027-01-22', 'Modals: should, might · Environment', 'tfng', 'should / might / may', 'Environment',
      'Кеңес беру және ықтималдықты айту.',
      ['should — кеңес; might/may — мүмкін болатын нәрсе.', 'TFNG: «all», «always», «only» сияқты күшті сөздерге назар аударыңыз.']),
    L(15, '2027-01-25', 'Articles · Animals & nature', 'vocab', 'a / an / the / —', 'Animals & nature',
      'Артикльді дұрыс қолдану, контекстен сөздің мағынасын табу.',
      ['a/an — бірінші рет аталған, белгісіз зат; the — белгілі, бұрын аталған немесе жалғыз зат.', 'Жалпы көпше/саналмайтын затта артикль жоқ: Cats like milk.']),
    L(16, '2027-01-27', 'Prepositions · Home & housing', 'main', 'Prepositions of time & place', 'Home & housing',
      'Уақыт пен орын предлогтары. Абзацтарға тақырып таңдау.',
      ['at 5 o\'clock, on Monday, in July / in 2027; at home, on the wall, in the room.', 'Тақырып таңдағанда абзацтың тек бір сөзіне емес, бүкіл ойына қараңыз.']),
    MOCK(17, '2027-01-29', '2-сынақ: қаңтар қорытындысы', '2', 'Қаңтардағы прогресті өлшеу: 20 сұрақ.'),

    /* ---------- Ақпан ---------- */
    L(18, '2027-02-01', 'First conditional · Shopping & money', 'detail', 'First conditional', 'Shopping & money',
      'Нақты мүмкін болатын шартты айту.', ['If + Present Simple, will + V: If it rains, we will stay home.', 'If бөлігінде will қолданылмайды.']),
    L(19, '2027-02-03', 'Second conditional · Jobs & work', 'infer', 'Second conditional', 'Jobs & work',
      'Қиялдағы, екіталай жағдайды айту.', ['If + Past Simple, would + V: If I had a million, I would travel.', 'If I were you… — кеңес беру.']),
    L(20, '2027-02-05', 'Gerund vs infinitive · Hobbies', 'vocab', 'Gerund vs infinitive', 'Hobbies & free time',
      'enjoy doing / want to do — етістіктен кейінгі форма.', ['enjoy, finish, mind, avoid + -ing.', 'want, decide, hope, plan + to + V.']),
    L(21, '2027-02-08', 'Passive voice · Inventions', 'tfng', 'Passive (present & past)', 'Inventions & science',
      'Әрекетті кім жасағаны маңызды емес кезде ырықсыз етіс.', ['is/are + V3; was/were + V3.', 'by + жасаушы (қажет болса): The phone was invented by Bell.']),
    L(22, '2027-02-10', 'Relative clauses · People', 'main', 'who / which / that / where', 'People & personality',
      'Адамды, затты, орынды сипаттайтын қосымша сөйлем.', ['who — адам; which — зат; where — орын; that — адам да, зат та.', 'Headings: абзацтың негізгі ойын бір сөз тіркесімен айтып көріңіз.']),
    MINI(23, '2027-02-12', 'Қайталау: 2-мини-тест'),
    L(24, '2027-02-15', 'Used to · Childhood', 'detail', 'used to / would', 'Childhood & memories',
      'Бұрын болған, қазір жоқ әдеттер.', ['used to + V: I used to live in a village.', 'Болымсыз: didn\'t use to.']),
    L(25, '2027-02-17', 'Quantifiers · Media & news', 'vocab', 'a few / a little / few / little', 'Media & news',
      'Аз мөлшерді дәл айту.', ['a few / a little — аз, бірақ жеткілікті (позитив); few / little — өте аз (негатив).', 'few — саналатын; little — саналмайтын.']),
    L(26, '2027-02-19', 'Linking words · Education', 'main', 'although / however / despite', 'Education',
      'Қарама-қарсы ойды байланыстыру.', ['although + сөйлем; despite + зат есім/-ing; however — жаңа сөйлемнің басында.', 'Reading: however-ден кейін көбіне маңызды ой келеді.']),
    L(27, '2027-02-22', 'Reported speech · Communication', 'detail', 'Reported statements', 'Communication',
      'Біреудің сөзін жанама жеткізу.', ['Шақ бір саты артқа: "I am tired" → She said (that) she was tired.', 'say — объектісіз; tell — кімге: She told me…']),
    L(28, '2027-02-24', 'Reported questions · Culture', 'tfng', 'Reported questions', 'Culture & traditions',
      'Сұрақты жанама түрде жеткізу.', ['He asked where I lived. (сұрақ реті емес!)', 'Иә/жоқ сұрағы: She asked if I liked tea.']),
    MOCK(29, '2027-02-26', '3-сынақ: ақпан қорытындысы', '3', 'Ақпандағы прогресті өлшеу: 20 сұрақ.'),

    /* ---------- Наурыз ---------- */
    L(30, '2027-03-01', 'Present Perfect Continuous · Transport', 'detail', 'Present Perfect Continuous', 'Transport & cities',
      'Бұрын басталып, әлі жалғасып жатқан әрекет.', ['have/has been + -ing: I have been waiting for an hour.', 'for — ұзақтық, since — басталған уақыт.']),
    L(31, '2027-03-03', 'Past Perfect · Stories', 'infer', 'Past Perfect', 'Stories & narratives',
      'Өткендегі бір оқиғадан бұрын болған оқиға.', ['had + V3: When I arrived, the film had started.', 'Оқиғаларды уақыт ретімен қойып шығыңыз.']),
    L(32, '2027-03-05', 'Third conditional · History', 'tfng', 'Third conditional', 'History',
      'Өткенде болмаған жағдай туралы ойлау.', ['If + had V3, would have V3.', 'If I had studied, I would have passed.']),
    L(33, '2027-03-10', 'Wish · Dreams & ambitions', 'vocab', 'wish / if only', 'Dreams & ambitions',
      'Өкініш пен арманды айту.', ['wish + Past Simple — қазіргі арман; wish + Past Perfect — өткенге өкініш.', 'I wish I could… — қабілетке арман.']),
    MINI(34, '2027-03-12', 'Қайталау: 3-мини-тест'),
    L(35, '2027-03-15', 'Passive (advanced) · Energy', 'tfng', 'Passive with modals & future', 'Energy',
      'can be done, will be built, has been made.', ['модаль + be + V3; will be + V3; has been + V3.', 'Ғылыми мәтіндерде ырықсыз етіс өте жиі.']),
    L(36, '2027-03-17', 'Phrasal verbs · Everyday life', 'vocab', 'Common phrasal verbs', 'Everyday life',
      'give up, look after, find out, turn down — мағынасын контекстен табу.', ['Phrasal verb мағынасы жеке сөздерден шықпайды.', 'Сөздің орнына синонимін қойып тексеріңіз.']),
    L(37, '2027-03-19', 'Word formation · Science', 'vocab', 'Word formation (-tion, -ment, -ful, -less)', 'Science',
      'Сөзді зат есім, сын есімге айналдыру.', ['-tion, -ment, -ness → зат есім; -ful, -less, -ous → сын есім.', 'Бос орынға қай сөз табы керегін алдымен анықтаңыз.']),
    L(38, '2027-03-24', 'Collocations · Study habits', 'vocab', 'make / do / have / take', 'Work & study habits',
      'Тұрақты сөз тіркестері.', ['make a decision, do homework, have a rest, take an exam.', 'IELTS-те коллокация сөз қорының негізгі бағасы.']),
    MOCK(39, '2027-03-26', '4-сынақ: наурыз қорытындысы', '4', 'Наурыздағы прогресті өлшеу: 20 сұрақ.'),
    L(40, '2027-03-29', '-ed / -ing adjectives · Feelings', 'vocab', '-ed / -ing adjectives', 'Feelings & emotions',
      'bored / boring, interested / interesting.', ['-ed — адамның сезімі; -ing — сол сезімді тудыратын нәрсе.', 'The film was boring, so I was bored.']),
    L(41, '2027-03-31', 'too / enough, so / such · Sport', 'detail', 'too / enough, so / such', 'Sports & competitions',
      'Шамадан тыс және жеткілікті мөлшер.', ['too + сын есім; сын есім + enough.', 'so + сын есім; such + (a) + сын есім + зат есім.']),

    /* ---------- Сәуір ---------- */
    L(42, '2027-04-02', 'Modal perfects · Advice', 'infer', 'should have / could have / must have', 'Mistakes & advice',
      'Өткенге баға беру және болжам.', ['should have + V3 — өкініш/сын; must have + V3 — сенімді болжам.', 'Inference сұрақтарында модаль сөздерге назар аударыңыз.']),
    L(43, '2027-04-05', 'Relative clauses (advanced) · Famous people', 'main', 'Defining & non-defining clauses', 'Famous people',
      'Үтірмен бөлінетін қосымша ақпарат.', ['Non-defining: үтірмен, that қолданылмайды.', 'whose — тиесілік: a writer whose books…']),
    L(44, '2027-04-07', 'Causative · Services', 'detail', 'have / get something done', 'Services',
      'Біреуге бір нәрсе жасату.', ['have + зат + V3: I had my hair cut.', 'get + зат + V3 — сөйлеу тілінде.']),
    MINI(45, '2027-04-09', 'Қайталау: 4-мини-тест'),
    L(46, '2027-04-12', 'Advanced comparison · Health', 'detail', 'the more…the more, as…as', 'Health & lifestyle',
      'Күрделі салыстыру құрылымдары.', ['The more you read, the better you write.', 'not as … as — тең емес.']),
    L(47, '2027-04-14', 'Matching information · Space', 'main', 'Tenses review 1', 'Space',
      'IELTS: ақпаратты абзацпен сәйкестендіру.', ['Алдымен әр абзацтың қысқа мазмұнын жазып алыңыз.', 'Бір абзацта бірнеше ақпарат болуы мүмкін.']),
    L(48, '2027-04-16', 'Sentence completion · Oceans', 'detail', 'Tenses review 2', 'Oceans',
      'IELTS: сөйлемді мәтіннен толықтыру.', ['Сөз шегіне назар аударыңыз (NO MORE THAN TWO WORDS).', 'Грамматикалық тұрғыдан сәйкес келуін тексеріңіз.']),
    L(49, '2027-04-19', 'Paraphrase · Globalisation', 'vocab', 'Synonyms & paraphrase', 'Globalisation',
      'Сұрақ пен мәтіндегі бір ойдың әртүрлі айтылуын тану.', ['IELTS сұрағы мәтінді ешқашан сөзбе-сөз қайталамайды.', 'increase = rise = grow; important = significant = key.']),
    L(50, '2027-04-21', 'Academic vocabulary · Urban life', 'vocab', 'Academic word list 1', 'Urban life',
      'Академиялық мәтіндердің жиі сөздері.', ['significant, factor, approach, benefit, impact.', 'Сөзді сөйлем ішінде жаттаңыз.']),
    L(51, '2027-04-23', 'Tenses in context · Society', 'tfng', 'Mixed tenses', 'Technology & society',
      'Мәтіндегі шақтар уақытты қалай көрсетеді.', ['Шақ өзгерісі — оқиға реті өзгергенінің белгісі.', 'TFNG: уақытқа қатысты сұрақтарда шаққа қараңыз.']),
    L(52, '2027-04-26', 'Cause & contrast · Climate', 'main', 'because / due to / whereas', 'Climate',
      'Себеп пен қарсылықты білдіретін байланыстырушылар.', ['due to / because of + зат есім; because + сөйлем.', 'whereas, while — екі нәрсені салыстыру.']),
    L(53, '2027-04-28', 'Skimming & scanning · Mixed', 'mix', 'Mixed grammar', 'Mixed topics',
      'Уақытпен жұмыс: мәтінге 1 минут шолу, сұраққа 1,5 минут.', ['Skimming — жалпы мазмұн; scanning — нақты сөз іздеу.', 'IELTS Reading: 60 минут, 40 сұрақ.']),
    MOCK(54, '2027-04-30', '5-сынақ: сәуір қорытындысы', '5', 'Сәуірдегі прогресті өлшеу: 20 сұрақ.'),

    /* ---------- Мамыр ---------- */
    L(55, '2027-05-03', 'Paragraph headings · Future of work', 'main', 'Future forms review', 'Work & future',
      'Абзацқа тақырып таңдау дағдысын бекіту.', ['Тақырыптарды алдымен оқып, кілт сөздерін белгілеңіз.', 'Мысал келтірілген абзацтың негізгі ойы — мысал емес.']),
    L(56, '2027-05-05', 'Mixed grammar 1 · Science news', 'mix', 'Conditionals review', 'Science news',
      'Шартты сөйлемдердің барлық түрін қайталау.', ['0, 1, 2, 3-шарттың формуласын жазып шығыңыз.', 'Қате жауаптың себебін түсіндірмеден оқыңыз.']),
    L(57, '2027-05-12', 'TFNG mastery · Nature', 'tfng', 'Passive review', 'Nature & wildlife',
      'True / False / Not Given-ді қатесіз шешу.', ['Not Given — ең жиі қате кететін жауап.', 'Өз біліміңізге емес, тек мәтінге сүйеніңіз.']),
    L(58, '2027-05-14', 'Mixed grammar 2 · Travel', 'mix', 'Reported speech & relatives review', 'Travel & tourism',
      'Төлеу сөз бен қатыстық сөйлемдерді қайталау.', ['said / told айырмашылығы.', 'who / which / whose / where.']),
    L(59, '2027-05-17', 'Vocabulary review · Topics', 'vocab', 'Word formation review', 'Topic vocabulary review',
      'Курс бойы өткен тақырыптық сөздікті қайталау.', ['Әр тақырыптан 5 сөз жазып, сөйлем құраңыз.', 'Коллокациялармен бірге қайталаңыз.']),
    L(60, '2027-05-19', 'Long reading 1 · Archaeology', 'main', 'Linking words review', 'Archaeology',
      'Ұзын мәтінмен 20 минут жұмыс.', ['Сұрақтар мәтін ретімен жүреді.', 'Бір сұраққа тұрып қалмаңыз.']),
    L(61, '2027-05-21', 'Long reading 2 · Psychology', 'infer', 'Modals review', 'Psychology',
      'Күрделі мәтіннен қорытынды шығару.', ['Автордың көзқарасын білдіретін сөздер: surprisingly, unfortunately.', 'Inference — мәтіннен шығатын, бірақ тура айтылмаған ой.']),
    MINI(62, '2027-05-24', 'Қайталау: 5-мини-тест'),
    L(63, '2027-05-26', 'Course review · Strategies', 'mix', 'Grammar review', 'Exam vocabulary',
      'Курстың барлық стратегиясын қайталау.', ['Reading: сұрақ → кілт сөз → мәтін → дәлел.', 'Сынақ алдында жақсы ұйықтаңыз.']),
    MOCK(64, '2027-05-28', '6-сынақ: қорытынды сынақ', '6', 'Курс қорытындысы: 20 сұрақ.')
  ];
  return { EXAM_DAY, MONTHS, LESSONS };
})();
