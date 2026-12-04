/* הספקים 0.6.9 – סיכום בסוף כל תקופת חישוב (חודש עברי / 30 יום / שבוע) */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fromIso(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  var DW = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];
  var HD = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'יא', 'יב', 'יג', 'יד', 'טו', 'טז', 'יז', 'יח', 'יט', 'כ', 'כא', 'כב', 'כג', 'כד', 'כה', 'כו', 'כז', 'כח', 'כט', 'ל'];
  var hdf = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' }), hmf = new Intl.DateTimeFormat('he-u-ca-hebrew', { month: 'long' });
  function hDay(d) { return parseInt(hdf.format(d), 10); }
  function hMonth(d) { return hmf.format(d); }
  function hLbl(d) { var h = hDay(d); return HD[h] + "'"; }
  function opts() { return window.kvOpts ? kvOpts() : {}; }
  function save() { if (window.kvSave) kvSave(); }

  /* ---------- כמה פעמים נפתח כל לימוד דרך התוסף ---------- */
  var OP = {}, opLoaded = false;
  KV.sget('v12open').then(function (v) { if (v && typeof v === 'object') OP = v; opLoaded = true; });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#list .item[data-id] .open, #list .item[data-id] .nxl'); if (!b) return;
    var id = b.closest('.item').dataset.id, ds = iso(new Date()), o = OP[ds] = OP[ds] || {}; o[id] = (o[id] || 0) + 1;
    var lim = iso(add(new Date(), -70)); Object.keys(OP).forEach(function (k) { if (k < lim) delete OP[k]; });   // שומרים כחודשיים בלבד
    if (opLoaded) KV.sset('v12open', OP);
  }, true);

  /* ---------- התקופה שהסתיימה ---------- */
  function monthStart(d) {   // היום הראשון של החודש העברי – ל' נחשב כבר לחודש הבא
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    for (var k = 0; k < 32; k++) { var h = hDay(x); if (h === 30) return x; if (h === 1) { var p = add(x, -1); return hDay(p) === 30 ? p : x; } x = add(x, -1); }
    return x;
  }
  function lastPeriod(night) {
    var o = opts(), mode = o.pctMode || 'month', now = new Date(), t = new Date(); t.setHours(0, 0, 0, 0);
    if (mode === 'week') {   // השבוע נסגר במוצאי שבת – מצאת הכוכבים (night = דקות מחצות)
      var sat = t.getDay() === 6 && night != null && now.getHours() * 60 + now.getMinutes() >= night;
      var s = sat ? add(t, -6) : add(t, -t.getDay() - 7); return { k: 'w' + iso(s), a: s, b: add(s, 6), m: mode };
    }
    if (mode === 'period30') {
      var st = o.pctStart ? fromIso(o.pctStart) : t, n = Math.floor((t - st) / 864e5 / 30); if (n < 1) return null;
      var a = add(st, (n - 1) * 30); return { k: 'p' + iso(a), a: a, b: add(a, 29), m: mode };
    }
    var cur = monthStart(t), pe = add(cur, -1), ps = monthStart(pe); return { k: 'm' + iso(ps), a: ps, b: pe, m: 'month' };
  }
  function title(P) {
    if (P.m === 'week') return 'סיכום השבוע ' + hLbl(P.a) + '–' + hLbl(P.b) + ' ' + hMonth(P.b);
    if (P.m === 'period30') return 'סיכום 30 הימים ' + hLbl(P.a) + ' ' + hMonth(P.a) + ' – ' + hLbl(P.b) + ' ' + hMonth(P.b);
    return 'סיכום חודש ' + hMonth(add(P.a, 1));
  }

  /* ---------- החישוב ---------- */
  function noSum(it) { return it.prayer || it.id === 'po' || it.id === 'lt' || it.c === 'תהלים' || (it.personal && !it.sum) || it.sum === false; }
  function compute(P) {
    var days = []; for (var d = new Date(P.a); d <= P.b; d = add(d, 1)) days.push(new Date(d));
    var plans = [], mz = [], revs = [], sDone = 0, sOf = 0, any = false;
    items.forEach(function (it) {
      if (it.prayer || it.id === 'pr' || it.id === 'po') return;   // התפילות – בלי ציון
      var w = it.days || [1, 1, 1, 1, 1, 0, 0], cnt = 0, done = 0, strip = [], opens = 0, rc = 0, rd = 0, md = 0;
      days.forEach(function (d) {
        var ds = iso(d); if (it.created && ds < it.created) return;
        opens += (OP[ds] || {})[it.id] || 0;
        if (window.kvRevDue && kvRevDue(it, ds)) { rc++; if (kvRevMark(ds, it.id)) rd++; }
        var s = kvGetMark(ds, it.id) || 0, t = window.kvTypeOn ? kvTypeOn(it, ds) : (it.t || 'k');
        if (s === 1 || s === 2) md++;   /* 1.0: ימים שסימנת שלמדת – גם בלי לפתוח דרך התוסף */
        if (!w[d.getDay()] && !s) return;   // יום שלא בתוכנית – נספר רק אם סימנת בו
        if (s) any = true;
        if (window.kvRevInstead && kvRevInstead(it, ds)) return;
        if (t === 'm' && !s) return;
        var hs = (s === 1 || s === 2) && (summaries[it.id] || []).some(function (x) { return x.date === ds && x.t; });
        cnt++; done += s === 1 ? 1 : s === 2 ? .5 : 0; strip.push([HD[hDay(d)], DW[d.getDay()], s === 3 ? 0 : s, hs ? 1 : 0]);
        if (!noSum(it) && (s === 1 || s === 2)) { sOf++; if (hs) sDone++; }
      });
      var name = it.title || it.n;
      if ((it.t || 'k') === 'm') { if (md || opens) mz.push({ n: name, o: opens, c: md }); }
      else if (cnt) plans.push({ n: name, p: Math.round(done / cnt * 100), d: strip });
      if (rc) revs.push({ n: 'חזרות – ' + name, p: Math.round(rd / rc * 100), x: rd + ' מתוך ' + rc });
    });
    if (!any) return null;
    var sc = plans.map(function (r) { return r.p; }).concat(revs.map(function (r) { return r.p; }));
    return { t: title(P), plans: plans, revs: revs, mz: mz, sums: sOf ? { p: Math.round(sDone / sOf * 100), x: sDone + ' מתוך ' + sOf } : null, tot: sc.length ? Math.round(sc.reduce(function (a, b) { return a + b; }, 0) / sc.length) : null };
  }

  /* ---------- בסוף התקופה: פתק בדף הבית + שמירה בלשונית סיכומים ---------- */
  async function check() {
    var night = null; try { if (window.kvNightStart) night = await kvNightStart(new Date()); } catch (x) {}
    var P = lastPeriod(night); if (!P) return; var o = opts(); o.v12 = o.v12 || { done: [], list: [] };
    if (o.v12.done.indexOf(P.k) > -1) return;
    o.v12.done.push(P.k);
    var S = compute(P); save(); if (!S) return;
    S.k = P.k; o.v12.list.unshift(S); o.v12.list = o.v12.list.slice(0, 24); save();
    if (window.kvAddNote) kvAddNote({ id: 'psum-' + P.k, kind: 'psum', t: S.t, b: S.tot != null ? 'הציון הכולל: ' + S.tot + '%\nלחץ לפרטים' : 'לחץ לפרטים', psk: P.k, ts: Date.now() });
    drawTab();
  }
  window.kvPeriodSumDemo = function () { var o = opts(); if (o.v12) { var P = lastPeriod(); o.v12.done = o.v12.done.filter(function (k) { return !P || k !== P.k; }); o.v12.list = o.v12.list.filter(function (x) { return !P || x.k !== P.k; }); } check(); };

  /* ---------- החלון ---------- */
  function col(p) { return p >= 90 ? 'var(--green)' : p >= 50 ? 'var(--orange)' : 'var(--red)'; }
  function word(p) { return p >= 90 ? 'כובש את היעד' : p >= 50 ? 'בשדה הקרב' : 'להיערך מחדש'; }
  function row(r, sub) {
    return '<div class="v12r' + (r.d ? ' x' : '') + '"><span class="n">' + esc(r.n) + '</span><span class="v12bar"><i style="width:' + r.p + '%;background:' + col(r.p) + '"></i></span><b style="color:' + col(r.p) + '">' + r.p + '%</b><small style="color:' + col(r.p) + '">' + word(r.p) + '</small></div>' +
      (r.d ? '<div class="v12days">' + r.d.map(function (x) { return '<span class="v12dc s' + x[2] + '"' + (x[3] ? ' title="נכתב סיכום"' : '') + '><i>' + (x[3] ? '<em>✎</em>' : '') + '</i>' + x[1] + '<small>' + x[0] + '</small></span>'; }).join('') +
        '<div class="hint">בוצע ' + r.d.filter(function (x) { return x[2] === 1; }).length + ' · חלקי ' + r.d.filter(function (x) { return x[2] === 2; }).length + ' · לא בוצע ' + r.d.filter(function (x) { return !x[2]; }).length + (r.d.some(function (x) { return x[3]; }) ? ' · ✎ = נכתב סיכום' : '') + '</div></div>' : '') +
      (sub ? '<div class="hint">' + esc(sub) + '</div>' : '');
  }
  function sec(t, body, note) { return '<h3 class="v12s">' + t + (note ? ' <small>' + note + '</small>' : '') + '</h3><div class="v12sec">' + body + '</div>'; }
  var OV = document.createElement('div'); OV.className = 'ov'; OV.id = 'v12Ov';
  OV.innerHTML = '<div class="modal v12m"><div class="mh v12mh"><b></b><span class="sp"></span><button class="ib" data-v12x="1"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="mb"></div><div class="mf"><button class="btn" data-v12del="1" style="color:var(--red)">מחק את הפתק</button><span class="sp"></span><button class="btn" data-v12x="1">סגור</button></div></div>';
  document.body.appendChild(OV);
  function open(k) {
    var S = ((opts().v12 || {}).list || []).find(function (x) { return x.k === k; }); if (!S) return;
    /* 1.0: הלימוד המזדמן מחושב מחדש בכל פתיחה – גם בסיכומים שנשמרו לפני התיקון */
    try {
      var a = fromIso(k.slice(1)), P = k[0] === 'w' ? { a: a, b: add(a, 6), m: 'week' } : k[0] === 'p' ? { a: a, b: add(a, 29), m: 'period30' } : { a: a, b: add(monthStart(add(a, 32)), -1), m: 'month' };
      var S2 = compute(P); if (S2) S.mz = S2.mz;
    } catch (x) {}
    OV.querySelector('.mh b').textContent = S.t; OV.dataset.k = k;
    var tips = S.plans.concat(S.revs).filter(function (r) { return r.p >= 90 || r.p < 50; }).map(function (r) { return '<li><b>' + esc(r.n) + '</b> – ' + (r.p >= 90 ? 'כובש את היעד, אפשר לעלות רמה' : 'להיערך מחדש, כדאי להוריד יעד') + '</li>'; });
    OV.querySelector('.mb').innerHTML =
      (S.tot != null ? '<div class="v12hero"><div class="v12ring" style="--p:' + S.tot + ';--c:' + col(S.tot) + '"><b>' + S.tot + '%</b></div><div><h3>הציון הכולל – ' + word(S.tot) + '</h3><p>ממוצע התוכניות הקבועות והחזרות<br>הסיכומים והלימוד המזדמן – בנפרד, לא נכנסים לציון</p></div></div>' : '') +
      (S.plans.length ? sec('ציון לכל תוכנית', S.plans.map(function (r) { return row(r); }).join('')) : '') +
      (S.revs.length ? sec('חזרות', S.revs.map(function (r) { return row(r, r.x); }).join('')) : '') +
      (S.sums ? sec('סיכומים', row({ n: 'סיכומים', p: S.sums.p }, 'כתבת סיכום ב־' + S.sums.x + ' ימי לימוד שהגדרת להם סיכום'), '(לא נכנס לציון הכולל)') : '') +
      (S.mz.length ? sec('לימוד מזדמן', S.mz.map(function (r) { return '<div class="v12r m"><span class="n">' + esc(r.n) + '</span><b>' + (r.c != null ? r.c : r.o) + '</b><small>' + (r.c != null ? (r.c === 1 ? 'יום' : 'ימים') : 'פעמים') + '</small></div>'; }).join('') + '<div class="hint">נספרים הימים שסימנת שלמדת</div>', '(לא נכנס לציון הכולל)') : '') +
      (tips.length ? sec('הצעות לשיפור', '<ul class="v12tips">' + tips.join('') + '</ul>') : '');
    OV.classList.add('on');
  }
  window.kvOpenPeriodSum = open;
  OV.addEventListener('click', function (e) {
    if (e.target === OV || e.target.closest('[data-v12x]')) { OV.classList.remove('on'); return; }
    if (e.target.closest('[data-v12del]')) { if (window.kvDeleteNote && OV.dataset.k) kvDeleteNote('psum-' + OV.dataset.k); OV.classList.remove('on'); toast('הפתק נמחק – הסיכום נשאר בלשונית "סיכומים"'); return; }
    var h = e.target.closest('.v12s'); if (h) { h.classList.toggle('c'); h.nextElementSibling.classList.toggle('c'); return; }
    var r = e.target.closest('.v12r.x'); if (r) { r.classList.toggle('o'); r.nextElementSibling.classList.toggle('o'); }
  });
  /* פתק הסיכום נפתח בחלון שלו, לא כמחברת */
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-nid^="psum-"]'); if (!c || e.target.closest('[data-del], .grip')) return;   /* ה-X והגרירה ב"הצג הכל" – לא פותחים */
    var n = window.kvNoteById ? kvNoteById(c.dataset.nid) : null; if (!n) return;
    e.stopPropagation(); e.preventDefault(); var a = $('nxAllOv'); if (a) a.classList.remove('on'); open(n.psk);
  }, true);

  /* ---------- לשונית "סיכומים": כל סיכומי התקופות ---------- */
  function drawTab() {
    var v = $('v-cal'); if (!v) return;
    var L = (opts().v12 || {}).list || [], box = $('v12Tab');
    if (!L.length) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.id = 'v12Tab'; v.insertBefore(box, v.firstChild); }
    box.innerHTML = '<b>סיכומי תקופה</b><div class="v12chips">' + L.map(function (S) { return '<button class="v12chip" data-v12k="' + esc(S.k) + '">' + esc(S.t.replace(/^סיכום /, '')) + (S.tot != null ? ' · ' + S.tot + '%' : '') + '</button>'; }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-v12k]'); if (b) open(b.dataset.v12k); });

  /* ---------- 1.0: לימוד מזדמן שסומן יותר מ־4 פעמים בשבוע – הצעה להפוך ללימוד קבוע ---------- */
  function freqCheck() {
    var el = $('v1Freq'), L = $('list'); if (!L) return;
    if (window.kvViewDs) { if (el) el.remove(); return; }
    var o = opts(), dis = o.freqNo || {}, t = new Date(), wk = iso(add(t, -7)), hit = null, n = 0;
    items.forEach(function (it) {
      if (hit || (it.t || 'k') !== 'm' || it.prayer || it.id === 'po' || it.id === 'pr') return;
      if (dis[it.id] && dis[it.id] > wk) return;   // "לא עכשיו" – שבוע שקט
      var c = 0; for (var i = 0; i < 7; i++) { var s = kvGetMark(iso(add(t, -i)), it.id) || 0; if (s === 1 || s === 2) c++; }
      if (c >= 4) { hit = it; n = c; }   /* 4 פעמים ומעלה בשבוע */
    });
    if (!hit) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'v1Freq'; el.className = 'v1freq'; L.parentNode.insertBefore(el, L); }
    if (el.dataset.id === hit.id && el.dataset.n === String(n)) return;
    el.dataset.id = hit.id; el.dataset.n = n;
    el.innerHTML = '<div class="t">👏 למדת "' + esc(hit.title || hit.n) + '" ' + n + ' ימים בשבוע האחרון</div>' +
      '<div class="sub">נראה שזה כבר נהיה חלק מהקביעות שלך. להפוך אותו ללימוד קבוע? כך הוא ייכנס לציון ולמעקב היומי.</div>' +
      '<div class="b"><button class="btn pri" data-fq="y">כן, להפוך לקבוע</button><button class="btn" data-fq="n">לא עכשיו</button></div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fq]'); if (!b) return;
    var el = $('v1Freq'), it = el && items.find(function (x) { return x.id === el.dataset.id; }); if (!it) return;
    if (b.dataset.fq === 'y') {
      it.t = 'k'; if (it.cfg) it.cfg.t = 'k';
      if (window.kvSortKM) kvSortKM(it); if (window.kvSave) kvSave(); el.remove(); if (window.render) render(); toast(it.title + ' – עבר ללימוד קבוע');
    } else { var o = opts(); o.freqNo = o.freqNo || {}; o.freqNo[it.id] = iso(new Date()); save(); el.remove(); }
  });
  var fqT = null; new MutationObserver(function () { clearTimeout(fqT); fqT = setTimeout(freqCheck, 300); }).observe($('list'), { childList: true });

  /* "עריכת תוכנית" למי שכבר יש לו לימודים */
  function setupName() { var on = items && items.length, n = on ? 'עריכת תוכנית' : 'בניית תוכנית', b = $('setupBtn'), h = document.querySelector('.su-head-in h1'); if (b) b.title = n; if (h) h.textContent = on ? 'עריכת תוכנית' : 'בניית תוכנית ההרגלים'; }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#setupBtn')) setTimeout(setupName, 0); }, true);
  var midnightTimer = null, saturdayTimer = null, started = false;
  function stopChecks() { clearTimeout(midnightTimer); clearTimeout(saturdayTimer); midnightTimer = saturdayTimer = null; }
  function scheduleChecks() {
    stopChecks(); if (document.hidden || !started) return;
    var n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 5);
    midnightTimer = setTimeout(function () { check(); scheduleChecks(); }, t - n);
    if (n.getDay() === 6) saturdayTimer = setTimeout(function () { check(); scheduleChecks(); }, 300000);
  }
  function boot() { if (started) return; started = true; setupName(); check(); drawTab(); scheduleChecks(); }
  Promise.all([window.kvHomeBoot, window.kvV4Boot, window.kvV7Boot]).then(boot).catch(function () {});
  document.addEventListener('visibilitychange', function () { if (!document.hidden && started) check(); scheduleChecks(); });
  addEventListener('pagehide', stopChecks);
  if (KV.HAS) Otzaria.on('plugin.resumed', function () { if (started) { check(); scheduleChecks(); } });

})();
