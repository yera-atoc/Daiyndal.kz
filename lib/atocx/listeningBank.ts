// AtoC English · Listening: диалогтар мен монологтар (A1–C2, әр деңгейде 2), браузер екі дауыспен оқиды.
// lines: [сөйлеуші, мәтін] — 'A' және 'B' әртүрлі дауыспен. q: [сұрақ, дұрыс жауап, қате 1, қате 2, қате 3]
import type { Cefr } from '../cefr'

export type LItem = { id: string; level: Cefr; title: string; lines: ['A' | 'B', string][]; q: [string, string, string, string, string][] }

export const LISTENING_BANK: LItem[] = [
  {
    id: 'l-a1a', level: 'A1', title: 'At the Café',
    lines: [
      ['A', 'Hello! What would you like?'],
      ['B', 'Hi. Can I have a cup of tea and a sandwich, please?'],
      ['A', 'Sure. Cheese or chicken?'],
      ['B', 'Chicken, please. How much is it?'],
      ['A', 'That is six hundred tenge.'],
    ],
    q: [
      ['What drink does the customer want?', 'tea', 'coffee', 'juice', 'water'],
      ['Which sandwich does the customer choose?', 'chicken', 'cheese', 'egg', 'fish'],
      ['How much does it cost?', 'six hundred tenge', 'six thousand tenge', 'sixty tenge', 'two hundred tenge'],
    ],
  },
  {
    id: 'l-a1b', level: 'A1', title: 'A New Friend',
    lines: [
      ['A', 'Hi, I am Dana. What is your name?'],
      ['B', 'My name is Arman. I am new in this class.'],
      ['A', 'Nice to meet you, Arman. Where are you from?'],
      ['B', 'I am from Pavlodar. I like football and drawing.'],
      ['A', 'Oh, I like drawing too!'],
    ],
    q: [
      ['Where is Arman from?', 'Pavlodar', 'Almaty', 'Astana', 'Karaganda'],
      ['What does Arman like?', 'football and drawing', 'music and dancing', 'reading and swimming', 'chess and cooking'],
      ['What do Dana and Arman both like?', 'drawing', 'football', 'singing', 'tennis'],
    ],
  },
  {
    id: 'l-a2a', level: 'A2', title: 'Weekend Plans',
    lines: [
      ['A', 'Are you doing anything this Saturday?'],
      ['B', 'I wanted to go to the cinema, but my cousin is visiting, so I have to stay at home in the morning.'],
      ['A', 'What about the afternoon? There is a basketball match at four.'],
      ['B', 'That sounds great. Can my cousin come too?'],
      ['A', 'Of course. Let us meet at the bus stop at half past three.'],
    ],
    q: [
      ['Why can’t the second speaker go out on Saturday morning?', 'Her cousin is visiting.', 'She has to work.', 'She is ill.', 'She has a lesson.'],
      ['What time does the match start?', 'at four', 'at half past three', 'at three', 'at five'],
      ['Where will they meet?', 'at the bus stop', 'at the cinema', 'at school', 'at home'],
    ],
  },
  {
    id: 'l-a2b', level: 'A2', title: 'Lost Bag',
    lines: [
      ['A', 'Excuse me, I think I left my bag on the train this morning.'],
      ['B', 'I see. What does it look like?'],
      ['A', 'It is a small black backpack with a red key ring. My laptop is inside.'],
      ['B', 'Let me check. Yes, someone found a black backpack on the eight o’clock train from Karaganda.'],
      ['A', 'That is mine! Thank you so much.'],
    ],
    q: [
      ['What is special about the bag?', 'It has a red key ring.', 'It is very big.', 'It is red.', 'It has no zip.'],
      ['What is inside the bag?', 'a laptop', 'a passport', 'books', 'money'],
      ['Which train was the bag found on?', 'the eight o’clock train from Karaganda', 'the train to Karaganda at nine', 'the night train', 'the afternoon train'],
    ],
  },
  {
    id: 'l-b1a', level: 'B1', title: 'Choosing a Course',
    lines: [
      ['A', 'Have you decided which summer course to take?'],
      ['B', 'Not yet. The programming course looks useful, but it is quite expensive and it starts very early in the morning.'],
      ['A', 'What about the photography course? You always say you want to improve your photos.'],
      ['B', 'True, but I think programming will help me more with my future job. I might ask my parents to help me pay for it.'],
      ['A', 'Good idea. And you can always learn photography online for free.'],
    ],
    q: [
      ['What are the disadvantages of the programming course?', 'It is expensive and starts early.', 'It is boring and too long.', 'It is online only.', 'It is too easy.'],
      ['Why does she prefer programming?', 'It will help with her future job.', 'Her friends are taking it.', 'It is cheaper.', 'She is not interested in photos.'],
      ['What does the first speaker suggest about photography?', 'She can learn it online for free.', 'She should take both courses.', 'It is more useful than programming.', 'She should forget about it.'],
    ],
  },
  {
    id: 'l-b1b', level: 'B1', title: 'Radio Announcement',
    lines: [
      ['A', 'Good morning, listeners. Because of heavy snow last night, all schools in the city centre will open two hours late today. Buses on routes 12 and 24 are delayed by around thirty minutes, while the metro is running normally. Drivers are asked to avoid the main bridge, which is closed until midday for cleaning. We will give you another update at ten o’clock.'],
    ],
    q: [
      ['What will schools in the city centre do?', 'open two hours late', 'close for the day', 'open at the usual time', 'finish early'],
      ['Which transport is running normally?', 'the metro', 'bus route 12', 'bus route 24', 'all buses'],
      ['Why is the main bridge closed?', 'for cleaning', 'because of an accident', 'for repairs', 'because of a festival'],
    ],
  },
  {
    id: 'l-b2a', level: 'B2', title: 'A Job Interview',
    lines: [
      ['A', 'So, why are you interested in this position?'],
      ['B', 'Well, I have been working in customer service for three years, and I feel ready to take on more responsibility. Your company is known for training its staff, which really appeals to me.'],
      ['A', 'What would you say is your main weakness?'],
      ['B', 'I sometimes find it hard to delegate. I tend to do everything myself, but I have been working on trusting my colleagues more, and it has made our team much more efficient.'],
      ['A', 'That is honest. When would you be able to start?'],
      ['B', 'I need to give my current employer one month’s notice, so from the beginning of March.'],
    ],
    q: [
      ['Why does the candidate want the job?', 'She wants more responsibility and good training.', 'She wants a higher salary.', 'She is unhappy with her colleagues.', 'The office is closer to her home.'],
      ['What weakness does she mention?', 'She finds it hard to delegate tasks.', 'She is often late.', 'She is not good with customers.', 'She dislikes working in teams.'],
      ['Why can’t she start immediately?', 'She must give her employer a month’s notice.', 'She is going on holiday.', 'She is finishing her studies.', 'She needs to move house.'],
    ],
  },
  {
    id: 'l-b2b', level: 'B2', title: 'Museum Tour',
    lines: [
      ['A', 'Welcome to the City History Museum. Before we begin, a few practical points. The tour lasts about ninety minutes, and we will finish in the gift shop on the ground floor. Photography is allowed everywhere except in the gallery of ancient manuscripts, as the flash can damage the paper. If you need a break, there is a café on the second floor, and lockers for bags are available near the entrance for a small deposit, which you get back when you return the key.'],
    ],
    q: [
      ['Where does the tour end?', 'in the gift shop', 'in the café', 'at the entrance', 'in the manuscripts gallery'],
      ['Why is photography not allowed in one gallery?', 'The flash can damage old paper.', 'The gallery is too dark.', 'The objects are private.', 'It is too crowded.'],
      ['What is said about the lockers?', 'You pay a deposit that is returned.', 'They are free and on the second floor.', 'They are only for staff.', 'You cannot use them during the tour.'],
    ],
  },
  {
    id: 'l-c1a', level: 'C1', title: 'Urban Farming',
    lines: [
      ['A', 'Vertical farms are often presented as the future of food. Are they really that promising?'],
      ['B', 'They have genuine advantages: they use a fraction of the water of conventional agriculture and can be built right next to consumers, which cuts transport. But the energy bill for artificial lighting is enormous. So far, they only make economic sense for high-value crops such as herbs and salad leaves, not for staples like wheat or rice.'],
      ['A', 'So the headlines are exaggerated?'],
      ['B', 'Somewhat. I would describe vertical farming as a useful complement to traditional farming rather than a replacement — at least until renewable energy becomes much cheaper.'],
    ],
    q: [
      ['What is the main drawback of vertical farms?', 'the high cost of energy for lighting', 'they use too much water', 'they are far from consumers', 'they need too many workers'],
      ['Which crops are vertical farms currently suitable for?', 'high-value crops like herbs', 'staples like wheat and rice', 'all kinds of crops', 'only fruit trees'],
      ['What is the speaker’s overall view?', 'Vertical farming complements traditional farming.', 'Vertical farming will soon replace traditional farming.', 'Vertical farming has no real advantages.', 'Vertical farming should be banned.'],
    ],
  },
  {
    id: 'l-c1b', level: 'C1', title: 'Lecture: Sleep and Memory',
    lines: [
      ['A', 'Today I want to challenge a common assumption: that sleep is simply a period of rest for the brain. In fact, the brain is remarkably active during sleep. During deep, slow-wave sleep, memories formed during the day appear to be replayed and gradually transferred from the hippocampus to the cortex, where they are stored more permanently. Interestingly, the brain seems to be selective — memories tagged as important, for instance because we expect to be tested on them, are more likely to be consolidated. This has a practical implication for students: telling yourself that material will matter tomorrow may actually help you remember it.'],
    ],
    q: [
      ['What assumption does the lecturer challenge?', 'that sleep is just rest for the brain', 'that we need eight hours of sleep', 'that dreams have meaning', 'that memory gets worse with age'],
      ['What happens to memories during deep sleep?', 'They are moved to the cortex for longer storage.', 'They are deleted if they are old.', 'They become dreams.', 'They stay only in the hippocampus.'],
      ['What practical advice follows from the research?', 'Believing material will matter may improve recall.', 'Students should sleep less before exams.', 'Students should study only at night.', 'Testing yourself is a waste of time.'],
    ],
  },
  {
    id: 'l-c2a', level: 'C2', title: 'Debate: Heritage and Development',
    lines: [
      ['A', 'Critics of the new development argue it will erode the historic character of the old town. Is that a fair concern?'],
      ['B', 'It is a legitimate concern, but I think it is somewhat overstated. Preservation cannot mean embalming a place. Cities that refuse any change risk becoming museums — beautiful, but hollowed out, with residents priced out and only tourists left.'],
      ['A', 'Yet surely some buildings are irreplaceable?'],
      ['B', 'Of course, and nobody is proposing to demolish them. The real question is whether new architecture can enter into dialogue with the old rather than imitating it slavishly or ignoring it altogether. Pastiche, in my view, does the past a greater disservice than honest contemporary design.'],
    ],
    q: [
      ['What risk does the speaker see in refusing all change?', 'The town may become a lifeless place for tourists only.', 'Historic buildings will collapse.', 'Tourists will stop visiting.', 'New buildings will be too expensive.'],
      ['What does the speaker mean by "embalming a place"?', 'preserving it so rigidly that it stops living', 'decorating it for festivals', 'rebuilding it in modern style', 'cleaning old buildings'],
      ['What is the speaker’s view of pastiche?', 'It is worse than honest modern design.', 'It is the best way to respect history.', 'It should be required by law.', 'It is cheaper and therefore better.'],
    ],
  },
  {
    id: 'l-c2b', level: 'C2', title: 'Talk: The Placebo Paradox',
    lines: [
      ['A', 'The placebo effect is usually framed as a nuisance — a confounding factor that clinical trials must control for. But it is worth pausing on how extraordinary it is: an inert substance, believed to be active, can produce measurable physiological change. More intriguing still are so-called open-label placebos, where patients are told explicitly that the pill contains nothing, yet some still report improvement, particularly for conditions such as chronic pain. The mechanism is not fully understood, though expectation and the ritual of care appear to play a part. None of this licenses deceiving patients, of course, but it does suggest that the context in which treatment is delivered is far from incidental.'],
    ],
    q: [
      ['How is the placebo effect usually viewed in clinical trials?', 'as a factor that must be controlled for', 'as the main goal of treatment', 'as a proof that drugs do not work', 'as a type of deception'],
      ['What is surprising about open-label placebos?', 'Some patients improve even knowing the pill is inactive.', 'They are more expensive than real drugs.', 'They only work for children.', 'They have dangerous side effects.'],
      ['What conclusion does the speaker draw?', 'The context of treatment matters significantly.', 'Doctors should deceive patients more often.', 'Placebos should replace medicine.', 'Expectations have no real effect.'],
    ],
  },
]
