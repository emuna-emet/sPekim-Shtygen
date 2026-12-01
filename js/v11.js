/* הספקים 0.6.9 – ימי לימוד בכרטיס, לימוד שלא ביום שלו לא מופיע, וחזרות קבועות על ספר */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fromIso(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var DW = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'], DWN = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  var HD = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'יא', 'יב', 'יג', 'יד', 'טו', 'טז', 'יז', 'יח', 'יט', 'כ', 'כא', 'כב', 'כג', 'כד', 'כה', 'כו', 'כז', 'כח', 'כט', 'ל'];
  function viewDs() { return window.kvViewDs || iso(new Date()); }
  function W(it) { return it.days || [1, 1, 1, 1, 1, 0, 0]; }
  function isPr(it) { return it.prayer || it.id === 'pr' || it.id === 'po'; }
  /* 0.9.6: התפילה לפני ואחרי הלימוד – בכל יום שיש בו לימוד (גם שישי ושבת), ולא לפי ימי א'–ה' */
  function activeOn(it, ds) {
    var dw = fromIso(ds).getDay();
    if (isPr(it)) return (window.items || []).some(function (x) { return !isPr(x) && x.id !== 'lt' && !!W(x)[dw] && !(x.created && ds < x.created); });
    return !!W(it)[dw];
  }
  window.kvActOn = activeOn;
  var hfmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' });
  function hDay(d) { return parseInt(hfmt.format(d), 10); }
  function save() { if (window.kvSave) kvSave(); }

  /* מצב החזרות: סימונים לפי יום, ובחירה "במקום / גם וגם" ביום שיש בו גם לימוד */
  var R = { mk: {}, ch: {} }, rLoaded = false;
  KV.sget('v11rev').then(function (v) { if (v && typeof v === 'object') { R.mk = v.mk || {}; R.ch = v.ch || {}; } rLoaded = true; });
  function saveR() { if (rLoaded) KV.sset('v11rev', R); }

  /* ---------- שבת: החישוב השבועי כבר לא מדליק את שבת לבד (אפשר להשלים במוצ"ש עם החיצים) ---------- */
  function satFix() {
    var o = window.kvOpts ? kvOpts() : null, done = o ? o.v11sat : localFlag();
    if (done) return;
    items.forEach(function (it) {
      var w = it.days; if (!w || w[5] || !w[6]) return;   // נכבה רק כששישי כבוי ושבת דלוקה – זה מה שההגדרה השבועית הדליקה
      w[6] = 0; if (it.cfg && it.cfg.days) it.cfg.days[6] = 0;
      if (window.su && su.cfg && it.c && su.cfg[it.c + '|' + it.n]) su.cfg[it.c + '|' + it.n].days[6] = 0;
    });
    if (o) o.v11sat = 1; else localFlag(1);
    save(); if (window.render) render();
  }
  function localFlag(set) { try { if (set) localStorage.setItem('spk_v11sat', '1'); return localStorage.getItem('spk_v11sat') === '1'; } catch (x) { return !!set; } }

  /* ---------- חזרות: מתי ומאיפה ---------- */
  function revDue(it, ds) {
    var r = it.rev; if (!r || !r.m || r.m === 'none') return false;
    if (it.personal && !it.pbook) return false;   /* 1.0: קניין אישי בלי ספר – בלי חזרות */
    var d = fromIso(ds); if (it.created && ds < it.created) return false;
    if (r.m === 'week') return d.getDay() === (r.dow || 0);
    var h = hDay(d), want = r.hd || 1;
    if (h === want) return true;
    if (want === 30 && h === 29) { var n = new Date(d); n.setDate(d.getDate() + 1); return hDay(n) === 1; }   // חודש חסר – ביום האחרון
    return false;
  }
  function lbl(it) {   // איפה אתה עומד – כמו שורת "היום" ברשימה, רק נקודת ההתחלה
    var t = String(it.today || '').replace(/^היום:\s*/, '');
    if (!t || /^ממשיך/.test(t)) t = it._finLabel || (it._p && it._p.label) || '';
    return t.split(' – ')[0].split(' · ')[0].trim();
  }
  function posNow(it) {
    if (it.fin && it.fin.b) return { b: it.fin.b, i: it._finHead != null ? it._finHead : it.fin.i, l: lbl(it) };
    if (it._p && it._p.b) return { b: it._p.b, i: it._p.s, l: lbl(it) };
    return null;
  }
  function revStart(it) { if (!it.revFrom) { var p = posNow(it); if (p) { it.revFrom = p; save(); } } return it.revFrom; }
  function revText(it) {
    var a = revStart(it), b = posNow(it);
    if (!a || !a.l) return 'חזרה על מה שלמדת מאז החזרה הקודמת';
    if (!b || !b.l || b.l === a.l) return 'חזרה: מ' + a.l;
    return 'חזרה: מ' + a.l + ' עד ' + b.l;
  }
  window.kvRevDue = revDue;
  window.kvRevMark = function (ds, id) { return (R.mk[ds] || {})[id] || 0; };
  window.kvRevInstead = function (it, ds) { return revDue(it, ds) && (!activeOn(it, ds) || (R.ch[ds] || {})[it.id] === 'inst'); };

  /* ---------- הרשימה היומית ---------- */
  var CK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  function decorate() {
    var list = $('list'); if (!list) return;
    var ds = viewDs();
    list.querySelectorAll('.v11rev').forEach(function (x) { x.remove(); });
    list.querySelectorAll('.item[data-id]').forEach(function (row) {
      var it = items.find(function (x) { return x.id === row.dataset.id; }); if (!it) return;
      var due = revDue(it, ds), act = activeOn(it, ds), ch = (R.ch[ds] || {})[it.id];
      row.classList.toggle('v11hide', !act || (it.created && ds < it.created) || (due && ch === 'inst'));   // לא היום שלו – לא מופיע בכלל
      if (!due) return;
      var s = (R.mk[ds] || {})[it.id] || 0, ask = act && !ch;
      row.insertAdjacentHTML('afterend', '<div class="item v11rev' + (s ? ' on' : '') + '" data-rev="' + esc(it.id) + '">' +
        '<button class="box v11rbox' + (s ? ' s1' : ' s0') + '" title="סימון החזרה">' + (s ? CK : '') + '</button>' +
        '<div class="info"><div class="ttl">' + esc(it.title || it.n) + ' <span class="cat v11tag">חזרה</span></div>' +
        '<div class="sub today">' + esc(revText(it)) + '</div>' +
        (ask ? '<div class="v11ask">היום יש גם לימוד וגם חזרה בספר הזה: <button class="linkbtn" data-rch="inst">חזרה במקום הלימוד</button> · <button class="linkbtn" data-rch="both">גם וגם</button></div>' : '') +
        '</div><div class="acts">' + (it.outside || (it.personal && !it.pbook) ? '' : '<button class="btn pri" data-ropen="1">פתח באוצריא</button>') + '</div></div>');
    });
  }
  new MutationObserver(function (m) { if (m.some(function (r) { return [].some.call(r.addedNodes, function (n) { return n.nodeType === 1 && !n.classList.contains('v11rev'); }); })) decorate(); })
    .observe($('list'), { childList: true });
  document.addEventListener('click', function (e) {
    var row = e.target.closest && e.target.closest('.v11rev'); if (!row) return;
    e.stopPropagation();   // שורת חזרה אינה לימוד – שאר המטפלים ברשימה לא נוגעים בה
    var id = row.dataset.rev, it = items.find(function (x) { return x.id === id; }); if (!it) return;
    var ds = viewDs();
    if (e.target.closest('.v11rbox')) {
      var m = R.mk[ds] = R.mk[ds] || {}; m[id] = m[id] ? 0 : 1;
      if (m[id]) { it.revDone = it.revDone || {}; it.revDone[ds] = posNow(it); it.revFrom = posNow(it); }   // מהיום והלאה – החזרה הבאה מתחילה מכאן
      else if (it.revDone && it.revDone[ds]) delete it.revDone[ds];
      saveR(); save(); decorate(); return;
    }
    var c = e.target.closest('[data-rch]');
    if (c) {
      (R.ch[ds] = R.ch[ds] || {})[id] = c.dataset.rch;
      if (c.dataset.rch === 'inst' && window.kvSetTypeOn) kvSetTypeOn(ds, id, 'm');   // הלימוד באותו יום לא נחשב החסרה
      saveR(); save(); if (window.render) render(); else decorate(); return;
    }
    if (e.target.closest('[data-ropen]')) {
      var a = revStart(it); if (!a || !a.b) { if (window.openReader) openReader(it); return; }
      Otzaria.call('reader.openBook', { bookId: a.b, index: a.i || 0, navigateToPositionIfReused: true }).catch(function () { if (window.openReader) openReader(it); });
    }
  }, true);

  /* ---------- כרטיס הקניין: ימי הלימוד + חזרות ---------- */
  var IO = $('itemOv');
  if (IO) {
    var mb = IO.querySelector('.mb');
    function sec(id, title) { var h = document.createElement('h3'); h.className = 'sec v10h v11h'; h.dataset.t = id; h.textContent = title; var d = document.createElement('div'); d.id = id; d.className = 'v11sec'; return [h, d]; }
    var plan = $('itPlan'), a = sec('itDays', 'באיזה ימים לחשב ולהציג את הלימוד?'), b = sec('itRev', 'חזרות');
    plan.after(a[0], a[1], b[0], b[1]);
    function draw() {
      var it = window.kvCardItem ? kvCardItem() : null, show = it && !it.prayer && ['pr', 'po', 'lt'].indexOf(it.id) < 0, rv = show && !(it.personal && !it.pbook);
      [a[0], a[1]].forEach(function (x) { x.style.display = show ? '' : 'none'; });
      [b[0], b[1]].forEach(function (x) { x.style.display = rv ? '' : 'none'; });
      if (!show) return;
      var w = W(it);
      a[1].innerHTML = '<div class="days sm">' + DW.map(function (d, i) { return '<button class="' + (w[i] ? 'on' : '') + '" data-v11d="' + i + '">' + d + '</button>'; }).join('') + '</div>' +
        '<div class="hint" style="margin-top:4px">' + w.filter(Boolean).length + ' ימים בשבוע · בשאר הימים הלימוד לא מופיע ולא נספר באחוזים</div>';
      var r = it.rev || { m: 'none' };
      b[1].innerHTML = '<div class="seg">' + [['none', 'בלי חזרות'], ['week', 'פעם בשבוע'], ['month', 'פעם בחודש']].map(function (o) { return '<button class="' + (r.m === o[0] ? 'on' : '') + '" data-v11m="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
        (r.m === 'week' ? '<div class="orow v11row"><span class="ol">ביום</span><div class="days sm">' + DW.map(function (d, i) { return '<button class="' + ((r.dow || 0) === i ? 'on' : '') + '" data-v11w="' + i + '">' + d + '</button>'; }).join('') + '</div></div>' : '') +
        (r.m === 'month' ? '<div class="orow v11row"><span class="ol">בכל</span><select class="v11sel" data-v11h="1">' + HD.slice(1).map(function (d, i) { return '<option value="' + (i + 1) + '"' + ((r.hd || 1) === i + 1 ? ' selected' : '') + '>' + d + "' לחודש</option>"; }).join('') + '</select></div>' : '') +
        (r.m !== 'none' ? '<div class="hint" style="margin-top:6px">ביום החזרה תופיע שורת חזרה על מה שלמדת מאז החזרה הקודמת.<br>אם באותו יום אין לימוד בספר – החזרה במקומו; אם יש – תישאל.</div>' : '');
    }
    new MutationObserver(function () { if (IO.classList.contains('on')) setTimeout(draw, 70); }).observe(IO, { attributes: true, attributeFilter: ['class'] });
    IO.addEventListener('change', function (e) { var s = e.target.closest('[data-v11h]'); if (!s) return; var it = kvCardItem(); it.rev.hd = +s.value; save(); draw(); render(); });
    IO.addEventListener('click', function (e) {
      var it = window.kvCardItem ? kvCardItem() : null; if (!it) return;
      var t;
      if ((t = e.target.closest('[data-v11d]'))) {
        var i = +t.dataset.v11d, w = it.days = W(it).slice(); w[i] = w[i] ? 0 : 1;
        if (!w.some(Boolean)) { w[i] = 1; toast('צריך לפחות יום אחד'); return; }
        if (it.cfg) { it.cfg.days = w.slice(); if (window.subText && it.c) it.sub = subText(it.c, it.n, it.cfg); }
        if (window.su && su.cfg && it.c && su.cfg[it.c + '|' + it.n]) su.cfg[it.c + '|' + it.n].days = w.slice();
      } else if ((t = e.target.closest('[data-v11m]'))) {
        it.rev = it.rev || {}; it.rev.m = t.dataset.v11m;
        if (it.rev.m === 'week' && it.rev.dow == null) it.rev.dow = new Date().getDay();
        if (it.rev.m === 'month' && !it.rev.hd) it.rev.hd = 1;
        if (it.rev.m !== 'none' && !it.revFrom) revStart(it);
      } else if ((t = e.target.closest('[data-v11w]'))) { it.rev.dow = +t.dataset.v11w; }
      else return;
      save(); draw(); render();
    });
  }

  if (KV.HAS) Otzaria.on('plugin.boot', function () { setTimeout(satFix, 3000); }); else setTimeout(satFix, 3000);
})();
