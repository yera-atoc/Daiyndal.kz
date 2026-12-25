// AtoC English · Writing деңгей бойынша (барлық ағылшын топтарына): A1-де қысқа хабарлама → C1–C2-де IELTS Task 2 эссесі.
// ИИ IELTS Writing критерийлері бойынша бағалайды (Task, Coherence, Vocabulary, Grammar), кері байланыс — деңгейге сай.
import type { Cefr } from '../cefr'

export type WTopic = { id: string; text: string }
export type WTask = { task: string; level: Cefr; title: string; hint: string; minWords: number; maxWords: number; minutes: number; topics: WTopic[] }

const T = (task: string, level: Cefr, title: string, hint: string, minWords: number, maxWords: number, minutes: number, list: string[]): WTask => ({
  task,
  level,
  title,
  hint,
  minWords,
  maxWords,
  minutes,
  topics: list.map((text, i) => ({ id: `${task}-${i + 1}`, text })),
})

export const WRITING_TASKS: WTask[] = [
  // ── A1 ──
  T('a1_msg', 'A1', 'Short message', 'A1 · 25–40 сөз · 10 минут. Қысқа, қарапайым сөйлемдер. Барлық сұраққа жауап бер.', 25, 40, 10, [
    'Write a message to your new classmate. Say your name, your age, where you live and what you like.',
    'Write a short message to your friend. Invite them to your birthday party. Say when, where and what you will do.',
    'Your friend wants to visit you on Saturday. Write a message: say yes, tell them the time and what you can do together.',
    'Write a postcard to your family from a holiday. Say where you are, what the weather is like and what you do every day.',
    'Write a note to your teacher. Say that you are ill today, what is wrong and when you can come back.',
    'Write a message to a new friend online. Tell them about your family and your pet (or the pet you want).',
  ]),
  T('a1_desc', 'A1', 'Describe', 'A1 · 30–50 сөз · 12 минут. Present Simple, there is / there are, have got қолдан.', 30, 50, 12, [
    'Describe your room. What is in it? What colour is it? Do you like it?',
    'Describe your best friend. What does he or she look like? What does he or she like doing?',
    'Describe your typical school day. What time do you get up? What do you do after school?',
    'Describe your favourite food. What is it? When do you eat it? Who makes it?',
    'Describe your town or village. What is there? What can you do there?',
    'Describe your weekend. What do you usually do on Saturday and Sunday?',
  ]),
  // ── A2 ──
  T('a2_email', 'A2', 'Email to a friend', 'A2 · 50–70 сөз · 15 минут. Сәлемдесу, 3 сұраққа жауап, қоштасу.', 50, 70, 15, [
    'Your English friend asks about your last holiday. Write an email: Where did you go? Who did you go with? What did you do?',
    'Write an email to a friend about your new school or class. What is good about it? What is difficult? Who are your new friends?',
    'Your friend is coming to your city next month. Write an email: suggest two places to visit, say what food to try and what to bring.',
    'Write an email to a friend about a film you watched last weekend. What was it about? Did you like it? Why?',
    'You cannot go to your friend\u2019s party. Write an email: say sorry, explain why and suggest another day to meet.',
    'Write an email to your cousin about your plans for the summer holidays. Where are you going? What are you going to do?',
  ]),
  T('a2_story', 'A2', 'Short story', 'A2 · 60–80 сөз · 15 минут. Past Simple, first / then / after that / finally қолдан.', 60, 80, 15, [
    'Write a story that begins: "When I woke up on Saturday morning, I saw a big box outside my door."',
    'Write a story that ends: "...and that was the best day of my summer."',
    'Write about a day when something went wrong. What happened? What did you do?',
    'Write a story about a lost pet. Who lost it? Where did they look? How did they find it?',
    'Write about the first time you did something new (for example: rode a horse, cooked a meal, swam in the sea).',
    'Write a story that begins: "The bus stopped in the middle of the steppe and the driver said, \u2018We have a problem.\u2019"',
  ]),
  // ── B1 ──
  T('b1_email', 'B1', 'Email / letter', 'B1 · 100–120 сөз · 20 минут. Абзацтарға бөл. Сұрақтың барлық бөліміне жауап бер.', 100, 120, 20, [
    'You saw an advert for a summer job at a children\u2019s camp. Write an email to the manager: say why you are interested, describe your experience and ask two questions.',
    'An English friend wants to learn about a traditional celebration in Kazakhstan. Write an email: describe the celebration, what people do and why it is important to you.',
    'You recently stayed at a hotel and had some problems. Write an email to the hotel manager: explain what went wrong and say what you would like them to do.',
    'Your friend is stressed about exams. Write an email giving advice: how to plan time, how to relax and what to do on the exam day.',
    'Write an email to a friend about a new hobby you have started. How did you start? Why do you enjoy it? Would you recommend it?',
    'Your school wants to make one change next year. Write an email to the director suggesting a change and explaining how it will help students.',
  ]),
  T('b1_opinion', 'B1', 'Opinion paragraph', 'B1 · 120–140 сөз · 25 минут. Пікір → 2 себеп + мысал → қорытынды. Байланыстырушы сөздер қолдан.', 120, 140, 25, [
    'Do you think students should have homework every day? Give your opinion with reasons and examples.',
    'Is it better to live in a city or in the countryside? Give your opinion.',
    'Should children under 12 have their own mobile phones? Explain your view.',
    'Are online friends as good as real-life friends? Give reasons for your answer.',
    'Should every student learn to cook at school? Explain why or why not.',
    'Is it better to study alone or with a group of friends? Give your opinion with examples.',
  ]),
  // ── B2 ──
  T('b2_essay', 'B2', 'Essay', 'B2 · 160–200 сөз · 35 минут. Кіріспе, екі негізгі абзац (дәлел + мысал), қорытынды. Қарсы пікірді де ескер.', 160, 200, 35, [
    'Some people think that school uniforms should be compulsory. Others believe students should be free to choose their clothes. Discuss both views and give your opinion.',
    'Social media does more harm than good to teenagers. Do you agree or disagree?',
    'More and more people work from home. What are the advantages and disadvantages of this trend?',
    'Should the government spend more money on public transport rather than building new roads? Give your opinion.',
    'Tourism brings more problems than benefits to local communities. To what extent do you agree?',
    'Some people believe that learning a foreign language at primary school is a waste of time. Do you agree?',
  ]),
  T('b2_review', 'B2', 'Review / article', 'B2 · 150–180 сөз · 30 минут. Оқырманды қызықтыратын тақырып, нақты мысалдар, сипаттайтын сөздер.', 150, 180, 30, [
    'Write a review of a book or film you enjoyed recently for your school magazine. Describe the story, say what you liked and who you would recommend it to.',
    'Write an article for an international student website: "A place in my country every visitor should see". Describe it and explain why it is special.',
    'Write a review of a café or restaurant in your town. Describe the food, the service and the atmosphere. Would you recommend it?',
    'Write an article: "The person who has influenced me most". Describe the person and explain how they changed your life.',
    'Write an article for a youth magazine: "How technology has changed the way we learn".',
    'Write a review of a mobile app you use every day. What does it do well? What could be better?',
  ]),
  // ── C1 ──
  T('c1_task2', 'C1', 'IELTS Task 2 essay', 'C1 · кемінде 250 сөз · 40 минут. IELTS Task 2: нақты позиция, дамытылған дәлелдер, күрделі грамматика.', 250, 320, 40, [
    'In many countries, the gap between the rich and the poor is increasing. What problems does this cause, and what measures could governments take to reduce it?',
    'Some people argue that universities should focus on preparing students for employment, while others believe their main role is to develop knowledge for its own sake. Discuss both views and give your own opinion.',
    'Artificial intelligence will soon replace many human jobs. Is this a positive or negative development?',
    'Governments should invest in renewable energy even if it increases the cost of electricity for consumers. To what extent do you agree or disagree?',
    'Many young people today prefer to rent rather than buy a home. Why is this happening, and is it a positive or negative trend?',
    'Some believe that international sporting events such as the Olympics bring nations together, while others think they are a waste of public money. Discuss both views and give your opinion.',
  ]),
  T('c1_report', 'C1', 'Report / proposal', 'C1 · 220–260 сөз · 40 минут. Тақырыпшалар, ресми стиль, нақты ұсыныстар.', 220, 260, 40, [
    'Your city council wants to make the city centre more attractive for young people. Write a proposal describing the current situation and making recommendations.',
    'Write a report for your school director on how the school could reduce waste and become more environmentally friendly.',
    'Your company is considering allowing staff to work from home two days a week. Write a report on the possible benefits and drawbacks and give your recommendation.',
    'Write a proposal for a student exchange programme between your school and a school abroad: aims, activities and expected benefits.',
    'Write a report evaluating the sports facilities in your area and suggesting improvements.',
    'Write a proposal to a local business asking them to sponsor a community event. Describe the event and explain how the business would benefit.',
  ]),
  // ── C2 ──
  T('c2_task2', 'C2', 'Advanced essay', 'C2 · 280–330 сөз · 45 минут. Нюанс, дәлелді салыстыру, академиялық стиль.', 280, 330, 45, [
    'Freedom of speech should have no limits in a democratic society. Critically evaluate this statement.',
    'The pursuit of economic growth is incompatible with protecting the environment. Discuss.',
    'To what extent should individuals be held responsible for their own health, and to what extent is it the responsibility of the state?',
    'In the age of information overload, the ability to ignore information is as important as the ability to find it. Discuss.',
    'Preserving endangered languages is a futile effort in a globalised world. Do you agree?',
    'History is written by the victors. Discuss the implications of this view for how history is taught in schools.',
  ]),
  T('c2_article', 'C2', 'Feature article', 'C2 · 280–320 сөз · 45 минут. Публицистикалық стиль, әсерлі кіріспе, бейнелі тіл.', 280, 320, 45, [
    'Write a feature article for a quality magazine: "Why we should learn to be bored".',
    'Write an article: "The hidden cost of convenience" — reflect on how modern conveniences affect our lives.',
    'Write a feature article about how a traditional craft or skill from your country is surviving in the 21st century.',
    'Write an article for an international audience: "What the steppe can teach the modern world".',
    'Write a feature article: "Are we too connected?" — explore the effects of constant online contact.',
    'Write an article: "The teacher I will never forget" — combine personal story with reflection on education.',
  ]),
]

export const writingTasksFor = (level: Cefr) => WRITING_TASKS.filter((t) => t.level === level)
export function findWritingTopic(task: string, id: string) {
  const t = WRITING_TASKS.find((x) => x.task === task)
  return t ? { bank: t, topic: t.topics.find((x) => x.id === id) ?? null } : null
}
