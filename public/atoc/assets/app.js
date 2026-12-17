/* ==========================================================================
   AtoC · Pre-IELTS — қосымша логикасы (Daiyndal.English қозғалтқышы негізінде)
   1. Күй (localStorage)   2. Маршрутизатор   3. Ортақ компоненттер   4. Беттер
   ========================================================================== */
'use strict';
const D = window.DE;
const { SKILLS, TYPES, EXAM, TEXTS, MOCKS, TIPS, FAQ } = D;
const { LESSONS, MONTHS, EXAM_DAY } = window.DE_COURSE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = Object.fromEntries(TEXTS.map(t => [t.id, t]));
const ABC = 'ABCD';
const MOCK_MIN = 35;
const PTS = EXAM.max / EXAM.items;

const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dmy = s => s ? s.split('-').reverse().join('.') : '';
const mmss = s => `${Math.floor(s / 60)}:${pad(Math.max(0, s) % 60)}`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const ALL_Q = TEXTS.flatMap(t => t.qs.map((q, i) => ({ ...q, key: `${t.id}.${i}`, tid: t.id })));
const QBY = Object.fromEntries(ALL_Q.map(q => [q.key, q]));

/* ---------- 1. Күй ---------- */
const KEY = 'atoc-preielts-v1';
const blank = () => ({ name: '', done: {}, mocks: [], lead: null, f: { sk: 'all', type: 'all' } });
let S = blank();
try { S = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} SYNC.push(); };

/* ---------- Белес аккаунты ----------
   Екі режим: сайт Белестің ішінде (/atoc/) болса — Белес cookie-і жеткілікті;
   бөлек доменде болса — Белес кабинетіндегі «Өту» батырмасы #sso=<токен> береді, прогресс токенмен сақталады. */
const BELES = 'https://daiyndal-kz.vercel.app';
const INSIDE = location.pathname.startsWith('/atoc');
const API = (INSIDE ? '' : BELES) + '/api/atoc/progress';
const SSO_KEY = 'atoc-sso';
const SYNC = {
  token: false, bearer: null, name: '', state: 'off', timer: null,
  init() {
    try {
      const m = /^#sso=([^&]+)/.exec(location.hash);
      if (m) { localStorage.setItem(SSO_KEY, decodeURIComponent(m[1])); history.replaceState(null, '', location.pathname + '#home'); }
      this.bearer = INSIDE ? null : localStorage.getItem(SSO_KEY);
    } catch (e) {}
    if (INSIDE || this.bearer) this.pull(); else { this.state = 'guest'; }
  },
  opts(extra = {}) {
    const h = { ...(extra.headers || {}) };
    if (this.bearer) h.Authorization = 'Bearer ' + this.bearer;
    return { ...extra, headers: h, credentials: INSIDE ? 'same-origin' : 'omit', cache: 'no-store' };
  },
  async pull() {
    try {
      const r = await fetch(API, this.opts());
      if (!r.ok) { this.token = false; this.state = r.status === 401 ? 'guest' : 'off'; if (r.status === 401 && this.bearer) { this.bearer = null; try { localStorage.removeItem(SSO_KEY); } catch (e) {} } go(); return; }
      const j = await r.json();
      this.token = true; this.name = j.name || '';
      this.state = j.error ? 'off' : 'ok';
      if (j.data) merge(j.data);
      if (!S.name && this.name) S.name = this.name;
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
      this.push(0); go();
    } catch (e) { this.state = 'off'; }
  },
  push(delay = 1500) {
    if (!this.token) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const summary = { lessons: LESSONS.filter(l => lessonState(l).done).map(l => l.n), solved: Object.values(S.done).filter(r => r.ok).length, mocks: S.mocks.map(m => ({ v: m.v, score: m.score, d: m.d })) };
      fetch(API, this.opts({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state: { done: S.done, mocks: S.mocks }, summary }), keepalive: true }))
        .then(r => { this.state = r.ok ? 'ok' : 'off'; if (r.status === 401) this.token = false; }).catch(() => { this.state = 'off'; });
    }, delay);
  }
};
/* Екі құрылғының прогресін біріктіру: шешілген сұрақ сақталады, сынақтар қайталанбайды */
function merge(remote) {
  Object.entries(remote.done || {}).forEach(([k, r]) => {
    const l = S.done[k];
    S.done[k] = l ? { first: l.first, ok: l.ok || r.ok ? 1 : 0 } : { first: r.first ? 1 : 0, ok: r.ok ? 1 : 0 };
  });
  const seen = new Set(S.mocks.map(m => [m.d, m.v, m.score, m.used].join('|')));
  (remote.mocks || []).forEach(m => { const id = [m.d, m.v, m.score, m.used].join('|'); if (!seen.has(id)) { seen.add(id); S.mocks.push(m); } });
}
/* done[key] = { first: 1|0 (бірінші әрекет дұрыс па), ok: 1 } */
const mark = (key, ok) => {
  const r = S.done[key] || (S.done[key] = { first: ok ? 1 : 0, ok: 0 });
  if (ok) r.ok = 1; save();
};
const tDone = t => t.qs.filter((_, i) => S.done[`${t.id}.${i}`]?.ok).length;
function skillStats() {
  const st = Object.fromEntries(Object.keys(SKILLS).map(k => [k, { n: 0, right: 0, total: 0 }]));
  ALL_Q.forEach(q => { st[q.sk].total++; const r = S.done[q.key]; if (r) { st[q.sk].n++; st[q.sk].right += r.first; } });
  S.mocks.forEach(m => Object.entries(m.sk || {}).forEach(([k, [r, n]]) => { st[k].n += n; st[k].right += r; }));
  return st;
}

