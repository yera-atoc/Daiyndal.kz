// AtoC English · Grammar: деңгей тестінің және қателермен жұмыстың сұрақтары.
// Әр деңгейде 12 сұрақ — Workbook Grammar A1–C2 тақырыптары бойынша (әр тақырыпқа біреу).
// a — дұрыс нұсқаның нөмірі (0-ден), why — қысқа түсіндірме (қазақша).
import type { Cefr } from '../cefr'

export type GItem = { id: string; level: Cefr; topic: string; q: string; options: [string, string, string, string]; a: number; why: string }

const G = (level: Cefr, n: number, topic: string, q: string, options: [string, string, string, string], a: number, why: string): GItem => ({ id: `${level.toLowerCase()}-${n}`, level, topic, q, options, a, why })

export const GRAMMAR_BANK: GItem[] = [
  // ── A1 ──
  G('A1', 1, 'To be: am / is / are', 'My brother ___ a doctor.', ['am', 'is', 'are', 'be'], 1, 'he / she / it (my brother) → is.'),
  G('A1', 2, 'Articles: a / an / the', 'She eats ___ apple every day.', ['a', 'an', 'the', '—'], 1, 'Дауысты дыбыспен басталатын сөздің алдында — an (an apple).'),
  G('A1', 3, 'Plural nouns · this / that', '___ shoes are new.', ['This', 'That', 'These', 'It'], 2, 'Көпше түрдегі жақын заттар → these.'),
  G('A1', 4, 'Have got', 'Aidana ___ got two cats.', ['have', 'has', 'is', 'are'], 1, 'he / she / it → has got.'),
  G('A1', 5, 'Present Simple', 'My father ___ in a bank.', ['work', 'works', 'working', 'is work'], 1, 'Present Simple: he / she / it + -s (works).'),
  G('A1', 6, "Can / can't", 'I can ___ fast.', ['swim', 'swims', 'to swim', 'swimming'], 0, 'can-нан кейін етістік бастапқы түрде, to-сыз: can swim.'),
  G('A1', 7, 'There is / There are', 'There ___ three chairs in the room.', ['is', 'are', 'be', 'has'], 1, 'Көпше (three chairs) → there are.'),
  G('A1', 8, 'Prepositions of place', 'The cat is ___ the table. (үстелдің астында)', ['on', 'under', 'in', 'at'], 1, '«астында» → under.'),
  G('A1', 9, 'Possessives', 'This is Marat. ___ bag is black.', ['He', 'Him', 'His', "He's"], 2, 'Тәуелдік: he → his (оның).'),
  G('A1', 10, 'Question words', '___ do you live? — In Almaty.', ['What', 'Where', 'Who', 'When'], 1, 'Орын туралы сұрақ → where.'),
  G('A1', 11, 'Daily routine · time', 'I get up ___ seven o\u2019clock.', ['in', 'on', 'at', 'to'], 2, 'Нақты уақыт → at seven.'),
  G('A1', 12, 'Food · some / any', 'Is there ___ milk in the fridge?', ['some', 'any', 'a', 'many'], 1, 'Сұрақ пен болымсыз сөйлемде → any.'),
  // ── A2 ──
  G('A2', 1, 'Present Continuous', 'Look! The children ___ in the garden.', ['play', 'plays', 'are playing', 'played'], 2, 'Дәл қазір болып жатқан іс → am/is/are + -ing.'),
  G('A2', 2, 'Past Simple: was / were · regular', 'We ___ at home yesterday evening.', ['was', 'were', 'are', 'been'], 1, 'we / you / they → were.'),
  G('A2', 3, 'Past Simple: irregular verbs', 'Last summer we ___ to Turkey.', ['go', 'goed', 'went', 'gone'], 2, 'go — went — gone; Past Simple → went.'),
  G('A2', 4, 'Past Simple: negatives, questions', 'She ___ the film last night.', ["didn't watch", "didn't watched", "wasn't watch", "don't watched"], 0, "Болымсыз: didn't + етістіктің бастапқы түрі."),
  G('A2', 5, 'Future: will / going to', "Look at those clouds! It ___ rain.", ['will', 'is going to', 'goes to', 'is raining to'], 1, 'Қазір көріп тұрған белгіге қарап болжам → going to.'),
  G('A2', 6, 'Comparatives, superlatives', 'Astana is ___ than Karaganda.', ['big', 'bigger', 'biggest', 'more big'], 1, 'Салыстыру (than) → bigger.'),
  G('A2', 7, 'Quantifiers', 'How ___ water do you drink every day?', ['many', 'much', 'few', 'lot'], 1, 'Саналмайтын зат (water) → how much.'),
  G('A2', 8, 'Modals: must / have to / should', "You look tired. You ___ go to bed early.", ['should', 'mustn\u2019t', 'can\u2019t', 'have'], 0, 'Кеңес → should.'),
  G('A2', 9, 'Present Perfect', 'I ___ never been to London.', ['am', 'have', 'has', 'did'], 1, 'Present Perfect: I have + V3 (been).'),
  G('A2', 10, 'Prepositions of time, movement', 'My birthday is ___ May.', ['on', 'at', 'in', 'to'], 2, 'Айлар → in May.'),
  G('A2', 11, 'Adverbs', 'He drives very ___.', ['careful', 'carefully', 'care', 'carefuly'], 1, 'Етістікті сипаттайды → үстеу: carefully.'),
  G('A2', 12, 'Conditionals: if / when', 'If it rains tomorrow, we ___ at home.', ['stay', 'will stay', 'stayed', 'would stay'], 1, 'First Conditional: If + Present, will + V.'),
  // ── B1 ──
  G('B1', 1, 'Present Perfect vs Past Simple', 'I ___ my keys. I can\u2019t find them anywhere.', ['lost', 'have lost', 'was losing', 'had lost'], 1, 'Нәтижесі қазір маңызды → Present Perfect.'),
  G('B1', 2, 'Present Perfect Continuous', 'She is tired because she ___ all day.', ['works', 'has been working', 'worked', 'is work'], 1, 'Осы уақытқа дейін созылған іс, нәтижесі көрінеді → have/has been + -ing.'),
  G('B1', 3, 'Past Continuous vs Past Simple', 'I ___ a shower when the phone rang.', ['had', 'was having', 'have had', 'am having'], 1, 'Ұзақ іс (was having) қысқа іспен (rang) үзілді.'),
  G('B1', 4, 'Past Perfect', 'When we arrived, the film ___.', ['already started', 'has already started', 'had already started', 'was already start'], 2, 'Өткендегі басқа істен бұрын → had + V3.'),
  G('B1', 5, 'Passive Voice', 'This bridge ___ in 1995.', ['built', 'was built', 'is building', 'has build'], 1, 'Ырықсыз етіс, өткен шақ → was/were + V3.'),
  G('B1', 6, 'Second Conditional · wishes', 'If I ___ more money, I would buy a car.', ['have', 'had', 'will have', 'would have'], 1, 'Second Conditional: If + Past Simple, would + V.'),
  G('B1', 7, 'Reported speech', 'He said that he ___ tired.', ['is', 'was', 'be', 'has'], 1, 'Төл сөзді төлеу сөзге айналдырғанда шақ бір саты артқа: is → was.'),
  G('B1', 8, 'Relative clauses', 'The woman ___ lives next door is a nurse.', ['which', 'who', 'whose', 'where'], 1, 'Адам туралы → who.'),
  G('B1', 9, 'used to · would · be used to', 'I ___ play football every day when I was a child.', ['use to', 'used to', 'am used to', 'was used'], 1, 'Өткендегі әдет → used to + V.'),
  G('B1', 10, 'Gerund or infinitive', 'I enjoy ___ books in the evening.', ['read', 'to read', 'reading', 'reads'], 2, 'enjoy-дан кейін → -ing.'),
  G('B1', 11, 'Modals: deduction · past', "He isn't answering. He ___ be asleep.", ['must', 'mustn\u2019t', 'should', 'has'], 0, 'Логикалық сенімді болжам → must be.'),
  G('B1', 12, 'Phrasal verbs', 'Can you ___ the music? It\u2019s too loud.', ['turn up', 'turn down', 'turn on', 'turn over'], 1, 'Дыбысты азайту → turn down.'),
  // ── B2 ──
  G('B2', 1, 'Future forms', 'By this time next year, I ___ university.', ['will finish', 'will have finished', 'am finishing', 'finish'], 1, 'Болашақтағы бір уақытқа дейін аяқталатын іс → will have + V3.'),
  G('B2', 2, 'Third and mixed conditionals', 'If you had told me, I ___ you.', ['would help', 'would have helped', 'will help', 'had helped'], 1, 'Third Conditional: If + had V3, would have + V3.'),
  G('B2', 3, 'Causative · Reporting passive', 'I\u2019m going to ___ tomorrow.', ['cut my hair', 'have my hair cut', 'have cut my hair', 'my hair cut'], 1, 'Басқа біреуге істету → have + зат + V3.'),
  G('B2', 4, 'Reporting verbs', 'She ___ me to see a doctor.', ['suggested', 'advised', 'said', 'insisted'], 1, 'advise + someone + to V; suggest-тен кейін -ing немесе that келеді.'),
  G('B2', 5, 'wish · would rather · had better', 'I wish I ___ to the party last night.', ['went', 'had gone', 'would go', 'go'], 1, 'Өткенге өкініш → wish + had V3.'),
  G('B2', 6, 'Relative clauses: advanced', 'The man, ___ car was stolen, called the police.', ['who', 'whose', 'which', 'that'], 1, 'Тәуелдік (оның көлігі) → whose.'),
  G('B2', 7, 'Linking words', '___ the rain, we went for a walk.', ['Although', 'Despite', 'However', 'Because'], 1, 'Зат есімнің алдында → despite (despite the rain).'),
  G('B2', 8, 'Participle clauses · -ing / -ed', '___ by the noise, she woke up.', ['Waking', 'Woken', 'Wake', 'Having woke'], 1, 'Ырықсыз мағына → V3 (Woken by the noise).'),
  G('B2', 9, 'Inversion and emphasis', 'Not only ___ late, but he also forgot the tickets.', ['he was', 'was he', 'he is', 'did he was'], 1, 'Not only сөйлем басында → инверсия: was he.'),
  G('B2', 10, 'Dependent prepositions', 'She is very good ___ maths.', ['in', 'at', 'on', 'for'], 1, 'good at something.'),
  G('B2', 11, 'Comparison: advanced', 'The more you practise, ___ you get.', ['the better', 'better', 'the best', 'more better'], 0, 'The more…, the better… құрылымы.'),
  G('B2', 12, 'Phrasal verbs: advanced', 'We\u2019ve run ___ milk. Can you buy some?', ['out of', 'into', 'over', 'off'], 0, 'run out of — таусылу.'),
  // ── C1 ──
  G('C1', 1, 'Advanced tenses · narrative', 'By the time the police arrived, the thieves ___ for hours.', ['had been driving', 'were driving', 'have driven', 'drove'], 0, 'Өткендегі сәтке дейін созылған іс → had been + -ing.'),
  G('C1', 2, 'Subjunctive · formal structures', 'The doctor recommended that he ___ smoking.', ['stops', 'stop', 'stopped', 'will stop'], 1, 'recommend / insist that + subjunctive (stop, -s-сыз).'),
  G('C1', 3, 'Advanced conditionals', '___ you need any help, please call me.', ['Should', 'Would', 'Had', 'Were'], 0, 'Ресми шартты сөйлем: Should you need… = If you need…'),
  G('C1', 4, 'Advanced modals · hedging', 'You ___ have told me earlier! Now it\u2019s too late.', ['must', 'needn\u2019t', 'can', 'should'], 3, 'Өткенге сын, өкініш → should have + V3.'),
  G('C1', 5, 'Formal passive · nominalisation', 'It ___ that the company will close next year.', ['is reported', 'reports', 'has reporting', 'is report'], 0, 'Reporting passive: It is reported that…'),
  G('C1', 6, 'Advanced linkers', 'The plan was expensive; ___, it was approved.', ['nevertheless', 'whereas', 'despite', 'although'], 0, 'Нүктелі үтірден кейін қарама-қайшылық → nevertheless.'),
  G('C1', 7, 'Register · collocations', 'The manager will ___ a decision by Friday.', ['do', 'make', 'take on', 'give'], 1, 'Тіркес: make a decision.'),
  G('C1', 8, 'Idioms', 'Don\u2019t worry about the exam — it will be a piece of ___.', ['bread', 'cake', 'pie', 'sugar'], 1, 'a piece of cake — өте оңай.'),
  G('C1', 9, 'Phrasal verbs: abstract', 'The meeting was called ___ because the director was ill.', ['off', 'up', 'out', 'in'], 0, 'call off — тоқтату, болдырмау.'),
  G('C1', 10, 'Complex noun phrases · ellipsis', 'She said she would finish the report, and she ___.', ['did', 'has', 'finished', 'was'], 0, 'Қайталамау үшін көмекші етістік: and she did.'),
  G('C1', 11, 'Adjectives · intensifiers', 'The view from the mountain was absolutely ___.', ['good', 'nice', 'stunning', 'pretty'], 2, 'absolutely + шекті сын есім (stunning, amazing).'),
  G('C1', 12, 'Formal prepositional phrases', '___ the absence of the director, the deputy chaired the meeting.', ['On', 'In', 'At', 'By'], 1, 'in the absence of — болмаған жағдайда.'),
  // ── C2 ──
  G('C2', 1, 'Inversion · emphasis', 'Little ___ that the decision would change his life.', ['he knew', 'did he know', 'he did know', 'knew he'], 1, 'Little сөйлем басында → инверсия: did he know.'),
  G('C2', 2, 'Cleft sentences · focus', '___ I need is a long holiday.', ['That', 'What', 'Which', 'It'], 1, 'Pseudo-cleft: What I need is…'),
  G('C2', 3, 'Participle clauses · absolute', '___ finished the report, she went home.', ['Having', 'Being', 'Had', 'To have'], 0, 'Бұрын аяқталған іс → Having + V3.'),
  G('C2', 4, 'Shades of meaning · synonyms', 'The results were ___ : nobody could tell what they meant.', ['ambiguous', 'ambitious', 'obvious', 'explicit'], 0, 'ambiguous — екіұшты, бірнеше мағынасы бар.'),
  G('C2', 5, 'Academic writing', 'The findings ___ that further research is needed.', ['say', 'suggest', 'tell', 'speak'], 1, 'Академиялық стиль: the findings suggest that…'),
  G('C2', 6, 'Idioms · proverbs', 'He decided to bite the ___ and tell her the truth.', ['bullet', 'apple', 'tongue', 'dust'], 0, 'bite the bullet — қиын нәрсені батылдықпен істеу.'),
  G('C2', 7, 'Advanced collocations', 'The new law has ___ widespread criticism.', ['done', 'drawn', 'made', 'taken'], 1, 'Тіркес: draw criticism.'),
  G('C2', 8, 'Phrasal verbs: advanced', 'It took her months to get ___ the loss of her job.', ['over', 'off', 'across', 'by'], 0, 'get over — бір нәрсенің әсерінен арылу.'),
  G('C2', 9, 'Formal register: business · law', 'The contract will be ___ void if either party fails to pay.', ['said', 'deemed', 'thought', 'told'], 1, 'Заң тілі: be deemed void — жарамсыз деп танылу.'),
  G('C2', 10, 'Word formation · abstract nouns', 'His ___ to admit the mistake surprised everyone.', ['refuse', 'refusal', 'refusing', 'refused'], 1, 'Зат есім: refuse → refusal.'),
  G('C2', 11, 'Complex sentences', 'Hardly had we sat down ___ the lights went out.', ['than', 'when', 'then', 'that'], 1, 'Hardly … when (No sooner … than).'),
  G('C2', 12, 'Dependent prepositions', 'The success of the project is contingent ___ funding.', ['to', 'on', 'with', 'for'], 1, 'contingent on — бір нәрсеге байланысты.'),
]
