'use client'

// «Ақылды оқу әдістері»: әлемнің жетекші университеттерінде зерттеліп, дәлелденген оқу тәсілдері.
// Мақсаты — уағыз емес, құрал: әр әдіс — неге жұмыс істейді, НЗМ-ге дайындықта қалай қолданам, бүгінгі шағын тапсырма.
import { useEffect, useState } from 'react'

type Method = { id: string; emoji: string; name: string; origin: string; why: string; how: string[]; today: string; platform?: string }

const METHODS: Method[] = [
  {
    id: 'recall',
    emoji: '🧠',
    name: 'Белсенді еске түсіру',
    origin: 'Вашингтон университеті (Сент-Луис), психологтар Генри Рёдигер мен Джеффри Карпике, 2006 жыл',
    why: 'Зерттеуде мәтінді қайта-қайта оқыған студенттер мен оқып шығып, өзін тексерген студенттер салыстырылды. Бір аптадан кейін өзін тексергендер әлдеқайда көп есте сақтаған. Ми ақпаратты «шығарып алған» сайын, ол бекемдей түседі.',
    how: ['Тақырыпты бір рет мұқият оқы.', 'Кітапты жап та, есіңдегінің бәрін жазып шық немесе дауыстап айт.', 'Кітапты ашып, ұмытқаныңды тексер — дәл сол жерді қайтала.'],
    today: 'Бүгін оқыған бір тақырыпты кітапсыз 5 сөйлеммен жазып шық.',
    platform: 'Күнделікті тест пен «Қатемен жұмыс» — дәл осы әдіс.',
  },
  {
    id: 'spaced',
    emoji: '📅',
    name: 'Аралықпен қайталау',
    origin: 'Неміс ғалымы Герман Эббингауз ашқан «ұмыту қисығы»; кейін көптеген университеттің зерттеулерінде дәлелденген',
    why: 'Жаңа нәрсенің көбі бір күнде ұмытылады. Бірақ әр қайталаудан кейін ұмыту баяулайды. Бір кеште 3 сағат оқығаннан гөрі, 3 күнге бөліп 1 сағаттан оқу әлдеқайда тиімді.',
    how: ['Жаңа тақырыпты оқыған күні қайтала.', 'Сосын 1 күннен, 3 күннен, 7 күннен және 14 күннен кейін қысқаша қайтала.', 'Әр қайталау — 5–10 минут, бірақ кітапсыз, есіңнен.'],
    today: 'Бүгінгі бір қатеңді жазып ал да, ертең, 3 күннен және 7 күннен кейін қайта шығар.',
    platform: '«Қатемен жұмыс» қате сұрақтарды осы кестемен қайта береді.',
  },
  {
    id: 'feynman',
    emoji: '👨‍🏫',
    name: 'Фейнман әдісі',
    origin: 'Нобель сыйлығының иегері, физик Ричард Фейнманның атымен аталған тәсіл',
    why: 'Бір нәрсені шын түсінгеніңді тексерудің ең жақсы жолы — оны басқа біреуге қарапайым тілмен түсіндіру. Түсіндіре алмай тұтылған жерің — әлі білмейтін жерің.',
    how: ['Тақырыпты таңда (мысалы, «бөлшектерді қосу»).', 'Оны 8 жасар балаға түсіндіргендей, қиын сөзсіз жаз немесе айт.', 'Тұтылған жерді кітаптан қайта оқып, тағы түсіндір.', 'Түсіндірмеңді бір мысалмен аяқта.'],
    today: 'Бір ережені немесе формуланы інің, әпкең не ата-анаңа 2 минутта түсіндіріп бер.',
  },
  {
    id: 'peer',
    emoji: '🗣️',
    name: 'Бір-біріне түсіндіру (Peer Instruction)',
    origin: 'Гарвард университетінің физика профессоры Эрик Мазур 1990 жылдары дамытқан',
    why: 'Мазур студенттердің формуланы жаттап алғанымен, мағынасын түсінбейтінін байқады. Ол сабақта сұрақ қойып, студенттерді бір-бірімен дауласып, жауабын дәлелдеуге мәжбүрледі. Түсіну деңгейі айтарлықтай өсті.',
    how: ['Қиын сұраққа алдымен өзің жауап бер.', 'Досыңмен жауаптарыңды салыстырып, әрқайсың өз жауабыңды дәлелде.', 'Сосын қайта ойланып, түпкілікті жауабыңды таңда.'],
    today: 'Апталық тесттің ең қиын 2 сұрағын досыңмен талдап, бір-біріңе түсіндіріп көр.',
  },
  {
    id: 'tutorial',
    emoji: '🎓',
    name: 'Тьюториал: өз жұмысыңды қорға',
    origin: 'Оксфорд пен Кембридж университеттерінің ғасырлық дәстүрі — тьюториал (супервизия) жүйесі',
    why: 'Бұл университеттерде студент аптасына бір рет өз жұмысын 1–3 адамдық топта оқытушыға қорғайды. Оқытушы «Неге?», «Басқаша болса ше?» деп сұрайды. Жауап беру үшін тақырыпты жаттау емес, терең түсіну керек.',
    how: ['Аптаның бір тақырыбын таңда.', 'Оны 5 минутта ата-анаңа немесе мұғаліміңе «қорғап» бер.', 'Олар саған кемінде 3 «Неге?» деген сұрақ қойсын.'],
    today: 'Бүгін ата-анаңа «Мен осы аптада ... үйрендім» деп 5 минут айтып бер, олар 3 сұрақ қойсын.',
  },
  {
    id: 'cornell',
    emoji: '📝',
    name: 'Корнелл конспектісі',
    origin: 'Корнелл университеті, профессор Уолтер Паук, 1950 жылдар',
    why: 'Жай көшіріп жазу миды жұмыс істетпейді. Корнелл әдісі конспектіні өзін-өзі тексеруге арналған құралға айналдырады.',
    how: ['Бетті үш бөлікке бөл: оң жақ үлкен бөлік — сабақтағы жазба, сол жақ тар баған — сұрақтар мен кілт сөздер, төменгі жол — қорытынды.', 'Сабақтан кейін сол бағанға жазбаңа сұрақтар жаз.', 'Төменге бүкіл беттің мәнін 2–3 сөйлеммен жаз.', 'Қайталағанда оң жақты жауып, сол жақтағы сұрақтарға жауап бер.'],
    today: 'Келесі сабақтың конспектісін Корнелл әдісімен жаз.',
  },
  {
    id: 'interleave',
    emoji: '🔀',
    name: 'Араластырып жаттығу',
    origin: 'Оңтүстік Флорида университеті, математика білімін зерттеуші Даг Рорер',
    why: 'Бір типтегі 20 есепті қатар шығару оңай көрінеді, бірақ тестте есеп түрлері араласып келеді. Рорердің зерттеулерінде есептерді араластырып жаттыққан оқушылар бақылау тестінде әлдеқайда жоғары нәтиже көрсеткен: олар «бұл қай тәсілмен шығады?» деп ойлауға үйренеді.',
    how: ['10 есепті бір тақырыптан емес, 3–4 тақырыптан ал.', 'Мысалы: 3 бөлшек + 3 пайыз + 4 геометрия, ретін араластыр.', 'Әр есептің алдында «бұл қай тақырып?» деп өзіңнен сұра.'],
    today: 'Бүгін 9 есепті 3 түрлі тақырыптан араластырып шығар.',
  },
  {
    id: 'mindset',
    emoji: '🌱',
    name: 'Өсу ойлауы (Growth mindset)',
    origin: 'Стэнфорд университетінің психологы Кэрол Дуэк',
    why: 'Дуэк «қабілет туа бітеді» деп сенетін оқушылар қиын тапсырмадан қашатынын, ал «қабілет еңбекпен дамиды» деп сенетіндер қиындықты жаттығу деп қабылдайтынын көрсетті. Екінші топ уақыт өте келе алға шығады.',
    how: ['«Мен мұны білмеймін» орнына «Мен мұны ӘЛІ білмеймін» де.', 'Қатені «мен ақымақпын» емес, «мен енді нені жаттықтыру керегін білдім» деп қабылда.', 'Нәтижеге емес, еңбегіңе мақтан: «бүгін 30 минут фокуспен оқыдым».'],
    today: 'Бүгін бір қатеңе қарап: «Бұл қате маған ... деп үйретті» деп жазып қой.',
  },
  {
    id: 'deliberate',
    emoji: '🎯',
    name: 'Мақсатты жаттығу',
    origin: 'Флорида штат университетінің психологы Андерс Эрикссон — шеберлер мен үздік мамандарды зерттеген',
    why: 'Эрикссон музыканттар мен спортшылардың ең мықтылары көп уақытты ұнайтын, оңай нәрсеге емес, әлсіз жеріне жұмсайтынын көрсетті. Әр жаттығуда нақты мақсат және бірден кері байланыс болады.',
    how: ['Ең әлсіз тақырыбыңды тап («Чемпион жолы» соны көрсетеді).', 'Нақты мақсат қой: «бүгін 10 пайыз есебінің 8-ін дұрыс шығарамын».', 'Әр есептен кейін бірден жауабын тексер, қатенің себебін жаз.'],
    today: '«Чемпион жолындағы» ең әлсіз пәннен 10 сұрақ шығарып, қатесін бірден талда.',
  },
  {
    id: 'woop',
    emoji: '🧭',
    name: 'WOOP: мақсатқа жету жоспары',
    origin: 'Нью-Йорк университетінің психологы Габриэле Эттинген',
    why: 'Эттинген тек армандау мотивацияны тіпті азайтып жіберуі мүмкін екенін көрсетті. Ал арманды кедергімен салыстырып, «Егер ... болса, онда ...» деген нақты жоспар жасағандар мақсатына жиірек жетеді.',
    how: ['W (Wish) — Тілек: нені қалайсың?', 'O (Outcome) — Нәтиже: жетсең, не сезінесің?', 'O (Obstacle) — Кедергі: СЕНІҢ ішіңдегі кедергі не? (мысалы, телефон, жалқаулық)', 'P (Plan) — Жоспар: «Егер [кедергі] болса, онда мен [әрекет] істеймін».'],
    today: 'Төмендегі WOOP-ты толтыр.',
  },
  {
    id: 'focus',
    emoji: '🍅',
    name: 'Фокус 25 / 5 (Помодоро)',
    origin: 'Франческо Чирилло 1980 жылдары университетте оқып жүргенде ойлап тапқан',
    why: 'Ми ұзақ уақыт бойы толық фокусты ұстай алмайды. Қысқа, бірақ толық шоғырланған уақыт бөліктері мен үзілістер шаршауды азайтып, жұмысты тездетеді.',
    how: ['Таймерді 25 минутқа қой, телефонды басқа бөлмеге шығар.', 'Тек бір тапсырма — басқа ештеңе.', '5 минут үзіліс: тұр, су іш, терезеге қара.', '4 айналымнан кейін — 20 минуттық үлкен үзіліс.'],
    today: 'Бүгінгі үй жұмысын 2 «помидормен» (2 × 25 минут) орында.',
  },
]