/* ---------- 2. Маршрутизатор ---------- */
const view = $('#view');
let RUN = null, LAST = null, tick = null;
const routes = { home: Course, texts: Texts, mock: Mock, exam: Exam, cabinet: Cabinet, result: Result, run: Runner };
function go() {
  const h = (location.hash || '#home').slice(1);
  let html, after;
  if (h.startsWith('lesson-') && LBY[h.slice(7)]) [html, after] = LessonPage(LBY[h.slice(7)]);
  else if (h.startsWith('text-') && byId[h.slice(5)]) [html, after] = TextPage(byId[h.slice(5)]);
  else if (h.startsWith('skill-') && SKILLS[h.slice(6)]) { S.f = { sk: h.slice(6), type: 'all' }; save(); [html, after] = Texts(); }
  else [html, after] = (routes[h] || Course)();
  if (h !== 'run') clearInterval(tick);
  view.innerHTML = html;
  view.style.animation = 'none'; void view.offsetWidth; view.style.animation = '';
  const top = h.startsWith('lesson-') || h.startsWith('text-') || h.startsWith('skill-') ? 'home' : h === 'run' || h === 'result' ? 'mock' : h;
  $$('[data-nav]').forEach(a => a.dataset.nav === top ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  after && after();
  window.scrollTo(0, 0);
  document.title = h === 'home' || !h ? 'AtoC · Pre-IELTS — ағылшын тілі курсы' : `${$('h1', view)?.textContent || ''} · AtoC`;
}
addEventListener('hashchange', go);

/* ---------- 3. Ортақ компоненттер ---------- */
const hl = (html, ev) => ev ? html.split(esc(ev)).join(`<mark>${esc(ev)}</mark>`) : html;
function chartSVG(ch, ev) {
  const max = Math.max(...ch.data.map(d => d[1])), W = 520, row = 38, lw = 86, h = ch.data.length * row + 10;
  const bars = ch.data.map(([l, v], i) => {
    const w = (W - lw - 40) * v / max, y = i * row + 6;
    return `<text x="${lw - 10}" y="${y + 19}" text-anchor="end">${esc(l)}</text><rect x="${lw}" y="${y + 4}" width="${w.toFixed(1)}" height="22" rx="5"/><text class="v" x="${lw + w + 8}" y="${y + 20}">${v}</text>`;
  }).join('');
  return `<figure class="chart${ev ? ' lit' : ''}"><figcaption>${esc(ch.title)}</figcaption><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(ch.title + ': ' + ch.data.map(d => d.join(' ')).join(', '))}">${bars}</svg></figure>`;
}
function readingHTML(t, ev) {
  const paras = t.body.map(p => {
    if (p.startsWith('> ')) { const [who, ...rest] = p.slice(2).split(': '); return `<div class="bubble${who === 'Mum' ? '' : ' me'}"><b>${esc(who)}</b>${hl(esc(rest.join(': ')), ev)}</div>`; }
    return `<p>${hl(esc(p), ev)}</p>`;
  }).join('');
  const table = t.table ? `<div class="tbl"><table><thead><tr>${t.table.head.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.table.rows.map(r => `<tr>${r.map(c => `<td>${hl(esc(c), ev)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const chart = t.chart ? chartSVG(t.chart) : '';
  return `<article class="reading t-${t.type}" lang="en"><p class="rtype" lang="kk">${TYPES[t.type]}${t.lv ? ' · ' + t.lv : ''}</p><h2>${esc(t.title)}</h2>${table}${chart}<div class="rbody">${paras}</div></article>`;
}
function qCard(q, key, n, mode) {
  const r = mode === 'learn' && S.done[key];
  return `<div class="card qcard${r?.ok ? ' solved' : ''}" data-key="${key}">
    <p class="qn"><span>${n}</span>${mode === 'learn' ? `<span class="tag">${SKILLS[q.sk]}</span>` : ''}</p>
    <p class="q" lang="en">${esc(q.q)}</p>
    <div class="opts" lang="en">${q.c.map((o, j) => `<button type="button" data-j="${j}" class="${r?.ok && j === q.k ? 'ok' : ''}"><b>${ABC[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>
    ${mode === 'learn' ? `<div class="fb" aria-live="polite"></div><div class="why"${r?.ok ? '' : ' hidden'}><b>Түсіндірме.</b> ${esc(q.why)}</div>` : ''}
  </div>`;
}
const textCard = t => {
  const d = tDone(t), n = t.qs.length;
  return `<a class="card tcard" href="#text-${t.id}"><span class="tc-type">${TYPES[t.type]}</span><h3 lang="en">${esc(t.title)}</h3>
    <p class="small muted">${n} сұрақ · ${t.lv}</p><div class="meter" aria-label="${d} / ${n} орындалды"><i style="width:${pct(d, n)}%"></i></div></a>`;
};

/* ---------- 4. Беттер ---------- */
/* ---------- Курс ---------- */
/* Материалы әлі қосылмаған сабақ «дайындалуда» болып көрінеді */
LESSONS.forEach(l => { if (l.texts) l.texts = l.texts.filter(id => byId[id]); if (l.mock && !MOCKS.find(m => m.id === l.mock)) { l.soon = true; delete l.mock; l.texts = []; } if (l.texts && !l.texts.length) l.soon = true; });
const LBY = Object.fromEntries(LESSONS.map(l => [String(l.n), l]));
const WD = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];
const MON = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const dOf = s => new Date(s + 'T00:00:00');
const dayLabel = s => { const d = dOf(s); return `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`; };
const daysTo = s => Math.max(0, Math.ceil((dOf(s) - dOf(today())) / 86400000));
const lessonQs = l => (l.texts || []).flatMap(id => byId[id].qs.map((_, i) => `${id}.${i}`));
function lessonState(l) {
  if (l.mock) { const r = S.mocks.filter(m => m.v === l.mock).slice(-1)[0]; return { done: !!r, n: r ? 1 : 0, of: 1, score: r?.score }; }
  const ks = lessonQs(l), n = ks.filter(k => S.done[k]?.ok).length;
  return { done: !l.soon && n === ks.length, n, of: ks.length };
}
/* Бүгінгі сабақ: күні бүгін немесе алдағы ең жақын сабақ; бұрынғы бітпеген сабақ болса — соны ұсынамыз */
function currentLesson() {
  const t = today();
  const missed = LESSONS.find(l => l.d < t && !lessonState(l).done);
  const next = LESSONS.find(l => l.d >= t && !lessonState(l).done) || LESSONS.find(l => !lessonState(l).done) || LESSONS[LESSONS.length - 1];
  return { next, missed };
}
const lessonRow = l => {
  const st = lessonState(l), isToday = l.d === today();
  return `<a class="lrow${st.done ? ' done' : ''}${isToday ? ' now' : ''}${l.mock ? ' mockrow' : ''}" href="#lesson-${l.n}">
    <span class="ln num">${l.n}</span>
    <span class="lt"><b>${esc(l.title)}</b><span class="small muted">${dayLabel(l.d)}${l.mock ? ' · Сынақ, 20 сұрақ' : l.soon ? ' · дайындалуда' : ` · ${st.of} сұрақ`}</span></span>
    <span class="ls">${st.done ? (l.mock ? `<b class="num">${st.score}</b>` : '✓') : st.n ? `<span class="num small">${st.n}/${st.of}</span>` : isToday ? '<span class="tag acc">Бүгін</span>' : ''}</span>
  </a>`;
};
/* Басты беттің фоны: оқу сауаттылығының кілт сөздері, әртүрлі өлшем мен мөлдірлікте (тұрақты орналасу) */
const HERO_WORDS = ['A → C', 'paraphrase', 'True', 'Not Given', 'skimming', 'band 6.5', 'collocation', 'however', 'scanning', 'False', 'from zero', 'synonym', 'IELTS', 'vocabulary', 'although', 'significant', 'context', 'grammar', 'reading', 'whereas', 'evidence', 'academic', 'fluency', 'Aa', 'main idea'];
function heroWords() {
  let h = 7;
  const rnd = () => (h = (h * 9301 + 49297) % 233280) / 233280;
  const items = HERO_WORDS.map((w, i) => {
    const big = i % 6 === 0, x = Math.round(rnd() * 100), y = Math.round(8 + rnd() * 84);
    const size = big ? 64 + Math.round(rnd() * 40) : 16 + Math.round(rnd() * 26);
    const op = big ? 0.05 + rnd() * 0.04 : 0.07 + rnd() * 0.10;
    return `<span style="left:${x}%;top:${y}%;font-size:${size}px;opacity:${op.toFixed(2)};animation-delay:${(-rnd() * 20).toFixed(1)}s">${w}</span>`;
  }).join('');
  return `<div class="hero-words" aria-hidden="true">${items}</div>`;
}
function Course() {
  const doneN = LESSONS.filter(l => lessonState(l).done).length;
  const { next, missed } = currentLesson();
  const left = daysTo(EXAM_DAY);
  const started = today() >= LESSONS[0].d;
  const nst = lessonState(next);
  const weeks = {};
  LESSONS.forEach(l => { const m = l.d.slice(0, 7); (weeks[m] = weeks[m] || []).push(l); });
  const curMonth = (next.d || '').slice(0, 7);
  return [`
  <section class="course-hero">
    ${heroWords()}
    <div class="wrap ch-in">
      <p class="eyebrow">AtoC · IELTS from Zero · 7–10-сынып</p>
      <h1>Pre-IELTS<br><span class="hl">A</span> → <span class="hl">C</span></h1>
      <p class="lead">${LESSONS.length} сабақ: 21 желтоқсан – 28 мамыр, аптасына 3 рет. Reading · Grammar · Vocabulary. Қорытынды сынаққа <b class="num">${left}</b> күн.</p>
      ${SYNC.token ? `<p class="acct">👋 ${esc(SYNC.name || S.name || 'Оқушы')} · прогресс Белес аккаунтыңызға сақталады</p>` : SYNC.state === 'guest' ? `<p class="acct">Прогресс мұғалімге көрінуі үшін <a href="${BELES}/bilim-test">Белес кабинетіне кіріңіз</a></p>` : ''}
      <p class="author">Курс авторы және мұғалімі — <b>Белгібаев Ернар</b></p>
      <div class="ch-prog"><div class="meter"><i style="width:${pct(doneN, LESSONS.length)}%"></i></div><span class="small"><b class="num">${doneN}</b> / ${LESSONS.length} сабақ өтілді</span></div>
    </div>
  </section>

  <section class="wrap today-wrap">
    <a class="card today" href="#lesson-${next.n}">
      <p class="eyebrow">${!started && next.n === 1 ? 'Курс басталады' : next.d === today() ? 'Бүгінгі сабақ' : 'Келесі сабақ'} · ${dayLabel(next.d)}</p>
      <h2><span class="muted num">${next.n}.</span> ${esc(next.title)}</h2>
      <p class="muted">${esc(next.goal)}</p>
      <span class="btn primary">${nst.n ? 'Жалғастыру' : next.mock ? 'Сынақты бастау' : 'Сабақты бастау'}</span>
    </a>
    ${missed && missed.n !== next.n && missed.d < next.d ? `<a class="missed" href="#lesson-${missed.n}">Аяқталмаған сабақ: <b>${missed.n}. ${esc(missed.title)}</b> →</a>` : ''}
  </section>

  <section class="wrap plan">
    ${MONTHS.map(m => `
      <details class="month"${m.id === curMonth ? ' open' : ''}>
        <summary><span><b>${m.name}</b><span class="small muted">${(weeks[m.id] || []).length} сабақ · ${(weeks[m.id] || []).filter(l => lessonState(l).done).length} өтілді</span></span></summary>
        <p class="maim muted">${m.aim}</p>
        <div class="lrows">${(weeks[m.id] || []).map(lessonRow).join('')}</div>
      </details>`).join('')}
  </section>`];
}

function LessonPage(l) {
  const i = LESSONS.indexOf(l), prev = LESSONS[i - 1], next = LESSONS[i + 1];
  const st = lessonState(l);
  const head = `
    <a class="back" href="#home">← Курс</a>
    <p class="eyebrow">${l.n}-сабақ · ${dayLabel(l.d)}</p>
    <h1>${esc(l.title)}</h1>
    <p class="lead">${esc(l.goal)}</p>
    ${l.gr ? `<p class="ltags"><span class="tag">Grammar: ${esc(l.gr)}</span><span class="tag">Vocabulary: ${esc(l.vo)}</span></p>` : ''}
    <div class="card strat"><h3>Стратегия</h3><ol>${l.tip.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>`;
  const nav = `<div class="lnav">${prev ? `<a class="btn quiet" href="#lesson-${prev.n}">← ${prev.n}-сабақ</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#lesson-${next.n}">${next.n}-сабақ →</a>` : `<a class="btn primary" href="#cabinet">Менің прогресім</a>`}</div>`;
  if (l.mock) {
    const m = MOCKS.find(x => x.id === l.mock);
    const n = m.texts.reduce((a, id) => a + byId[id].qs.length, 0);
    const hist = S.mocks.filter(x => x.v === l.mock);
    return [`<section class="wrap page lesson">${head}
      <div class="card mockc"><h2>${m.title}</h2><p class="muted">${m.texts.length} мәтін · ${n} сұрақ · ${MOCK_MIN} минут. Жауаптар соңында тексеріледі.</p>
        ${hist.length ? `<p class="small">Нәтиже: ${hist.map(x => `<b class="num">${x.score}</b> / ${EXAM.max} (${dmy(x.d)})`).join(', ')}</p>` : ''}
        <button class="btn primary" data-start="${m.id}">${hist.length ? 'Қайта тапсыру' : 'Бастау'}</button></div>
      ${nav}</section>`, () => $$('[data-start]').forEach(b => b.addEventListener('click', () => startMock(b.dataset.start)))];
  }
  if (l.soon) return [`<section class="wrap page lesson">${head}<div class="card"><p class="muted">Бұл сабақтың материалы дайындалуда — сабақ күніне дейін ашылады.</p></div>${nav}</section>`];
  return [`<section class="wrap page lesson">${head}
    <p class="small muted lprog">Орындалды: <b class="num" id="lProg">${st.n} / ${st.of}</b></p>
    ${l.texts.map((id, k) => { const t = byId[id]; return `
      <div class="ltext" data-t="${id}">
        <p class="ltn">${t.type === 'rule' ? 'Grammar' : t.type === 'wordbank' ? 'Vocabulary' : 'Reading'}</p>
        <div class="split">
          <div class="pane-read"><div class="readSlot">${readingHTML(t)}</div>
            <details class="words"><summary>Сөздік</summary><dl>${t.words.map(([en, kk]) => `<div><dt lang="en">${esc(en)}</dt><dd>${esc(kk)}</dd></div>`).join('')}</dl></details></div>
          <div class="pane-q">${t.qs.map((q, j) => qCard(q, `${id}.${j}`, j + 1, 'learn')).join('')}</div>
        </div>
      </div>`; }).join('')}
    ${nav}</section>`, () => {
    $$('.ltext', view).forEach(box => bindLearn($('.pane-q', box), $('.readSlot', box), byId[box.dataset.t]));
    $('.lesson', view).addEventListener('click', () => setTimeout(() => { const p = $('#lProg'); if (p) { const s2 = lessonState(l); p.textContent = `${s2.n} / ${s2.of}`; } }));
  }];
}

/* Оқу режимі: жауап → түсіндірме + мәтіндегі дәлел */
function bindLearn(root, scope, t) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.opts button'); if (!b) return;
    const card = b.closest('.qcard'); if (card.classList.contains('solved')) return;
    const key = card.dataset.key, q = QBY[key], tx = t || byId[q.tid], ok = +b.dataset.j === q.k;
    mark(key, ok);
    const fb = $('.fb', card);
    if (ok) {
      b.classList.add('ok'); card.classList.add('solved'); fb.className = 'fb ok'; fb.textContent = 'Дұрыс';
      $('.why', card).hidden = false;
      const el = $('.reading', scope); el.outerHTML = readingHTML(tx, q.ev);
      const m = $('.reading mark', scope); if (m && innerWidth >= 900) m.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      updateTextProgress(tx);
    } else {
      b.classList.add('no'); b.disabled = true; fb.className = 'fb no'; fb.textContent = 'Бұл емес. Мәтінге қайта қараңыз.';
    }
  });
}
function updateTextProgress(t) {
  const p = $('#tProg'); if (p) p.textContent = `${tDone(t)} / ${t.qs.length}`;
}

function Texts() {
  const f = S.f;
  const list = TEXTS.filter(t => (f.type === 'all' || t.type === f.type) && (f.sk === 'all' || t.qs.some(q => q.sk === f.sk)));
  const chip = (g, v, l) => `<button type="button" class="chip" data-g="${g}" data-v="${v}" aria-pressed="${f[g] === v}">${l}</button>`;
  const types = [...new Set(TEXTS.map(t => t.type))];
  return [`
  <section class="sec wrap page">
    <div class="head"><p class="eyebrow">Жаттығу</p><h1>Мәтіндер</h1><p class="lead">${TEXTS.length} мәтін, ${ALL_Q.length} сұрақ. Дағды немесе мәтін түрі бойынша таңдаңыз.</p></div>
    <div class="filters" id="filters">
      <div class="chips"><span class="small muted">Дағды</span>${chip('sk', 'all', 'Барлығы')}${Object.entries(SKILLS).map(([k, v]) => chip('sk', k, v)).join('')}</div>
      <div class="chips"><span class="small muted">Түрі</span>${chip('type', 'all', 'Барлығы')}${types.map(k => chip('type', k, TYPES[k])).join('')}</div>
    </div>
    <div class="grid g3">${list.map(textCard).join('') || '<p class="muted">Бұл сүзгіге мәтін табылмады.</p>'}</div>
  </section>`, () => {
    $('#filters').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      S.f[b.dataset.g] = b.dataset.v; save();
      if (location.hash.startsWith('#skill-')) location.hash = '#texts'; else go();
    });
  }];
}

