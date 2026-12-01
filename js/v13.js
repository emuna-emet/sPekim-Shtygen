/* הספקים 0.6.9 – משתמש חדש: בניית תוכנית שלב אחר שלב (קבוע ← מזדמן ← סיכום) */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var STEPS = [{ c: 'מוסר', w: 'לפני הלימוד', t: 'מוסר לפני הלימוד' }, { c: 'גמרא' }, { c: 'מוסר', w: 'אחרי הלימוד', t: 'מוסר אחרי הלימוד' },
    { c: 'הלכה' }, { c: 'פרשת השבוע' }, { c: 'תנ"ך' }, { c: 'משנה' }, { c: 'חסידות' }, { c: 'תהלים' }];
  var BOTH = 'לפני ואחרי';
  function W() { return su.wz; }
  function freshWz() { su.prOn = true; su.poOn = true; return { i: 0, m: 'k', asked: -1, adj: null, mc: null }; }

  /* ---------- כמה לימודים קבועים נבחרו ---------- */
  function fixedCount() {
    var n = 0;
    Object.keys(su.books).forEach(function (c) { if (c === 'תפילה') return; (su.books[c] || []).forEach(function (b) { if ((cfgOf(c, b).t || 'k') !== 'm') n++; }); });
    return n + su.personal.length + (su.lt && su.lt.on ? 1 : 0);
  }
  function whenOf(n) { var cf = cfgOf('מוסר', n); return cf.ex.when || 'לפני הלימוד'; }
  function inStep(n, w) { var a = su.books['מוסר'] || []; if (a.indexOf(n) < 0) return false; var x = whenOf(n); return x === w || x === BOTH; }

  /* ---------- גוף של קטגוריה – מהמסך הרגיל, כדי שהכל יעבוד אותו דבר ---------- */
  function catBody(c) {
    var o = su.open, keep = CATLIST.slice(), sOn = SEARCHABLE[c], single = SINGLE[c];
    su.open = c; CATLIST.length = 0; CATLIST.push(c);
    if (c !== 'תפילה') SEARCHABLE[c] = 1;   // בכל קטגוריה – ספר אחר מהספרייה
    if (single && (SPEC[c] || []).length > 1) delete SINGLE[c];   // נוסף ספר אחר – מציגים רשימה
    try { _sr(); } finally { CATLIST.length = 0; keep.forEach(function (x) { CATLIST.push(x); }); su.open = o; if (sOn) SEARCHABLE[c] = sOn; else delete SEARCHABLE[c]; if (single) SINGLE[c] = single; }
    var b = $('suIn').querySelector('.abody'); return b ? b.innerHTML : '';
  }

  /* ---------- שעון לבחירת דקות (בתוכניות "לפי זמן") ---------- */
  function clock(key, m) {
    var t = '', R = 60, cx = 75, cy = 75;
    for (var k = 1; k <= 12; k++) { var v = k * 5, a = k / 12 * 2 * Math.PI, x = cx + R * Math.sin(a), y = cy - R * Math.cos(a);
      t += '<g class="v13tk' + (v === +m ? ' on' : '') + '" data-v13min="' + esc(key) + '|' + v + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11"/><text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '">' + v + '</text></g>'; }
    var r = (+m % 60) / 60 * 2 * Math.PI, ex = cx + 40 * Math.sin(r), ey = cy - 40 * Math.cos(r);
    return '<div class="v13clk"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="72" class="v13face"/><line x1="75" y1="75" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" class="v13hand"/><circle cx="75" cy="75" r="4" class="v13dot"/>' + t + '</svg><span><b>' + m + ' דקות</b><br><span class="hint" style="margin:0">לחץ על מספר בשעון –<br>כמה זמן ללמוד כל יום</span></span></div>';
  }
  function decorateClocks(root) {
    root.querySelectorAll('input[data-mins]').forEach(function (inp) { var row = inp.closest('.orow'); if (!row || row.nextElementSibling && row.nextElementSibling.classList.contains('v13clk')) return; row.style.display = 'none'; row.insertAdjacentHTML('afterend', clock(inp.dataset.mins, inp.value)); });
  }

  /* ---------- הציור ---------- */
  function head(i, title, icon) {
    var bars = ''; for (var k = 0; k < STEPS.length; k++) bars += '<i class="' + (k < i || W().m !== 'k' ? 'd' : '') + '"></i>'; bars += '<i class="' + (W().m === 'm' ? 'c' : '') + '"></i>';
    return '<div class="v13top"><div class="v13prog">' + bars + '</div><button class="v13full" data-v13full="1">התוכנית המלאה<b>' + buildPlan().filter(kvNoPr).length + '</b></button></div>' +
      '<div class="v13stage">' + (W().m === 'm' ? 'שלב ב · לימוד מזדמן' : 'שלב א · לימוד קבוע' + (W().m === 'k' ? ' · ' + (i + 1) + ' מתוך ' + STEPS.length : '')) + '</div>' +
      '<div class="v13head">' + (icon || '') + '<h2>' + esc(title) + '</h2></div>';
  }
  function wzRender() {
    var w = W(), h = '';
    document.querySelectorAll('.step').forEach(function (e) { e.className = 'step' + (+e.dataset.s === 1 ? ' on' : ''); });
    $('suBack').style.visibility = w.m !== 'k' || w.i > 0 ? 'visible' : 'hidden';
    skipBtn().style.display = w.m === 'k' ? '' : 'none';
    if (w.m === 'k') {
      var S = STEPS[w.i];
      $('suSub').textContent = 'בוחרים מה ללמוד בקביעות – מסך אחרי מסך';
      if (S.pr) { h = head(w.i, S.t, icon('תפילה')) + catBody('תפילה'); $('suSub').textContent = 'בוחרים מה ללמוד בקביעות – מסך אחרי מסך'; }
      else {
        var body = catBody(S.c);
        h = head(w.i, S.t || lbl(S.c), icon(S.c)) + '<div class="v13body" data-v13c="' + esc(S.c) + '">' + body + '</div>';
        $('suSub').textContent = 'בוחרים מה ללמוד בקביעות – מסך אחרי מסך';
      }
      $('suNext').textContent = 'הבא';
    } else {
      $('suSub').textContent = 'לימוד לשעות הפנאי';
      h = head(STEPS.length, 'תרצה להוסיף עוד לימוד לשעות הפנאי?', '<span class="v13spark">✦</span>') + '<p class="hint" style="margin:-4px 0 12px">מזדמן – יופיע ברשימה בלי ציון, ותלמד בו כשיתפנה לך זמן.</p>';
      var cats = ['מוסר', 'גמרא', 'הלכה', 'פרשת השבוע', 'תנ"ך', 'משנה', 'חסידות', 'תהלים'];
      h += '<div class="v13cats">' + cats.map(function (c) {
        var n = (su.books[c] || []).filter(function (b) { return cfgOf(c, b).t === 'm'; }).length;
        return '<button class="v13catb' + (w.mc === c ? ' on' : '') + (n ? ' has' : '') + '" data-v13mc="' + esc(c) + '">' + icon(c) + '<b>' + lbl(c) + '</b>' + (n ? '<span class="v13n">' + n + '</span>' : '') + '</button>';
      }).join('') + '</div>';
      if (w.mc) {
        var c = w.mc, sel = su.books[c] || [], list = (SPEC[c] || []).filter(function (b) { return sel.indexOf(b.n) < 0 || (cfgOf(c, b.n).t === 'm'); });
        h += '<div class="v13mbox"><div class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg><input type="text" placeholder="ספר אחר מהספרייה..." data-srch="' + esc(c) + '" autocomplete="off"><div class="sres" data-sres="' + esc(c) + '"></div></div>' +
          '<div class="v13tiles">' + list.map(function (b) {
            var on = sel.indexOf(b.n) > -1, k = c + '|' + b.n;
            return '<div class="v13tile' + (on ? ' on' : '') + '" data-v13mz="' + esc(k) + '"><span class="v13tag">מזדמן</span>' + icon(c) + '<span class="tn">' + esc(b.n) + '</span>' + (on ? '<small>' + esc(cfgOf(c, b.n).plan) + '</small><button class="v13adj" data-v13adj="' + esc(k) + '">התאמה</button>' : '') + '</div>';
          }).join('') + '</div>';
        if (w.adj && w.adj.indexOf(c + '|') === 0 && sel.indexOf(w.adj.slice(c.length + 1)) > -1) { var b0 = specOf(c, w.adj.slice(c.length + 1)); if (b0) h += '<div class="v13adjbox"><b>התאמה – ' + esc(b0.n) + '</b>' + bookPanel(c, b0) + '</div>'; }
        h += '</div>';
      }
      $('suNext').textContent = 'לסיכום';
    }
    var subTxt = $('suSub').textContent;
    $('suIn').innerHTML = h;
    if (w.m === 'k') {
      var S2 = STEPS[w.i];
      if (S2.c === 'מוסר') {   // אותה רשימה מלאה לפני ואחרי – כל מסך מסמן רק את "שלו"
        $('suIn').querySelectorAll('input[data-bk][data-bc="מוסר"]').forEach(function (cb) { cb.checked = inStep(cb.dataset.bk, S2.w); var o = cb.closest('.bopt'); if (o) o.classList.toggle('on', cb.checked); if (!cb.checked) { var p = o && o.querySelector('.orow'); if (p && o.querySelector('.bsum')) { o.querySelectorAll('.bsum,.chev').forEach(function (x) { x.remove(); }); o.querySelectorAll('.orow,.hint').forEach(function (x) { x.remove(); }); } } });
        $('suIn').querySelectorAll('select[data-ex="when"]').forEach(function (s) { var r = s.closest('.orow'); if (r) r.remove(); });
      }
    }
    var bd = $('suIn').querySelector('.v13body'), sr = bd && bd.querySelector('.srch'); if (sr) { bd.insertBefore(sr, bd.firstChild); var si = sr.querySelector('input'); if (si) si.placeholder = 'ספר אחר מהספרייה...'; }
    decorateClocks($('suIn'));
    $('suCount').textContent = 'לימודים קבועים: ' + fixedCount();
  }

  var _sr = window.suRender;
  window.suRender = function () {
    if (su.step === 1 && su.wz === undefined) su.wz = items && items.length ? null : freshWz();
    if (su.step === 1 && su.wz) return wzRender();
    return _sr.apply(this, arguments);
  };

  /* ---------- כפתורים ---------- */
  function skipBtn() { var b = $('v13Skip'); if (!b) { b = document.createElement('button'); b.className = 'btn'; b.id = 'v13Skip'; b.textContent = 'דלג'; $('suNext').before(b); } if (!su.wz || su.step !== 1) b.style.display = 'none'; return b; }
  function ask(c, yes, no) {
    var o = $('v13Ask'); if (!o) { o = document.createElement('div'); o.className = 'ov'; o.id = 'v13Ask'; document.body.appendChild(o); }
    o.innerHTML = '<div class="modal v13askm"><div class="mb"><div class="v13q">?</div><h3>יש לך כבר ' + c + ' לימודים קבועים.<br>בטוח שאתה בנוי לעוד לימוד קבוע?</h3><p class="hint">"תפסת מרובה לא תפסת, תפסת מועט תפסת"</p><div class="v13row"><button class="btn pri" data-a="y">כן, ממשיכים</button><button class="btn" data-a="n">לא, מספיק לי</button></div></div></div>';
    o.classList.add('on');
    o.onclick = function (e) { var b = e.target.closest('[data-a]'); if (!b) return; o.classList.remove('on'); (b.dataset.a === 'y' ? yes : no)(); };
  }
  function next() {
    var w = W();
    if (w.m === 'k') {
      var c = fixedCount();
      // מ־5 לימודים קבועים – שואלים לפני כל לימוד קבוע נוסף
      if (c >= 5 && w.asked !== c && w.i < STEPS.length - 1) { w.asked = c; ask(c, function () { w.i++; suRender(); top(); }, function () { w.m = 'm'; suRender(); top(); }); return; }
      if (w.i < STEPS.length - 1) w.i++; else w.m = 'm';
    } else {
      if (!activeCats().length && !su.personal.length) { toast('בחר לפחות לימוד אחד'); return; }
      su.step = 2; skipBtn().style.display = 'none'; _sr(); top(); return;
    }
    suRender(); top();
  }
  function top() { var b = document.querySelector('#setup .su-body'); if (b) b.scrollTop = 0; }
  document.addEventListener('click', function (e) {
    if (!su.wz || su.step !== 1) {
      if (su.wz && su.step === 2 && e.target.closest && e.target.closest('#suBack')) { e.stopImmediatePropagation(); su.step = 1; suRender(); }   // חזרה מהסיכום – למדף המזדמן
      return;
    }
    var t = e.target, w = W();
    if (t.closest('#suNext')) { e.stopImmediatePropagation(); next(); return; }
    if (t.closest('#suBack')) { e.stopImmediatePropagation(); if (w.m === 'm') w.m = 'k'; else if (w.i > 0) w.i--; suRender(); top(); return; }
    if (t.closest('#v13Skip')) {
      var S = STEPS[w.i];
      if (S.pr) { su.prayOpts = []; su.lt.on = false; }
      else if (S.c === 'מוסר') (su.books['מוסר'] || []).slice().forEach(function (n) { setMus(n, S.w, false); });
      else su.books[S.c] = [];
      next(); return;
    }
    var m;
    if ((m = t.closest('[data-v13mc]'))) { w.mc = w.mc === m.dataset.v13mc ? null : m.dataset.v13mc; w.adj = null; suRender(); return; }
    var bt = w.m === 'k' && t.closest('#suIn .bopt > .bt');   // לחיצה בכל מקום בשורה מסמנת אותה
    if (bt && !t.closest('input, select, button, a')) { var cb = bt.querySelector('input[type=checkbox]'); if (cb) { e.stopImmediatePropagation(); e.preventDefault(); cb.checked = !cb.checked; cb.dispatchEvent(new Event('change', { bubbles: true })); return; } }
    if ((m = t.closest('[data-v13min]'))) { var dv = m.dataset.v13min, li = dv.lastIndexOf('|'); su.cfg[dv.slice(0, li)].mins = +dv.slice(li + 1); suRender(); return; }
    if (t.closest('[data-v13full]')) { full(); return; }
    if ((m = t.closest('[data-v13adj]'))) { e.stopPropagation(); w.adj = w.adj === m.dataset.v13adj ? null : m.dataset.v13adj; suRender(); return; }
    if ((m = t.closest('[data-v13mz]'))) {
      var k = m.dataset.v13mz, i = k.indexOf('|'), c = k.slice(0, i), n = k.slice(i + 1), arr = su.books[c] || (su.books[c] = []), j = arr.indexOf(n);
      if (j > -1) { arr.splice(j, 1); if (w.adj === k) w.adj = null; } else { arr.push(n); cfgOf(c, n).t = 'm'; }
      suRender(); return;
    }
  }, true);
  /* מוסר: אותו ספר יכול להיות לפני, אחרי, או גם וגם */
  function setMus(n, w, on) {
    var arr = su.books['מוסר'] || (su.books['מוסר'] = []), has = arr.indexOf(n) > -1, cf = cfgOf('מוסר', n), cur = has ? (cf.ex.when || 'לפני הלימוד') : null;
    var other = w === 'לפני הלימוד' ? 'אחרי הלימוד' : 'לפני הלימוד';
    if (on) { if (!has) { arr.push(n); cf.ex.when = w; } else if (cur === other) cf.ex.when = BOTH; su.bopen = 'מוסר|' + n; }
    else if (has) { if (cur === BOTH) cf.ex.when = other; else arr.splice(arr.indexOf(n), 1); }
  }
  document.addEventListener('change', function (e) {
    if (!su.wz || su.step !== 1) return;
    var t = e.target;
    if (t.id === 'v13po') { e.stopImmediatePropagation(); su.poOn = t.checked; suRender(); return; }
    var S = STEPS[W().i];
    if (W().m === 'k' && S.c === 'מוסר' && t.dataset && t.dataset.bk !== undefined && t.dataset.bc === 'מוסר') { e.stopImmediatePropagation(); setMus(t.dataset.bk, S.w, t.checked); suRender(); }
  }, true);
  var _add = window.addCustom;   // ספר אחר מהחיפוש – נכנס למסך שבו אתה נמצא (לפני / אחרי)
  window.addCustom = function (c, name, out) { _add.apply(this, arguments); if (su.wz && su.step === 1 && W().m === 'm') { cfgOf(c, name).t = 'm'; suRender(); } else if (su.wz && su.step === 1 && W().m === 'k' && c === 'מוסר') { var S = STEPS[W().i]; cfgOf('מוסר', name).ex.when = S.w; suRender(); } };
  /* פתיחת המסך: משתמש חדש – שלבים; משתמש פעיל – עריכת תוכנית */
  ['setupBtn', 'addBtn'].forEach(function (id) { var b = $(id); if (b) b.addEventListener('click', function () { su.wz = items && items.length ? null : freshWz(); }, true); });

  /* ---------- התוכנית המלאה ---------- */
  function full() {
    var o = $('v13Full'); if (!o) { o = document.createElement('div'); o.className = 'ov'; o.id = 'v13Full'; document.body.appendChild(o); o.onclick = function (e) { if (e.target === o || e.target.closest('[data-x]')) o.classList.remove('on'); }; }
    var L = buildPlan().filter(kvNoPr);
    o.innerHTML = '<div class="modal" style="width:min(420px,100%)"><div class="mh"><b>התוכנית המלאה</b><span class="sp"></span><button class="ib" data-x="1"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="mb">' +
      (L.length ? L.map(function (it) { var m = (it.t || 'k') === 'm'; return '<div class="v13li"><span><b>' + esc(it.title) + '</b><small> · ' + esc(it.sub || '') + '</small></span><span class="v13t' + (m ? ' m' : '') + '">' + (m ? 'מזדמן' : 'קבוע') + '</span></div>'; }).join('') : '<p class="hint">עוד לא נבחר כלום</p>') + '</div></div>';
    o.classList.add('on');
  }
})();
