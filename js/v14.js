/* הספקים 0.6.10 – לשונית "סיכומים": הכל מכווץ, קיבוץ לפי חודש עברי, סינון לפי קטגוריה / זמן / מילה */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fromIso(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var hm = new Intl.DateTimeFormat('he-u-ca-hebrew', { month: 'long' }), hy = new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric' }), hd = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' });
  function mKey(ds) {   // החודש העברי של התאריך – ל' נחשב לחודש הבא, כמו בכל התוסף
    var d = fromIso(ds); if (parseInt(hd.format(d), 10) === 30) d.setDate(d.getDate() + 1);
    return hm.format(d) + ' ' + (window.heb ? heb(parseInt(hy.format(d), 10) % 1000) : hy.format(d));
  }
  var F = { cat: '', time: 'all', q: '' }, OPEN = {}, FOLD = { cal: 1, per: 1, all: 0, tips: 1 };
  KV.sget('sumFold').then(function (v) { if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { FOLD[k] = v[k]; }); if (window.renderCal && $('v-cal').classList.contains('on')) renderCal(); });

  function allSums() {
    var o = window.kvOpts ? kvOpts() : {}, all = [];
    items.forEach(function (it) { (summaries[it.id] || []).forEach(function (s, k) { if (s.t) all.push(Object.assign({ h: it.title, sid: it.id, sk: k, cat: it.cat || 'אחר' }, s)); }); });
    Object.keys(o.archived || {}).forEach(function (id) { (summaries[id] || []).forEach(function (s, k) { if (s.t) all.push(Object.assign({ h: o.archived[id], sid: id, sk: k, cat: 'אחר' }, s)); }); });
    all.sort(function (a, b) { return (a.date || '') < (b.date || '') ? 1 : -1; });   // החדש למעלה
    return all;
  }
  function inTime(s) {
    if (F.time === 'all' || !s.date) return F.time === 'all';
    var t = new Date(); t.setHours(0, 0, 0, 0);
    if (F.time === 'week') { var a = new Date(t); a.setDate(t.getDate() - t.getDay()); return s.date >= iso(a); }
    var cur = mKey(iso(t));
    if (F.time === 'month') return mKey(s.date) === cur;
    var p = new Date(t); for (var i = 0; i < 31 && mKey(iso(p)) === cur; i++) p.setDate(p.getDate() - 1);   // החודש הקודם
    return mKey(s.date) === mKey(iso(p));
  }
  function filtered() {
    var q = F.q.trim();
    return allSums().filter(function (s) { return (!F.cat || s.cat === F.cat) && inTime(s) && (!q || String(s.t).indexOf(q) > -1 || String(s.h).indexOf(q) > -1); });
  }
  function active() { return !!(F.cat || F.time !== 'all' || F.q.trim()); }
  function plain(t) { var d = document.createElement('div'); d.innerHTML = String(t || ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }

  function drawList() {
    var box = $('allSums'); if (!box) return;
    var L = filtered(), groups = [], idx = {};
    L.forEach(function (s) { var k = s.date ? mKey(s.date) : 'ללא תאריך'; if (!(k in idx)) { idx[k] = groups.length; groups.push({ k: k, a: [] }); } groups[idx[k]].a.push(s); });
    if (!L.length) { box.innerHTML = '<div class="sub">' + (active() ? 'לא נמצאו סיכומים לפי הסינון.' : 'אין עדיין סיכומים.') + '</div>'; return; }
    box.innerHTML = groups.map(function (g) {
      var open = active() || OPEN[g.k];
      return '<div class="v14g' + (open ? ' o' : '') + '"><button class="v14gh" data-v14g="' + esc(g.k) + '"><b>' + esc(g.k) + '</b><span class="v14n">' + g.a.length + ' סיכומים</span></button><div class="v14gb">' +
        g.a.map(function (s) { var id = s.sid + '|' + s.sk; return '<div class="v14r" data-v14r="' + esc(id) + '"><button class="v14rh"><span class="d">' + esc(s.d || '') + '</span><b>' + esc(s.h) + '</b><span class="t">' + esc(plain(s.t).slice(0, 70)) + '</span></button><div class="v14full"></div></div>'; }).join('') +
        '</div></div>';
    }).join('');
  }
  function bar() {
    var cats = []; allSums().forEach(function (s) { if (cats.indexOf(s.cat) < 0) cats.push(s.cat); });
    return '<div class="v14bar"><div class="v14chips">' + [''].concat(cats).map(function (c) { return '<button class="v14c' + (F.cat === c ? ' on' : '') + '" data-v14c="' + esc(c) + '">' + (c || 'הכל') + '</button>'; }).join('') + '</div>' +
      '<div class="v14row"><div class="seg">' + [['all', 'הכל'], ['week', 'השבוע'], ['month', 'החודש'], ['prev', 'החודש הקודם']].map(function (o) { return '<button class="' + (F.time === o[0] ? 'on' : '') + '" data-v14t="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<input type="search" id="v14q" placeholder="חיפוש בתוך הסיכומים..." value="' + esc(F.q) + '"></div></div>';
  }

  /* כותרות מתכווצות בלשונית */
  function wrap() {
    var v = $('v-cal'); if (!v || v.dataset.v14) return; v.dataset.v14 = '1';
    var head = v.querySelector('.calhead'), cal = $('cal'), hs = v.querySelectorAll('h3.sec');
    var hc = document.createElement('h3'); hc.className = 'sec v14h'; hc.dataset.f = 'cal'; hc.textContent = 'לוח החודש'; v.insertBefore(hc, head);
    var cw = document.createElement('div'); cw.className = 'v14sec'; cw.dataset.f = 'cal'; v.insertBefore(cw, head); cw.appendChild(head); cw.appendChild(cal);
    hs.forEach(function (h) {
      var f = /כל הסיכומים/.test(h.textContent) ? 'all' : 'tips', body = h.nextElementSibling; h.classList.add('v14h'); h.dataset.f = f;
      var w = document.createElement('div'); w.className = 'v14sec'; w.dataset.f = f; h.after(w); w.appendChild(body);
      if (f === 'all') { var b = document.createElement('div'); b.id = 'v14Bar'; w.insertBefore(b, body); }
    });
  }
  function perTab() {   // "סיכומי תקופה" של v12 – גם הוא מתכווץ
    var t = $('v12Tab'); if (!t || t.dataset.v14) return; t.dataset.v14 = '1';
    var b = t.querySelector('b'); if (b) { b.className = 'v14h v14hb'; b.dataset.f = 'per'; }
    var c = t.querySelector('.v12chips'); if (c) { c.classList.add('v14sec'); c.dataset.f = 'per'; }
  }
  function applyFold() {
    document.querySelectorAll('#v-cal [data-f]').forEach(function (el) { var k = el.dataset.f; el.classList.toggle(el.classList.contains('v14sec') ? 'v14x' : 'closed', !!FOLD[k]); });
  }
  var _rc = window.renderCal;
  window.renderCal = function () {
    _rc.apply(this, arguments); wrap(); perTab();
    $('v14Bar').innerHTML = bar(); drawList(); applyFold();
  };
  new MutationObserver(function () { var t = $('v12Tab'); if (t && !t.dataset.v14) { perTab(); applyFold(); } }).observe($('v-cal'), { childList: true });

  var V = $('v-cal');
  V.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('.v14h'))) { var k = t.dataset.f; FOLD[k] = FOLD[k] ? 0 : 1; applyFold(); KV.sset('sumFold', FOLD); return; }
    if ((t = e.target.closest('[data-v14c]'))) { F.cat = t.dataset.v14c; $('v14Bar').innerHTML = bar(); drawList(); return; }
    if ((t = e.target.closest('[data-v14t]'))) { F.time = t.dataset.v14t; $('v14Bar').innerHTML = bar(); drawList(); return; }
    if ((t = e.target.closest('[data-v14g]'))) { var g = t.dataset.v14g; OPEN[g] = !t.parentNode.classList.contains('o'); t.parentNode.classList.toggle('o', OPEN[g]); return; }
    if ((t = e.target.closest('.v14rh'))) {
      var r = t.parentNode, full = r.querySelector('.v14full');
      if (r.classList.toggle('o') && !full.innerHTML) { var a = r.dataset.v14r.split('|'), sk = +a.pop(), sid = a.join('|'), s = (summaries[sid] || [])[sk]; if (s) full.innerHTML = window.sumCard(Object.assign({ h: t.querySelector('b').textContent, sid: sid, sk: sk }, s)); }
    }
  });
  V.addEventListener('input', function (e) { if (e.target.id !== 'v14q') return; F.q = e.target.value; drawList(); });
})();
