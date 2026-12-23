// AtoC English · Reading: деңгей тестінің мәтіндері (A1–C2, әр деңгейде бір мәтін, 3 сұрақ).
// q: [сұрақ, дұрыс жауап, қате 1, қате 2, қате 3]
import type { Cefr } from '../cefr'

export type RText = { id: string; level: Cefr; title: string; text: string; q: [string, string, string, string, string][] }

const READING_BASE: RText[] = [
  {
    id: 'r-a1',
    level: 'A1',
    title: 'My Weekend',
    text: "My name is Ali. I am eleven. On Saturday I get up at nine o'clock. I have breakfast with my family. Then I play football with my friends in the park. On Sunday I visit my grandmother. She lives in a small house near the river. She makes very good baursaks. In the evening I do my homework and watch TV.",
    q: [
      ['What time does Ali get up on Saturday?', "at nine o'clock", "at seven o'clock", 'at eleven o\u2019clock', 'at noon'],
      ['Where does he play football?', 'in the park', 'at school', 'near the river', 'at home'],
      ['What does his grandmother make?', 'baursaks', 'cakes', 'soup', 'bread'],
    ],
  },
  {
    id: 'r-a2',
    level: 'A2',
    title: 'A New Hobby',
    text: "Last year Dina wanted to try something new, so she joined a climbing club. At first she was afraid of heights, and she could only climb the easy walls. Her coach was patient and showed her how to use her legs, not only her arms. After three months she climbed the highest wall in the club. Now she goes climbing twice a week, and in summer she wants to climb a real mountain near Almaty with the club.",
    q: [
      ['Why was climbing difficult for Dina at first?', 'She was afraid of heights.', 'She had no money.', 'The club was far away.', 'Her coach was strict.'],
      ['What did the coach teach her?', 'to use her legs, not only her arms', 'to climb without a rope', 'to climb very fast', 'to train every day'],
      ['What does she want to do in summer?', 'climb a real mountain', 'become a coach', 'stop climbing', 'join a new club'],
    ],
  },
  {
    id: 'r-b1',
    level: 'B1',
    title: 'The Night Market',
    text: "Every Friday evening, an empty car park in the centre of town turns into a busy night market. Local farmers sell fresh fruit and honey, while young designers offer handmade jewellery and clothes. The market was started three years ago by a group of students who wanted to give small businesses a cheap place to sell their products. Stall owners pay only a small fee, which is used to pay for lights and cleaning. The organisers say the market has also changed the area: people who used to avoid the centre at night now come with their families, and nearby cafés stay open later.",
    q: [
      ['Why did the students start the market?', 'to give small businesses a cheap place to sell', 'to earn money for their studies', 'because the car park was closing', 'to sell their own clothes'],
      ['What is the stall fee used for?', 'lights and cleaning', 'advertising', 'the students\u2019 salaries', 'new car parks'],
      ['How has the market changed the area?', 'More people come to the centre at night.', 'Cafés now close earlier.', 'Fewer families visit the centre.', 'The car park is now empty.'],
    ],
  },
  {
    id: 'r-b2',
    level: 'B2',
    title: 'Why We Procrastinate',
    text: "Most people assume that procrastination is simply a problem of laziness or poor time management. Psychologists increasingly disagree. According to recent research, we tend to delay tasks not because we dislike work, but because certain tasks make us feel anxious, bored or insecure. Putting them off gives us immediate relief from those unpleasant emotions, even though it creates more stress later. This explains why buying a new planner rarely solves the problem. Instead, experts suggest focusing on the feelings involved: breaking a frightening task into very small steps, or forgiving ourselves for previous delays, can reduce the emotional pressure that makes us avoid starting in the first place.",
    q: [
      ['What do psychologists increasingly believe about procrastination?', 'It is mainly connected with unpleasant emotions.', 'It is caused by laziness.', 'It is a problem of poor planning.', 'It only affects anxious people.'],
      ['Why does putting tasks off feel good?', 'It gives immediate relief from negative feelings.', 'It reduces stress in the long term.', 'It helps us plan better.', 'It makes tasks easier later.'],
      ['Why does the writer mention buying a new planner?', 'to show that time-management tools rarely help', 'to recommend a useful tool', 'to describe a popular habit of students', 'to prove that planning causes stress'],
    ],
  },
  {
    id: 'r-c1',
    level: 'C1',
    title: 'The Paradox of Choice',
    text: "Conventional wisdom holds that more choice is invariably better: the wider the range of options, the more likely we are to find something that perfectly suits us. Yet a growing body of evidence suggests that beyond a certain point, an abundance of options can be paralysing. In one frequently cited study, shoppers presented with twenty-four varieties of jam were far less likely to make a purchase than those offered only six. Moreover, people who do choose from a vast array often report lower satisfaction, haunted by the suspicion that a better alternative was within reach. Some economists caution against overstating these findings, noting that subsequent experiments have produced mixed results. Nonetheless, the idea has influenced fields from retail design to public policy, where 'choice architecture' is now deliberately used to simplify decisions.",
    q: [
      ['What does the jam study suggest?', 'Too many options can discourage people from choosing.', 'Shoppers prefer expensive products.', 'People always buy more when offered more varieties.', 'Six varieties of jam are too few.'],
      ['Why might people feel less satisfied after choosing from many options?', 'They suspect they could have chosen better.', 'The products are of lower quality.', 'They spend too much money.', 'They forget what they chose.'],
      ['What is the attitude of some economists?', 'They warn that the evidence is not conclusive.', 'They fully support the original findings.', 'They believe choice should be removed.', 'They have stopped studying the topic.'],
    ],
  },
  {
    id: 'r-c2',
    level: 'C2',
    title: 'Language and Thought',
    text: "Few questions in linguistics have proved as enduringly contentious as whether the language we speak shapes the way we think. The strong version of the hypothesis \u2014 that language determines thought, rendering certain ideas literally unthinkable to speakers who lack the words for them \u2014 has long been discredited. A more modest claim, however, has enjoyed something of a revival. Experiments suggest that speakers of languages which obligatorily mark, say, cardinal directions rather than 'left' and 'right' display a remarkable sense of orientation, while grammatical distinctions in colour terminology can marginally affect how quickly people discriminate between shades. Sceptics counter that such effects are subtle and context-dependent, hardly amounting to a fundamentally different world view. The debate, it seems, has shifted from whether language influences cognition to the far thornier matter of how much, and under what circumstances.",
    q: [
      ['What is said about the strong version of the hypothesis?', 'It has been rejected for a long time.', 'It has recently been proved.', 'It is supported by most linguists.', 'It concerns only colour terms.'],
      ['What do the experiments with direction terms suggest?', 'Language can modestly affect certain cognitive skills.', 'Some ideas are unthinkable without words.', 'Speakers of all languages orient themselves equally well.', 'Grammar has no effect on perception.'],
      ['According to the last sentence, the debate now focuses on…', 'the extent and conditions of language\u2019s influence', 'whether language influences thought at all', 'which language is the most logical', 'how children learn colour terms'],
    ],
  },
]

