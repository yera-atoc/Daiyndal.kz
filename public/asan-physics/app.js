/* Asan.physics — маршрутизатор, беттер, тапсырмалар, зертхана */
(function () {
  'use strict'
  var COURSES = [
    { id: 'b79', t: '7–9 сынып физикасы', short: '7–9 сынып', ic: '🔭', col: '#E7F8FB', d: 'Негізден бастаймыз: қозғалыс, күш, қысым, жылу, электр, жарық, дыбыс. Мектеп бағдарламасы мен НЗМ/БИЛ сынақтарына берік негіз.', topics: window.AP_B79 || [] },
    { id: 'ubt', t: 'Физика ҰБТ', short: 'ҰБТ (10–11)', ic: '🎯', col: '#FFF6DB', d: 'ҰБТ-ның барлық бөлімі: механика, молекулалық физика, электр, магнетизм, тербелістер, оптика және кванттық физика.', topics: window.AP_UBT || [] },
    { id: 'oly', t: 'Физика олимпиадасы', short: 'Олимпиада', ic: '🏆', col: '#F0EDFF', d: 'Олимпиадалық ойлау тәсілдері: өлшемдер әдісі, салыстырмалы қозғалыс, блоктар, соқтығысулар, күрделі тізбектер.', topics: window.AP_OLY || [] },
  ]
  var LETTERS = ['A', 'B', 'C', 'D']
  var KEY = 'asanphysics:v1'
  var app = document.getElementById('app')
  var me = null

  // ——— прогресс (осы құрылғыда)
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) { return {} } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) {} }
  var store = load()
  function best(id) { return (store.best || {})[id] }
  function setBest(id, pct) { store.best = store.best || {}; if (!(store.best[id] >= pct)) store.best[id] = pct; save(store) }
  function courseProgress(c) {
    var done = 0, sum = 0
    c.topics.forEach(function (t) { var b = best(t.id); if (b != null) { done++; sum += b } })
    return { done: done, avg: done ? Math.round(sum / done) : 0, pct: c.topics.length ? Math.round((done / c.topics.length) * 100) : 0 }
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on') }, 2200) }
  function findTopic(id) {
    for (var i = 0; i < COURSES.length; i++) for (var j = 0; j < COURSES[i].topics.length; j++) if (COURSES[i].topics[j].id === id) return { c: COURSES[i], t: COURSES[i].topics[j], i: j }
    return null
  }
  // Нұсқалардың ретін тұрақты түрде араластырамыз (дұрыс жауап әрдайым бір орында тұрмасын)
  function order(seed) {
    var h = 2166136261
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 }
    var a = [0, 1, 2, 3]
    for (var k = 3; k > 0; k--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; var r = h % (k + 1); var x = a[k]; a[k] = a[r]; a[r] = x }
    return a
  }

  // ——— беттер
  function atom() {
    return '<svg class="atom" viewBox="0 0 400 400" aria-hidden="true">' +
      '<circle cx="200" cy="200" r="150" fill="rgba(61,217,235,.05)"/>' +
      '<g class="spin"><ellipse class="orb" cx="200" cy="200" rx="160" ry="58"/><circle class="e" cx="360" cy="200" r="8"/></g>' +
      '<g class="spin s2"><g transform="rotate(60 200 200)"><ellipse class="orb" cx="200" cy="200" rx="160" ry="58"/><circle class="e" cx="40" cy="200" r="8"/></g></g>' +
      '<g class="spin s3"><g transform="rotate(-60 200 200)"><ellipse class="orb" cx="200" cy="200" rx="160" ry="58"/><circle class="e" cx="360" cy="200" r="8"/></g></g>' +
      '<circle cx="200" cy="200" r="26" fill="#FFC93C"/><circle cx="192" cy="192" r="8" fill="#fff" opacity=".55"/>' +
      '<text x="200" y="380" text-anchor="middle" fill="#9FB0D8" font-size="18" font-family="Cambria Math,serif">E = mc²  ·  F = ma  ·  pV = νRT</text></svg>'
  }
  function courseCard(c) {
    var p = courseProgress(c)
    return '<a class="course" href="#/c/' + c.id + '"><div class="ic" style="background:' + c.col + '">' + c.ic + '</div>' +
      '<h3>' + esc(c.t) + '</h3><p>' + esc(c.d) + '</p>' +
      '<div class="meta"><span>' + c.topics.length + ' тақырып · ' + c.topics.reduce(function (s, t) { return s + t.q.length }, 0) + ' тапсырма</span><span>' + p.done + '/' + c.topics.length + '</span></div>' +
      '<div class="bar"><i style="width:' + p.pct + '%"></i></div></a>'
  }
  function home() {
    var nT = 0, nQ = 0, nF = 0
    COURSES.forEach(function (c) { nT += c.topics.length; c.topics.forEach(function (t) { nQ += t.q.length; nF += t.f.length }) })
    var hi = me ? '<div class="hi">Сәлем, <b>' + esc(me.name.split(' ')[0]) + '</b>! Daiyndal аккаунтың арқылы кірдің 👋</div>' : ''
    app.innerHTML =
      '<section class="hero"><div class="wrap"><div>' +
      '<span class="chip">⚛ Асан ағаймен физика</span>' +
      '<h1>Физиканы <em>жаттама</em> — түсін.</h1>' +
      '<p class="lead">Әр тақырып: қысқа түсіндірме, негізгі формулалар, шешілген мысал және бірден тексерілетін тапсырмалар. 7–9 сынып, ҰБТ және олимпиада — бір жерде.</p>' +
      '<div class="cta"><a class="btn" href="#/courses">Оқуды бастау</a><a class="btn ghost" href="#/lab">Зертханаға кіру</a></div>' + hi +
      '<div class="stats"><div><b>' + nT + '</b>тақырып</div><div><b>' + nQ + '</b>тапсырма</div><div><b>' + nF + '</b>формула</div></div>' +
      '</div><div>' + atom() + '</div></div></section>' +
      '<section class="s"><div class="wrap"><h2>Үш курс</h2><p class="sub">Деңгейіңді таңда — прогресің осы құрылғыда сақталады.</p><div class="grid3">' + COURSES.map(courseCard).join('') + '</div></div></section>' +
      '<section class="s" style="padding-top:0"><div class="wrap"><h2>Қалай оқимыз</h2><p class="sub">Бір тақырыпқа 20–30 минут.</p><div class="steps">' +
      '<div class="step"><b>1</b><h4>Түсін</h4><p>Қысқа әрі нақты түсіндірме: не, неге, қалай.</p></div>' +
      '<div class="step"><b>2</b><h4>Формула</h4><p>Тақырыптың негізгі формулалары өлшем бірлігімен.</p></div>' +
      '<div class="step"><b>3</b><h4>Мысал</h4><p>Алдымен өзің шығарып көр, сосын шешімін аш.</p></div>' +
      '<div class="step"><b>4</b><h4>Тексер</h4><p>5 тапсырма, әр жауаптан кейін түсіндірме. 80%+ — тақырып меңгерілді.</p></div>' +
      '</div></div></section>' +
      '<section class="s dark"><div class="wrap"><h2>Зертхана</h2><p class="sub">Формуланы көзбен көр: шамаларды өзгертіп, нәтижесін бақыла.</p>' + labHtml() + '</div></section>'
    initLab()
  }
  function courses() {
    app.innerHTML = '<div class="page"><div class="wrap"><h2 style="font-size:30px;letter-spacing:-.6px;margin:6px 0 6px">Курстар</h2><p class="sub">Тақырыптар реті бойынша оқуға ыңғайлы құрылған.</p><div class="grid3">' + COURSES.map(courseCard).join('') + '</div></div></div>'
  }
  function course(id) {
    var c = COURSES.filter(function (x) { return x.id === id })[0]
    if (!c) return notFound()
    var p = courseProgress(c)
    app.innerHTML = '<div class="page"><div class="wrap">' +
      '<div class="crumbs"><a href="#/courses">Курстар</a> / ' + esc(c.short) + '</div>' +
      '<div class="phead"><span class="chip">' + c.ic + ' ' + c.topics.length + ' тақырып</span><h1>' + esc(c.t) + '</h1><p>' + esc(c.d) + '</p>' +
      '<div style="margin-top:14px" class="bar"><i style="width:' + p.pct + '%"></i></div><div class="meta" style="color:#9FB0D8;margin-top:6px"><span>Өтілді: ' + p.done + '/' + c.topics.length + '</span><span>Орташа нәтиже: ' + (p.done ? p.avg + '%' : '—') + '</span></div></div>' +
      '<div class="tlist">' + c.topics.map(function (t, i) {
        var b = best(t.id)
        var cls = b == null ? '' : b >= 80 ? 'done' : 'mid'
        return '<a class="trow" href="#/t/' + t.id + '"><span class="n ' + cls + '">' + (b != null && b >= 80 ? '✓' : i + 1) + '</span><div><h4>' + esc(t.t) + '</h4><small>' + esc(t.g) + ' сынып · ' + t.q.length + ' тапсырма</small></div><span class="sc">' + (b == null ? 'Бастау →' : b + '%') + '</span></a>'
      }).join('') + '</div></div></div>'
  }
  function topic(id) {
    var f = findTopic(id)
    if (!f) return notFound()
    var c = f.c, t = f.t
    var prev = c.topics[f.i - 1], next = c.topics[f.i + 1]
    var html = '<div class="page"><div class="wrap">' +
      '<div class="crumbs"><a href="#/courses">Курстар</a> / <a href="#/c/' + c.id + '">' + esc(c.short) + '</a> / ' + (f.i + 1) + '-тақырып</div>' +
      '<div class="phead"><span class="chip">' + esc(t.g) + ' сынып</span><h1>' + esc(t.t) + '</h1></div>' +
      '<div class="card th"><h2>📘 Түсіндірме</h2>' + t.th.map(function (p) { return '<p>' + esc(p) + '</p>' }).join('') + '</div>' +
      '<div class="card"><h2>🧮 Формулалар</h2><div class="ftab">' + t.f.map(function (r) { return '<div class="frow"><div><div class="fn">' + esc(r[0]) + '</div><div class="fx">' + esc(r[1]) + '</div></div><div class="fu">' + esc(r[2] || '') + '</div></div>' }).join('') + '</div></div>' +
      '<div class="card ex" id="ex"><h2>✍️ Шешілген мысал</h2><div class="q">' + esc(t.ex.q) + '</div><div class="s">' + esc(t.ex.s) + '</div><button class="btn sm dark" style="margin-top:12px" id="exb">Шешімін көрсету</button></div>' +
      '<div class="card quiz" id="quiz"><h2>✅ Өзіңді тексер</h2>' + t.q.map(function (q, qi) {
        var ord = order(t.id + ':' + qi)
        return '<div class="qq" data-i="' + qi + '"><div class="qt"><i>' + (qi + 1) + '.</i>' + esc(q[0]) + '</div><div class="opts">' +
          ord.map(function (oi, k) { return '<button class="opt" data-o="' + oi + '"><span class="l">' + LETTERS[k] + '</span><span>' + esc(q[1][oi]) + '</span></button>' }).join('') +
          '</div><div class="why">' + esc(q[3]) + '</div></div>'
      }).join('') + '<div class="res" id="res" style="display:none"></div></div>' +
      '<div class="navbtn">' + (prev ? '<a class="btn sm" style="background:#E6EBF7" href="#/t/' + prev.id + '">← ' + esc(prev.t) + '</a>' : '<span></span>') + (next ? '<a class="btn sm dark" href="#/t/' + next.id + '">' + esc(next.t) + ' →</a>' : '<a class="btn sm dark" href="#/c/' + c.id + '">Курсқа оралу</a>') + '</div>' +
      '</div></div>'
    app.innerHTML = html
    document.getElementById('exb').onclick = function () { var e = document.getElementById('ex'); e.classList.toggle('open'); this.textContent = e.classList.contains('open') ? 'Шешімін жасыру' : 'Шешімін көрсету' }
    var answered = 0, correct = 0
    Array.prototype.forEach.call(document.querySelectorAll('.qq'), function (qq) {
      var q = t.q[+qq.dataset.i]
      Array.prototype.forEach.call(qq.querySelectorAll('.opt'), function (b) {
        b.onclick = function () {
          if (qq.classList.contains('done')) return
          qq.classList.add('done'); answered++
          var o = +b.dataset.o
          if (o === q[2]) { b.classList.add('ok'); correct++ } else {
            b.classList.add('bad')
            Array.prototype.forEach.call(qq.querySelectorAll('.opt'), function (x) { if (+x.dataset.o === q[2]) x.classList.add('ok') })
          }
          Array.prototype.forEach.call(qq.querySelectorAll('.opt'), function (x) { x.disabled = true })
          if (answered === t.q.length) finish()
        }
      })
    })
    function finish() {
      var pct = Math.round((correct / t.q.length) * 100)
      setBest(t.id, pct)
      var r = document.getElementById('res')
      var msg = pct >= 80 ? 'Тамаша! Тақырып меңгерілді 🎉' : pct >= 60 ? 'Жақсы! Қатені қарап, тағы бір рет өт.' : 'Түсіндірмені қайта оқып, тағы байқап көр.'
      r.style.display = 'flex'
      r.innerHTML = '<div class="big" style="color:' + (pct >= 80 ? 'var(--ok)' : pct >= 60 ? '#C98A00' : 'var(--bad)') + '">' + correct + '/' + t.q.length + '</div><div><b>' + msg + '</b><div style="color:var(--mut);font-size:14px">Ең жақсы нәтиже сақталды: ' + best(t.id) + '%</div></div><button class="btn sm" id="again" style="margin-left:auto">Қайта өту</button>'
      document.getElementById('again').onclick = function () { topic(id); window.scrollTo(0, document.getElementById('quiz').offsetTop - 70) }
      r.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
  function formulas() {
    app.innerHTML = '<div class="page"><div class="wrap"><h2 style="font-size:30px;letter-spacing:-.6px;margin:6px 0 6px">Формулалар</h2><p class="sub">Барлық курстың формулалары бір жерде. Атауы не белгісі бойынша із.</p>' +
      '<input class="search" id="fs" placeholder="Мысалы: Ом заңы, импульс, ρ" autocomplete="off">' +
      '<div class="card"><h2>📐 Тұрақтылар</h2><table class="tbl">' +
      [['Еркін түсу үдеуі g', '≈ 10 м/с² (9,8)'], ['Жарық жылдамдығы c', '3·10⁸ м/с'], ['Әмбебап газ тұрақтысы R', '8,31 Дж/(моль·К)'], ['Авогадро саны N_A', '6·10²³ моль⁻¹'], ['Больцман тұрақтысы k', '1,38·10⁻²³ Дж/К'], ['Кулон тұрақтысы k', '9·10⁹ Н·м²/Кл²'], ['Электрон заряды e', '1,6·10⁻¹⁹ Кл'], ['Планк тұрақтысы h', '6,6·10⁻³⁴ Дж·с'], ['Судың тығыздығы', '1000 кг/м³'], ['Судың меншікті жылу сыйымдылығы', '4200 Дж/(кг·°C)']].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>' }).join('') +
      '</table></div><div id="fl"></div></div></div>'
    function draw(qs) {
      qs = (qs || '').toLowerCase().trim()
      var out = ''
      COURSES.forEach(function (c) {
        var rows = ''
        c.topics.forEach(function (t) {
          t.f.forEach(function (r) {
            var hay = (r[0] + ' ' + r[1] + ' ' + t.t).toLowerCase()
            if (qs && hay.indexOf(qs) < 0) return
            rows += '<div class="frow"><div><div class="fn">' + esc(r[0]) + ' · <a href="#/t/' + t.id + '" style="color:var(--ink3);font-weight:600">' + esc(t.t) + '</a></div><div class="fx">' + esc(r[1]) + '</div></div><div class="fu">' + esc(r[2] || '') + '</div></div>'
          })
        })
        if (rows) out += '<div class="fgroup"><h3>' + c.ic + ' ' + esc(c.t) + '</h3><div class="ftab">' + rows + '</div></div>'
      })
      document.getElementById('fl').innerHTML = out || '<p class="sub">Ештеңе табылмады.</p>'
    }
    draw('')
    document.getElementById('fs').oninput = function () { draw(this.value) }
  }
  function lab() {
    app.innerHTML = '<section class="s dark" style="min-height:70vh"><div class="wrap"><h2>Зертхана</h2><p class="sub">Шамаларды өзгертіп, формула қалай «жұмыс істейтінін» көр.</p>' + labHtml() + '</div></section>'
    initLab()
  }
  function notFound() { app.innerHTML = '<div class="page"><div class="wrap"><h2>Бет табылмады</h2><a class="btn" href="#/">Басты бетке</a></div></div>' }

  // ——— зертхана
  function labHtml() {
    return '<div class="lab">' +
      '<div class="sim"><h3>🏀 Көкжиекке бұрыш жасай лақтыру</h3><p>L = v₀²·sin2α / g. 45°-та қашықтық ең үлкен екенін тексер.</p><canvas id="pj" width="640" height="300"></canvas>' +
      '<div class="rng"><span>v₀</span><input type="range" id="pv" min="5" max="30" value="20"><output id="pvo"></output></div>' +
      '<div class="rng"><span>α</span><input type="range" id="pa" min="5" max="85" value="45"><output id="pao"></output></div>' +
      '<div class="read" id="pr"></div></div>' +
      '<div class="sim"><h3>💡 Ом заңы</h3><p>I = U / R. Кернеуді арттыр не кедергіні азайт — шам жарқырайды.</p><canvas id="om" width="640" height="300"></canvas>' +
      '<div class="rng"><span>U</span><input type="range" id="ou" min="1" max="24" value="12"><output id="ouo"></output></div>' +
      '<div class="rng"><span>R</span><input type="range" id="or" min="2" max="48" value="12"><output id="oro"></output></div>' +
      '<div class="read" id="orr"></div></div>' +
      '</div>'
  }
  function initLab() {
    var pj = document.getElementById('pj'); if (!pj) return
    var ctx = pj.getContext('2d'), raf = 0
    function proj() {
      var v = +document.getElementById('pv').value, a = +document.getElementById('pa').value
      document.getElementById('pvo').textContent = v + ' м/с'; document.getElementById('pao').textContent = a + '°'
      var g = 10, r = (a * Math.PI) / 180, T = (2 * v * Math.sin(r)) / g, L = (v * v * Math.sin(2 * r)) / g, H = (v * v * Math.pow(Math.sin(r), 2)) / (2 * g)
      document.getElementById('pr').innerHTML = '<span>Қашықтық <b>' + L.toFixed(1) + ' м</b></span><span>Биіктік <b>' + H.toFixed(1) + ' м</b></span><span>Уақыт <b>' + T.toFixed(2) + ' с</b></span>'
      var W = pj.width, Hh = pj.height, pad = 30, sc = Math.min((W - 2 * pad) / 92, (Hh - 2 * pad) / 46)
      cancelAnimationFrame(raf)
      var t0 = performance.now()
      function frame(now) {
        var tt = Math.min(((now - t0) / 1000) * 1.6, T)
        ctx.clearRect(0, 0, W, Hh)
        ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1
        for (var x = 0; x <= 90; x += 10) { ctx.beginPath(); ctx.moveTo(pad + x * sc, Hh - pad); ctx.lineTo(pad + x * sc, pad - 10); ctx.stroke(); ctx.fillStyle = 'rgba(201,211,238,.6)'; ctx.font = '12px sans-serif'; ctx.fillText(x + '', pad + x * sc - 6, Hh - pad + 16) }
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(pad, Hh - pad); ctx.lineTo(W - 10, Hh - pad); ctx.stroke()
        ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(61,217,235,.35)'; ctx.lineWidth = 1.5; ctx.beginPath()
        for (var s0 = 0; s0 <= T + 1e-9; s0 += T / 80) { var X0 = v * Math.cos(r) * s0, Y0 = v * Math.sin(r) * s0 - (g * s0 * s0) / 2; s0 === 0 ? ctx.moveTo(pad + X0 * sc, Hh - pad - Y0 * sc) : ctx.lineTo(pad + X0 * sc, Hh - pad - Y0 * sc) }
        ctx.stroke(); ctx.setLineDash([])
        ctx.strokeStyle = '#3DD9EB'; ctx.lineWidth = 2.5; ctx.beginPath()
        for (var s = 0; s <= tt + 1e-9; s += T / 120) { var X = v * Math.cos(r) * s, Y = v * Math.sin(r) * s - (g * s * s) / 2; var px = pad + X * sc, py = Hh - pad - Y * sc; s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py) }
        ctx.stroke()
        var X2 = v * Math.cos(r) * tt, Y2 = v * Math.sin(r) * tt - (g * tt * tt) / 2
        ctx.fillStyle = '#FFC93C'; ctx.beginPath(); ctx.arc(pad + X2 * sc, Hh - pad - Y2 * sc, 7, 0, 7); ctx.fill()
        if (tt < T) raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
    }
    ;['pv', 'pa'].forEach(function (i) { document.getElementById(i).oninput = proj })
    proj()
    var om = document.getElementById('om'), c2 = om.getContext('2d')
    function ohm() {
      var U = +document.getElementById('ou').value, R = +document.getElementById('or').value, I = U / R, P = U * I
      document.getElementById('ouo').textContent = U + ' В'; document.getElementById('oro').textContent = R + ' Ом'
      document.getElementById('orr').innerHTML = '<span>Ток <b>' + I.toFixed(2) + ' А</b></span><span>Қуат <b>' + P.toFixed(1) + ' Вт</b></span>'
      var W = om.width, H = om.height, k = Math.min(P / 48, 1)
      c2.clearRect(0, 0, W, H)
      var glow = c2.createRadialGradient(470, 120, 4, 470, 120, 40 + 110 * k)
      glow.addColorStop(0, 'rgba(255,201,60,' + (0.25 + 0.7 * k) + ')'); glow.addColorStop(1, 'rgba(255,201,60,0)')
      c2.fillStyle = glow; c2.fillRect(0, 0, W, H)
      c2.strokeStyle = '#9FB0D8'; c2.lineWidth = 4; c2.lineJoin = 'round'
      c2.beginPath(); c2.moveTo(120, 120); c2.lineTo(120, 240); c2.lineTo(520, 240); c2.lineTo(520, 120); c2.lineTo(500, 120); c2.moveTo(440, 120); c2.lineTo(260, 120); c2.moveTo(180, 120); c2.lineTo(120, 120); c2.stroke()
      // батарея
      c2.strokeStyle = '#fff'; c2.beginPath(); c2.moveTo(105, 160); c2.lineTo(135, 160); c2.stroke(); c2.lineWidth = 8; c2.beginPath(); c2.moveTo(112, 176); c2.lineTo(128, 176); c2.stroke()
      c2.fillStyle = '#C9D3EE'; c2.font = 'bold 15px sans-serif'; c2.fillText(U + ' В', 60, 172)
      // резистор
      c2.lineWidth = 3; c2.strokeStyle = '#3DD9EB'; c2.beginPath(); c2.moveTo(180, 120)
      for (var z = 0; z < 8; z++) c2.lineTo(190 + z * 10, z % 2 ? 106 : 134)
      c2.lineTo(260, 120); c2.stroke(); c2.fillText(R + ' Ом', 194, 92)
      // шам
      c2.fillStyle = 'rgba(255,201,60,' + (0.25 + 0.75 * k) + ')'; c2.beginPath(); c2.arc(470, 120, 26, 0, 7); c2.fill(); c2.strokeStyle = '#fff'; c2.lineWidth = 2; c2.stroke()
      // электрондар
      var n = Math.max(2, Math.round(I * 6)), tt = performance.now() / 1000 * (0.4 + I)
      c2.fillStyle = '#3DD9EB'
      var path = [[120, 240], [520, 240], [520, 120], [120, 120], [120, 240]], len = 2 * 400 + 2 * 120
      for (var e = 0; e < Math.min(n, 30); e++) {
        var d = ((tt * 60 + (e * len) / Math.min(n, 30)) % len), acc = 0
        for (var sg = 0; sg < 4; sg++) { var p0 = path[sg], p1 = path[sg + 1], L = Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]); if (d <= acc + L) { var f = (d - acc) / L; c2.beginPath(); c2.arc(p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, 3.5, 0, 7); c2.fill(); break } acc += L }
      }
    }
    ;['ou', 'or'].forEach(function (i) { document.getElementById(i).oninput = ohm })
    ;(function loop() { if (!document.getElementById('om')) return; ohm(); requestAnimationFrame(loop) })()
  }

  // ——— маршрутизатор
  function route() {
    var h = location.hash.replace(/^#\/?/, '')
    var m
    Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) { a.classList.toggle('on', (h.split('/')[0] || 'home') === a.dataset.n || (a.dataset.n === 'courses' && /^(c|t)\//.test(h))) })
    if (!h) home()
    else if (h === 'courses') courses()
    else if (h === 'formulas') formulas()
    else if (h === 'lab') lab()
    else if ((m = h.match(/^c\/([\w-]+)/))) course(m[1])
    else if ((m = h.match(/^t\/([\w-]+)/))) topic(m[1])
    else notFound()
    window.scrollTo(0, 0)
  }
  window.addEventListener('hashchange', route)

  // ——— Daiyndal оқушысы: логинсіз кіру
  function identify() {
    var base = window.AP_DAIYNDAL || ''
    var m = location.hash.match(/[?&]t=([^&]+)/) || location.search.match(/[?&]t=([^&]+)/)
    var url = m ? (base || 'https://daiyndal-kz.vercel.app') + '/api/asan/verify?t=' + m[1] : base + '/api/asan/me'
    fetch(url, { credentials: m ? 'omit' : 'include', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null }).then(function (j) {
      if (j && j.ok && j.name) {
        me = { name: j.name }
        try { sessionStorage.setItem('ap:me', JSON.stringify(me)) } catch (e) {}
        if (m) history.replaceState(null, '', location.pathname + '#/')
        if (!location.hash || location.hash === '#/') home()
      }
    }).catch(function () {})
  }
  try { me = JSON.parse(sessionStorage.getItem('ap:me') || 'null') } catch (e) {}
  route()
  identify()
})()