function TextPage(t) {
  const i = TEXTS.indexOf(t), next = TEXTS[(i + 1) % TEXTS.length];
  return [`
  <section class="wrap page split">
    <div class="pane-read">
      <a class="back" href="#texts">← Мәтіндер</a>
      <div id="readSlot">${readingHTML(t)}</div>
      <details class="words"><summary>Кілт сөздер</summary><dl>${t.words.map(([en, kk]) => `<div><dt lang="en">${esc(en)}</dt><dd>${esc(kk)}</dd></div>`).join('')}</dl></details>
    </div>
    <div class="pane-q">
      <h1 class="sr">${esc(t.title)}</h1>
      <p class="small muted">Орындалды: <b id="tProg" class="num">${tDone(t)} / ${t.qs.length}</b></p>
      <div id="qs">${t.qs.map((q, j) => qCard(q, `${t.id}.${j}`, j + 1, 'learn')).join('')}</div>
      <a class="btn quiet nextt" href="#text-${next.id}">Келесі мәтін: <span lang="en">${esc(next.title)}</span></a>
    </div>
  </section>`, () => bindLearn($('#qs'), $('#readSlot'), t)];
}

/* ---------- Сынақ ---------- */
function Mock() {
  return [`
  <section class="sec wrap page">
    <div class="head"><p class="eyebrow">Сынақтар</p><h1>Ай сайынғы ${MOCKS.length} сынақ</h1>
      <p class="lead">Әр сынақта ${EXAM.items} сұрақ: Reading, Grammar, Vocabulary. ${MOCK_MIN} минут. Жауаптар соңында ғана тексеріледі.</p></div>
    <div class="grid g2">${MOCKS.map(m => {
      const n = m.texts.reduce((a, id) => a + byId[id].qs.length, 0);
      const last = S.mocks.filter(x => x.v === m.id).slice(-1)[0];
      return `<div class="card mockc"><h2>${m.title}</h2><p class="muted">${m.texts.length} мәтін · ${n} сұрақ · ${MOCK_MIN} минут</p>
        <p class="small tc-list" lang="en">${m.texts.map(id => esc(byId[id].title)).join(' · ')}</p>
        ${last ? `<p class="small">Соңғы нәтиже: <b class="num">${last.score} / ${EXAM.max}</b> · ${dmy(last.d)}</p>` : ''}
        <button class="btn primary" data-start="${m.id}">Бастау</button></div>`;
    }).join('')}</div>
    <div class="card rules"><h3>Ережелер</h3><ul>
      <li>Таймер ${MOCK_MIN} минут. IELTS Reading-те 40 сұраққа 60 минут беріледі — бізде 20 сұраққа ${MOCK_MIN} минут.</li>
      <li>Әр сұраққа бір жауап. Жауапты сынақ біткенше өзгертуге болады.</li>
      <li>Балл: әр дұрыс жауап ${PTS} балл, барлығы ${EXAM.max}. Нәтижені алдыңғы айдың сынағымен салыстырыңыз.</li>
      <li>Мәтін мен сұрақтар қатар тұрады. Сұрақ нөмірін басып, кез келген сұраққа өтуге болады.</li></ul></div>
  </section>`, () => $$('[data-start]').forEach(b => b.addEventListener('click', () => startMock(b.dataset.start)))];
}
function startMock(v) {
  const m = MOCKS.find(x => x.id === v);
  const items = m.texts.flatMap(id => byId[id].qs.map((q, i) => ({ ...q, key: `${id}.${i}`, tid: id })));
  RUN = { v, items, ans: {}, i: 0, end: Date.now() + MOCK_MIN * 60000 };
  location.hash = '#run';
}
function Runner() {
  if (!RUN) return Mock();
  return [`<section class="wrap page split run">
    <div class="pane-read" id="runRead"></div>
    <div class="pane-q">
      <div class="runbar"><b class="num" id="timer"></b><span class="small muted" id="answered"></span><button class="btn sm ghost" id="finish">Аяқтау</button></div>
      <div class="pal" id="pal">${RUN.items.map((_, i) => `<button type="button" data-i="${i}">${i + 1}</button>`).join('')}</div>
      <div id="runQs"></div>
      <div class="row"><button class="btn quiet" id="prev">← Алдыңғы мәтін</button><button class="btn primary" id="next">Келесі мәтін →</button></div>
    </div></section>`, () => {
    drawRun();
    $('#pal').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { RUN.i = +b.dataset.i; drawRun(); } });
    $('#prev').addEventListener('click', () => step(-1));
    $('#next').addEventListener('click', () => step(1));
    $('#finish').addEventListener('click', () => {
      const left = RUN.items.length - Object.keys(RUN.ans).length;
      if (left && !confirmFinish(left)) return;
      finish();
    });
    $('#runQs').addEventListener('click', e => {
      const b = e.target.closest('.opts button'); if (!b) return;
      const key = b.closest('.qcard').dataset.key; RUN.ans[key] = +b.dataset.j; drawRun(true);
    });
    clearInterval(tick); tick = setInterval(timerTick, 1000); timerTick();
  }];
}
function confirmFinish(left) {
  const btn = $('#finish');
  if (btn.dataset.sure) return true;
  btn.dataset.sure = 1; btn.textContent = `${left} сұрақ бос. Бәрібір аяқтау`; btn.classList.add('primary');
  return false;
}
const groupOf = i => { const tid = RUN.items[i].tid; return RUN.items.map((it, j) => it.tid === tid ? j : -1).filter(j => j >= 0); };
function step(d) {
  const g = groupOf(RUN.i), j = d > 0 ? g[g.length - 1] + 1 : g[0] - 1;
  if (j >= 0 && j < RUN.items.length) { RUN.i = j; drawRun(); }
}
function drawRun(keepScroll) {
  const g = groupOf(RUN.i), t = byId[RUN.items[RUN.i].tid];
  if (!keepScroll) $('#runRead').innerHTML = readingHTML(t);
  $('#runQs').innerHTML = g.map(j => {
    const it = RUN.items[j];
    return qCard(it, it.key, j + 1, 'mock').replace(/data-j="(\d)" class=""/g, (s, x) => RUN.ans[it.key] === +x ? `data-j="${x}" class="sel" aria-pressed="true"` : s);
  }).join('');
  $$('#pal button').forEach((b, i) => { b.classList.toggle('on', RUN.ans[RUN.items[i].key] !== undefined); b.classList.toggle('cur', g.includes(i)); });
  $('#answered').textContent = `${Object.keys(RUN.ans).length} / ${RUN.items.length} жауап`;
  $('#prev').disabled = g[0] === 0; $('#next').disabled = g[g.length - 1] === RUN.items.length - 1;
  if (!keepScroll) window.scrollTo({ top: 0 });
}
function timerTick() {
  const s = Math.round((RUN.end - Date.now()) / 1000), el = $('#timer');
  if (!el) return clearInterval(tick);
  el.textContent = mmss(s); el.classList.toggle('low', s < 300);
  if (s <= 0) finish();
}
function finish() {
  clearInterval(tick);
  const sk = {};
  let right = 0;
  const review = RUN.items.map(it => {
    const a = RUN.ans[it.key], ok = a === it.k; if (ok) right++;
    sk[it.sk] = sk[it.sk] || [0, 0]; sk[it.sk][1]++; if (ok) sk[it.sk][0]++;
    return { key: it.key, a, ok };
  });
  const res = { d: today(), v: RUN.v, right, n: RUN.items.length, score: Math.round(right * PTS), sk, used: Math.min(MOCK_MIN * 60, MOCK_MIN * 60 - Math.round((RUN.end - Date.now()) / 1000)) };
  S.mocks.push(res); save();
  LAST = { ...res, review }; RUN = null;
  location.hash = '#result';
}
function Result() {
  if (!LAST) return Cabinet();
  const r = LAST;
  const weak = Object.entries(r.sk).filter(([, [a, n]]) => a < n).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]);
  return [`
  <section class="sec wrap page">
    <div class="head"><p class="eyebrow">Сынақ нәтижесі · ${MOCKS.find(m => m.id === r.v).title}</p>
      <h1><span class="num">${r.score}</span> <span class="muted">/ ${EXAM.max}</span></h1>
      <p class="lead">${r.right} дұрыс жауап ${r.n} сұрақтан. Жұмсалған уақыт: ${mmss(r.used)}.</p></div>
    <div class="grid g2">
      <div class="card"><h3>Дағдылар бойынша</h3><div class="bars">${Object.entries(r.sk).map(([k, [a, n]]) => bar(SKILLS[k], a, n)).join('')}</div></div>
      <div class="card"><h3>Келесі қадам</h3>${weak.length ? `<p class="muted" style="margin:8px 0 16px">Ең көп қате: <b>${SKILLS[weak[0][0]]}</b>. Осы дағдының мәтіндерінен бастаңыз.</p><a class="btn primary" href="#skill-${weak[0][0]}">Жаттығуға өту</a>` : '<p class="muted" style="margin:8px 0 16px">Барлық жауап дұрыс. Екінші нұсқаны тапсырып көріңіз.</p><a class="btn primary" href="#mock">Сынақтар</a>'}</div>
    </div>
    <h2 style="margin:56px 0 20px">Жауаптарды талдау</h2>
    <div class="review">${r.review.map((x, i) => { const q = QBY[x.key]; return `<details class="card rv ${x.ok ? 'ok' : 'no'}"${x.ok ? '' : ' open'}>
      <summary><span class="num">${i + 1}</span><span lang="en">${esc(q.q)}</span><b>${x.ok ? 'Дұрыс' : x.a === undefined ? 'Бос' : 'Қате'}</b></summary>
      <p lang="en">${x.a !== undefined && !x.ok ? `<s>${ABC[x.a]}. ${esc(q.c[x.a])}</s><br>` : ''}<b>${ABC[q.k]}. ${esc(q.c[q.k])}</b></p>
      <p class="muted">${esc(q.why)}</p><p class="small"><a href="#text-${q.tid}">Мәтінді ашу</a></p></details>`; }).join('')}</div>
  </section>`];
}
const bar = (l, a, n) => `<div class="bar"><span>${l}</span><div class="meter"><i style="width:${pct(a, n)}%"></i></div><b class="num">${n ? pct(a, n) + '%' : '—'}</b></div>`;