// ── Әр деңгейдің екінші мәтіні (деңгей тесті әр деңгейде 2 мәтін, 6 сұрақ береді) ──
export const READING_MORE: RText[] = [
  {
    id: 'r-a1b',
    level: 'A1',
    title: 'At the Shop',
    text: "Aru goes to the shop with her dad. She wants some apples, milk and bread. The apples are red and big. The milk is in the fridge. There is no white bread today, so they buy black bread. Aru's dad pays with his card. Then they walk home because the shop is near their house.",
    q: [
      ['Who goes to the shop with Aru?', 'her dad', 'her mum', 'her friend', 'her sister'],
      ['What bread do they buy?', 'black bread', 'white bread', 'no bread', 'sweet bread'],
      ['How do they go home?', 'They walk.', 'They take a bus.', 'They drive.', 'They take a taxi.'],
    ],
  },
  {
    id: 'r-a2b',
    level: 'A2',
    title: 'The School Trip',
    text: "Last Friday our class went on a trip to a science museum in Karaganda. We left school at eight o'clock and the bus journey took two hours. At the museum a guide showed us old machines and a model of a rocket. The best part was a room where we could do experiments ourselves. I made a small electric circuit and the light came on! We had lunch in the museum café and came back at five. Next month we want to visit a farm.",
    q: [
      ['How long was the bus journey?', 'two hours', 'eight hours', 'five hours', 'one hour'],
      ['What was the best part of the trip for the writer?', 'doing experiments', 'the bus journey', 'lunch in the café', 'the rocket model'],
      ['Where does the class want to go next month?', 'to a farm', 'to another museum', 'to Karaganda again', 'to a café'],
    ],
  },
  {
    id: 'r-b1b',
    level: 'B1',
    title: 'Tiny Houses',
    text: "In many countries, a growing number of people are choosing to live in so-called tiny houses — homes of less than forty square metres. For some, the main reason is financial: a tiny house costs a fraction of a normal flat, so owners can avoid a large bank loan. Others are attracted by a simpler lifestyle with fewer possessions and lower energy bills. However, life in a tiny house is not for everyone. Families with children often find the space too limited, and in some cities it is difficult to find land where such houses are allowed. Many owners say the secret is to plan every centimetre carefully and to keep only what they really need.",
    q: [
      ['What is the main financial advantage of a tiny house?', 'Owners can avoid a large bank loan.', 'It can be sold quickly.', 'It increases in value every year.', 'The government pays for it.'],
      ['Who often finds tiny houses too small?', 'families with children', 'young students', 'elderly people', 'people who work from home'],
      ['What do owners say is the secret of tiny-house living?', 'careful planning and keeping only essentials', 'buying smaller furniture every year', 'living near the city centre', 'sharing the house with friends'],
    ],
  },
  {
    id: 'r-b2b',
    level: 'B2',
    title: 'The Value of Boredom',
    text: "In an age of constant entertainment, boredom has acquired a bad reputation. We reach for our phones the moment we have nothing to do, whether we are waiting for a bus or standing in a queue. Yet some researchers argue that boredom serves a useful purpose. In one experiment, participants who first completed a deliberately dull task — copying numbers from a phone book — subsequently produced more creative ideas than a control group. The explanation, they suggest, is that a mind without external stimulation begins to wander, making unexpected connections. This does not mean we should seek out tedium, but it may be worth resisting the urge to fill every empty moment with a screen.",
    q: [
      ['What did participants do before the creativity task?', 'They completed a deliberately dull task.', 'They watched entertaining videos.', 'They used their phones.', 'They read a novel.'],
      ['According to the researchers, why might boredom increase creativity?', 'A wandering mind makes unexpected connections.', 'Bored people work faster.', 'Dull tasks improve memory.', 'Boredom reduces stress.'],
      ['What does the writer recommend?', 'not filling every free moment with a screen', 'looking for boring activities', 'avoiding all entertainment', 'copying numbers to train the brain'],
    ],
  },
  {
    id: 'r-c1b',
    level: 'C1',
    title: 'Rethinking Multitasking',
    text: "Multitasking is often celebrated as an essential skill in the modern workplace, yet cognitive scientists have long questioned whether it truly exists. What appears to be doing several things at once is, in most cases, rapid switching between tasks, and each switch carries a cost: attention must be disengaged from one activity and reoriented to another, a process that consumes time and increases the likelihood of errors. Intriguingly, studies have found that people who multitask most frequently tend to perform worse on tests of task-switching than those who rarely do so, perhaps because they are more easily distracted by irrelevant information. Such findings have prompted some organisations to experiment with 'focus hours', during which emails and messages are suspended.",
    q: [
      ['What do cognitive scientists suggest multitasking usually involves?', 'switching quickly between tasks', 'doing two tasks with equal attention', 'ignoring less important tasks', 'working longer hours'],
      ['What is surprising about frequent multitaskers?', 'They are worse at switching between tasks.', 'They make fewer errors than others.', 'They rarely use email.', 'They prefer to work alone.'],
      ['Why have some organisations introduced "focus hours"?', 'to reduce interruptions from messages', 'to train staff to multitask', 'to shorten the working day', 'to encourage more meetings'],
    ],
  },
  {
    id: 'r-c2b',
    level: 'C2',
    title: 'The Ethics of Memory',
    text: "Advances in neuroscience have raised the once fanciful prospect of selectively dampening traumatic memories, typically by administering drugs that interfere with the process by which recollections are reconsolidated each time they are recalled. Proponents contend that such interventions could alleviate the suffering of those afflicted by post-traumatic stress, for whom certain memories intrude with debilitating force. Critics, however, voice misgivings that extend beyond questions of safety. Memories, they argue, are constitutive of identity; to edit them is to tamper with the very narrative through which we make sense of our lives. Moreover, painful recollections may serve a moral function, prompting empathy or deterring the repetition of past wrongs. The debate thus hinges less on what is technically feasible than on what we believe memory is for.",
    q: [
      ['How might the drugs affect traumatic memories?', 'by interfering with how memories are stored again after recall', 'by erasing all memories of a period', 'by preventing new memories from forming', 'by making memories more vivid'],
      ['What concern of critics goes beyond safety?', 'Editing memories may alter a person\u2019s identity.', 'The drugs are too expensive.', 'Patients may become addicted.', 'The treatment takes too long.'],
      ['According to the final sentence, the debate depends mainly on…', 'our view of the purpose of memory', 'the technical limits of neuroscience', 'the cost of new treatments', 'the number of people with trauma'],
    ],
  },
]


