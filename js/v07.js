/* הספקים 0.6.3 – מעבר בין ימים, ספר ומקום בכרטיס, מתג "מתעדכן לפי התאריך", לו"ז לפתקים, תהלים יומי ופרקי אבות */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fromIso(s) { return new Date(s + 'T12:00'); }
  function addD(s, n) { var d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); }
  function today() { return iso(new Date()); }

  /* ---------- תוכנית שמתעדכנת לפי התאריך ---------- */
  function dateBased(it) {
    var sp = window.planSpec ? planSpec(it) : null, plan = (it.cfg && it.cfg.plan) || '';
    return !!(sp && (sp.world || sp.weekly || sp.ybal));
  }
  window.kvDateBased = dateBased;
  window.kvByDate = function (it) { return dateBased(it) && it.byDate !== false; };
  /* סוף הקטע מ"סיימתי כאן": לפי החלוקה של התוכנית (פרק/סימן...) וכמות ליום */
  window.kvFinEnd = async function (it, b, s) {
    try {
      var sp = planSpec(it) || {}, u = await KV.units(b, sp.kind || 'auto'), per = sp.per || 1;
      if (sp.ybal && window.kvYbInfo) { var yi = await kvYbInfo(it); if (yi) per = Math.max(1, Math.round(yi.per)); }
      var k = u.findIndex(function (x) { return x.e >= s; }); if (k < 0) return s + 15;
      return u[Math.min(u.length - 1, k + per - 1)].e;
    } catch (e) { return s + 15; }
  };

  /* מתג בכרטיס הקניין – רק בתוכנית לפי תאריך */
  var itPlan = $('itPlan');
  if (itPlan) new MutationObserver(function () {
    var it = window.kvCardItem ? kvCardItem() : null; if (!it || $('v7ByDate') || !dateBased(it)) return;
    itPlan.insertAdjacentHTML('beforeend', '<div class="orow v7bd"><span class="ol">מתעדכן לפי התאריך</span><button class="sw' + (it.byDate !== false ? ' on' : '') + '" id="v7ByDate"></button>' +
      '<span class="hint" style="margin:0">כבוי – ממשיך מהמקום שסימנת "סיימתי כאן"</span></div>');
  }).observe(itPlan, { childList: true });
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#v7ByDate')) return;
    var it = kvCardItem(); if (!it) return; it.byDate = it.byDate === false ? true : false;
    $('v7ByDate').classList.toggle('on', it.byDate !== false); render(); toast(it.byDate !== false ? 'מתעדכן כל יום לפי התאריך' : 'ממשיך מהמקום שסימנת "סיימתי כאן"');
  });

  /* רמב"ם – בשורה רק "פרק ליום" (והשורה "היום: ...") */
  var _subText = window.subText;
  window.subText = function (c, n, cf) { if (n === 'רמב"ם' && cf && /אישי/.test(cf.plan || '')) return (cf.plan || '').replace(/\s*–\s*אישי/, ''); return _subText(c, n, cf); };
  function fixSubs() { items.forEach(function (it) { if (it.n === 'רמב"ם' && it.cfg) it.sub = subText(it.c, it.n, it.cfg); }); }

  /* ---------- מעבר בין ימים (כמו בלשקוד) ---------- */
  window.kvViewDs = null;
  var BACK = 30, hi = document.querySelector('.head-in'), ttl = hi && hi.firstElementChild;
  if (ttl) {
    var nav = document.createElement('div'); nav.id = 'kvDayNav'; nav.className = 'v7nav';
    ttl.parentNode.insertBefore(nav, ttl);
    nav.innerHTML = '<button class="ib v7arr" id="v7Prev" title="יום קודם"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>';
    nav.appendChild(ttl);
    nav.insertAdjacentHTML('beforeend', '<button class="ib v7arr" id="v7Next" title="יום הבא"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>');
  }
  function onToday() { var t = document.querySelector('.tab.on'); return t && t.dataset.v === 'today'; }
  function syncNav() {
    document.body.classList.toggle('v7tday', !!onToday());
    var ds = window.kvViewDs; $('v7Next').disabled = !ds; $('v7Prev').disabled = !!ds && ds <= addD(today(), -BACK);
    document.body.classList.toggle('v7pastday', !!ds);
    if (window.kvHeader) kvHeader();
  }
  function go(ds) {
    if (ds && ds >= today()) ds = null;
    window.kvViewDs = ds; syncNav(); render();
    if (ds) toast('יום ' + kvHebLabel(fromIso(ds)) + ' – אפשר לתקן סימון, להוסיף סיכום ולהחליף קבוע/מזדמן');
  }
  window.kvGoDay = go;
  $('v7Prev').onclick = function () { go(addD(window.kvViewDs || today(), -1)); };
  $('v7Next').onclick = function () { if (window.kvViewDs) go(addD(window.kvViewDs, 1)); };
  document.querySelector('.tabs').addEventListener('click', function () { setTimeout(function () { syncNav(); if (onToday() && window.kvViewDs) render(); }, 0); });   // היום שבחרת נשאר גם כשעוברים לשונית

  /* "פתח באוצריא" ביום קודם (0.6.7): תוכנית לפי תאריך – ההספק של אותו תאריך; אחרת – מה שנרשם שלמדת; אחרת – המקום שממנו ממשיכים */
  async function openPast(it, ds) {
    if (!KV.HAS) { toast('הפתיחה עובדת רק בתוך אוצריא'); return; }
    if (window.kvByDate && kvByDate(it)) { var p = await kvPortion(it, fromIso(ds)); if (p && !p.error && !p.soon && p.b) { kvOpenMarked(p.b, p.s, p.e); if (p.comms && p.comms.length) KV.applyComms(p.b, p.comms); return; } }
    var L = window.kvLogFor ? kvLogFor(ds, it.id) : null;
    if (L && L.b) { kvOpenMarked(L.b, L.s, L.e); return; }
    openReader(it);
  }
  function activeOn(it, ds) { if (window.kvActOn) return kvActOn(it, ds); var w = it.days || [1, 1, 1, 1, 1, 0, 0]; return !!w[fromIso(ds).getDay()]; }
  function drawDay() {
    var ds = window.kvViewDs, saved = items.map(function (it) { return it.st; });
    items.forEach(function (it) { it.st = kvGetMark(ds, it.id) || 0; });
    try { kvBaseRender(); } finally { items.forEach(function (it, k) { it.st = saved[k]; }); }
    $('list').insertAdjacentHTML('beforeend', '<i class="v7mark" hidden></i>');
  }
  function pastDecor() {
    var ds = window.kvViewDs; if (!ds) return;
    document.querySelectorAll('#list .item').forEach(function (row) {
      var it = items.find(function (x) { return x.id === row.dataset.id; }); if (!it) return;
      var c = row.querySelector('.ttl .cat.tk'); if (c) { var t = kvTypeOn(it, ds); c.className = 'cat tk ' + t; c.textContent = t === 'k' ? 'קבוע' : 'מזדמן'; c.title = 'לאותו יום בלבד – לחיצה מחליפה'; }
      row.classList.toggle('v7off', !activeOn(it, ds) || (it.created && it.created > ds));
    });
  }
  var _rnd = window.render;
  window.render = function () { if (window.kvViewDs) return drawDay(); return _rnd.apply(this, arguments); };
  new MutationObserver(function () {   // אחרי העיטור של next.js
    if (!window.kvViewDs) return;
    if (!$('list').querySelector('.v7mark')) { setTimeout(function () { if (window.kvViewDs) drawDay(); }, 0); return; }
    pastDecor();
  }).observe($('list'), { childList: true });
  document.addEventListener('click', function (e) {   // ביום שעבר – הלחיצות חלות על אותו יום
    var ds = window.kvViewDs; if (!ds || !e.target.closest) return;
    var row = e.target.closest('#list .item'); if (!row) return;
    var it = items.find(function (x) { return x.id === row.dataset.id; }); if (!it) return;
    if (e.target.closest('.box')) { e.stopPropagation(); e.preventDefault(); kvSetMark(ds, it.id, ((kvGetMark(ds, it.id) || 0) + 1) % 4); drawDay(); return; }
    if (e.target.closest('[data-tk]')) { e.stopPropagation(); e.preventDefault(); var t = kvTypeOn(it, ds) === 'k' ? 'm' : 'k'; kvSetTypeOn(ds, it.id, t); drawDay(); toast(it.title + ' – ' + kvHebLabel(fromIso(ds)) + ': ' + (t === 'k' ? 'קבוע' : 'מזדמן')); return; }
    if (e.target.closest('.sum')) { e.stopPropagation(); e.preventDefault(); window._sumDate = ds; openSummary(it); return; }
    if (e.target.closest('button.open')) { e.stopPropagation();   /* 0.9.6: רק הכפתור – שורה פתוחה (תפילה) גם היא בעלת class="open", והלחיצה על תוספת סגרה את התפילה */ e.preventDefault(); openPast(it, ds); return; }
    if (e.target.closest('.nxl')) { e.stopPropagation(); e.preventDefault(); return; }
  }, true);
  document.addEventListener('pointerdown', function (e) { if (window.kvViewDs && e.target.closest && e.target.closest('#list .grip')) { e.stopPropagation(); e.preventDefault(); } }, true);

  /* ---------- לו"ז: במקום הלשונית – נבנה ונשלח לפתקים ---------- */
  window.applySchedTab = function () { var t = $('schedTab'); if (t) t.style.display = 'none'; };
  function hm(m) { m = Math.round(m); var h = Math.floor(m / 60) % 24, x = m % 60; return (h < 10 ? '0' : '') + h + ':' + (x < 10 ? '0' : '') + x; }
  var SO = document.createElement('div'); SO.className = 'ov'; SO.id = 'v7SchedOv';
  SO.innerHTML = '<div class="modal" style="width:min(560px,100%)"><div class="mh"><b>בניית לו"ז</b><span class="sp"></span><button class="ib" data-close="v7SchedOv"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<div class="mb" id="v7SchedB"></div><div class="mf"><span class="sp"></span><button class="btn" data-close="v7SchedOv">ביטול</button><button class="btn pri" id="v7SchedGo">שלח לפתקים</button></div></div>';
  document.body.appendChild(SO);
  SO.addEventListener('click', function (e) { if (e.target === SO) SO.classList.remove('on'); });
  function drawSched() {
    var list = items.filter(function (it) { return !it.days || it.days[new Date().getDay()]; });
    $('v7SchedB').innerHTML = '<div class="hint" style="margin-bottom:8px">לא חובה למלא הכל. הלו"ז נשלח לפתקים – ושם עורכים אותו כרצונך</div>' +
      '<div class="orow"><span class="ol">מתחיל את היום</span><input type="time" id="v7SS" value="' + (sched.start || '08:00') + '"><span class="ol">מסיים</span><input type="time" id="v7SE" value="' + (sched.end || '') + '"></div>' +
      '<div class="v7slist">' + list.map(function (it) {
        var mz = (it.t || 'k') === 'm', on = !mz || (sched.extra || {})[it.id];
        return '<div class="orow v7srow"><label class="v7chk"><input type="checkbox" data-sin="' + esc(it.id) + '"' + (on ? ' checked' : '') + '> ' + esc(it.title) + (mz ? ' <span class="sub" style="margin:0">(מזדמן)</span>' : '') + '</label><span class="sp"></span>' +
          '<input type="number" min="1" value="' + estMin(it) + '" data-smin="' + esc(it.id) + '" style="width:64px"> <span class="sub" style="margin:0">דק\'</span></div>';
      }).join('') + '</div>' +
      '<div class="orow"><span class="ol">הפסקות</span><div style="flex:1">' + (sched.breaks || []).map(function (b, i) {
        return '<div class="orow" style="margin-top:4px"><input type="text" value="' + esc(b.n) + '" data-v7bn="' + i + '" style="min-width:120px"><input type="time" value="' + (b.t || '') + '" data-v7bt="' + i + '"><input type="number" min="1" value="' + (b.m || 15) + '" data-v7bm="' + i + '" style="width:60px"> <span class="sub" style="margin:0">דק\'</span><button class="linkbtn" data-v7brm="' + i + '">הסר</button></div>';
      }).join('') + '<button class="bchip" id="v7BAdd" style="margin-top:6px">+ הפסקה</button></div></div>';
  }
  SO.addEventListener('change', function (e) {
    var t = e.target, d;
    if (t.id === 'v7SS') sched.start = t.value; else if (t.id === 'v7SE') sched.end = t.value;
    else if ((d = t.dataset.sin)) { var it = items.find(function (x) { return x.id === d; }); sched.extra = sched.extra || {}; if ((it.t || 'k') === 'm') { if (t.checked) sched.extra[d] = 1; else delete sched.extra[d]; } else { sched.skip = sched.skip || {}; if (t.checked) delete sched.skip[d]; else sched.skip[d] = 1; } }
    else if ((d = t.dataset.smin)) sched.dur[d] = Math.max(1, +t.value || 1);
    else if (t.dataset.v7bn) sched.breaks[+t.dataset.v7bn].n = t.value; else if (t.dataset.v7bt) sched.breaks[+t.dataset.v7bt].t = t.value; else if (t.dataset.v7bm) sched.breaks[+t.dataset.v7bm].m = +t.value || 15;
    kvSave && kvSave();
  });
  SO.addEventListener('click', function (e) {
    var t = e.target;
    if (t.id === 'v7BAdd') { sched.breaks.push({ n: 'הפסקה', t: '', m: 15 }); drawSched(); return; }
    if (t.dataset && t.dataset.v7brm) { sched.breaks.splice(+t.dataset.v7brm, 1); drawSched(); }
  });
  $('v7SchedGo').onclick = function () {
    var skip = sched.skip || {}, keep = items; items = items.filter(function (it) { return !skip[it.id]; });
    var r; try { r = buildSchedule(); } finally { items = keep; }
    var lines = r.slots.map(function (sl) {
      var tm = hm(sl.s) + '–' + hm(sl.e);
      if (sl.type === 'item') return tm + '  ' + sl.it.title;
      if (sl.type === 'break') return tm + '  ' + sl.n;
      return tm + '  ' + (sl.last ? 'זמן פנוי / חזרה' : 'זמן פנוי');
    });
    var html = lines.map(function (l) { var m = /^(\S+)\s+(.*)$/.exec(l); return '<div>' + (m ? '<b dir="ltr">' + esc(m[1]) + '</b> ' + esc(m[2]) : esc(l)) + '</div>'; }).join('') + (r.over ? '<div><b>הלו"ז ארוך ב-' + r.over + ' דקות מהזמן שהגדרת</b></div>' : '');
    kvAddNote({ id: 'sched-note', kind: 'sched', t: 'הלו"ז שלי', b: lines.join('\n'), h: html, a: [], ts: Date.now() });
    SO.classList.remove('on'); kvSave && kvSave(); toast('הלו"ז נשלח לפתקים – שם אפשר לערוך אותו');
  };
  var smb = $('nxSetOv') && $('nxSetOv').querySelector('.mb');
  if (smb) {
    smb.insertAdjacentHTML('beforeend', '<div class="nx-row"><div><b>בניית לו"ז</b><div class="hint">לו"ז לפי הלימודים שלך – נשלח לפתקים</div></div><span class="sp"></span><button class="btn" id="v7SchedBtn">בנה לו"ז</button></div>');
    $('v7SchedBtn').onclick = function () { $('nxSetOv').classList.remove('on'); drawSched(); SO.classList.add('on'); };
  }

  /* ---------- תוספות לתפילה: תהלים יומי, פרקי אבות (רק בעונה) ---------- */
  var TH = 'תהלים יומי', AV = 'פרקי אבות';
  async function luachOn(v, ds) {
    var L = window.SPK_LUACH;
    return L ? L.at(v, ds) : null;
  }
  function avotDate() { var d = new Date(), k = (6 - d.getDay() + 7) % 7; return addD(today(), k); }
  function avotWeek() { return luachOn('avot', avotDate()); }   // השבת הקרובה
  async function chapters(bookNames, from, to, title) {
    var b = null; for (var i = 0; i < bookNames.length && !b; i++) b = await KV.findBook(bookNames[i]);
    if (!b) return '<div class="sub">לא נמצא באוצריא</div>';
    var u = await KV.units(b.bookId, 'ch'), out = [];
    for (var c = from; c <= to; c++) {
      var want = 'פרק ' + KV.numToHeb(c), x = u.find(function (z) { return KV.norm(z.t).replace(/[״"׳']/g, '') === want; }); if (!x) continue;
      var L = await KV.lineTexts(b.bookId, x.s, x.e);
      out.push((to > from ? '<div class="psub">' + title(c) + '</div>' : '') + L.map(function (l) { return '<p class="pline">' + l + '</p>'; }).join(''));
    }
    return out.join('') || '<div class="sub">לא הצלחתי לטעון את הטקסט</div>';
  }
  var dynCache = {};
  window.kvOptDyn = {};
  kvOptDyn[TH] = async function () {
    var x; try { x = await luachOn('psalms', today()); } catch (e) { return '<div class="sub">לא הצלחתי לטעון את הלוח – נסה שוב</div>'; } if (!x) return '<div class="sub">אין היום</div>';
    var key = TH + today(); if (dynCache[key]) return dynCache[key];
    var c = x[2].c, h = '<div class="sub" style="margin-bottom:6px">' + esc(x[0]) + '</div>' + await chapters(['תהלים', 'תהילים'], c[0], c[1], function (n) { return 'מזמור ' + KV.numToHeb(n); });
    return (dynCache[key] = h);
  };
  kvOptDyn[AV] = async function () {
    var x; try { x = await avotWeek(); } catch (e) { return '<div class="sub">לא הצלחתי לטעון את הלוח – נסה שוב</div>'; } if (!x) return '<div class="sub">פרקי אבות נקראים בשבתות הקיץ – מפסח עד ראש השנה</div>';
    var key = AV + x[0]; if (dynCache[key]) return dynCache[key];
    var c = x[2].c, h = '<div class="sub" style="margin-bottom:6px">' + esc(x[0]) + ' – לשבת הקרובה</div>' + await chapters(['משנה אבות', 'פרקי אבות'], c[0], c[c.length - 1], function (n) { return 'פרק ' + KV.numToHeb(n); });
    return (dynCache[key] = h);
  };
  function prayOpts() {   // פרקי אבות מופיע לבחירה רק בעונה
    if (!window.PRAYER_OPT) return;
    var ti = PRAYER_OPT.indexOf('תיקון הכללי');
    if (PRAYER_OPT.indexOf(TH) < 0) PRAYER_OPT.splice(ti + 1, 0, TH);
    var ai = PRAYER_OPT.indexOf(AV), season = !!(window.SPK_LUACH && SPK_LUACH.hasDay('avot', avotDate()));
    if (season && ai < 0) PRAYER_OPT.splice(PRAYER_OPT.indexOf(TH) + 1, 0, AV); else if (!season && ai > -1) PRAYER_OPT.splice(ai, 1);
  }

  /* ---------- טעינה ---------- */
  window.KV_ASH = 'שזה נוצר בכוונה בכדי שנדע גם להגיד לעצמנו כל הכבוד לאחר שזכינו לעשות דבר שבקדושה, שתדע שזה לא מובן מאליו\n' +
    'וכמו שלא היית רוצה שלאחר שעשית משימה בהצלחה, שיגידו לך ישר עכשיו תעשה כך וכך.. שקודם כל יעריכו את מה שביצעת ויגידו לך כל הכבוד\n' +
    'כך הנפש רוצה שתדע לעצור, ולהגיד לעצמך אשרייך כל הכבוד שעשית נחת רוח לה\' יתברך.\n' +
    'ואני רואה זאת כהספק בפני עצמו.';
  async function boot7() {
    prayOpts(); fixSubs(); sched.enabled = false; applySchedTab(); syncNav();
    if (window.kvRemoveNotes) kvRemoveNotes('rev');   // פתק החזרות היומי הוחלף בחזרות השבוע בשישי
    if (window.kvUpdateNote) kvUpdateNote('ash-note', { b: window.KV_ASH });
    if (KV.HAS) { KV.sset('seen', null); }
    render();
    if (window.kvWeekly) kvWeekly();
  }
  var weeklyTimer = null;
  function scheduleWeekly() {
    clearTimeout(weeklyTimer); weeklyTimer = null;
    if (!document.hidden) weeklyTimer = setTimeout(function () { if (window.kvWeekly) kvWeekly(); scheduleWeekly(); }, 10 * 60000);
  }
  document.addEventListener('visibilitychange', scheduleWeekly);
  addEventListener('pagehide', function () { clearTimeout(weeklyTimer); weeklyTimer = null; });
  window.kvV7Boot = Promise.all([window.kvHomeBoot, window.kvV4Boot]).then(function () { return boot7(); }).then(scheduleWeekly);
  window.kvV7Boot.catch(function () {});
  if (KV.HAS) {
    Otzaria.on('plugin.resumed', function () { if (window.kvViewDs && (window.kvViewDs >= today() || window.kvViewDs === window._kvFrozen)) window.kvViewDs = null; window._kvFrozen = null; prayOpts(); syncNav(); setTimeout(function () { render(); if (window.kvWeekly) kvWeekly(); }, 1500); });
  }

  /* 1.0.1: "היום של אתמול" שנשאר אחרי חצות (0.9.1) – רק להמשך הישיבה. התוסף נשאר פתוח כל הלילה ואין "חזרה לתוסף":
     אחרי 20 דקות בלי פעילות – הלחיצה הראשונה עוברת להיום (ולא מסמנת כלום), ואחרי שעה בלי פעילות – עובר לבד */
  var lastAct = Date.now(), IDLE = 20 * 60000;
  function unfreeze(say) {
    if (!window._kvFrozen || window.kvViewDs !== window._kvFrozen) { window._kvFrozen = null; return false; }
    window.kvViewDs = null; window._kvFrozen = null; syncNav(); render();
    if (say) toast('יום חדש – עברנו להיום');
    return true;
  }
  ['pointerdown', 'keydown'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var gap = Date.now() - lastAct; lastAct = Date.now();
      if (window._kvFrozen && gap > IDLE && unfreeze(true)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  });
  addEventListener('focus', function () { if (window._kvFrozen && Date.now() - lastAct > IDLE) unfreeze(true); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && window._kvFrozen && Date.now() - lastAct > IDLE) unfreeze(true); });
  setInterval(function () { if (window._kvFrozen && Date.now() - lastAct > 3 * IDLE) unfreeze(false); }, 5 * 60000);
})();
