// Speak & Write (AtoC, Yernar Belgibayev): A, B, C деңгейлерінің 12 бөлімі. КТП: 1 бөлім = 1 апта = 3 сабақ.
// Генератор: scripts/sw_data.py

export const SW_UNITS: Record<'A' | 'B' | 'C', { title: string; q: string }[]> = {
  A: [{"title": "Hello, it's me!", "q": "What is your name?"}, {"title": "Winter is here!", "q": "Is it cold today?"}, {"title": "Happy New Year!", "q": "Do you like New Year?"}, {"title": "My family", "q": "How many people are in your family?"}, {"title": "Animals I love", "q": "Do you have a pet?"}, {"title": "Yummy food", "q": "What do you eat for breakfast?"}, {"title": "My school", "q": "What grade are you in?"}, {"title": "Toys and games", "q": "What is your favourite toy?"}, {"title": "My home", "q": "Do you live in a house or a flat?"}, {"title": "My day", "q": "When do you get up?"}, {"title": "My best friend", "q": "Who is your best friend?"}, {"title": "Sport is fun", "q": "Do you like sport?"}],
  B: [{"title": "My winter holidays", "q": "How long are your winter holidays?"}, {"title": "New Year in Kazakhstan", "q": "How does your family celebrate New Year?"}, {"title": "All about me", "q": "How would your friends describe you?"}, {"title": "My town Zhezkazgan", "q": "Where is your town?"}, {"title": "My hobby", "q": "What do you do in your free time?"}, {"title": "Food I love", "q": "What is your favourite dish?"}, {"title": "School life", "q": "What is your favourite subject?"}, {"title": "Gadgets", "q": "Do you have a phone?"}, {"title": "Sport and games", "q": "What sport do you do?"}, {"title": "A person I admire", "q": "Who is your hero?"}, {"title": "Wild animals of Kazakhstan", "q": "What wild animals live in Kazakhstan?"}, {"title": "My dream", "q": "What do you want to be?"}],
  C: [{"title": "New Year resolutions", "q": "Do you make New Year resolutions?"}, {"title": "Winter: love it or hate it?", "q": "Is winter in your town hard?"}, {"title": "Social media", "q": "How many hours a day do you spend online?"}, {"title": "My town in 10 years", "q": "What do you like about your town?"}, {"title": "School: what would I change?", "q": "What do you like about your school?"}, {"title": "Friendship", "q": "What makes a good friend?"}, {"title": "Healthy lifestyle", "q": "Do you live a healthy life?"}, {"title": "Teenagers and money", "q": "Do you get pocket money?"}, {"title": "A place I want to visit", "q": "Have you ever travelled abroad?"}, {"title": "Technology and AI", "q": "Do you use AI?"}, {"title": "Our planet", "q": "What environmental problems does your town have?"}, {"title": "Success and my future", "q": "What does success mean to you?"}],
}

/** КТП апталары: Say it → Write it → Film it */
export function swWeeks(level: 'A' | 'B' | 'C'): string[] {
  const words = { A: 30, B: 40, C: 50 }[level]
  const sec = { A: '20–30', B: '30–45', C: '45–60' }[level]
  return SW_UNITS[level].map((u, i) => {
    const t = `Unit ${i + 1} · ${u.title}`
    return `${t} — Say it: сөздік + сөйлеу; ${t} — Write it: жазу (үлгі + жоспар); ${t} — Film it: видео ${sec} сек :: ${words} сөзді жатта, жазба жұмысын аяқта, ${sec} сек видео`
  })
}

/** Сыныпқа қай деңгей: A — 3–5, B — НЗМ/БИЛ және 6–8, C — 9–11 */
export function swLevel(grade: number | null, prep: boolean): 'A' | 'B' | 'C' {
  if (prep) return 'B'
  if (grade == null) return 'B'
  return grade <= 5 ? 'A' : grade <= 8 ? 'B' : 'C'
}
