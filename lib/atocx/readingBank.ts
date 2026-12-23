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

export const READING_BANK: RText[] = [...READING_BASE, ...READING_MORE]
