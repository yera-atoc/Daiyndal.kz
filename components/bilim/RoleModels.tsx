'use client'

// «Олар да сен сияқты бастаған»: НЗМ мен БИЛ түлектерінің нақты жетістіктері (дереккөзімен).
// Мақсаты — оқушыға «неге бұл мектепке түсу керек» деген сұрақтың жауабын адамдар арқылы көрсету.

type Hero = { name: string; school: string; year: string; emoji: string; what: string[]; lesson: string; src: string }

const HEROES: Hero[] = [
  {
    name: 'Антон Моргунов',
    school: 'Талдықорғандағы НЗМ',
    year: '2018',
    emoji: '🧪',
    what: [
      'Халықаралық химия олимпиадасының (IChO) алтын медалі, Менделеев олимпиадасының алтыны.',
      'MIT (грантпен), Гарвард, Стэнфорд, Колумбия және Калтех университеттері бірден қабылдады.',
      '2015 жылы Қазақстандағы алғашқы ғылыми-көпшілік мектеп журналы «Квазар»-ды ашты.',
    ],
    lesson: 'Олимпиада — тек медаль емес: ол әлемнің ең үздік университеттеріне есік ашады.',
    src: 'https://informburo.kz/novosti/uchenik-nish-iz-taldykorgana-poluchil-priglasheniya-uchitsya-v-pyati-topovyh-vuzah-ssha.html',
  },
  {
    name: 'Ақназар Қажымұрат',
    school: 'Алматыдағы физика-математика бағытындағы НЗМ',
    year: '2018',
    emoji: '📐',
    what: [
      'Математика мен физикадан олимпиадалардың жеңімпазы.',
      'ACT емтиханынан 36/36 — ең жоғарғы балл.',
      'Гарвард университетіне түсті. Топологияны зерттеп, кейін Қазақстанда ғылыммен айналысуды жоспарлады.',
    ],
    lesson: 'Үлкен мақсат пен елге оралып пайда келтіру — бір-біріне кедергі емес.',
    src: 'https://informburo.kz/novosti/uchenik-nish-poluchivshiy-pravo-uchitsya-v-lyubom-vuze-mira-postupil-v-garvard-82364.html',
  },
  {
    name: 'Айсұлтан Алтынбек',
    school: 'Арыстағы Абай атындағы «Білім-Инновация» лицейі (БИЛ)',
    year: 'түлек',
    emoji: '💻',
    what: [
      '10 елдің 86 университеті шақырды, ұсынылған гранттардың жалпы сомасы — шамамен 4,6 миллион доллар.',
      'IT мен информатиканы таңдады. Қатар 7 жыл каратэмен айналысып, спорт шеберлігіне үміткер атанды, волонтер болды.',
      'Кеңесі: «Үлкен арман, көп еңбек және сәтсіздіктен қорықпау».',
    ],
    lesson: 'Құжат тапсыру бір жылдан астам уақыт алды — табыс бір күнде келмейді.',
    src: 'https://tengrinews.kz/curious/otkazalsya-ent-top-vuzyi-mira-predlojili-millionyi-istoriya-570257/',
  },
  {
    name: 'Жан Даутов',
    school: 'Қостанайдағы «Білім-Инновация» лицейі (БИЛ)',
    year: '11-сынып',
    emoji: '🥉',
    what: [
      'Халықаралық математика олимпиадасының (IMO) қола медалін қатарынан екі жыл жеңіп алды.',
      'Балқан математика олимпиадасында бірінші орын, Азия-Тынық мұхиты олимпиадасында үшінші орын.',
    ],
    lesson: 'Бір рет емес, жыл сайын: тұрақты еңбек әлемдік деңгейге шығарады.',
    src: 'https://kazpravda.kz/n/dvazhdy-prizerom-prestizhnoy-mirovoy-olimpiady-po-matematike-stal-shkolnik-iz-kostanaya/',
  },
  {
    name: 'Алдияр Сейтбай · Мансұр Мамадахунов · Асқар Әкежан',
    school: 'Астана мен Қызылорда облысындағы БИЛ, Семейдегі НЗМ',
    year: '2026',
    emoji: '🥈',
    what: [
      'Халықаралық информатика олимпиадасы IOI-2026 (92 ел, 375 оқушы): үшеуі де күміс медаль алды.',
      'Алдияр мен Мансұр — «Білім-Инновация» лицейлерінің 11-сынып оқушылары, Асқар — Семейдегі физика-математика бағытындағы НЗМ-нің 12-сынып оқушысы.',
    ],
    lesson: 'Сенің құрдастарың дәл қазір әлемнің ең мықты бағдарламашыларымен жарысып жүр.',
    src: 'https://forbes.kz/articles/shkolnik-iz-kazahstana-voshel-v-pyaterku-luchshih-molodyh-programmistov-mira-3617fb',
  },
  {
    name: 'Шадияр Лес',
    school: 'Шымкенттегі физика-математика бағытындағы НЗМ',
    year: 'түлек, 2018',
    emoji: '🎓',
    what: [
      'SDU мен КИМЭП-те оқыды.',
      '2024 жылы Гарвард университетіне грантпен түсті.',
    ],
    lesson: 'НЗМ берген негіз мектептен кейін де жылдар бойы жемісін береді.',
    src: 'https://www.zakon.kz/sobytiia/6446531-kazakhstanets-postupil-v-garvard-na-grant.html',
  },
]