const KEY = 'bt_methods_done'
const WOOP_KEY = 'bt_woop'

export function StudyMethodsCard({ onOpen }: { onOpen: () => void }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    try { setN((JSON.parse(localStorage.getItem(KEY) || '[]') as string[]).length) } catch {}
  }, [])
  return (
    <button onClick={onOpen} className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-white p-4 text-left active:scale-[.99]">
      <span className="text-3xl">🧠</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">Ақылды оқу әдістері</span>
        <span className="block text-sm text-slate-600">Әлемнің үздік университеттерінде дәлелденген тәсілдер · {n}/{METHODS.length} байқалды</span>
      </span>
      <span className="shrink-0 font-bold text-emerald-600">→</span>
    </button>
  )
}

export function StudyMethods({ onBack }: { onBack: () => void }) {
  const weekIdx = Math.floor(Date.now() / (7 * 86400e3)) % METHODS.length
  const [done, setDone] = useState<string[]>([])
  const [open, setOpen] = useState<string | null>(METHODS[weekIdx].id)
  const [woop, setWoop] = useState({ w: '', o: '', ob: '', p: '' })
  useEffect(() => {
    try {
      setDone(JSON.parse(localStorage.getItem(KEY) || '[]'))
      setWoop({ w: '', o: '', ob: '', p: '', ...JSON.parse(localStorage.getItem(WOOP_KEY) || '{}') })
    } catch {}
  }, [])
  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]
    setDone(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
  }
  const saveWoop = (k: keyof typeof woop, v: string) => {
    const next = { ...woop, [k]: v.slice(0, 300) }
    setWoop(next)
    try { localStorage.setItem(WOOP_KEY, JSON.stringify(next)) } catch {}
  }
  const ordered = [METHODS[weekIdx], ...METHODS.filter((_, i) => i !== weekIdx)]

  return (
    <div className="mx-auto max-w-xl">
      <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-blue-600 active:bg-blue-50">← Артқа</button>
      <h1 className="mt-1 text-2xl font-extrabold">🧠 Ақылды оқу әдістері</h1>
      <p className="mt-1 text-[15px] text-slate-600">
        Көп оқу мен дұрыс оқу — екі бөлек нәрсе. Бұл тәсілдерді әлемнің жетекші университеттерінің ғалымдары зерттеп, тиімділігін дәлелдеген. Бәрін бірден емес — апта сайын біреуін байқап көр.
      </p>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-emerald-600 p-3 text-white">
        <div className="text-3xl font-black tabular-nums">{done.length}/{METHODS.length}</div>
        <div className="text-sm text-white/90">әдісті байқап көрдің. Ұнағанын әдетке айналдыр — нәтиже сонда келеді.</div>
      </div>

      <div className="mt-4 space-y-2.5">
        {ordered.map((m, i) => {
          const isOpen = open === m.id
          const ok = done.includes(m.id)
          return (
            <article key={m.id} className={`overflow-hidden rounded-2xl border bg-white ${i === 0 ? 'border-emerald-300' : 'border-slate-200'}`}>
              <button onClick={() => setOpen(isOpen ? null : m.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50 text-2xl">{m.emoji}</span>
                <span className="min-w-0 flex-1">
                  {i === 0 && <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-600">Осы аптаның әдісі</span>}
                  <span className="block font-extrabold leading-snug">{m.name}</span>
                  <span className="block truncate text-xs text-slate-500">{m.origin}</span>
                </span>
                {ok ? <span className="shrink-0 text-sm font-bold text-emerald-600">✓</span> : <span className={`shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}>▾</span>}
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-4 pb-4 pt-3 text-[15px]">
                  <p className="text-xs text-slate-500">📍 {m.origin}</p>
                  <h4 className="mt-2 text-sm font-bold uppercase tracking-wide text-slate-500">Неге жұмыс істейді</h4>
                  <p className="mt-1 leading-relaxed">{m.why}</p>
                  <h4 className="mt-3 text-sm font-bold uppercase tracking-wide text-slate-500">Қалай қолданам</h4>
                  <ol className="mt-1 space-y-1.5">
                    {m.how.map((h, k) => (
                      <li key={k} className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700">{k + 1}</span><span>{h}</span></li>
                    ))}
                  </ol>
                  {m.platform && <p className="mt-3 rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-900">💻 Платформада: {m.platform}</p>}
                  {m.id === 'woop' && (
                    <div className="mt-3 space-y-2">
                      {([['w', 'W · Тілегім', 'Мысалы: НЗМ-ге 1400 баллмен түсу'], ['o', 'O · Жетсем, не болады', 'Мысалы: ата-анам мақтанады, армандаған мектепте оқимын'], ['ob', 'O · Менің ішкі кедергім', 'Мысалы: сабақ кезінде телефонға алаңдаймын'], ['p', 'P · Егер … болса, онда мен …', 'Мысалы: Егер телефонды алғым келсе, онда оны басқа бөлмеге шығарамын']] as const).map(([k, l, ph]) => (
                        <label key={k} className="block">
                          <span className="text-xs font-bold text-slate-600">{l}</span>
                          <textarea value={woop[k]} onChange={(e) => saveWoop(k, e.target.value)} rows={2} placeholder={ph} className="mt-1 w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-[15px] outline-none focus:border-emerald-500" />
                        </label>
                      ))}
                      <p className="text-xs text-slate-500">Жазғаның осы құрылғыда сақталады. Таңертең бір рет оқып шық.</p>
                    </div>
                  )}
                  <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2.5">
                    <div className="text-xs font-bold uppercase tracking-wide text-amber-700">⚡ Бүгін байқап көр</div>
                    <p className="mt-0.5 text-sm text-amber-900">{m.today}</p>
                  </div>
                  <button onClick={() => toggle(m.id)} className={`mt-3 w-full rounded-xl py-2.5 font-bold ${ok ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-600 text-white'}`}>
                    {ok ? '✓ Байқап көрдім' : 'Байқап көрдім'}
                  </button>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
