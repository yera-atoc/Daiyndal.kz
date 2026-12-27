/* Asan.physics: беттер, параграфтарды кезекпен ашу, тест, зертхана */
(function () {
  'use strict'
  var BASE = document.currentScript.src.replace(/app\.js.*$/, '')
  var INSTAGRAM = 'asan_phys'
  var WHATSAPP = '77474872570'
  var PASS = 100 // келесі параграф ашылатын нәтиже, %
  var COURSES = [
    { id: 'b79', t: '7–9 сынып', topics: window.AP_B79 || [] },
    { id: 'ubt', t: 'ҰБТ', topics: window.AP_UBT || [] },
    { id: 'oly', t: 'Олимпиада', topics: window.AP_OLY || [] },
  ]
  var LETTERS = ['A', 'B', 'C', 'D']
  var KEY = 'asanphysics:v1'
  var app = document.getElementById('app')
  var me = null

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) { return {} } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)) } catch (e) {} }
  var store = load()
  function best(id) { return (store.best || {})[id] }
  function setBest(id, pct) { store.best = store.best || {}; if (!(store.best[id] >= pct)) store.best[id] = pct; save() }
  // Бірінші параграф ашық; келесісі алдыңғысының тесті 100% болғанда ашылады. Мұғалімге бәрі ашық.
  function isOpen(c, i) {
    if (me && me.teacher) return true
    for (var k = 0; k < i; k++) if (!(best(c.topics[k].id) >= PASS)) return false
    return true
  }
  function current(c) { for (var i = 0; i < c.topics.length; i++) if (!(best(c.topics[i].id) >= PASS)) return i; return -1 }
  function course() { return COURSES.filter(function (c) { return c.id === store.course })[0] || COURSES[0] }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function $(id) { return document.getElementById(id) }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn) }
  function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on') }, 2600) }
  function shuffle(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (var k = n - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), x = a[k]; a[k] = a[r]; a[r] = x } return a }
  function find(id) { for (var i = 0; i < COURSES.length; i++) for (var j = 0; j < COURSES[i].topics.length; j++) if (COURSES[i].topics[j].id === id) return { c: COURSES[i], t: COURSES[i].topics[j], i: j }; return null }

  function contacts() {
    return '<div class="con"><a href="https://wa.me/' + WHATSAPP + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.2-4.3A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.8-2.2-1.1-1 .9c-1-.5-1.8-1.3-2.3-2.300l.9-1L10.8 7.500z" fill="currentColor" stroke="none"/></svg>+7 747 487 2570</a>' +
      '<a href="https://www.instagram.com/' + INSTAGRAM + '/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="16.8" cy="7.2" r=".9" fill="currentColor"/></svg>' + INSTAGRAM + '</a></div>'
  }

  // ——— Сабақтар
  function home() {
    var c = course(), cur = current(c), n = c.topics.filter(function (t) { return best(t.id) >= PASS }).length
    app.innerHTML = '<section class="hero"><div class="wrap"><div class="say"><h1>Асан ағаймен физика</h1>' +
      '<p>' + (me && me.name && !me.teacher ? 'Сәлем, ' + esc(me.name) + '! ' : '') + 'Параграфты оқы, тестті 100% орында, сонда келесісі ашылады.</p>' +
      (cur >= 0 ? '<a class="btn" href="#/t/' + c.topics[cur].id + '">§' + (cur + 1) + ' ' + (cur || best(c.topics[0].id) != null ? 'жалғастыру' : 'бастау') + '</a>' : '') + contacts() +
      '</div><img src="' + BASE + 'asan.jpg" alt="Физика мұғалімі Асан ағай" width="640" height="800"></div></section>' +
      '<div class="wrap"><div class="tabs" role="group" aria-label="Курс">' + COURSES.map(function (x) { return '<button data-c="' + x.id + '" class="' + (x === c ? 'on' : '') + '" aria-pressed="' + (x === c) + '">' + x.t + '</button>' }).join('') + '</div>' +
      '<div class="state"><span>' + (me && me.teacher ? 'Мұғалім режимі: барлық параграф ашық' : 'Өтілген параграф') + '</span><span>' + n + ' / ' + c.topics.length + '</span></div>' +
      '<ol class="wire">' + c.topics.map(function (t, i) {
        var b = best(t.id), done = b >= PASS, open = isOpen(c, i)
        var cls = done ? 'lit' : i === cur ? 'now' : open ? '' : 'shut'
        var right = done ? '100%' : b != null && open ? b + '%' : open ? 'Ашу' : 'Жабық'
        var inner = '<b>' + esc(t.t) + '</b><span>' + right + '</span>'
        return '<li class="' + cls + '"><i class="node" style="font-style:normal">' + (i + 1) + '</i>' + (open ? '<a class="row" href="#/t/' + t.id + '">' + inner + '</a>' : '<button class="row" data-lock="' + i + '">' + inner + '</button>') + '</li>'
      }).join('') + '</ol></div>'
    each('[data-c]', function (b) { b.onclick = function () { store.course = b.dataset.c; save(); var y = window.scrollY; home(); window.scrollTo(0, y) } })
    each('[data-lock]', function (b) { b.onclick = function () { toast('Алдымен §' + b.dataset.lock + ' тестін 100% орында') } })
  }

  // ——— Параграф: сабақ, мысал, тест
  function fRow(r, extra) { return '<div class="fr"><div>' + esc(r[0]) + (extra || '') + '<strong>' + esc(r[1]) + '</strong></div><i>' + esc(r[2] || '') + '</i></div>' }
  function topic(id, part) {
    var f = find(id); if (!f) return go('')
    if (!isOpen(f.c, f.i)) { go(''); return toast('Бұл параграф әлі жабық') }
    store.course = f.c.id; save()
    var t = f.t, link = '#/t/' + id
    app.innerHTML = '<div class="wrap"><a class="back" href="#/">Барлық параграфтар</a><h1 class="ttl">§' + (f.i + 1) + '. ' + esc(t.t) + '</h1>' +
      '<div class="tabs">' + [['', 'Сабақ'], ['/ex', 'Мысал'], ['/test', 'Тест']].map(function (x) { return '<a href="' + link + x[0] + '"' + (x[0] === part ? ' class="on" aria-current="page"' : '') + '>' + x[1] + '</a>' }).join('') + '</div><div id="part"></div></div>'
    var box = $('part')
    if (part === '/test') return test(f, box)
    if (part === '/ex') {
      box.innerHTML = '<p class="big">' + esc(t.ex.q) + '</p><div class="go" id="exb" style="margin-bottom:0"><button class="btn alt">Шешімін көрсету</button></div><div class="sol" id="sol" hidden>' + esc(t.ex.s) + '</div><div class="go"><a class="btn" href="' + link + '/test">Тестке өту</a></div>'
      $('exb').firstChild.onclick = function () { $('sol').hidden = false; $('exb').remove() }
      return
    }
    box.innerHTML = '<div class="th">' + t.th.map(function (p) { return '<p>' + esc(p) + '</p>' }).join('') + '</div><h2 class="h">Формулалар</h2>' + t.f.map(function (r) { return fRow(r) }).join('') + '<div class="go"><a class="btn" href="' + link + '/ex">Мысалға өту</a></div>'
  }
  function test(f, box) {
    var t = f.t, qs = shuffle(t.q.length), at = 0, res = []
    function dots() { return '<div class="dots" aria-hidden="true">' + qs.map(function (_, i) { return '<i class="' + (res[i] === true ? 'ok' : res[i] === false ? 'bad' : i === at ? 'cur' : '') + '"></i>' }).join('') + '</div>' }
    function show() {
      var q = t.q[qs[at]], ord = shuffle(4)
      box.innerHTML = '<div id="dt">' + dots() + '</div><p class="big">' + esc(q[0]) + '</p><div class="opts">' + ord.map(function (o, k) { return '<button class="opt" data-o="' + o + '"><b>' + LETTERS[k] + '</b><span>' + esc(q[1][o]) + '</span></button>' }).join('') + '</div><div id="why" aria-live="polite"></div>'
      each('.opt', function (b) {
        b.onclick = function () {
          var ok = +b.dataset.o === q[2]; res[at] = ok
          each('.opt', function (x) { x.disabled = true; if (+x.dataset.o === q[2]) x.classList.add('ok') })
          if (!ok) b.classList.add('bad')
          $('dt').innerHTML = dots()
          $('why').innerHTML = '<div class="sol"><b>' + (ok ? 'Дұрыс.' : 'Қате.') + '</b> ' + esc(q[3]) + '</div><div class="go"><button class="btn" id="nx">' + (at + 1 < qs.length ? 'Келесі сұрақ' : 'Нәтижені көру') + '</button></div>'
          $('nx').onclick = function () { at++; at < qs.length ? show() : finish(); window.scrollTo(0, 0) }
          $('nx').focus({ preventScroll: true }); $('nx').scrollIntoView({ block: 'nearest' })
        }
      })
    }
    function finish() {
      var good = res.filter(Boolean).length, pct = Math.round((good / qs.length) * 100), next = f.c.topics[f.i + 1]
      setBest(t.id, pct)
      var miss = qs.filter(function (_, i) { return !res[i] })
      box.innerHTML = dots() + '<div class="score">' + pct + '%</div><p class="big" style="margin-top:10px">' +
        (pct >= PASS ? (next ? '§' + (f.i + 2) + ' ашылды: ' + esc(next.t) : 'Курсты толық аяқтадың!') : 'Келесі параграф ашылу үшін 100% керек. Қайталайтын сұрақтарың:') + '</p>' +
        (miss.length ? '<ul class="miss">' + miss.map(function (i) { return '<li>' + esc(t.q[i][0]) + '</li>' }).join('') + '</ul>' : '') +
        '<div class="go">' + (pct >= PASS ? '<a class="btn" href="#/' + (next ? 't/' + next.id : '') + '">' + (next ? 'Келесі параграф' : 'Сабақтарға оралу') + '</a>' : '<button class="btn" id="again">Қайта тапсыру</button><a class="btn alt" href="#/t/' + t.id + '">Сабақты қайталау</a>') + '</div>'
      if ($('again')) $('again').onclick = function () { test(f, box) }
    }
    show()
  }

  // ——— Формулалар: ашылған параграфтар ғана
  function formulas() {
    var consts = [['Еркін түсу үдеуі g', '10 м/с² (дәлірек 9,8)'], ['Жарық жылдамдығы c', '3·10⁸ м/с'], ['Газ тұрақтысы R', '8,31 Дж/(моль·К)'], ['Авогадро саны N_A', '6·10²³ моль⁻¹'], ['Больцман тұрақтысы k', '1,38·10⁻²³ Дж/К'], ['Кулон тұрақтысы k', '9·10⁹ Н·м²/Кл²'], ['Электрон заряды e', '1,6·10⁻¹⁹ Кл'], ['Планк тұрақтысы h', '6,6·10⁻³⁴ Дж·с'], ['Су тығыздығы', '1000 кг/м³'], ['Судың меншікті жылу сыйымдылығы', '4200 Дж/(кг·°C)']]
    app.innerHTML = '<div class="wrap" style="padding-top:20px;padding-bottom:36px"><h1 class="ttl">Формулалар</h1><p class="note">Мұнда ашылған параграфтардың формулалары жиналады.</p><input class="search" id="fs" placeholder="Іздеу: жылдамдық, күш, ρ" aria-label="Формула іздеу" autocomplete="off"><div id="fl"></div></div>'
    function draw(s) {
      s = s.toLowerCase().trim(); var out = ''
      function block(title, rows) { rows = rows.filter(function (r) { return !s || (title + ' ' + r[0] + ' ' + r[1]).toLowerCase().indexOf(s) >= 0 }); if (rows.length) out += '<h2 class="h">' + esc(title) + '</h2>' + rows.map(function (r) { return fRow(r) }).join('') }
      COURSES.forEach(function (c) { c.topics.forEach(function (t, i) { if (isOpen(c, i)) block(t.t, t.f) }) })
      block('Тұрақтылар', consts)
      $('fl').innerHTML = out || '<p class="note">Ашылған параграфтарда мұндай формула жоқ. Басқа сөзбен ізде.</p>'
    }
    draw(''); $('fs').oninput = function () { draw(this.value) }
  }
  function lab() { app.innerHTML = '<div class="wrap" style="padding-top:20px"><h1 class="ttl">Зертхана</h1>' + labHtml() + '</div>'; initLab() }

  // ——— зертхана
  function labHtml() {
    return '<div class="lab">' +
      '<div class="sim"><h3>Көкжиекке бұрыш жасай лақтыру</h3><p>Бұрышты өзгертіп көр: қай бұрышта доп ең алысқа ұшады?</p><canvas id="pj" width="640" height="300"></canvas>' +
      '<div class="rng"><span>v₀</span><input type="range" id="pv" min="5" max="30" value="20"><output id="pvo"></output></div>' +
      '<div class="rng"><span>α</span><input type="range" id="pa" min="5" max="85" value="45"><output id="pao"></output></div>' +
      '<div class="read" id="pr"></div></div>' +
      '<div class="sim"><h3>Ом заңы</h3><p>Кернеуді арттыр немесе кедергіні азайт: шам жарқырай түседі.</p><canvas id="om" width="640" height="300"></canvas>' +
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
  function go(h) { history.replaceState(null, '', '#/' + h); route() }
  function route() {
    var h = location.hash.replace(/^#\/?/, '').replace(/\?.*$/, ''), m
    each('.nav a', function (a) { var on = a.dataset.n === (h === 'formulas' || h === 'lab' ? h : 'home'); a.classList.toggle('on', on) })
    if (h === 'formulas') formulas()
    else if (h === 'lab') lab()
    else if ((m = h.match(/^t\/([\w-]+)(\/ex|\/test)?$/))) topic(m[1], m[2] || '')
    else home()
    document.body.classList.toggle('home', !!document.querySelector('.hero'))
    window.scrollTo(0, 0)
  }
  window.addEventListener('hashchange', route)

  // ——— Daiyndal оқушысы логинсіз кіреді; Daiyndal мұғаліміне барлық параграф ашық
  function identify() {
    var m = location.hash.match(/[?&]t=([^&]+)/)
    fetch(m ? 'https://daiyndal-kz.vercel.app/api/asan/verify?t=' + m[1] : '/api/asan/me', { credentials: m ? 'omit' : 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null }).then(function (j) {
      if (!j || !j.ok) return
      me = { name: j.name, teacher: !!j.teacher }
      if (m) history.replaceState(null, '', location.pathname + '#/')
      if (!/^#\/(t|lab)/.test(location.hash)) route()
    }).catch(function () {})
  }
  $('fcon').innerHTML = contacts()
  route()
  identify()
})()