export function RoleModelsCard({ onOpen }: { onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-white p-4 text-left active:scale-[.99]">
      <span className="text-3xl">🌟</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">Олар да сен сияқты бастаған</span>
        <span className="block text-sm text-slate-600">НЗМ мен БИЛ түлектері: Гарвард, MIT, әлемдік олимпиадалар</span>
      </span>
      <span className="shrink-0 font-bold text-indigo-600">→</span>
    </button>
  )
}

export function RoleModels({ onBack }: { onBack: () => void }) {
  return (
    <div className="mx-auto max-w-xl">
      <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-blue-600 active:bg-blue-50">← Кабинет</button>
      <h1 className="mt-1 text-2xl font-extrabold">🌟 Олар да сен сияқты бастаған</h1>
      <p className="mt-1 text-[15px] text-slate-600">
        Бір кездері бұлар да 6-сыныпта отырып, НЗМ мен БИЛ-ге дайындалған. Бүгін олардың есімі әлемдік олимпиадалар мен ең үздік университеттердің тізімінде тұр.
      </p>

      <section className="mt-4 rounded-2xl bg-indigo-600 p-4 text-white">
        <h2 className="font-extrabold">Неге НЗМ мен БИЛ?</h2>
        <ul className="mt-2 space-y-1.5 text-[15px] text-white/90">
          <li>🌍 Үш тілде оқу — ағылшын тілі халықаралық университетке жол ашады.</li>
          <li>🏅 Олимпиадаға дайындық жүйесі — халықаралық олимпиадада ел намысын қорғайтындардың біразы осы мектептерде оқиды.</li>
          <li>🤝 Мықты орта — қасыңдағылар да армандайды, сені де алға сүйрейді.</li>
          <li>🎓 Түлектері Назарбаев Университетіне, шетелдің үздік ЖОО-ларына грантпен түседі.</li>
        </ul>
      </section>

      <div className="mt-4 space-y-3">
        {HEROES.map((h) => (
          <article key={h.name} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-indigo-50 text-2xl">{h.emoji}</span>
              <div className="min-w-0">
                <h3 className="font-extrabold leading-snug">{h.name}</h3>
                <p className="text-xs text-slate-500">{h.school} · {h.year}</p>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5 text-[15px]">
              {h.what.map((x, i) => <li key={i} className="flex gap-2"><span className="text-indigo-500">•</span><span>{x}</span></li>)}
            </ul>
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">💡 {h.lesson}</p>
            <a href={h.src} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-slate-400 underline">Дереккөз</a>
          </article>
        ))}
      </div>

      <section className="mt-4 rounded-2xl border-2 border-dashed border-indigo-200 p-4 text-center">
        <p className="text-lg font-extrabold">Келесі тізімде — сенің атың 💪</p>
        <p className="mt-1 text-sm text-slate-600">Бүгінгі жоспарыңды орында: мақала, күнделікті тест, қатемен жұмыс. Әр күн — мақсатқа бір қадам.</p>
      </section>
    </div>
  )
}