/* ---------- Курс туралы ---------- */
function Exam() {
  return [`
  <section class="sec wrap page">
    <div class="head"><p class="eyebrow">Курс туралы</p><h1>AtoC · Pre-IELTS</h1><p class="lead">${EXAM.skill}</p></div>
    <div class="grid g2">
      <dl class="card spec">
        <div><dt>Кімге</dt><dd>${EXAM.who}</dd></div>
        <div><dt>Мерзімі</dt><dd>${EXAM.when}</dd></div>
        <div><dt>Сабақ құрылымы</dt><dd>${EXAM.lesson}</dd></div>
        <div><dt>Сынақ</dt><dd>${EXAM.mock}</dd></div>
        <div><dt>Мақсат</dt><dd>${EXAM.goal}</dd></div>
        <div><dt>Мұғалім</dt><dd>Белгібаев Ернар</dd></div>
      </dl>
      <div>
        <h2 style="margin-bottom:20px">Айлар бойынша</h2>
        <ul class="plain">${MONTHS.map(m => `<li><b>${m.name}.</b> ${m.aim}</li>`).join('')}</ul>
      </div>
    </div>
    <h2 style="margin:72px 0 24px">Тәсілдер</h2>
    <div class="grid g3 tips">${TIPS.map(([a, b], i) => `<div class="card"><span class="num tipn">${pad(i + 1)}</span><h3>${a}</h3><p class="muted">${b}</p></div>`).join('')}</div>
    <h2 style="margin:72px 0 24px">Жиі қойылатын сұрақтар</h2>
    <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </section>`];
}

