// AtoC English · Reading: деңгей тестінің мәтіндері (A1–C2, әр деңгейде бір мәтін, 3 сұрақ).
// q: [сұрақ, дұрыс жауап, қате 1, қате 2, қате 3]
import type { Cefr } from '../cefr'

export type RText = { id: string; level: Cefr; title: string; text: string; q: [string, string, string, string, string][] }

export const READING_BANK: RText[] = [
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
