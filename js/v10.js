/* הספקים 0.6.9 – תווית לפי "סיימתי כאן", קבוע/מזדמן בבניית תוכנית, כרטיס קניין מצומצם, "חשב" לשולחן ערוך, לו"ז עם V */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nb(x) { return String(x || '').replace(/["'״׳\s,]/g, ''); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- התווית לפי המקום שממנו ממשיכים ---------- */
  window.kvFinLabels = async function () {
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it.fin || it.prayer || it.id === 'po' || (window.kvByDate && kvByDate(it))) { delete it._finLabel; delete it._finAtLabel; delete it._finHead; continue; }
      try {
        var sp = planSpec(it) || {}, u = await KV.units(it.fin.b, sp.kind && sp.kind !== 'para' ? sp.kind : (sp.kind || 'auto'));
        if (!u.length) continue;
        var from = it.fin.i + 1, k = u.findIndex(function (x) { return x.e >= from; }); if (k < 0) k = u.length - 1;
        var per = (sp.per || 1), z = u[Math.min(u.length - 1, k + per - 1)], ka = u.findIndex(function (x) { return x.e >= it.fin.i; });
        var pre = '', planBook = it._p && it._p.b;
        if (it.bookOverride || nb(planBook) !== nb(it.fin.b) || ['משנה', 'תנ"ך', 'גמרא'].indexOf(it.c) > -1 || it.n === 'רמב"ם') pre = String(it.fin.b).replace(/^משנה תורה,\s*/, '') + ' ';
        function lb(x) { return (pre && x.t.indexOf(pre.trim()) === 0 ? '' : pre) + x.t; }
        it._finLabel = lb(u[k]) + (z !== u[k] && !it.time ? ' – ' + z.t : '');
        it._finAtLabel = ka > -1 ? lb(u[ka]) : it._finLabel;
        it._finHead = u[k].h;
        it.today = 'היום: ' + it._finLabel;
      } catch (e) {}
    }
  };

  /* ---------- בניית תוכנית: קבוע / מזדמן לכל לימוד ---------- */
  var _bp = window.bookPanel;
  window.bookPanel = function (c, b, inactive) {
    var h = _bp.apply(this, arguments);
    if (inactive) return h;
    try {
      var cf = cfgOf(c, b.n), it = items.find(function (x) { return x.id === 's' + hashKey(c + '|' + b.n); }), t = cf.t || (it && it.t) || 'k';
      if (c === 'הלכה' && b.n === 'שולחן ערוך' && /לפי סעיפים/.test(cf.plan || '')) h += calcBox();
      h = '<div class="orow"><span class="ol">סוג</span><div class="seg v10t">' +
        '<button class="' + (t === 'k' ? 'on' : '') + '" data-v10t="k" data-v10k="' + esc(c + '|' + b.n) + '">קבוע</button>' +
        '<button class="' + (t === 'm' ? 'on' : '') + '" data-v10t="m" data-v10k="' + esc(c + '|' + b.n) + '">מזדמן</button></div></div>' + h;
    } catch (x) {}
    return h;
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-v10t]'); if (!t) return;
    var k = t.dataset.v10k.split('|'), cf = cfgOf(k[0], k[1]); cf.t = t.dataset.v10t;
    var it = items.find(function (x) { return x.id === 's' + hashKey(k[0] + '|' + k[1]); }); if (it) it.t = cf.t;
    suRender();
  });

  /* ---------- שולחן ערוך: כפתור "חשב" במקום הטבלה ---------- */
  function calcBox() { return '<div class="orow v10calc" style="display:block"><button class="btn" data-v10calc>חשב</button> <span class="sub" style="margin:0">כמה סעיפים ליום – לפי מה שבחרת</span><div class="v10res"></div></div>'; }
  async function calcFor(el, item) {
    var res = el.querySelector('.v10res'); res.innerHTML = '<span class="sub">מחשב...</span>';
    var d = window.kvYbDetail ? await kvYbDetail(item) : null;
    if (!d || d.error) { res.innerHTML = '<span class="sub">' + esc((d && d.error) || 'לא הצלחתי לחשב') + '</span>'; return; }
    res.innerHTML = '<table class="v9tbl"><tr><td>מתחילים מ־</td><td>' + esc(d.first) + '</td></tr><tr><td>סעיפים בסך הכל</td><td>' + d.total.toLocaleString('he') + '</td></tr>' +
      '<tr><td>ימי לימוד</td><td>' + d.days + '</td></tr><tr><td>ממוצע ליום</td><td><b>' + Math.round(d.avg) + '</b></td></tr><tr><td>הכי מעט / הכי הרבה ביום</td><td>' + d.min + ' / ' + d.max + '</td></tr>' +
      (d.end ? '<tr><td>מסיימים ב־</td><td>' + esc(d.end) + '</td></tr>' : '') + '</table>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-v10calc]'); if (!b) return;
    var box = b.closest('.v10calc'), inCard = !!b.closest('#itPlan'), item;
    if (inCard) item = window.kvCardItem ? kvCardItem() : null;
    else { var cf = cfgOf('הלכה', 'שולחן ערוך'); item = { id: 'setup', c: 'הלכה', n: 'שולחן ערוך', cfg: JSON.parse(JSON.stringify(cf)), days: cf.days }; }
    if (item) calcFor(box, item);
  });
  var itPlan = $('itPlan');
  if (itPlan) new MutationObserver(function () {
    var it = window.kvCardItem ? kvCardItem() : null;
    if (it && it.cfg && /לפי סעיפים/.test(it.cfg.plan || '') && !itPlan.querySelector('.v10calc')) itPlan.insertAdjacentHTML('beforeend', calcBox());
  }).observe(itPlan, { childList: true });

  /* ---------- כרטיס הקניין: 7 הימים האחרונים בראש, וכל חלק מתכווץ ---------- */
  var IO = $('itemOv'), FOLD = { itStats: 0, itPlan: 0, nxPos: 1, itSums: 0, itCal: 0 };
  KV.sget('cardFold').then(function (v) { if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { FOLD[k] = v[k]; }); });
  /* פס השבוע: ימים א'–ש', גלילה חלקה הצידה (משטח מגע / עכבר), והחיצים קופצים שבוע */
  function weekOf(it, off) {   // ✓ = 1, חלקי = ½, ✗ = 0; קבוע – יום שעבר בלי סימון נחשב לא בוצע; מזדמן – לא נספר
    var out = [], done = 0, cnt = 0, t = new Date(); t.setHours(0, 0, 0, 0);
    var st = new Date(t); st.setDate(t.getDate() - t.getDay() - 7 * off);
    var w = it.days || [1, 1, 1, 1, 1, 0, 0], DW = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'], tds = iso(t);
    for (var i = 0; i < 7; i++) {
      var d = new Date(st); d.setDate(st.getDate() + i); var ds = iso(d), fut = ds > tds;
      var s = fut ? 0 : (kvGetMark(ds, it.id) || 0), act = !!w[d.getDay()] && (!it.created || ds >= it.created), typ = window.kvTypeOn ? kvTypeOn(it, ds) : (it.t || 'k');
      var counts = !fut && (s || (act && typ === 'k' && ds < tds));
      if (counts) { cnt++; done += s === 1 ? 1 : s === 2 ? .5 : 0; }
      out.push({ l: DW[i], n: d.getDate() + '.' + (d.getMonth() + 1), s: s, act: act, fut: fut });
    }
    return { p: cnt ? Math.round(done / cnt * 100) : null, days: out, first: iso(st) };
  }
  function nWeeks(it) {
    if (!it.created) return 12;
    var t = new Date(), c = new Date(it.created + 'T00:00'); return Math.max(1, Math.min(26, Math.ceil(((t - c) / 864e5 + t.getDay() + 1) / 7)));
  }
  function col(p) { return p == null ? 'var(--muted)' : p >= 90 ? 'var(--green)' : p >= 50 ? 'var(--orange)' : 'var(--red)'; }
  function weekHTML(it) {
    var N = nWeeks(it), D = [];
    for (var k = N - 1; k >= 0; k--) D = D.concat(weekOf(it, k).days.map(function (d, i, arr) { return d; }));
    // כל יום: האם נספר, ומה ערכו – כדי לחשב את 7 הימים שמול העיניים
    var t = new Date(); t.setHours(0, 0, 0, 0); var st = new Date(t); st.setDate(t.getDate() - t.getDay() - 7 * (N - 1));
    var w = it.days || [1, 1, 1, 1, 1, 0, 0], tds = iso(t);
    var cells = D.map(function (d, i) {
      var dd = new Date(st); dd.setDate(st.getDate() + i); var ds = iso(dd), typ = window.kvTypeOn ? kvTypeOn(it, ds) : (it.t || 'k');
      var cnt = !d.fut && (d.s || (d.act && typ === 'k' && ds < tds)) ? 1 : 0, val = d.s === 1 ? 1 : d.s === 2 ? .5 : 0;
      return '<span class="v10d s' + d.s + (d.act ? '' : ' off') + (d.fut ? ' fut' : '') + '" data-c="' + cnt + '" data-v="' + val + '" data-n="' + d.n + '" title="' + d.n + '"><i></i>' + d.l + '<small>' + d.n.split('.')[0] + '</small></span>';
    });
    return '<div id="v10week" class="v10week" data-n="' + N + '"><div class="v10wp"><span>—</span></div><div class="v10wt"><b>השבוע</b>' +
      '<div class="v10wrow"><button class="v10wa" data-w="1" title="7 ימים אחורה" dir="ltr">›</button><div class="v10trk">' + cells.join('') +
      '</div><button class="v10wa" data-w="-1" title="7 ימים קדימה" dir="ltr">‹</button></div></div></div>';
  }
  function first(trk) {   // היום הראשון (הימני) שמול העיניים
    var r = trk.getBoundingClientRect(), best = 0, bd = 1e9;
    [].forEach.call(trk.children, function (c, k) { var dd = Math.abs(c.getBoundingClientRect().right - r.right); if (dd < bd) { bd = dd; best = k; } });
    return best;
  }
  function trkShow(trk, k, smooth) { var c = trk.children[Math.max(0, Math.min(trk.children.length - 7, k))]; if (!c) return; var dx = c.getBoundingClientRect().right - trk.getBoundingClientRect().right; trk.scrollBy({ left: dx, behavior: smooth ? 'smooth' : 'auto' }); }
  function trkSync(trk) {
    var box = trk.closest('#v10week'), k = first(trk), L = trk.children.length, done = 0, cnt = 0;
    for (var i = k; i < Math.min(L, k + 7); i++) { var c = trk.children[i]; if (+c.dataset.c) { cnt++; done += +c.dataset.v; } }
    var p = cnt ? Math.round(done / cnt * 100) : null, wp = box.querySelector('.v10wp');
    wp.style.setProperty('--c', col(p)); wp.style.setProperty('--p', p || 0); wp.querySelector('span').textContent = p == null ? '—' : p + '%';
    var now = L - 7 - new Date().getDay() + new Date().getDay();   // תחילת השבוע הנוכחי
    box.querySelector('.v10wt > b').textContent = k === L - 7 ? 'השבוע' : trk.children[k].dataset.n + ' – ' + trk.children[Math.min(L - 1, k + 6)].dataset.n;
    box.querySelector('.v10wa[data-w="1"]').disabled = k <= 0; box.querySelector('.v10wa[data-w="-1"]').disabled = k >= L - 7;
  }
  function trkInit() {
    var trk = document.querySelector('#v10week .v10trk'); if (!trk) return;
    trkShow(trk, trk.children.length - 7, false); trkSync(trk);
    var tm; trk.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(function () { trkSync(trk); }, 90); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.v10wa'); if (!b || b.disabled) return;
    var trk = b.parentNode.querySelector('.v10trk'), k = first(trk) + (b.dataset.w === '1' ? -7 : 7); trkShow(trk, k, true);
  });
  function sec(id, title) { var h = document.createElement('h3'); h.className = 'sec v10h'; h.dataset.t = id; h.textContent = title; return h; }
  if (IO) {
    var mb = IO.querySelector('.mb'), sumH = [].slice.call(mb.children).find(function (x) { return x.tagName === 'H3'; });
    if (sumH) { sumH.classList.add('v10h'); sumH.dataset.t = 'itSums'; }
    mb.insertBefore(sec('itStats', 'מצב החודש'), $('itStats'));
    mb.insertBefore(sec('itPlan', 'ספר ותוכנית'), $('itPlan'));
    mb.insertBefore(sec('itCal', 'הלוח החודשי'), $('itCal'));
    function applyFold() { Object.keys(FOLD).forEach(function (k) { var el = $(k), h = mb.querySelector('.v10h[data-t="' + k + '"]') || (k === 'nxPos' && el && el.querySelector('h3')); if (el) el.classList.toggle('v10closed', !!FOLD[k]); if (h) h.classList.toggle('closed', !!FOLD[k]); }); }
    new MutationObserver(function () {
      if (!IO.classList.contains('on')) return;
      setTimeout(function () {
        var it = window.kvCardItem ? kvCardItem() : null;
        var old = $('v10week'); if (old) old.remove();
        if (it && !it.prayer && it.id !== 'po') { mb.insertAdjacentHTML('afterbegin', weekHTML(it)); trkInit(); }
        var pos = $('nxPos'); if (pos && !pos.dataset.v10) { pos.dataset.v10 = '1'; var h = pos.querySelector('h3'); if (h) { h.classList.add('v10h'); h.dataset.t = 'nxPos'; } }
        var S = $('itSums'), cards = S ? [].slice.call(S.children) : [];
        if (cards.length > 2 && !S.querySelector('.v10more')) { cards.slice(2).forEach(function (c) { c.classList.add('v10hid'); }); S.insertAdjacentHTML('beforeend', '<button class="linkbtn v10more">הצג הכל (' + cards.length + ')</button>'); }
        applyFold();
      }, 60);
    }).observe(IO, { attributes: true, attributeFilter: ['class'] });
    IO.addEventListener('click', function (e) {
      if (e.target.closest('.v10more')) { $('itSums').querySelectorAll('.v10hid').forEach(function (c) { c.classList.remove('v10hid'); }); e.target.remove(); return; }
      var h = e.target.closest('.v10h'); if (!h) return; var k = h.dataset.t; FOLD[k] = FOLD[k] ? 0 : 1; applyFold(); KV.sset('cardFold', FOLD);
    });
  }

  /* ---------- יום קודם: התווית – מה שלמדת באותו יום (זיכרון של שבוע) ---------- */
  new MutationObserver(function () {
    var ds = window.kvViewDs; if (!ds) return;
    document.querySelectorAll('#list .item').forEach(function (row) {
      var td = row.querySelector('.sub.today'), L = window.kvLogFor ? kvLogFor(ds, row.dataset.id) : null; if (!td || td.dataset.v10 === ds) return;
      td.dataset.v10 = ds; if (L && L.label) { td.textContent = 'למדת: ' + L.label; td.classList.add('v10show'); } else td.classList.remove('v10show');
    });
  }).observe($('list'), { childList: true, subtree: true });

  /* ---------- לו"ז בפתקים: זמנים מודגשים, ו־V בכתב יד ליד כל שורה (מתאפס כל יום) ---------- */
  var VS = '<svg viewBox="0 0 24 24"><path d="M4.5 13.2c1.6 1.2 2.9 2.8 4 4.6.3.5.9.5 1.1-.1 2.2-5.4 5.6-9.5 9.9-12.6"/></svg>';
  window.kvSchedView = function (n) {
    var t = iso(new Date()), ck = n.chk && n.chk.d === t ? n.chk.l : [];
    return '<div class="v10sched">' + String(n.b || '').split('\n').filter(Boolean).map(function (l, i) {
      var m = /^(\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})\s*(.*)$/.exec(l), on = ck.indexOf(i) > -1;
      return '<div class="v10sl' + (on ? ' on' : '') + '">' + (m ? '<b dir="ltr">' + esc(m[1]) + '</b><span>' + esc(m[2]) + '</span>' : '<span class="v10full">' + esc(l) + '</span>') + '<button class="v10ck" data-v10ck="' + i + '" title="סימון">' + (on ? VS : '') + '</button></div>';
    }).join('') + '</div>';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-v10ck]'); if (!b) return;
    var n = window.kvNoteById ? kvNoteById('sched-note') : null; if (!n) return;
    var t = iso(new Date()); if (!n.chk || n.chk.d !== t) n.chk = { d: t, l: [] };
    var i = +b.dataset.v10ck, k = n.chk.l.indexOf(i); if (k > -1) n.chk.l.splice(k, 1); else n.chk.l.push(i);
    kvUpdateNote('sched-note', { chk: n.chk });
    var row = b.closest('.v10sl'), on = n.chk.l.indexOf(i) > -1; row.classList.toggle('on', on); b.innerHTML = on ? VS : '';
  });

  /* ---------- טעינה: ניקוי קניין אישי שנמחק ונשאר בבניית התוכנית ---------- */
  function cleanSu() {
    var b4 = (su.personal || []).length;
    su.personal = (su.personal || []).filter(function (p) { return items.some(function (x) { return x.personal && (x.id === 'p' + hashKey(p) || x.title === p); }); });
    if (su.personal.length !== b4 && window.kvSave) kvSave();
  }
  if (KV.HAS) Otzaria.on('plugin.boot', function () { setTimeout(cleanSu, 4000); }); else setTimeout(cleanSu, 4000);
})();