// ── Әр деңгейдің 3- және 4-мәтіні (деңгей тестінде әр деңгейден кездейсоқ 2 мәтін — қайта тапсырғанда жаңа мәтін шығады) ──
export const READING_EXTRA: RText[] = [
  {
    id: 'r-a1c', level: 'A1', title: 'My Pet',
    text: "I have a dog. His name is Bars. He is three years old. He is big and brown. Bars likes running in the garden and playing with a ball. He does not like the cat next door. Every morning I give him food and water. In the evening my brother and I walk with him in the park.",
    q: [
      ['How old is Bars?', 'three', 'two', 'five', 'one'],
      ['What does Bars like?', 'running and playing with a ball', 'the cat next door', 'sleeping all day', 'swimming in the river'],
      ['When do they walk in the park?', 'in the evening', 'in the morning', 'at night', 'at lunchtime'],
    ],
  },
  {
    id: 'r-a1d', level: 'A1', title: 'A Busy Mum',
    text: "My mum is a teacher. She works at a school in our town. She gets up at six o'clock. She makes breakfast for the family and then goes to work by bus. Her lessons start at eight. After school she checks homework. On Saturdays she does not work. She goes to the market and cooks plov for us.",
    q: [
      ['What is the mum’s job?', 'teacher', 'doctor', 'driver', 'cook'],
      ['How does she go to work?', 'by bus', 'by car', 'on foot', 'by taxi'],
      ['What does she do on Saturdays?', 'goes to the market and cooks plov', 'works at school', 'checks homework', 'sleeps all day'],
    ],
  },
  {
    id: 'r-a2c', level: 'A2', title: 'A Rainy Holiday',
    text: "Last summer my family went to the lake for a week. We wanted to swim and sunbathe, but it rained for four days! At first we were bored and a bit angry. Then my dad found some old board games in the hotel. We played them every evening and laughed a lot. On the fifth day the sun came out, and we finally went swimming. Now we always take board games on holiday.",
    q: [
      ['How many days did it rain?', 'four', 'five', 'seven', 'two'],
      ['What did the family do when it rained?', 'They played board games.', 'They went home.', 'They swam in the rain.', 'They watched TV all day.'],
      ['What do they do now?', 'They take board games on holiday.', 'They never go to the lake.', 'They go on holiday in winter.', 'They stay at home in summer.'],
    ],
  },
  {
    id: 'r-a2d', level: 'A2', title: 'Learning to Cook',
    text: "Timur is fifteen, and until last year he couldn't cook anything. When his parents started working late, he decided to learn. He watched videos online and asked his grandmother for her recipes. His first soup was too salty, and his rice was burnt. But he didn't give up. Now he cooks dinner for the family three times a week, and his favourite dish is lagman. His parents say it is better than in a restaurant.",
    q: [
      ['Why did Timur decide to learn to cook?', 'His parents started working late.', 'He wanted to open a restaurant.', 'His school had a cooking class.', 'His grandmother was ill.'],
      ['What was wrong with his first soup?', 'It was too salty.', 'It was burnt.', 'It was cold.', 'It was too spicy.'],
      ['How often does he cook dinner now?', 'three times a week', 'every day', 'once a month', 'only at weekends'],
    ],
  },
  {
    id: 'r-b1c', level: 'B1', title: 'The Library That Changed',
    text: "Ten years ago, the central library in our town was almost empty. Most people preferred to read online, and the building looked old and uninviting. Then the new director decided to change everything. She added a café, free Wi-Fi and comfortable sofas, and started evening events such as film clubs and coding lessons for teenagers. At first some older readers complained that the library had become too noisy, so a silent floor was created for them. Today the library is one of the busiest places in town, and the number of books borrowed has actually increased.",
    q: [
      ['Why was the library almost empty ten years ago?', 'People preferred reading online and the building was unattractive.', 'The library had no books.', 'It was closed for repairs.', 'It was too far from the centre.'],
      ['How did the director solve the older readers’ complaint?', 'She created a silent floor.', 'She closed the café.', 'She stopped the evening events.', 'She moved the teenagers to another building.'],
      ['What surprising result is mentioned?', 'More books are borrowed than before.', 'Fewer people visit the library.', 'The café makes more money than the library.', 'Older readers stopped coming.'],
    ],
  },
  {
    id: 'r-b1d', level: 'B1', title: 'Walking to School',
    text: "A school in Shymkent has started a programme called 'Walking Bus'. Instead of being driven by their parents, younger pupils walk to school in groups along a fixed route, accompanied by two adult volunteers. The bus 'stops' at certain corners, where more children join. The organisers say the programme has several benefits: children get exercise before lessons, traffic near the school has fallen, and pupils arrive more awake and ready to learn. Some parents were worried about safety at first, but every group wears bright jackets and the route avoids busy roads.",
    q: [
      ['What is the "Walking Bus"?', 'children walking to school in groups with adults', 'a new school bus', 'a bus that stops at every house', 'a sports lesson before school'],
      ['Which benefit is NOT mentioned?', 'Children get better marks in maths.', 'Children get exercise.', 'Traffic near the school has fallen.', 'Pupils arrive more awake.'],
      ['How were parents’ safety worries addressed?', 'bright jackets and a route that avoids busy roads', 'a police car follows the group', 'only older pupils can take part', 'the walk is shorter in winter'],
    ],
  },
  {
    id: 'r-b2c', level: 'B2', title: 'The Gig Economy',
    text: "Delivery riders, freelance designers and app-based taxi drivers are all part of what is known as the 'gig economy', in which people work short-term jobs rather than holding a permanent position. Supporters point to its flexibility: workers can choose when and how much they work, which suits students, parents and those with other commitments. Critics, however, argue that this flexibility often comes at a high price. Gig workers typically have no paid holidays, sick pay or pension, and their income can fluctuate dramatically from week to week. Several countries are now debating whether such workers should be classified as employees, a change that would give them more protection but could also raise prices for consumers.",
    q: [
      ['What is the main advantage of gig work according to supporters?', 'flexibility in choosing working hours', 'higher salaries than permanent jobs', 'guaranteed pensions', 'longer holidays'],
      ['What does "fluctuate dramatically" suggest about gig workers’ income?', 'It can change a lot and is unpredictable.', 'It grows steadily every week.', 'It is always very low.', 'It is paid only once a year.'],
      ['What possible disadvantage of reclassifying gig workers is mentioned?', 'Prices for consumers could rise.', 'Workers would lose all flexibility immediately.', 'Companies would stop using apps.', 'Students could no longer work.'],
    ],
  },
  {
    id: 'r-b2d', level: 'B2', title: 'Rewilding',
    text: "Rewilding is an approach to conservation that aims to restore ecosystems by allowing nature to take care of itself, often by reintroducing species that once lived in an area. One of the best-known examples is the return of wolves to Yellowstone National Park in the United States in 1995. With wolves hunting them, deer began to avoid certain valleys, which allowed trees and plants there to recover. This, in turn, benefited birds, beavers and fish. However, rewilding is not without controversy. Farmers frequently fear for their livestock, and scientists warn that the effects of reintroducing a species are difficult to predict and may take decades to become clear.",
    q: [
      ['What is the main idea of rewilding?', 'restoring ecosystems by letting nature recover, sometimes with returned species', 'keeping wild animals in zoos', 'planting forests in cities', 'stopping all hunting in national parks'],
      ['Why did trees recover in some valleys of Yellowstone?', 'Deer avoided those valleys because of wolves.', 'Farmers planted new trees.', 'The number of beavers fell.', 'It rained more after 1995.'],
      ['What concern do scientists raise?', 'The effects are hard to predict and slow to appear.', 'Wolves are too expensive to transport.', 'Rewilding always fails.', 'Birds will disappear from the area.'],
    ],
  },
  {
    id: 'r-c1c', level: 'C1', title: 'The Myth of the Learning Style',
    text: "Few ideas in education have proved as persistent as the notion that each learner has a preferred 'learning style' — visual, auditory or kinaesthetic — and learns best when teaching is matched to it. The concept is intuitively appealing and remains widely taught in teacher-training courses. Yet when researchers have put the so-called matching hypothesis to rigorous testing, they have found little or no evidence that tailoring instruction to a learner's supposed style improves outcomes. What does appear to matter is matching the method to the content: maps are best learned visually, pronunciation aurally, regardless of the learner. Critics caution that the myth is not harmless, as labelling children may discourage them from engaging with material presented in other ways.",
    q: [
      ['What does the "matching hypothesis" claim?', 'People learn best when teaching suits their personal learning style.', 'Content should always be presented visually.', 'Teachers should match students with similar abilities.', 'Learners prefer methods that are easy.'],
      ['According to research, what actually matters?', 'choosing methods that suit the content being taught', 'identifying each student’s style early', 'using only kinaesthetic activities', 'giving students more homework'],
      ['Why do critics say the myth is harmful?', 'Labels may stop children engaging with other ways of learning.', 'It makes lessons too expensive.', 'Teachers waste time testing styles.', 'It encourages students to cheat.'],
    ],
  },
  {
    id: 'r-c1d', level: 'C1', title: 'Cities and Night Light',
    text: "Artificial light at night has transformed modern life, extending working hours and making streets feel safer. Its costs, however, are only beginning to be fully appreciated. Ecologists have documented how illuminated skies disorient migrating birds and disrupt the behaviour of nocturnal insects, which in turn affects the plants that rely on them for pollination. For humans, exposure to bright light in the evening suppresses melatonin, a hormone that regulates sleep, and has been tentatively linked to a range of health problems. Some cities are responding by switching to warmer, dimmable street lamps and turning lights off in low-traffic areas after midnight — measures that, encouragingly, also reduce energy bills without any measurable increase in crime.",
    q: [
      ['How can night light affect plants, according to the text?', 'It disturbs insects that pollinate them.', 'It makes them grow too fast.', 'It burns their leaves.', 'It stops them producing oxygen.'],
      ['What does the word "tentatively" suggest about the link to health problems?', 'The evidence is not yet conclusive.', 'The link has been fully proved.', 'Doctors reject the link completely.', 'The link concerns only children.'],
      ['What positive side effect of the new measures is mentioned?', 'lower energy bills without more crime', 'more tourists at night', 'longer working hours', 'brighter streets'],
    ],
  },
  {
    id: 'r-c2c', level: 'C2', title: 'Translation and Loss',
    text: "It is something of a truism that poetry is what gets lost in translation, yet the dictum obscures as much as it reveals. Every translation entails choices among competing fidelities — to literal sense, to rhythm, to connotation, to the cultural resonance a word carries in its original setting — and no rendering can honour all of them at once. The translator who preserves a pun may sacrifice the metre; the one who reproduces the metre may flatten an allusion. Paradoxically, some of the most celebrated translations owe their stature precisely to their infidelity, having reimagined the source so thoroughly that they became canonical works in their own right. Loss, on this view, is not the failure of translation but its precondition: the space in which interpretation becomes creation.",
    q: [
      ['What is the writer’s attitude to the saying that poetry is lost in translation?', 'It is partly true but oversimplifies the issue.', 'It is completely false.', 'It applies only to bad translators.', 'It is the most accurate view of translation.'],
      ['Why can no translation honour all fidelities?', 'Choices made to keep one feature often sacrifice another.', 'Translators rarely know both languages well.', 'Poems are too long to translate fully.', 'Readers prefer literal translations.'],
      ['What does the final sentence suggest?', 'Loss in translation can open space for creativity.', 'Translation should be avoided where possible.', 'Only literal translations are valuable.', 'Interpretation is impossible in poetry.'],
    ],
  },
  {
    id: 'r-c2d', level: 'C2', title: 'The Attention Economy',
    text: "In an economy where information is abundant, it is attention that becomes scarce — an observation made by the economist Herbert Simon decades before the advent of social media. Platforms whose revenue depends on advertising have every incentive to capture and retain as much of our attention as possible, and they have become extraordinarily adept at doing so, deploying infinite scroll, variable rewards and personalised feeds engineered through relentless experimentation. Critics argue that this amounts to a misalignment of interests: what maximises engagement is not necessarily what serves users' wellbeing or a healthy public discourse. Proposed remedies range from regulation of design practices to subscription models that would sever the link between profit and time spent, though each raises thorny questions of its own.",
    q: [
      ['What was Herbert Simon’s point?', 'When information is plentiful, attention becomes scarce.', 'Social media will replace newspapers.', 'Advertising is the best business model.', 'People can process unlimited information.'],
      ['What "misalignment of interests" do critics describe?', 'Maximising engagement may not benefit users.', 'Users want more advertisements than platforms show.', 'Advertisers and platforms compete for profit.', 'Governments and companies disagree about taxes.'],
      ['How would subscription models address the problem?', 'by breaking the link between profit and users’ time spent', 'by making advertising more personalised', 'by increasing the amount of content', 'by banning infinite scroll'],
    ],
  },
]

export const READING_BANK: RText[] = [...READING_BASE, ...READING_MORE, ...READING_EXTRA]