/* ---------- Кабинет ---------- */
function Cabinet() {
  const st = skillStats();
  const solved = Object.values(S.done).filter(r => r.ok).length, tried = Object.keys(S.done).length;
  const first = Object.values(S.done).reduce((a, r) => a + r.first, 0);
  const ranked = Object.entries(st).filter(([, v]) => v.n).sort((a, b) => a[1].right / a[1].n - b[1].right / b[1].n);
  const best = S.mocks.length ? Math.max(...S.mocks.map(m => m.score)) : null;
  return [`
  <section class="sec wrap page">
    <div class="head"><p class="eyebrow">Кабинет</p><h1>${S.name ? esc(S.name) : 'Менің прогресім'}</h1>
      <form id="nameForm" class="row" style="margin-top:16px"><input id="nm" placeholder="Оқушының аты" value="${esc(S.name)}" aria-label="Оқушының аты"><button class="btn sm quiet">Сақтау</button></form></div>
    <div class="facts in">
      <div><b class="num">${solved}</b><span>/ ${ALL_Q.length} сұрақ орындалды</span></div>
      <div><b class="num">${tried ? pct(first, tried) + '%' : '—'}</b><span>бірінші әрекеттен дұрыс</span></div>
      <div><b class="num">${S.mocks.length}</b><span>сынақ тапсырылды</span></div>
      <div><b class="num">${best ?? '—'}</b><span>ең жоғары балл / ${EXAM.max}</span></div>
    </div>
    <div class="grid g2" style="margin-top:40px">
      <div class="card"><h3>Дағдылар</h3><p class="small muted" style="margin:4px 0 12px">Бірінші әрекеттен дұрыс жауап үлесі, жаттығу мен сынақ бірге.</p>
        <div class="bars">${Object.entries(st).map(([k, v]) => bar(`<a href="#skill-${k}">${SKILLS[k]}</a>`, v.right, v.n)).join('')}</div></div>
      <div class="card"><h3>Ұсыныс</h3>${ranked.length ? `<p class="muted" style="margin:8px 0 16px">Ең әлсіз дағды: <b>${SKILLS[ranked[0][0]]}</b> (${pct(ranked[0][1].right, ranked[0][1].n)}%).</p><a class="btn primary" href="#skill-${ranked[0][0]}">Осы дағдыны жаттықтыру</a>` : '<p class="muted" style="margin:8px 0 16px">Әзірге дерек жоқ. Сынақтан бастаңыз: ол деңгейді анықтайды.</p><a class="btn primary" href="#mock">Сынақ тапсыру</a>'}
        <h3 style="margin-top:32px">Сынақ тарихы</h3>
        ${S.mocks.length ? `<table class="hist"><tbody>${S.mocks.slice().reverse().map(m => `<tr><td>${dmy(m.d)}</td><td>${m.v}-нұсқа</td><td class="num"><b>${m.score}</b> / ${EXAM.max}</td><td class="num muted">${mmss(m.used)}</td></tr>`).join('')}</tbody></table>` : '<p class="small muted">Сынақ әлі тапсырылмаған.</p>'}</div>
    </div>
    <p class="small muted" style="margin-top:32px">${SYNC.token ? `Прогресс Белес аккаунтыңызға (${esc(SYNC.name)}) сақталады — мұғалім көреді, басқа телефоннан да ашылады.` : 'Прогресс осы браузерде сақталады. <a href="' + BELES + '/bilim-test">Белес кабинетіне</a> кіріп, «AtoC → Өту» батырмасын бассаңыз, прогресс мұғаліміңізге көрінеді.'} <button class="link" id="reset">Прогресті тазалау</button></p>
  </section>`, () => {
    $('#nameForm').addEventListener('submit', e => { e.preventDefault(); S.name = $('#nm').value.trim(); save(); go(); });
    $('#reset').addEventListener('click', e => {
      if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Растау: барлығын өшіру'; return; }
      S = blank(); save(); go();
    });
  }];
}

SYNC.init();
go();
