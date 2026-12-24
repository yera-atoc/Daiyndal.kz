// Reading Grammar: 1–5-күндер. Күніне 2 мәтін × 6 сұрақ. Грамматика мәтін ішінде тексеріледі (НИШ reading форматы).
import type { RgDay } from './rg'

export const RG_1: RgDay[] = [
  // 1-күн · Past Simple мен Past Perfect: оқиғалардың реті; есімдіктің сілтемесі
  [
    {
      title: 'The Missed Train',
      focus: 'Past Simple / Past Perfect',
      passage:
        'Last Friday, Dias woke up late because his alarm clock had stopped in the night. He jumped out of bed, put on his coat and ran to the station. When he arrived, the train had already left. Dias was upset, but a kind woman at the ticket office told him about a bus that went to the same city. He took the bus and reached his grandmother’s house just in time for dinner. She had cooked his favourite soup. Later Dias said, “I had never travelled by bus alone before, but it was easier than I thought.”',
      rows: [
        ['Which happened FIRST?', 'The alarm clock stopped.', 'Dias woke up late.', 'Dias ran to the station.', 'The train left.', '«had stopped» — Past Perfect: оятқыш Диас оянудан БҰРЫН тоқтаған. Past Perfect өткендегі екі оқиғаның ертерегін көрсетеді.'],
        ['“When he arrived, the train had already left.” What does this sentence tell us?', 'The train left before Dias came.', 'The train left after Dias came.', 'Dias and the train arrived together.', 'The train did not leave at all.', 'had already left = Диас келгенде пойыз әлдеқашан кетіп қалған (бұрын болған іс).'],
        ['In the text, who does “She” refer to in “She had cooked his favourite soup”?', 'his grandmother', 'the woman at the ticket office', 'Dias’s mother', 'a girl on the bus', 'Алдыңғы сөйлемде grandmother’s house айтылды — She = әжесі.'],
        ['When did the grandmother cook the soup?', 'before Dias arrived', 'after dinner', 'when Dias called her', 'the next day', 'had cooked — Past Perfect: сорпа Диас келмей тұрып дайын болған.'],
        ['“I had never travelled by bus alone before.” What does Dias mean?', 'This was his first bus trip alone.', 'He often travels by bus alone.', 'He hates travelling by bus.', 'He travelled with his grandmother.', 'had never … before = бұрын ешқашан болмаған → бұл бірінші рет.'],
        ['Why was Dias upset at the station?', 'He had missed his train.', 'He had lost his ticket.', 'The station was closed.', 'The woman was rude to him.', 'Пойыз кетіп қалған — ол пойыздан қалып қойды (missed).'],
      ],
    },
    {
      title: 'A Lost Wallet',
      focus: 'Past Perfect / pronoun reference',
      passage:
        'On Monday morning, Aruzhan found a brown wallet on a bench in the park. Someone had left it there the evening before. Inside it there were some money, a library card and a photo of an old man with a little dog. Aruzhan took the wallet to the police station near her school. Two days later, a police officer called her. The owner, Mr Serik, had come to the station and taken his wallet. He wanted to thank Aruzhan, so he invited her family to tea. “The photo is more important to me than the money,” he explained. “My father took it many years ago.”',
      rows: [
        ['When was the wallet left on the bench?', 'on Sunday evening', 'on Monday morning', 'on Tuesday', 'two days later', 'had left it there the evening before — дүйсенбіден бір күн бұрын, яғни жексенбі кеші.'],
        ['Who does “He” refer to in “He wanted to thank Aruzhan”?', 'Mr Serik', 'the police officer', 'Aruzhan’s father', 'the old man’s dog', 'Алдыңғы сөйлемдегі иесі — Mr Serik.'],
        ['What happened BEFORE the police officer called Aruzhan?', 'Mr Serik took his wallet from the station.', 'Aruzhan’s family had tea with Mr Serik.', 'Mr Serik explained why the photo was important.', 'Aruzhan found a second wallet.', 'had come … and taken — Past Perfect: полиция қоңырау шалудан бұрын болған.'],
        ['The word “so” in “so he invited her family to tea” shows', 'a result', 'a contrast', 'a time', 'a place', 'so = сондықтан: алғыс айтқысы келді → нәтижесінде шайға шақырды.'],
        ['Why is the photo important to Mr Serik?', 'His father had taken it.', 'It was very expensive.', 'It showed Aruzhan.', 'It was a library photo.', 'My father took it many years ago — суретті әкесі түсірген.'],
        ['What can we say about Aruzhan?', 'She is honest.', 'She is careless.', 'She is lazy.', 'She is rude.', 'Әмиянды полицияға апарды — адал (honest).'],
      ],
    },
  ],
  // 2-күн · Present Perfect мен Past Simple: for / since / already / yet / ever
  [
    {
      title: 'My Cousin in Japan',
      focus: 'Present Perfect / Past Simple',
      passage:
        'My cousin Aisha has lived in Tokyo since 2023. She moved there to study engineering. At first, she found the language very difficult, but she has learned a lot of Japanese since then. She has already visited ten cities, and she climbed Mount Fuji last summer. However, she hasn’t tried the famous Japanese winter festival yet, because it takes place in February when she has exams. Aisha says she has never been so busy in her life, but she has never felt so happy either.',
      rows: [
        ['Does Aisha still live in Tokyo?', 'Yes, she does.', 'No, she left in 2023.', 'No, she lives in another city now.', 'The text doesn’t say.', 'has lived … since 2023 — Present Perfect + since: әлі күнге дейін тұрады.'],
        ['When did Aisha climb Mount Fuji?', 'last summer', 'in 2023', 'in February', 'next year', 'climbed … last summer — нақты уақыт (last summer) болғандықтан Past Simple.'],
        ['“She hasn’t tried the winter festival yet.” This means she', 'plans to try it but hasn’t done it so far', 'tried it last year', 'will never try it', 'doesn’t like festivals', 'not … yet = әзірге жоқ, бірақ күтілуде.'],
        ['Why hasn’t Aisha been to the festival?', 'It is at the same time as her exams.', 'It is too expensive.', 'It is in another country.', 'She doesn’t like crowds.', 'it takes place in February when she has exams.'],
        ['Which word shows a contrast in “At first, she found the language very difficult, but…”?', 'but', 'first', 'very', 'since', 'but — қарама-қайшылықты көрсетеді: қиын болды, бірақ көп үйренді.'],
        ['How does Aisha feel about her life in Tokyo?', 'busy but happy', 'bored and lonely', 'happy but not busy', 'tired and unhappy', 'never been so busy … never felt so happy — әрі бос емес, әрі бақытты.'],
      ],
    },
    {
      title: 'The School Garden',
      focus: 'Present Perfect / for and since',
      passage:
        'Our school garden has existed for five years. A group of students started it in 2021, and since then it has grown every year. We have planted more than two hundred trees and many flowers. Last spring we built a small greenhouse, so now we can grow vegetables even in cold weather. This year we have already given forty kilograms of tomatoes to the school canteen. Our biology teacher has helped us from the very beginning. She says the garden has taught us more than any textbook.',
      rows: [
        ['How long has the garden existed?', 'for five years', 'since five years', 'five years ago', 'in five years', 'for + уақыт мерзімі (five years), since + бастапқы нүкте (2021).'],
        ['When did the students build the greenhouse?', 'last spring', 'in 2021', 'this year', 'five years ago', 'built — Past Simple, себебі нақты уақыт: last spring.'],
        ['Why can they grow vegetables in cold weather now?', 'because they have a greenhouse', 'because the teacher helps them', 'because they planted trees', 'because the canteen asked them', 'so now we can grow vegetables — жылыжай салдық, сондықтан.'],
        ['“Our biology teacher has helped us from the very beginning.” This means she', 'started helping in 2021 and still helps', 'helped only once', 'helped last spring only', 'will help in the future', 'has helped from the beginning — басынан бері осы күнге дейін.'],
        ['Which sentence is TRUE?', 'The garden gives vegetables to the canteen.', 'The garden was started by teachers.', 'The students have planted fifty trees.', 'The greenhouse was built in 2021.', '40 кг қызанақ асханаға берілді.'],
        ['What does the teacher think about the garden?', 'It teaches students a lot.', 'It is too expensive.', 'It is boring work.', 'It should be closed.', 'taught us more than any textbook — бақ көп нәрсе үйретті.'],
      ],
    },
  ],
  // 3-күн · Байланыстырғыштар: however, although, because, so, despite, instead
  [
    {
      title: 'The Chess Champion',
      focus: 'Linking words',
      passage:
        'Nursultan is only eleven, but he is already one of the best young chess players in his city. Although he lost his first five games, he never stopped practising. He plays every evening after homework. (1) ___, he also reads books about famous chess games. Last month he took part in a national tournament. Despite feeling very nervous, he won six games out of seven. His coach was not surprised, because Nursultan always studies his mistakes instead of forgetting them.',
      rows: [
        ['Which word best fills gap (1)?', 'In addition', 'However', 'Instead', 'Because', 'In addition = оған қоса: кешке ойнайды, ОҒАН ҚОСА кітап оқиды. However — қарсы ой үшін, бұл жерде керек емес.'],
        ['“Although he lost his first five games, he never stopped practising.” What does “although” show?', 'He continued even after losing.', 'He stopped because he lost.', 'He lost because he practised.', 'He won his first games.', 'although = …-ға қарамастан: жеңілсе де, жаттығуын тоқтатпады.'],
        ['“Despite feeling very nervous, he won six games.” Which sentence has the same meaning?', 'He felt nervous, but he won six games.', 'He won because he was nervous.', 'He was not nervous, so he won.', 'He lost because he was nervous.', 'despite + -ing = although: толқыса да, жеңді.'],
        ['Why was the coach not surprised?', 'Nursultan always learns from his mistakes.', 'Nursultan is the oldest player.', 'The tournament was easy.', 'Nursultan has a famous coach.', 'because … studies his mistakes — себебі қателерін талдайды.'],
        ['What does “instead of forgetting them” mean?', 'He doesn’t forget his mistakes; he studies them.', 'He forgets his mistakes quickly.', 'He studies and then forgets.', 'He forgets his homework.', 'instead of = …-ның орнына: ұмытудың орнына талдайды.'],
        ['How many games did Nursultan lose at the tournament?', 'one', 'five', 'six', 'seven', '7 ойынның 6-ын ұтты → 1 ойын жеңілді.'],
      ],
    },
    {
      title: 'Why Do Leaves Change Colour?',
      focus: 'Linking words / cause and effect',
      passage:
        'In summer, leaves are green because they contain chlorophyll, which helps the tree make food from sunlight. In autumn, however, the days become shorter and colder. As a result, the tree stops making chlorophyll, and the green colour slowly disappears. Then we can see the yellow and orange colours that were hidden in the leaf all summer. Some trees, such as maples, also produce red colours. Although the colours are beautiful, they mean that the tree is preparing for winter. Without its leaves, the tree loses less water during the cold months.',
      rows: [
        ['Why are leaves green in summer?', 'They contain chlorophyll.', 'They are hidden from the sun.', 'The days are short.', 'The tree is preparing for winter.', 'green because they contain chlorophyll.'],
        ['What does “however” show in the second sentence?', 'a change from summer to autumn', 'an example', 'a reason', 'an addition', 'however — қарама-қайшылық: жазда бір басқа, ал күзде басқаша.'],
        ['“As a result, the tree stops making chlorophyll.” What is the cause?', 'shorter and colder days', 'red colours', 'losing water', 'the maple tree', 'As a result = нәтижесінде; себебі алдыңғы сөйлемде: күн қысқарып, суытады.'],
        ['Where were the yellow and orange colours in summer?', 'They were already in the leaf but hidden.', 'They did not exist.', 'They were in the roots.', 'They came from the sun.', 'that were hidden in the leaf all summer.'],
        ['Which word introduces an example?', 'such as', 'however', 'although', 'without', 'such as = мысалы.'],
        ['According to the text, why does a tree lose its leaves?', 'to lose less water in winter', 'to make more chlorophyll', 'to become more beautiful', 'to get more sunlight', 'Without its leaves, the tree loses less water.'],
      ],
    },
  ],
  // 4-күн · Модаль етістіктер: must / have to / should / might / can’t
  [
    {
      title: 'Rules at the Ice Rink',
      focus: 'Modal verbs',
      passage:
        'Welcome to Medeu Ice Rink! Before you go on the ice, please read our rules. All skaters must wear gloves. Children under ten have to skate with an adult. You should not eat or drink on the ice, because food can make it dirty and dangerous. You can rent skates and helmets at the entrance. If you are a beginner, you might want to take a lesson with one of our instructors. You don’t have to book a lesson in advance – just ask at the desk. Please remember: the ice can be very slippery near the walls.',
      rows: [
        ['Which rule is compulsory for everyone?', 'wearing gloves', 'taking a lesson', 'renting a helmet', 'booking in advance', 'must = міндетті: All skaters must wear gloves.'],
        ['A nine-year-old girl wants to skate. What is true?', 'She has to skate with an adult.', 'She must take a lesson.', 'She can’t rent skates.', 'She should book in advance.', 'Children under ten have to skate with an adult.'],
        ['“You don’t have to book a lesson in advance.” This means', 'booking is not necessary', 'booking is not allowed', 'booking is necessary', 'lessons are not possible', 'don’t have to = міндетті емес (тыйым емес!). Тыйым — mustn’t.'],
        ['“You might want to take a lesson.” This is', 'a suggestion', 'a strict rule', 'a warning', 'a complaint', 'might want to — жұмсақ ұсыныс.'],
        ['Why shouldn’t people eat on the ice?', 'Food can make the ice dirty and dangerous.', 'The rink has no café.', 'Food is very expensive.', 'Instructors don’t like it.', 'because food can make it dirty and dangerous.'],
        ['Where is the ice especially slippery?', 'near the walls', 'at the entrance', 'in the centre', 'near the desk', 'the ice can be very slippery near the walls.'],
      ],
    },
    {
      title: 'Who Ate the Cake?',
      focus: 'Modals of deduction: must / might / can’t',
      passage:
        'When Mum came home, half of the birthday cake had disappeared. “Who ate it?” she asked. My little brother Timur was asleep, so it can’t have been him. Grandpa doesn’t like sweet food, so it probably wasn’t him either. Then Mum noticed chocolate on our dog’s nose. “It must be Rex!” she laughed. But my sister Dana looked a bit worried. Her lips were brown too. “It might be Rex,” she said quietly, “or it might be me.” In the end, Dana and Rex both had to help Mum bake a new cake.',
      rows: [
        ['Why can’t Timur be the one who ate the cake?', 'He was asleep.', 'He doesn’t like cake.', 'He was at school.', 'He was with Grandpa.', 'can’t have been = болуы мүмкін емес (себебі ұйықтап жатты).'],
        ['“It must be Rex!” How sure is Mum?', 'very sure', 'not sure at all', 'a little sure', 'she knows it is not Rex', 'must = сенімді болжам: шамасы, анық Рекс.'],
        ['“It might be Rex, or it might be me.” What does Dana mean?', 'Maybe she ate the cake.', 'She is sure Rex ate it.', 'She is sure she didn’t eat it.', 'Grandpa ate it.', 'might = мүмкін: Дана өзі де жеген болуы мүмкін екенін мойындады.'],
        ['Why did Dana look worried?', 'She had probably eaten some cake.', 'She was ill.', 'She lost the dog.', 'She broke a plate.', 'Ерні де қоңыр — ол да жеген болуы мүмкін.'],
        ['Which word in the text means “for this reason”?', 'so', 'but', 'or', 'too', 'so = сондықтан.'],
        ['What happened at the end?', 'Dana and Rex helped bake a new cake.', 'Timur ate the rest of the cake.', 'Mum bought a cake in a shop.', 'Grandpa baked a new cake.', 'Dana and Rex both had to help Mum bake a new cake.'],
      ],
    },
  ],
  // 5-күн · Шартты сөйлемдер (zero / first / second conditional)
  [
    {
      title: 'Water in the Desert',
      focus: 'Conditionals',
      passage:
        'If you heat water to 100°C, it boils. This is true everywhere at sea level. But in the desert, water is very precious. If people in a desert village waste water, they will not have enough for their animals. That is why many families collect rainwater in big tanks. Engineers say that if every village had solar water pumps, people would get clean water from deep underground. Some villages already use such pumps. If the government helps, more villages will get them next year.',
      rows: [
        ['“If you heat water to 100°C, it boils.” This sentence describes', 'a general fact', 'a future plan', 'an imaginary situation', 'a past event', 'Zero conditional (If + present, present) — әрқашан шын болатын жалпы факт.'],
        ['What will happen if villagers waste water?', 'They won’t have enough water for their animals.', 'They will get solar pumps.', 'The government will help them.', 'It will rain more.', 'First conditional: If … waste, they will not have enough.'],
        ['“If every village had solar water pumps, people would get clean water.” This means that', 'not every village has pumps now', 'every village has pumps now', 'pumps don’t work in the desert', 'people don’t need clean water', 'Second conditional (had … would) — қазір шын емес жағдай: қазір барлық ауылда сорғы жоқ.'],
        ['Why do families collect rainwater?', 'Water is precious in the desert.', 'Rainwater is warmer.', 'Engineers told them to.', 'They sell it.', 'That is why — су тапшы болғандықтан.'],
        ['Which sentence shows a real possibility in the future?', 'If the government helps, more villages will get them.', 'If every village had pumps, people would get water.', 'If you heat water, it boils.', 'Many families collect rainwater.', 'First conditional — болашақта нақты мүмкін жағдай.'],
        ['Where does clean water from solar pumps come from?', 'from deep underground', 'from rain tanks', 'from the sea', 'from rivers', 'clean water from deep underground.'],
      ],
    },
    {
      title: 'If I Were a Bird',
      focus: 'Second conditional',
      passage:
        'Our English teacher asked us to write about this question: “What would you do if you could fly?” Here is my answer. If I could fly, I would travel to the mountains near Almaty every morning before school. I would watch the sun rise over the snow. If I were a bird, I wouldn’t need a bus or a car, so I would never be late. But there is one problem: if I flew in winter, I would be terribly cold! So maybe I would fly south like the cranes and come back in spring.',
      rows: [
        ['Can the writer really fly?', 'No, the writer is imagining it.', 'Yes, every morning.', 'Yes, but only in winter.', 'The text doesn’t say.', 'Second conditional (If I could … I would) — ойдан шығарылған, шын емес жағдай.'],
        ['Why does the writer say “If I were a bird”, not “If I was a bird”?', 'It is the usual form in imaginary conditions.', 'Because it is past tense.', 'Because there are many birds.', 'It is a spelling mistake.', 'Second conditional-да «If I were» — қалыпты, дұрыс форма.'],
        ['Why would the writer never be late?', 'Because he wouldn’t need a bus or a car.', 'Because he gets up early.', 'Because the school is near.', 'Because the teacher would wait.', 'I wouldn’t need a bus or a car, so I would never be late.'],
        ['What problem does the writer see?', 'It would be very cold in winter.', 'Birds can’t see in the dark.', 'The mountains are too high.', 'Cranes are dangerous.', 'if I flew in winter, I would be terribly cold.'],
        ['What does “like the cranes” mean here?', 'in the same way as cranes do', 'because cranes are nice', 'with the help of cranes', 'instead of cranes', 'like = сияқты: тырналар сияқты оңтүстікке ұшар едім.'],
        ['What is the purpose of the text?', 'to answer a teacher’s question', 'to describe a real trip', 'to give facts about birds', 'to complain about the bus', 'Мұғалім сұрақ қойды, бұл — соған жауап.'],
      ],
    },
  ],
]
