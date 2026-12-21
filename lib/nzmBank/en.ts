// Ағылшын тілі: НИШ форматындағы оқу мәтіндері, күніне 1 мәтін × 6 сұрақ. Түсіндірме — қазақша.
import type { Row } from './types'

export type EnDay = { title: string; passage: string; rows: Row[] }

export const EN_DAYS: EnDay[] = [
  {
    title: 'Aigerim’s Saturday',
    passage:
      'Aigerim usually gets up at eight o’clock on Saturdays. First she helps her mother in the kitchen and makes tea for the family. Then she does her homework for an hour. At eleven she goes to her English club, which is near her school. After the club she meets her friend Dana and they walk in the park. In the evening Aigerim reads a book because she wants to finish it before Monday. She loves Saturdays because she has time for everything she likes.',
    rows: [
      ['What is the text mainly about?', 'How Aigerim spends her Saturday', 'Why Aigerim hates homework', 'Aigerim’s school clubs', 'A trip to the park', 'Мәтін Айгерімнің сенбісін баяндайды.'],
      ['What does Aigerim do first?', 'She helps her mother in the kitchen', 'She does her homework', 'She goes to the English club', 'She meets Dana', 'First she helps her mother — алдымен анасына көмектеседі.'],
      ['Where is the English club?', 'Near her school', 'In the park', 'At Dana’s house', 'In the kitchen', 'The club is near her school.'],
      ['Which sentence is true?', 'Aigerim walks with Dana after the club.', 'Aigerim goes to the club in the evening.', 'Aigerim reads a book in the morning.', 'Aigerim does homework for three hours.', 'Клубтан кейін Дана екеуі серуендейді.'],
      ['The word “finish” is closest in meaning to', 'complete', 'start', 'open', 'buy', 'Finish = complete (аяқтау).'],
      ['Why does Aigerim read in the evening?', 'She wants to finish the book before Monday', 'She has no homework', 'Her friend asked her to', 'She is very tired', 'Мәтінде себебі: finish it before Monday.'],
    ],
  },
  {
    title: 'The Saiga',
    passage:
      'The saiga is an unusual antelope that lives on the steppes of Kazakhstan. It has a big, soft nose which warms the cold air in winter and filters dust in summer. Saigas live in large herds and travel long distances to find food and water. In the past there were very few saigas, but now people protect them and their number is growing. Scientists count saigas from the air so that they can see how many animals live in the herds.',
    rows: [
      ['What is the main idea of the text?', 'An unusual animal of the Kazakh steppe', 'How to count animals', 'Winter in Kazakhstan', 'Why dust is dangerous', 'Мәтін киік (сайгак) туралы.'],
      ['What does the saiga’s nose do in winter?', 'It warms the cold air', 'It finds food', 'It filters dust', 'It counts animals', 'Қыста мұрны суық ауаны жылытады.'],
      ['Where do saigas live?', 'On the steppes of Kazakhstan', 'In the mountains', 'In the forests', 'In big cities', 'Мәтінде: steppes of Kazakhstan.'],
      ['Which sentence is true?', 'The number of saigas is growing now.', 'Saigas live alone.', 'Saigas never travel far.', 'Nobody protects saigas.', 'Now people protect them and their number is growing.'],
      ['The word “protect” means', 'keep safe', 'hunt', 'count', 'feed', 'Protect = қорғау, сақтау.'],
      ['Why do scientists count saigas from the air?', 'To see how many animals live in the herds', 'To catch them', 'To feed them', 'To make them move', 'Мақсаты — табындағы санын көру.'],
    ],
  },
  {
    title: 'Life in a Bee Colony',
    passage:
      'A honey bee colony lives in a hive. Every colony has one queen, many workers and some males. The queen lays eggs; she can lay more than a thousand eggs a day. Worker bees clean the hive, look after young bees and fly out to collect nectar from flowers. When a bee finds good flowers, it comes back and does a special dance to show other bees where to fly. Bees make honey from nectar, and they store it in the hive for winter.',
    rows: [
      ['What is the text mainly about?', 'Life in a bee colony', 'How to make honey at home', 'The queen’s favourite flowers', 'Why bees sting', 'Мәтін ара ұясының өмірі туралы.'],
      ['Who lays eggs in the hive?', 'The queen', 'The workers', 'The males', 'The dancing bee', 'The queen lays eggs.'],
      ['What do worker bees collect from flowers?', 'Nectar', 'Eggs', 'Honey', 'Dust', 'Жұмысшы аралар гүлден нектар жинайды.'],
      ['How does a bee show others where the good flowers are?', 'By doing a special dance', 'By making a loud sound', 'By leaving a smell on the hive', 'By carrying flowers home', 'Мәтінде: a special dance.'],
      ['The word “store” means', 'keep for later', 'sell', 'throw away', 'cook', 'Store = жинап сақтау.'],
      ['Why do bees store honey in the hive?', 'They need food for winter', 'They want to sell it', 'They feed the flowers', 'They clean the hive with it', 'Бал қыстық азық ретінде жиналады.'],
    ],
  },
  {
    title: 'The Water Cycle',
    passage:
      'Water on Earth never disappears; it travels in a cycle. The sun warms the water in rivers, lakes and seas, and some of it turns into vapour and rises into the air. High in the sky the air is cold, so the vapour becomes tiny drops of water and forms clouds. When the drops become heavy, they fall as rain or snow. The water runs into rivers and seas, and the cycle begins again.',
    rows: [
      ['What is the main idea of the text?', 'How water moves around the Earth', 'Why the sky is blue', 'How to make rain', 'How rivers get dirty', 'Мәтін судың айналымы туралы.'],
      ['What makes water turn into vapour?', 'The heat of the sun', 'The wind', 'The cold air', 'The snow', 'The sun warms the water.'],
      ['What forms clouds?', 'Tiny drops of water', 'Heavy snow', 'Dust', 'Sea salt', 'Vapour becomes tiny drops and forms clouds.'],
      ['What happens when the drops become heavy?', 'They fall as rain or snow', 'They rise higher', 'They turn into vapour', 'They disappear', 'Ауырлаған тамшылар жаңбыр не қар болып түседі.'],
      ['The word “cycle” means', 'something that repeats again and again', 'a kind of bicycle', 'a long river', 'a cold wind', 'Cycle = айналым, қайталанатын процесс.'],
      ['What happens right after clouds form?', 'Rain or snow falls', 'Vapour rises', 'The sun warms the sea', 'The cycle ends for ever', 'Бұлттан кейін жаңбыр не қар жауады.'],
    ],
  },
  {
    title: 'Our School Library',
    passage:
      'Our school library is on the second floor. It is open every day except Sunday from eight in the morning to five in the afternoon. Students can take up to three books home for two weeks. If you need more time, you can ask the librarian, Mrs Sara, to renew the book. The library also has computers, but you can use them only for homework. Next month there will be a book fair, and every class will choose one book to give to the library.',
    rows: [
      ['What is the text mainly about?', 'Information about the school library', 'A story about a librarian', 'How to write homework', 'The history of books', 'Мәтін мектеп кітапханасының ережелері туралы.'],
      ['How many books can a student take home?', 'Three', 'Two', 'Five', 'One', 'Up to three books.'],
      ['How long can students keep the books?', 'Two weeks', 'One week', 'A month', 'Three days', 'For two weeks.'],
      ['What can you do if you need more time?', 'Ask the librarian to renew the book', 'Buy the book', 'Use a computer', 'Come on Sunday', 'Ask Mrs Sara to renew the book.'],
      ['The word “renew” means', 'keep for a new period', 'return', 'paint', 'lose', 'Renew = мерзімін ұзарту.'],
      ['What will happen next month?', 'There will be a book fair', 'A new library will open', 'The computers will be taken away', 'Mrs Sara will leave', 'Next month there will be a book fair.'],
    ],
  },
  {
    title: 'Nauryz',
    passage:
      'Nauryz is a spring holiday celebrated in Kazakhstan on 21–23 March. On this day day and night are equal, and nature wakes up after winter. People clean their houses, forgive each other and visit relatives. In many places they put up yurts in the squares, play national games and sing songs. The main dish of the holiday is nauryz kozhe, a special drink made from seven ingredients. Everybody should try it, because it brings health and happiness for the new year.',
    rows: [
      ['What is the main idea of the text?', 'A spring holiday in Kazakhstan', 'A school sports game', 'How to build a yurt', 'A winter festival', 'Мәтін Наурыз мейрамы туралы.'],
      ['When is Nauryz celebrated?', 'On 21–23 March', 'In December', 'On 1 September', 'In July', 'Наурыз 21–23 наурызда тойланады.'],
      ['What do people do before the holiday?', 'Clean their houses', 'Plant trees', 'Go to school', 'Sell yurts', 'People clean their houses.'],
      ['What is nauryz kozhe?', 'A drink made from seven ingredients', 'A national game', 'A kind of yurt', 'A song', 'Наурыз көже — жеті құрамдас.'],
      ['The word “forgive” means', 'stop being angry with someone', 'give a present', 'visit', 'ask a question', 'Forgive = кешіру.'],
      ['Why should everybody try nauryz kozhe?', 'It brings health and happiness', 'It is very cheap', 'It is made of meat only', 'It is the only food at the holiday', 'Мәтінде: brings health and happiness.'],
    ],
  },
  {
    title: 'Baikonur and Space',
    passage:
      'In 1961 Yuri Gagarin became the first person to fly into space. His spaceship started from Baikonur, a place in the steppe of Kazakhstan. Today Baikonur is still one of the most important launch sites in the world. Astronauts from many countries fly from there to the International Space Station, which travels around the Earth. The station is so big that it can be seen from the ground as a bright moving star.',
    rows: [
      ['What is the text mainly about?', 'Baikonur and space flights', 'The life of a star', 'How to become a teacher', 'The Moon', 'Мәтін Байқоңыр мен ғарыш ұшулары туралы.'],
      ['Who was the first person to fly into space?', 'Yuri Gagarin', 'An astronaut from Kazakhstan', 'A scientist from the station', 'A pilot from Almaty', 'Yuri Gagarin, 1961.'],
      ['Where did Gagarin’s spaceship start from?', 'Baikonur', 'Moscow', 'The Moon', 'Almaty', 'His spaceship started from Baikonur.'],
      ['What does the International Space Station do?', 'Travels around the Earth', 'Stays on the ground', 'Flies to the Sun', 'Stands in Baikonur', 'The station travels around the Earth.'],
      ['The words “launch site” mean a place where', 'rockets start their flights', 'rockets are sold', 'students study', 'rivers begin', 'Launch site = ұшыру алаңы.'],
      ['How can people see the station from the ground?', 'As a bright moving star', 'As a big moon', 'As a cloud', 'They cannot see it', 'It looks like a bright moving star.'],
    ],
  },
  {
    title: 'Recycling at School',
    passage:
      'Our class decided to help the planet. First, we put three boxes in the corridor: one for paper, one for plastic and one for glass. Every Friday two students empty the boxes and take the rubbish to a recycling point. Then we found out that paper from the boxes can be used again to make new notebooks. The idea spread to every class, and now each class has its own boxes. We also stopped using plastic bags and bring our lunch in boxes.',
    rows: [
      ['What is the main idea of the text?', 'A class that started recycling', 'A school lunch', 'How to make notebooks', 'A visit to a factory', 'Мәтін қоқысты қайта өңдеу бастамасы туралы.'],
      ['How many boxes did the class put in the corridor?', 'Three', 'Two', 'Four', 'Five', 'Paper, plastic and glass — three.'],
      ['When do students empty the boxes?', 'Every Friday', 'Every day', 'Every Monday', 'Once a month', 'Every Friday.'],
      ['What can be made from used paper?', 'New notebooks', 'Plastic bags', 'Glass bottles', 'Lunch boxes', 'Paper can make new notebooks.'],
      ['The word “rubbish” means', 'waste', 'a gift', 'a toy', 'a notebook', 'Rubbish = қоқыс.'],
      ['What happened after the class started?', 'Every class got its own boxes', 'The recycling point closed', 'Students stopped using notebooks', 'The boxes were sold', 'The idea spread to every class.'],
    ],
  },
  {
    title: 'A Healthy Breakfast',
    passage:
      'Breakfast is the most important meal of the day. After a night without food, your body needs energy to start a new day. A good breakfast can be porridge with fruit, eggs, or bread with cheese and a glass of milk. Doctors say that children who eat breakfast think faster at lessons and feel less tired. Sweet cakes and fizzy drinks give quick energy, but it disappears soon and you feel hungry again.',
    rows: [
      ['What is the text mainly about?', 'Why breakfast is important', 'How to cook porridge', 'Doctors’ favourite food', 'Sweets and drinks', 'Мәтін таңғы астың маңызы туралы.'],
      ['Why does the body need breakfast?', 'It needs energy after the night', 'It wants sweets', 'It is bored', 'It must drink fizzy drinks', 'After a night without food the body needs energy.'],
      ['Which breakfast is good for you?', 'Porridge with fruit', 'A fizzy drink', 'Sweet cakes only', 'Nothing', 'Porridge with fruit is mentioned as good.'],
      ['What do doctors say?', 'Breakfast helps children think faster', 'Children should skip breakfast', 'Cakes are the best breakfast', 'Milk makes you tired', 'Breakfast helps children think faster.'],
      ['The word “energy” means', 'power to do things', 'a kind of food', 'a type of lesson', 'hunger', 'Energy = қуат.'],
      ['Why are sweet cakes not a good breakfast?', 'Their energy disappears quickly', 'They are too expensive', 'They make you think faster', 'They are not sweet', 'Қант қуаты тез біледі, қайта ашығасың.'],
    ],
  },
  {
    title: 'Lake Balkhash',
    passage:
      'Lake Balkhash is one of the biggest lakes in Asia, and it is in Kazakhstan. It is special because it is two lakes in one: the western part has fresh water and the eastern part is salty. The lake is long and narrow, and a strait in the middle connects the two parts. Many birds live near the lake, and fishermen catch fish there. The lake gets water from the Ili River.',
    rows: [
      ['What is the main idea of the text?', 'A special lake in Kazakhstan', 'How fishermen work', 'A river in Asia', 'Birds of Kazakhstan', 'Мәтін Балқаш көлі туралы.'],
      ['Why is Lake Balkhash special?', 'It has fresh and salty water', 'It is round', 'It is the smallest lake', 'It is frozen all year', 'Батысы тұщы, шығысы сор.'],
      ['Which part of the lake is salty?', 'The eastern part', 'The western part', 'The middle', 'The whole lake', 'The eastern part is salty.'],
      ['What connects the two parts of the lake?', 'A strait', 'A bridge', 'A big river', 'A road', 'A strait in the middle connects them.'],
      ['The word “narrow” means', 'not wide', 'very deep', 'very warm', 'very big', 'Narrow = тар.'],
      ['Which river brings water to the lake?', 'The Ili River', 'The Syr Darya', 'The Irtysh', 'The Ural', 'The lake gets water from the Ili River.'],
    ],
  },
  {
    title: 'Ali’s Robot',
    passage:
      'Ali loves building things. Last month he decided to make a small robot for the school science fair. He found old wheels, a motor and a battery in his father’s garage. It took him three weeks, and the robot did not work at first. Ali was upset, but his older sister showed him that one wire was in the wrong place. After that the robot moved and even carried a small cup across the table. At the fair the teachers gave Ali a special prize for his hard work.',
    rows: [
      ['What is the text mainly about?', 'A boy who built a robot', 'A visit to a garage', 'A science lesson', 'A family dinner', 'Мәтін робот жасаған бала туралы.'],
      ['Where did Ali find the parts?', 'In his father’s garage', 'In a shop', 'At school', 'At the fair', 'Parts were in his father’s garage.'],
      ['How long did it take Ali to make the robot?', 'Three weeks', 'One day', 'Two months', 'A year', 'It took him three weeks.'],
      ['Why didn’t the robot work at first?', 'One wire was in the wrong place', 'There was no battery', 'The wheels were broken', 'The cup was too heavy', 'Әпкесі сымның орнын түзетті.'],
      ['The word “upset” means', 'sad', 'happy', 'tired', 'surprised', 'Upset = көңілі қалған.'],
      ['Who helped Ali?', 'His older sister', 'His teacher', 'His father', 'His friend', 'His older sister showed him.'],
    ],
  },
  {
    title: 'Weather in Kazakhstan',
    passage:
      'In Kazakhstan the weather changes a lot during the year. Winters are long and cold, and in some places the temperature falls to minus thirty degrees. Summers are hot and dry, especially in the south and the desert. Spring and autumn are short, and the weather can change in one day: it may be sunny in the morning and snowy in the evening. Because of that, people say that it is better to carry a warm jacket even in April.',
    rows: [
      ['What is the main idea of the text?', 'The weather in Kazakhstan', 'How to dress for school', 'A trip to the desert', 'Winter sports', 'Мәтін Қазақстан ауа райы туралы.'],
      ['What are winters in Kazakhstan like?', 'Long and cold', 'Short and warm', 'Hot and dry', 'Rainy and warm', 'Winters are long and cold.'],
      ['Where are summers especially hot?', 'In the south and the desert', 'In the north', 'Near lakes only', 'In the mountains only', 'Hot and dry in the south and desert.'],
      ['What can happen in spring and autumn?', 'The weather can change in one day', 'It is always snowy', 'It never rains', 'It is hot all day', 'Ауа райы бір күнде өзгереді.'],
      ['The word “dry” means', 'without water', 'wet', 'cold', 'windy', 'Dry = құрғақ.'],
      ['Why should people carry a warm jacket in April?', 'The weather can suddenly become cold', 'April is always cold', 'Jackets are fashionable', 'It always snows in April', 'Көктемде ауа райы кенет суытуы мүмкін.'],
    ],
  },
  {
    title: 'Sports Day',
    passage:
      'Last Friday our school had a Sports Day. There were races, football matches and a tug-of-war. My class, 6B, played against 6A in the final of the football tournament. The score was 1–1 until the last minute. Then Arman, our best player, kicked the ball into the goal and we won 2–1. Everyone was shouting and clapping. After the matches the teachers gave medals to the winners. Even the players of 6A smiled because the game was very exciting.',
    rows: [
      ['What is the text mainly about?', 'A Sports Day at school', 'A lesson about football', 'A new teacher', 'A school trip', 'Мәтін мектептегі спорт күні туралы.'],
      ['Who played in the final?', '6B and 6A', '6A and 6C', 'The teachers', '6B and 6C', 'The final was 6B against 6A.'],
      ['What was the score before the last minute?', '1–1', '2–1', '0–0', '3–2', 'The score was 1–1.'],
      ['Who scored the winning goal?', 'Arman', 'A teacher', 'A player from 6A', 'The writer', 'Arman kicked the ball into the goal.'],
      ['The word “exciting” means', 'full of interest and emotion', 'boring', 'quiet', 'short', 'Exciting = қызықты, толқытатын.'],
      ['Why did the players of 6A smile?', 'The game was very exciting', 'They won the medals', 'They scored two goals', 'The final was cancelled', 'Ойын қызықты болды.'],
    ],
  },
  {
    title: 'A Letter from Dias',
    passage:
      'Dear Emma, thank you for your letter! I am glad to be your pen friend. My name is Dias and I am twelve years old. I live in a small town in Kazakhstan with my parents and my little brother. At school my favourite subjects are maths and English. In my free time I play chess and ride my bike. At the weekend we often visit my grandparents, who live in a village near the mountains. Please write to me about your family and your country. Best wishes, Dias.',
    rows: [
      ['Why did Dias write the letter?', 'To answer Emma and tell her about himself', 'To invite Emma to Kazakhstan', 'To ask for a book', 'To say sorry', 'Ол Эммаға жауап жазып, өзі туралы айтады.'],
      ['How old is Dias?', 'Twelve', 'Ten', 'Eleven', 'Thirteen', 'I am twelve years old.'],
      ['What are Dias’s favourite subjects?', 'Maths and English', 'History and art', 'Music and PE', 'Chess and biology', 'Favourite subjects: maths and English.'],
      ['What does Dias do in his free time?', 'He plays chess and rides his bike', 'He plays football', 'He cooks', 'He draws', 'Free time: chess and bike.'],
      ['Where do Dias’s grandparents live?', 'In a village near the mountains', 'In the same house', 'In England', 'Near a lake', 'Grandparents live in a village near the mountains.'],
      ['What does Dias ask Emma to do?', 'Write about her family and country', 'Visit Kazakhstan', 'Send a photo', 'Call him', 'Please write to me about your family and your country.'],
    ],
  },
  {
    title: 'Murka the Cat',
    passage:
      'Murka is a small grey cat who lives in our yard. Nobody owns her, but all the neighbours feed her. Every morning she sits near the door of our house and waits for milk. In winter she sleeps in a warm box that my grandfather made. Last week Murka disappeared for two days, and we were very worried. Then she came back with three tiny kittens! Now my little sister gives them names, and we are looking for kind families for them.',
    rows: [
      ['What is the main idea of the text?', 'A yard cat and her kittens', 'A trip with a cat', 'How to feed a cat', 'A grandfather’s box', 'Мәтін мысық Мұрка мен оның балалары туралы.'],
      ['Who feeds Murka?', 'All the neighbours', 'Only the grandfather', 'Nobody', 'Only the little sister', 'All the neighbours feed her.'],
      ['Where does Murka sleep in winter?', 'In a warm box', 'In the house', 'On the roof', 'In a car', 'A warm box made by grandfather.'],
      ['How long was Murka away?', 'Two days', 'One night', 'A week', 'A month', 'She disappeared for two days.'],
      ['The word “disappeared” means', 'went away and could not be seen', 'got ill', 'fell asleep', 'got angry', 'Disappear = жоғалып кету.'],
      ['What are the family trying to do now?', 'Find kind families for the kittens', 'Sell the kittens', 'Take them to a zoo', 'Move to a new house', 'Looking for kind families for them.'],
    ],
  },
]
