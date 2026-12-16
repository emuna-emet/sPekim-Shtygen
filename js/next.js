/* הספקים – תוספות לגרסה הבאה (נטען אחרי engine.js) */
(function () {
  'use strict';
  var DOWS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];
  var X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var nx = { learnHere: false, pray: { font: '', size: 0, lh: 1.75, auto: true }, k: { sedarim: [['08:30', '13:00'], ['16:00', '19:00']], days: [1, 1, 1, 1, 1, 0, 0], goal: null, timerCounts: false, remind: 5, sessions: {}, inAt: null, firstDay: null, asked: false }, timerMin: 30 };
  var nxDefaults = JSON.parse(JSON.stringify(nx)), nxSaved = JSON.parse(JSON.stringify(nx)), nxWrites = Promise.resolve();
  function copyValue(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function nxChanges(before, after, path, out) {
    if (JSON.stringify(before) === JSON.stringify(after)) return;
    if (before && after && !Array.isArray(before) && !Array.isArray(after) && typeof before === 'object' && typeof after === 'object') {
      Array.from(new Set(Object.keys(before).concat(Object.keys(after)))).forEach(function (k) { nxChanges(before[k], after[k], path.concat(k), out); });
    } else out.push({ path: path, value: copyValue(after) });
  }
  function saveNx() {
    var desired = copyValue(nx);
    var operation = nxWrites.then(async function () {
      var changes = []; nxChanges(nxSaved, desired, [], changes);
      if (!changes.length) return true;
      try {
        await SPK.updateNx(function (fresh) {
          changes.forEach(function (change) {
            var target = fresh, path = change.path;
            for (var i = 0; i < path.length - 1; i++) target = target[path[i]] = target[path[i]] || {};
            if (change.value === undefined) delete target[path[path.length - 1]]; else target[path[path.length - 1]] = copyValue(change.value);
          });
        });
        nxSaved = desired; return true;
      } catch (e) { toast('שמירת ההגדרות נכשלה – נסה שוב'); return false; }
    });
    nxWrites = operation; return operation;
  }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addD(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  var fDay = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' }), fMon = new Intl.DateTimeFormat('he-u-ca-hebrew', { month: 'long' }), fYear = new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric' });
  function gem(n) { var h = KV.numToHeb(n); return h.length > 1 ? h.slice(0, -1) + '"' + h.slice(-1) : h + "'"; }
  function hDay(d) { return +fDay.format(d); }
  function hMon(d) { return fMon.format(d); }
  function mins(t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; }
  function tt(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function hm(m) { m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }
  function hmw(m) { m = Math.round(m); var h = Math.floor(m / 60), n = m % 60; return h + ' שעות' + (n ? ' ו־' + n + ' דק\'' : ''); }
  function cls(p) { return p == null ? 'pn' : p >= 90 ? 'pg' : p >= 50 ? 'po' : 'pr'; }
  function nowMin() { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function normT(v) { v = String(v).replace(/[^\d:]/g, ''); if (v.indexOf(':') < 0) v = v.length <= 2 ? v + ':00' : v.slice(0, -2) + ':' + v.slice(-2); var a = v.split(':'); return tt(Math.min(23, +a[0] || 0) * 60 + Math.min(59, +a[1] || 0)); }
  function modal(id, title, body, foot, w) {
    var o = document.createElement('div'); o.className = 'ov'; o.id = id;
    o.innerHTML = '<div class="modal"' + (w ? ' style="width:min(' + w + 'px,100%)"' : '') + '><div class="mh"><b>' + title + '</b><span class="sp"></span><button class="ib" data-close="' + id + '">' + X + '</button></div><div class="mb">' + body + '</div>' + (foot ? '<div class="mf">' + foot + '</div>' : '') + '</div>';
    document.body.appendChild(o); return o;
  }
  function open(id) { $(id).classList.add('on'); }
  function close(id) { $(id).classList.remove('on'); }

  /* ---------- קטגוריה חדשה: תהלים (לפני המוסר) ---------- */
  CATLIST.splice(CATLIST.indexOf('מוסר'), 0, 'תהלים');
  CATDESC['תהלים'] = 'לפי מספר פרקים ביום, או לפי זמן';
  ICONS['תהלים'] = '<path d="M12.6 2.6c1.9 1.4 1.7 4.2-.6 6.3-3 2.8-5 4.4-4.5 7.2.4 2.3 3.1 3.4 5.4 2.6 2.1-.8 2.7-3.2 1.5-4.6-1.3-1.5-3.8-1.1-4.2.9-.2 1.1.4 1.9 1.3 2.1"/><path d="M12.6 2.6c-1.3 1-1.7 3-1.3 4.9l2.5 12.6c.3 1.7-.8 2.8-2.1 2.7-1.2-.1-1.7-1.1-1.2-1.9"/>';
  SINGLE['תהלים'] = 1;
  SPEC['תהלים'] = [{ n: 'תהלים', p: ['פרקים ליום', TIME], x: [{ t: 'num', k: 'perday', l: 'פרקים ליום', show: ['פרקים'] }] }];
  SPEC['תהלים'].push({ n: 'ליקוטי תפילות', p: ['תפילה ליום', TIME] });   /* הוצע בקטגוריית תהלים */
  var _planSpec = window.planSpec;
  function noSum(it) { return it.prayer || it.id === 'po' || it.id === 'lt' || it.c === 'תהלים' || (it.personal && !it.sum) || it.sum === false; }

  /* ---------- כותרת: גלגל הגדרות ---------- */
  var gear = document.createElement('button'); gear.className = 'ib'; gear.id = 'nxGear'; gear.title = 'הגדרות';
  gear.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10.3 3.6a1.8 1.8 0 0 1 3.4 0l.3.9a1.8 1.8 0 0 0 2.4 1l.9-.4a1.8 1.8 0 0 1 2.4 2.4l-.4.9a1.8 1.8 0 0 0 1 2.4l.9.3a1.8 1.8 0 0 1 0 3.4l-.9.3a1.8 1.8 0 0 0-1 2.4l.4.9a1.8 1.8 0 0 1-2.4 2.4l-.9-.4a1.8 1.8 0 0 0-2.4 1l-.3.9a1.8 1.8 0 0 1-3.4 0l-.3-.9a1.8 1.8 0 0 0-2.4-1l-.9.4a1.8 1.8 0 0 1-2.4-2.4l.4-.9a1.8 1.8 0 0 0-1-2.4l-.9-.3a1.8 1.8 0 0 1 0-3.4l.9-.3a1.8 1.8 0 0 0 1-2.4l-.4-.9a1.8 1.8 0 0 1 2.4-2.4l.9.4a1.8 1.8 0 0 0 2.4-1z"/><circle cx="12" cy="12" r="3"/></svg>';
  $('infoBtn').parentNode.insertBefore(gear, $('infoBtn'));
  modal('nxSetOv', 'הגדרות',
    '<div class="nx-row"><div><b>ללמוד כאן</b><div class="hint">כפתור המאפשר לך לקרוא את הספר כאן</div></div><span class="sp"></span><button class="sw" id="nxLearnSw"></button></div>' +
    '<div class="nx-row"><b>תצוגת התפילה</b><span class="sp"></span><button class="btn" id="nxPdBtn">גופן וגודל</button></div>' +
    '<div class="nx-row"><b>שעות כולל</b><span class="sp"></span><button class="btn" id="nxKBtn">הגדרות שעות כולל</button></div>' +
    '<div class="nx-row"><div><b>תזכורת תפילה בכניסה וביציאה מהכולל</b><div class="hint">"אל תשכח תפילה לפני / אחרי הלימוד"</div></div><span class="sp"></span><button class="sw" id="nxPraySw"></button></div>' +
    '<div class="nx-row"><div><b>משוב למפתח</b><div class="hint">נפתח מייל מוכן למפתח התוסף</div></div><span class="sp"></span><button class="btn" data-feedback="bug" data-from="הגדרות">דווח על בעיה</button><button class="btn" data-feedback="opinion" data-from="הגדרות">תן חוות דעת</button></div>', '', 480);
  gear.onclick = function () { $('nxLearnSw').classList.toggle('on', nx.learnHere); $('nxPraySw').classList.toggle('on', nx.prayRemind !== false); open('nxSetOv'); };
  $('nxPraySw').onclick = function () { nx.prayRemind = nx.prayRemind === false; this.classList.toggle('on', nx.prayRemind !== false); saveNx(); };
  $('nxLearnSw').onclick = function () { nx.learnHere = !nx.learnHere; this.classList.toggle('on', nx.learnHere); saveNx(); window.kvListRevision = (window.kvListRevision || 0) + 1; render(); };

  /* ---------- לשוניות: לוח חודשי ראשון, "סיכומים" ---------- */
  var tabs = document.querySelector('.tabs'), calTab = document.querySelector('.tab[data-v=cal]');
  calTab.textContent = 'סיכומים';
  var bt = document.createElement('button'); bt.className = 'tab'; bt.dataset.v = 'board'; bt.textContent = 'לוח חודשי';
  tabs.insertBefore(bt, tabs.firstChild);
  var sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-board';
  sec.innerHTML = '<div id="nxMus"></div><div class="nx-kbox"><button class="nx-kbtn in" id="nxKB" title="כניסה לכולל"><svg viewBox="0 0 24 24"><path d="M12 3v8"/><path d="M6.6 6.6a7.5 7.5 0 1 0 10.8 0"/></svg></button><div class="kt"><b id="nxKBT"></b><span id="nxKBS"></span></div></div><div class="nx-bar"><div class="seg"><button class="on" data-bv="m">חודש</button><button data-bv="w">שבוע</button></div><span class="t" id="nxTitle"></span><button class="btn" id="nxRepBtn">דו"ח חודשי</button></div><div class="nx-stats" id="nxStats"></div><div id="nxCal"></div><div class="nx-det" id="nxDet"></div>';
  document.querySelector('.wrap').insertBefore(sec, document.querySelector('.wrap').firstChild);
  bt.onclick = function () {
    document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', x === bt); });
    document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('on', v.id === 'v-board'); });
    renderBoard();
  };
  // לשונית הסיכומים – רק סיכומים
  ['.calhead', '#cal', '#monthSum'].forEach(function (s) { var e = document.querySelector('#v-cal ' + s); if (e) e.style.display = 'none'; });
  document.querySelectorAll('#v-cal h3.sec').forEach(function (h, i) { if (i > 0) h.style.display = 'none'; });

  /* ---------- רשימה: קבוע/מזדמן, בלי סיכום בתפילה ובתהלים, ללמוד כאן ---------- */
  var _render2 = window.render;
  window.render = function () { _render2(); };
  /* העיטור רץ אחרי כל ציור של הרשימה – גם כשהמנוע מצייר אותה בעצמו (רענון תוויות, חזרה לתוסף) */
  new MutationObserver(function () { decorate(); }).observe($('list'), { childList: true });
  function decorate() {
    document.querySelectorAll('#list .item:not([data-nx])').forEach(function (row) {
      row.dataset.nx = '1';
      var it = items.find(function (x) { return x.id === row.dataset.id; }); if (!it) return;
      var t = it.t || 'k', c = row.querySelector('.ttl .cat');
      if (c) { c.className = 'cat tk ' + t; c.textContent = t === 'k' ? 'קבוע' : 'מזדמן'; c.dataset.tk = '1'; c.title = (t === 'k' ? 'קבוע – יום שלא סומן ייחשב בסוף היום "לא בוצע"' : 'מזדמן – יום שלא סומן לא נספר באחוזים') + '. מחליפים בכרטיס הקניין.'; }
      if (noSum(it)) { var s = row.querySelector('.btn.sum'); if (s) s.remove(); }
      var acts = row.querySelector('.acts');
      if (it.pbook && acts && !acts.querySelector('.open')) acts.insertAdjacentHTML('beforeend', '<button class="btn pri open">פתח באוצריא</button>');
      if (nx.learnHere && acts && acts.querySelector('.open') && !it.outside) acts.insertAdjacentHTML('afterbegin', '<button class="btn nxl">ללמוד כאן</button>');
      if (it.fin && !(window.kvByDate && kvByDate(it))) { var td = row.querySelector('.sub.today'); if (td) td.textContent = it._finLabel ? 'היום: ' + it._finLabel : 'ממשיך מהמקום שסימנת "סיימתי כאן"'; }
    });
    sumMark();
  }
  /* 1.1.3: כבר כתבת סיכום ליום שמוצג – הכפתור "סיכום ✓" ירוק ולא מהבהב */
  function sumMark() {
    var ds = window.kvViewDs || iso(new Date());
    document.querySelectorAll('#list .item .btn.sum').forEach(function (b) {
      var row = b.closest('.item'), has = !!(row && window.summaries && (summaries[row.dataset.id] || []).some(function (x) { return x.date === ds && x.t; }));
      b.classList.toggle('done', has); b.textContent = has ? 'סיכום ✓' : 'סיכום'; b.title = has ? 'כבר כתבת סיכום ליום הזה – אפשר להוסיף עוד' : '';
    });
  }
  window.kvSumMark = sumMark;
  /* 1.1.3: קבוע / מזדמן – מחליפים רק בכרטיס הקניין; בשורה ברשימה זו רק תווית. ביום שעבר – השינוי לאותו יום בלבד (כמו קודם) */
  if ($('itPlan')) new MutationObserver(function () {
    var it = window.kvCardItem ? kvCardItem() : null; if (!it || $('nxTyp') || it.prayer || it.id === 'po' || it.id === 'pr') return;
    var ds = window.kvViewDs, t = ds && window.kvTypeOn ? kvTypeOn(it, ds) : (it.t || 'k');
    $('itPlan').insertAdjacentHTML('beforeend', '<div class="orow" id="nxTyp"><span class="ol">סוג הקניין</span><button class="bchip' + (t === 'k' ? ' on' : '') + '" data-nxt="k">קבוע</button><button class="bchip' + (t === 'm' ? ' on' : '') + '" data-nxt="m">מזדמן</button>' +
      '<span class="hint" style="margin:0">' + (ds ? 'לאותו יום בלבד' : (t === 'k' ? 'יום שלא סומן ייחשב בסוף היום "לא בוצע"' : 'יום שלא סומן לא נספר באחוזים')) + '</span></div>');
  }).observe($('itPlan'), { childList: true });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#nxTyp [data-nxt]'); if (!b) return;
    var it = window.kvCardItem ? kvCardItem() : null; if (!it) return;
    var t = b.dataset.nxt, ds = window.kvViewDs;
    if (ds && window.kvSetTypeOn) kvSetTypeOn(ds, it.id, t);
    else { it.t = t; if (window.kvSortKM) kvSortKM(it); }
    var row = $('nxTyp'); row.querySelectorAll('[data-nxt]').forEach(function (x) { x.classList.toggle('on', x === b); });
    if (!ds) row.querySelector('.hint').textContent = t === 'k' ? 'יום שלא סומן ייחשב בסוף היום "לא בוצע"' : 'יום שלא סומן לא נספר באחוזים';
    render(); toast(it.title + (ds ? ' – ' + kvHebLabel(new Date(ds + 'T12:00')) : '') + ': ' + (t === 'k' ? 'קבוע' : 'מזדמן'));
  });
  if ($('sumOv')) new MutationObserver(function () { if (!$('sumOv').classList.contains('on')) sumMark(); }).observe($('sumOv'), { attributes: true, attributeFilter: ['class'] });
  $('list').addEventListener('click', function (e) {
    var row = e.target.closest('.item'); if (!row) return;
    var it = items.find(function (x) { return x.id === row.dataset.id; });
    if (e.target.closest('.nxl')) { e.stopPropagation(); openLearn(it); }
  }, true);

  /* אחוזים: במזדמן – יום שלא סומן לא נספר */
  var _calcPct = window.calcPct;
  window.calcPct = function (id) {
    var it = items.find(function (x) { return x.id === id; });
    if (!it || (it.t || 'k') !== 'm') return _calcPct(id);
    var H = window._nxHist || {}, done = 0, cnt = 0;
    var td = iso(new Date()), inP = {};   // 0.6.8: רק ימי התקופה הנוכחית (חודש / 30 יום / שבוע), כמו בקבוע
    (window.kvPeriodDays ? kvPeriodDays() : []).forEach(function (d) { if (d < td && (!it.created || d >= it.created)) inP[d] = 1; });
    Object.keys(H).forEach(function (d) { var s = H[d][id]; if (s && inP[d]) { cnt++; done += s === 1 ? 1 : s === 2 ? .5 : 0; } });
    var tov = (window.kvOpts && kvOpts().tov) || {};   // ימים שהוגדרו "קבוע" במעבר בין ימים – נספרים גם בלי סימון
    Object.keys(tov).forEach(function (d) { if (inP[d] && tov[d][id] === 'k' && !(H[d] || {})[id]) cnt++; });
    if (it.st) { cnt++; done += it.st === 1 ? 1 : it.st === 2 ? .5 : 0; }
    return cnt ? Math.round(done / cnt * 100) : 100;
  };

  /* פתיחה באוצריא: בלי מרקר; ממשיך מ"סיימתי כאן" */
  var _openReader = window.openReader;
  window.openReader = async function (it) {
    if (it.fin && !(window.kvByDate && kvByDate(it))) {   // "סיימתי כאן" קובע את ההמשך – חוץ מתוכנית שמתעדכנת לפי התאריך
      var fs = it.fin.i + 1, fb = it.fin.b; await KV.openAt(fb, fs);
      if (window.kvHL && kvHL()) setTimeout(async function () { try { var e = await kvFinEnd(it, fb, fs); await KV.highlightRange(fb, fs, e); } catch (x) {} }, 600);
      return;
    }
    if (it.pbook) { var b = await KV.findBook(it.pbook); if (b) KV.openAt(b.bookId, 0); else toast('לא נמצא באוצריא: ' + it.pbook); return; }
    return _openReader(it);
  };

  /* ---------- ללמוד כאן – כמו "ללמוד כאן" של לשקוד ---------- */
  var L = document.createElement('div'); L.className = 'nx-learn'; L.id = 'nxLearn';
  L.innerHTML = '<div class="f-head"><div class="f-head-row"><button class="f-back" id="nxLBack">‹ לכל הלימוד</button><div class="f-size"><button class="f-size-btn" data-z="-1" title="הקטנת הטקסט">A−</button><button class="f-size-btn" data-z="1" title="הגדלת הטקסט">A+</button></div></div>' +
    '<div class="f-title"><span class="f-fam" id="nxLF"></span><span class="f-label" id="nxLT"></span></div><div class="f-date" id="nxLD"></div><div class="f-chips" id="nxLC"></div><div class="f-picker" id="nxLP" hidden></div></div>' +
    '<div class="f-body" id="nxLB"></div>' +
    '<div class="f-bar"><button class="f-primary" id="nxLDone"></button><button class="btn btn-tonal" id="nxLOpen">פתח באוצריא</button></div>';
  document.body.appendChild(L);
  var lIt = null, lP = null, lSel = null, lNext = 0, lComms = {}, lScale = 1;
  function lApplyScale() { L.style.setProperty('--focus-scale', lScale); }
  function hebFull(d) { var wd = new Intl.DateTimeFormat('he', { weekday: 'long' }).format(d), y = +fYear.format(d).replace(/\D/g, '') % 1000;
    return wd + ', ' + gem(hDay(d)).replace('"', '״') + ' ב' + hMon(d) + ' ' + gem(y).replace('"', '״'); }
  var learnGeneration = 0, learnLoading = null, readerJobs = [], readerActive = 0;
  var READER_QUEUE_LIMIT = 64, nearRows = new Set(), deferredRows = new Set(), commentFrame = 0, visibilityFrame = 0, commentVersion = 0;
  var textCache = KV.cache(256, 1024 * 1024), linksCache = KV.cache(256, 1024 * 1024), commentCache = KV.cache(256, 2 * 1024 * 1024);
  function learnCurrent(g) { return g === learnGeneration && L.classList.contains('on'); }
  function commentCancelled() { var e = new Error('Comment request cancelled'); e.code = 'error.cancelled'; return e; }
  function commentCurrent(g, row, commentator) {
    return learnCurrent(g) && !document.hidden && row.isConnected && row._kvNear && !!lComms[commentator];
  }
  function readerWork(g, work, current) {
    return new Promise(function (resolve, reject) {
      if (readerJobs.length >= READER_QUEUE_LIMIT) { reject(commentCancelled()); return; }
      readerJobs.push({ g: g, work: work, current: current, resolve: resolve, reject: reject }); pumpReader();
    });
  }
  function pruneReaderJobs() {
    readerJobs = readerJobs.filter(function (job) {
      if (learnCurrent(job.g) && job.current()) return true;
      job.reject(commentCancelled()); return false;
    });
  }
  function pumpReader() {
    while (readerActive < 4 && readerJobs.length) {
      var job = readerJobs.shift();
      if (!learnCurrent(job.g) || !job.current()) { job.reject(commentCancelled()); continue; }
      readerActive++;
      (function (j) { Promise.resolve().then(j.work).then(j.resolve, j.reject).finally(function () { readerActive--; pumpReader(); scheduleComms(); }); })(job);
    }
  }
  function scheduleComms() {
    if (commentFrame || document.hidden || !L.classList.contains('on') || !deferredRows.size) return;
    commentFrame = requestAnimationFrame(function () {
      commentFrame = 0;
      var rows = Array.from(deferredRows); deferredRows.clear();
      rows.forEach(function (row) { if (row.isConnected && row._kvNear) fillComms(row); });
    });
  }
  function setNear(row, near) {
    var wasNear = row._kvNear; row._kvNear = near;
    if (near) { nearRows.add(row); if (!wasNear) row._kvCommFailed = Object.create(null); deferredRows.add(row); }
    else { nearRows.delete(row); deferredRows.delete(row); }
  }
  var commentObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (learnCurrent(entry.target._kvGeneration) && entry.target.isConnected) setNear(entry.target, entry.isIntersecting);
    });
    pruneReaderJobs(); scheduleComms();
  }, { root: $('nxLB'), rootMargin: '300px 0px' }) : null;
  function scanNearRows() {
    if (commentObserver || visibilityFrame || !L.classList.contains('on') || document.hidden) return;
    visibilityFrame = requestAnimationFrame(function () {
      visibilityFrame = 0;
      var bounds = $('nxLB').getBoundingClientRect(), rows = Array.from(document.querySelectorAll('#nxLLines .f-line'));
      // Finish geometry reads before adding any commentator DOM.
      var near = rows.map(function (row) { var r = row.getBoundingClientRect(); return r.bottom >= bounds.top - 300 && r.top <= bounds.bottom + 300; });
      rows.forEach(function (row, i) { setNear(row, near[i]); });
      pruneReaderJobs(); scheduleComms();
    });
  }
  function observeCommentRows(rows) {
    rows.forEach(function (row) { row._kvGeneration = learnGeneration; if (commentObserver) commentObserver.observe(row); });
    scanNearRows();
  }
  $('nxLB').addEventListener('scroll', scanNearRows, { passive: true });
  window.addEventListener('resize', scanNearRows);
  document.addEventListener('visibilitychange', function () {
    pruneReaderJobs();
    if (!document.hidden) { nearRows.forEach(function (row) { deferredRows.add(row); }); scanNearRows(); scheduleComms(); }
  });
  function resetLearn() {
    learnGeneration++; learnLoading = null;
    if (commentObserver) commentObserver.disconnect();
    cancelAnimationFrame(commentFrame); cancelAnimationFrame(visibilityFrame); commentFrame = visibilityFrame = 0;
    nearRows.clear(); deferredRows.clear();
    readerJobs.splice(0).forEach(function (j) { j.reject(commentCancelled()); });
    [textCache, linksCache, commentCache].forEach(function (c) { c.clear(); });
  }
  function closeLearn() {
    resetLearn(); L.classList.remove('on');
    $('nxLB').replaceChildren(); $('nxLP').replaceChildren(); $('nxLC').replaceChildren();
    lIt = lP = lSel = null; lComms = {};
  }
  async function bookLines(b, s, n, generation) {
    var out = [], step = 6, count = await KV.lineCount(b);
    if (count != null) n = Math.max(0, Math.min(n, count - s));
    for (var a = 0; a < n && learnCurrent(generation); a += step) {
      var ps = [];
      for (var k = a; k < Math.min(n, a + step); k++) (function (index) {
        ps.push(KV.memo(textCache, JSON.stringify([b, index]), async function () {
          var data = KV.dataOf(await KV.call('reader.getSectionTextMap', { bookId: b, sectionIndex: index, layer: 'source', limit: 1 }, { isCurrent: function () { return learnCurrent(generation); } }));
          return data && typeof data.sourceText === 'string' ? data.sourceText : null;
        }));
      })(s + k);
      var rs = await Promise.all(ps);
      if (!learnCurrent(generation)) return [];
      for (var j = 0; j < rs.length; j++) { if (rs[j] == null) return out; out.push(rs[j]); }
    }
    return out;
  }
  async function linksOf(b, i, generation, current) {
    i = Math.max(0, i | 0);
    return KV.memo(linksCache, JSON.stringify([b, i]), async function () {
      var d = KV.dataOf(await KV.call('library.getLinks', { bookId: b, index: i, startLine: i, endLine: i, linkTypes: ['commentary'] }, { isCurrent: current || function () { return learnCurrent(generation); } }));
      var links = d && (d.links || d); return Array.isArray(links) ? links : [];
    });
  }
  function commOf(b, i, c, generation, row) {
    var current = function () { return commentCurrent(generation, row, c); };
    // Reserve a bounded worker slot before creating asynchronous cache work.
    return readerWork(generation, function () {
      return KV.memo(commentCache, JSON.stringify([b, i, c]), async function () {
        if (!current()) throw commentCancelled();
        var ls = (await linksOf(b, i, generation, current)).filter(function (l) { return String(l.targetTitle || '').indexOf(c) === 0; }), unique = new Map();
        ls.forEach(function (l) {
          var target = {}; ['targetTitle', 'targetLine', 'targetLineEnd', 'targetIsUserBook', 'targetCategoryId'].forEach(function (k) { if (l[k] != null) target[k] = l[k]; });
          unique.set(JSON.stringify(target), target);
        });
        var targets = Array.from(unique.values()), html = [];
        for (var a = 0; a < targets.length; a += 25) {
          if (!current()) throw commentCancelled();
          var data = KV.dataOf(await KV.call('library.getLinkContent', { links: targets.slice(a, a + 25) }, { isCurrent: current }));
          (data && data.items || []).forEach(function (x) { html.push('<span class="f-centry">' + x.content + '</span>'); });
        }
        return html.join('');
      });
    }, current);
  }
  function lPrimary() { $('nxLDone').textContent = lSel != null ? '✓ סיימתי כאן' : (lIt && lIt.st === 1 ? '✓ נלמד · ללימוד הבא' : '✓ סיימתי · ללימוד הבא'); }
  function addLines(n) {
    if (learnLoading) return learnLoading;
    if (!lP) return Promise.resolve();
    var generation = learnGeneration, book = lP.b, from = lNext, item = lIt, box = $('nxLLines'), more = $('nxLMore');
    if (more) more.disabled = true;
    var operation = (async function () {
      try {
        var lines = await bookLines(book, from, n, generation);
        if (!learnCurrent(generation) || !box.isConnected) return;
        var fragment = document.createDocumentFragment(), rows = [];
        lines.forEach(function (t, k) {
          var i = from + k, row = document.createElement('div'); row.className = 'f-line' + (item.fin && item.fin.i === i ? ' fin' : ''); row.dataset.i = i;
          row.innerHTML = '<div class="f-text">' + t + '</div><div class="f-comms"></div>'; fragment.appendChild(row); rows.push(row);
        });
        box.appendChild(fragment); observeCommentRows(rows);
        lNext = from + lines.length; if (more) more.hidden = lines.length < n;
      } catch (e) { if (learnCurrent(generation)) { toast('טעינת הטקסט נכשלה – נסה שוב'); if (more) more.hidden = false; } }
      finally { if (learnCurrent(generation) && more) more.disabled = false; if (learnLoading === operation) learnLoading = null; }
    })();
    learnLoading = operation; return operation;
  }
  function fillComms(row) {
    var generation = learnGeneration, book = lP && lP.b, i = +row.dataset.i, box = row.querySelector('.f-comms');
    var groups = row._kvComms || (row._kvComms = Object.create(null));
    var failed = row._kvCommFailed || (row._kvCommFailed = Object.create(null)), version = commentVersion;
    Object.keys(groups).forEach(function (c) { if (groups[c]) groups[c].hidden = !lComms[c]; });
    if (!row._kvNear || document.hidden || !learnCurrent(row._kvGeneration)) return;
    Object.keys(lComms).filter(function (c) { return lComms[c]; }).forEach(function (c) {
      if (Object.prototype.hasOwnProperty.call(groups, c) || failed[c] === version) return;
      if (readerJobs.length >= READER_QUEUE_LIMIT) { deferredRows.add(row); return; }
      var d = document.createElement('div'); d.className = 'f-cgroup'; d.innerHTML = '<span class="f-cname">' + esc(c) + ':</span><span class="f-loading">…</span>'; groups[c] = d; box.appendChild(d);
      commOf(book, i, c, generation, row).then(function (h) {
        if (!learnCurrent(generation) || !row.isConnected) return;
        var loading = d.querySelector('.f-loading');
        if (h && loading) loading.outerHTML = h;
        else if (!h) { d.remove(); groups[c] = null; } // remember an empty result too
      }).catch(function (error) {
        if (!learnCurrent(generation) || !row.isConnected) return;
        d.remove(); delete groups[c];
        if (error.code !== 'error.cancelled') failed[c] = version;
        else if (commentCurrent(generation, row, c)) { deferredRows.add(row); scheduleComms(); }
      });
    });
  }
  function drawChips() {
    commentVersion++; pruneReaderJobs();
    var cs = Object.keys(lComms);
    $('nxLC').innerHTML = (cs.length ? '<span class="f-chips-label">מפרשים:</span>' : '') + cs.map(function (c) { return '<button class="f-chip' + (lComms[c] ? ' on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') +
      '<button class="f-chip f-pick" id="nxLPick">בחירת מפרשים…</button>';
  }
  async function openLearn(it) {
    resetLearn(); var generation = learnGeneration;
    lIt = it; lP = null; lSel = null; L.classList.add('on'); L.classList.toggle('is-mikra', ['פרשת השבוע', 'תהלים', 'תנ"ך'].indexOf(it.c) > -1); $('nxLB').innerHTML = '<div class="f-loading" style="padding:1em 0">טוען…</div>'; $('nxLP').hidden = true;
    $('nxLC').replaceChildren(); $('nxLP').replaceChildren();
    $('nxLF').textContent = it.title; $('nxLT').textContent = ''; $('nxLD').textContent = hebFull(new Date()); lPrimary();
    try {
      var p = it._p && !it._p.error ? it._p : await kvPortion(it);
      if (!learnCurrent(generation)) return;
      lP = p;
      if (!p || p.error || p.soon) { $('nxLB').innerHTML = '<div class="f-missing">' + esc((p && p.error) || 'אין טקסט להצגה') + '</div>'; return; }
      var useFin = it.fin && !(window.kvByDate && kvByDate(it));
      if (useFin && it.fin.b !== p.b) p = lP = Object.assign({}, p, { b: it.fin.b, h: null, s: it.fin.i + 1, e: it.fin.i + 1 });
      $('nxLT').textContent = (useFin && it._finLabel) || p.label || '';
      lComms = {}; (p.comms || []).forEach(function (c, k) { lComms[c] = k === 0; }); drawChips();
      var from = useFin ? it.fin.i + 1 : p.s; lNext = from;
      var hIdx = useFin ? it._finHead : p.h;
      var head = hIdx != null && hIdx < from ? (await bookLines(p.b, hIdx, 1, generation))[0] : '';
      if (!learnCurrent(generation)) return;
      $('nxLB').innerHTML = (head ? '<div class="f-heading">' + esc(String(head).replace(/<[^>]*>/g, '')) + '</div>' : '') + '<div class="f-lines" id="nxLLines"></div><button class="btn btn-tonal f-more" id="nxLMore" hidden>עוד</button>';
      await addLines(Math.min(Math.max(p.e - from + 1, 6), 60));
    } catch (e) { if (learnCurrent(generation)) $('nxLB').innerHTML = '<div class="f-missing">טעינת הספר נכשלה – אפשר לנסות לפתוח אותו שוב.</div>'; }
  }
  $('nxLC').onclick = async function (e) {
    if (e.target.id === 'nxLPick') {   // רשימת כל המפרשים שיש לשורה הראשונה
      var pk = $('nxLP'); if (!pk.hidden) { pk.hidden = true; return; }
      pk.hidden = false; pk.innerHTML = '<div class="f-loading">…</div>';
      if (!lP) return; var generation = learnGeneration;
      var ls; try { ls = await linksOf(lP.b, lNext > lP.s ? lP.s : lNext, generation); } catch (e) { if (learnCurrent(generation)) pk.textContent = 'טעינת המפרשים נכשלה'; return; }
      if (!learnCurrent(generation)) return; var names = {};
      ls.forEach(function (l) { var n = String(l.targetTitle || '').split(' על ')[0]; if (n) names[n] = 1; });
      pk.innerHTML = Object.keys(names).map(function (n) { return '<button class="f-pick-item' + (lComms[n] ? ' on' : '') + '" data-pc="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') || '<div class="f-loading">לא נמצאו מפרשים</div>';
      return;
    }
    var b = e.target.closest('[data-c]'); if (!b) return; var c = b.dataset.c; lComms[c] = !lComms[c]; drawChips(); document.querySelectorAll('#nxLLines .f-line').forEach(fillComms);
  };
  $('nxLP').onclick = function (e) { var b = e.target.closest('[data-pc]'); if (!b) return; var c = b.dataset.pc; lComms[c] = !lComms[c]; b.classList.toggle('on', lComms[c]); drawChips(); document.querySelectorAll('#nxLLines .f-line').forEach(fillComms); };
  $('nxLB').onclick = function (e) {
    if (e.target.id === 'nxLMore') { addLines(20); return; }
    var row = e.target.closest('.f-line'); if (!row || e.target.closest('.f-comms')) return;
    var was = row.classList.contains('sel'); document.querySelectorAll('#nxLLines .f-line').forEach(function (x) { x.classList.remove('sel'); });
    lSel = was ? null : +row.dataset.i; if (!was) row.classList.add('sel'); lPrimary();
  };
  L.querySelector('.f-size').onclick = function (e) { var z = e.target.closest('[data-z]'); if (!z) return; lScale = Math.max(.7, Math.min(1.8, Math.round((lScale + (+z.dataset.z) * .1) * 10) / 10)); lApplyScale(); nx.lscale = lScale; saveNx(); };
  $('nxLBack').onclick = closeLearn;
  $('nxLOpen').onclick = function () { if (lP && lP.b) KV.openAt(lP.b, lSel != null ? lSel : (lIt.fin ? lIt.fin.i + 1 : lP.s)); };
  $('nxLDone').onclick = function () {
    if (!lIt || !lP) return;
    if (lSel != null) { finishAt(lIt, lP.b, lSel); closeLearn(); return; }
    lIt.st = 1; render();
    var idx = items.indexOf(lIt), nxt = items.slice(idx + 1).find(function (x) { return !x.prayer && x.id !== 'po' && !x.personal && !x.outside; });
    if (nxt) openLearn(nxt); else { closeLearn(); toast('סיימת את כל ההספק של היום – אשרינו!'); }
  };
  function finishAt(it, b, i) {
    if (window.kvDateBased && kvDateBased(it) && it.byDate !== false) it.byDate = false;
    if (window.kvMarkStart) kvMarkStart(it, b);
    it.fin = { b: b, i: i, d: iso(new Date()), ts: Date.now() }; if (!it.st) it.st = 1;
    render(); toast('נשמר: בפעם הבאה תמשיך מכאן');
  }

  /* "סיימתי את הלימוד כאן" – בלחיצה ימנית בספר באוצריא */
  function nb(x) { return String(x || '').replace(/["'״׳\s]/g, ''); }
  function itemForBook(b) {
    var k = nb(b);
    return items.find(function (x) { return x.bookOverride && nb(x.bookOverride.bookId) === k; }) || items.find(function (x) { return x._p && nb(x._p.b) === k; }) || items.find(function (x) { return x.fin && nb(x.fin.b) === k; }) ||
      items.find(function (x) { return x.pbook && nb(x.pbook) === k; }) || items.find(function (x) { return !x.prayer && x.id !== 'po' && (nb(x.book) === k || nb(x.n) === k); }) || null;
  }
  function onCtx(ev) {
    if (!ev || ev.itemId !== 'spekim-done') return false;
    var pl = SPK.ctxPlace(ev), m = SPK.match(items, pl.b);
    if (!m || m.comm) { SPK.done(pl).then(function () { setTimeout(applyDone, 800); }); return true; }
    setFin(m.it, { b: pl.b, i: pl.i, ovr: !m.same }); render(); toast('נשמר: ' + m.it.title); return true;
  }
  window.kvOnCtx = onCtx;
  var drainingDone = null, askingDone = false;
  function applyDone() {
    if (drainingDone) return drainingDone;
    if (askingDone) return Promise.resolve();
    drainingDone = (async function () {
      var q = await SPK.pendingDone(); if (!q.length) return;
      if (items.some(function (x) { return !x.prayer && x.id !== 'po' && !x.personal && !x._p; })) await kvRefreshLabels();
      var ask = [], applied = [];
      q.forEach(function (x) {
        var it = x.id ? items.find(function (y) { return y.id === x.id; }) : null;
        if (!it && !x.ask) { var m = SPK.match(items, x.b); if (m && !m.comm) { it = m.it; x.ovr = !m.same; } }
        if (!it) { ask.push(x); return; }
        setFin(it, x); applied.push(x);
      });
      if (applied.length) {
        render(); window.kvSave && kvSave();
        if (window.kvFlushSave && !(await kvFlushSave())) { toast('שמירת המקום נכשלה – הסימון ממתין לניסיון נוסף'); return; }
        await SPK.ackDone(applied); toast('נשמר המקום שבו סיימת');
      }
      if (ask.length) { askingDone = true; askWhich(ask); }
    })().catch(function () { toast('טעינת הסימונים נכשלה – אפשר לנסות שוב בפתיחת התוסף'); }).finally(function () { drainingDone = null; });
    return drainingDone;
  }
  function setFin(it, x) {
    // A crash between state acknowledgment and queue removal replays safely.
    if (it.fin && ((x.operationId && it.fin.operationId === x.operationId) || (x.ts && it.fin.ts > x.ts))) return;
    if (window.kvDateBased && kvDateBased(it) && it.byDate !== false) it.byDate = false;   /* 0.9.1: "סיימתי כאן" – בכל תוכנית, הלימוד הבא ממשיך מהמקום הזה */
    if (x.ovr && !(window.kvByDate && kvByDate(it))) { it.bookOverride = { bookId: x.b, title: x.b }; if (window.kvRefreshLabels) setTimeout(kvRefreshLabels, 0); }   // סומן במסכת/ספר אחר – התוכנית עוברת לשם
    if (window.kvMarkStart) kvMarkStart(it, x.b);
    var d = iso(new Date(x.ts || Date.now())); it.fin = { b: x.b, i: x.i, d: d, ts: x.ts || Date.now(), operationId: x.operationId };   /* ts – לשבוע של החזרות (מוצאי שבת) */ if (d === iso(new Date()) && !it.st) it.st = 1;
  }
  /* סימון שלא זוהה – שואלים לאיזה לימוד הוא שייך */
  function askWhich(list) {
    var x = list.shift(); if (!x) { askingDone = false; return; }
    var L = items.filter(function (y) { return !y.prayer && y.id !== 'po' && !y.outside; });
    var o = document.createElement('div'); o.className = 'ov on';
    o.innerHTML = '<div class="modal" style="width:min(440px,100%)"><div class="mh"><b>לאיזה לימוד זה שייך?</b></div><div class="mb"><div class="hint" style="margin-bottom:8px">סימנת "סיימתי כאן" ב' + esc(x.b) + '</div>' +
      L.map(function (y) { return '<button class="btn" style="display:block;width:100%;margin:4px 0;text-align:start" data-pick="' + esc(y.id) + '">' + esc(y.title) + '</button>'; }).join('') +
      '</div><div class="mf"><span class="sp"></span><button class="btn" data-skip>לא שייך</button></div></div>';
    document.body.appendChild(o);
    var saving = false;
    o.addEventListener('click', async function (e) {
      var p = e.target.closest('[data-pick]'), sk = e.target.closest('[data-skip]'); if ((!p && !sk) || saving) return;
      saving = true;
      try {
        if (p) {
          var it = items.find(function (y) { return y.id === p.dataset.pick; }); if (!it) return;
          x.ovr = true; setFin(it, x); render(); window.kvSave && kvSave();
          if (window.kvFlushSave && !(await kvFlushSave())) { toast('שמירת המקום נכשלה – נסה שוב'); return; }
        }
        await SPK.ackDone([x]); if (p) toast('נשמר: ' + it.title);
        o.remove(); askWhich(list);
      } catch (error) { toast('אישור הסימון נכשל – נסה שוב'); }
      finally { saving = false; }
    });
  }
  if (KV.HAS) {
    SPK.registerMenu();
    Otzaria.on('reader.context_menu_item_clicked', async function (ev) { if (!ev || ev.itemId !== 'spekim-done') return; await SPK.done(SPK.ctxPlace(ev)); setTimeout(applyDone, 1500); });
  }

  /* ---------- כרטיס קניין: חלוקה ואיפה אני עומד ---------- */
  var KINDS = [['ch', 'פרקים'], ['auto', 'נושאים'], ['amud', 'עמודים']];   // 'סימון אישי' עבר לתוכנית "התקדמות אישית"
  /* 1.1: הקניין של הכרטיס – תמיד מהכרטיס עצמו (kvCardItem). קודם נקבע רק בלחיצה על הכותרת, ולחיצה על שורת התיאור / בלו"ז השאירה את הקניין הקודם */
  var posGen = 0;
  new MutationObserver(function () {
    var on = $('itemOv').classList.contains('on'), it = window.kvCardItem ? kvCardItem() : null, o = $('nxPos');
    if (!on) { posGen++; if (o) o.remove(); return; }
    if (it && (!o || o.dataset.id !== it.id)) cardExtra(it);
  }).observe($('itemOv'), { attributes: true, attributeFilter: ['class'] });
  function cardExtra(it) {
    posGen++;
    $('itSum').style.display = noSum(it) ? 'none' : '';
    var host = document.querySelector('#itemOv .mb'), old = $('nxPos'); if (old) old.remove();
    if (!host || it.prayer || it.id === 'po' || (it.personal && !it.pbook)) return;
    var d = document.createElement('div'); d.id = 'nxPos'; d.dataset.id = it.id;
    d.innerHTML = '<h3 class="sec">חלוקה ומקום</h3><div class="orow"><span class="ol">חלוקה לפי</span><select id="nxKind">' + KINDS.map(function (k) { return '<option value="' + k[0] + '"' + ((it.kind || 'ch') === k[0] ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="orow"><span class="ol">איפה אני עומד</span><span class="v4pos" id="nxPosBox"><select class="v4bk" id="nxPosBk" hidden></select><b id="nxPosCur">טוען...</b><button class="linkbtn" id="nxPosChg" type="button">שנה</button><div class="v4dd" id="nxUnits" hidden></div></span></div>' +
      '<div class="orow"><span class="ol">להציע סיכום</span><button class="sw' + (noSum(it) ? '' : ' on') + '" id="nxSumSw"></button></div>';
    host.appendChild(d);
    $('nxKind').onchange = function () { it.kind = this.value; drawUnits(it); };
    $('nxSumSw').onclick = function () { this.classList.toggle('on'); it.sum = this.classList.contains('on'); render(); };
    drawUnits(it);
  }
  async function drawUnits(it, bookPick) {
    var gen = posGen;
    function stale() { var o = $('nxPos'); return gen !== posGen || !o || o.dataset.id !== it.id; }   // הכרטיס נסגר או עבר לקניין אחר בזמן הטעינה
    var p = it._p && !it._p.error ? it._p : await kvPortion(it);
    if (stale()) return;
    var cur$ = $('nxPosCur'), dd = $('nxUnits'), bk = $('nxPosBk'), chg = $('nxPosChg');
    if (!p || !p.b) { cur$.textContent = 'אין חלוקה לספר הזה'; chg.hidden = true; return; }
    if (it.kind === 'mine') { cur$.textContent = 'לפי "סיימתי את הלימוד כאן"'; chg.hidden = true; dd.hidden = true; bk.hidden = true; return; }
    chg.hidden = false;
    // לימוד שעובר בין ספרים (נביאים כתובים, חומשים) – תפריט ספר ליד תפריט הפרק
    var sp = window.planSpec ? planSpec(it) : null, books = sp && sp.books && sp.books.length > 1 ? sp.books : null;
    var b = bookPick || (it.fin && it.fin.b) || p.b, bt = b;
    if (books) {
      bk.hidden = false;
      var ids = await Promise.all(books.map(function (x) { return KV.findBook(x).then(function (f) { return f ? f.bookId : x; }); }));
      if (stale()) return;
      bk.innerHTML = books.map(function (x, k) { return '<option' + (nb(ids[k]) === nb(b) || nb(x) === nb(b) ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('');
      bk.onchange = async function () { var fb = await KV.findBook(this.value); if (fb) drawUnits(it, fb.bookId); };
    } else bk.hidden = true;
    var u = await KV.units(b, it.kind || 'ch'); if (!u.length) u = await KV.units(b, 'auto');
    if (stale()) return;
    var cur = it.fin && nb(it.fin.b) === nb(b) ? it.fin.i + 1 : (nb(p.b) === nb(b) ? p.s : (u[0] ? u[0].s : 0));
    var ci = u.findIndex(function (x) { return cur >= x.s && cur <= x.e; });
    function short(t) { return String(t).replace(/^(פרק|סימן|דף|תורה|שער|סעיף)\s+/, ''); }
    cur$.textContent = ci > -1 ? u[ci].t : (u[0] ? u[0].t : '');
    dd.innerHTML = u.map(function (x, k) { return '<button type="button" data-k="' + k + '" class="' + (k === ci ? 'cur' : '') + '">' + esc(x.t) + '</button>'; }).join('');
    chg.onclick = function (e) { e.stopPropagation(); dd.hidden = !dd.hidden; if (!dd.hidden) { var c = dd.querySelector('.cur'); if (c) dd.scrollTop = c.offsetTop - dd.clientHeight / 2 + c.offsetHeight / 2; } };
    dd.onclick = function (e) { var bb = e.target.closest('[data-k]'); if (!bb) return; var x = u[+bb.dataset.k]; it.fin = { b: b, i: x.s - 1, d: iso(new Date()), manual: 1 }; if (it.dayStart && it.dayStart.d === iso(new Date())) delete it.dayStart; dd.hidden = true; drawUnits(it, b); render(); toast('המקום עודכן: ' + x.t); };
  }
  document.addEventListener('mousedown', function (e) { var dd = $('nxUnits'); if (dd && !dd.hidden && !e.target.closest('#nxPosBox')) dd.hidden = true; });

  /* ---------- קניין אישי: ספר מהספרייה, סוג, סיכום ---------- */
  var pb = document.querySelector('#persOv .mb');
  pb.querySelector('.hint').remove();
  pb.insertAdjacentHTML('beforeend',
    '<div class="f"><label class="l">ספר מהספרייה <span class="sub">(לא חובה)</span></label><input type="text" id="nxPBook" placeholder="להוספת ספר אחר..." autocomplete="off"><div class="nx-sugg" id="nxPSugg"></div>' +
    '<div class="hint">בכל ספר אפשר לדלג לכל מקום, וללחוץ לחיצה ימנית על פסקה – "סיימתי את הלימוד כאן". משם תמשיך בפעם הבאה.</div></div>' +
    '<div class="f"><label class="l">סוג הקניין</label><div class="nx-two"><button class="nx-opt on" data-pt="k"><b>קבוע</b><span>יום שלא סומן ייחשב בסוף היום "לא בוצע"</span></button><button class="nx-opt" data-pt="m"><b>מזדמן</b><span>יום שלא סומן לא נספר באחוזים</span></button></div></div>' +
    '<div class="nx-row"><b>להציע סיכום בסוף?</b><span class="sp"></span><button class="sw on" id="nxPSum"></button></div>');
  var pT = 'k', sT = null, searchGeneration = 0;
  pb.addEventListener('click', function (e) { var o = e.target.closest('[data-pt]'); if (o) { pT = o.dataset.pt; pb.querySelectorAll('[data-pt]').forEach(function (x) { x.classList.toggle('on', x === o); }); } });
  $('nxPSum').onclick = function () { this.classList.toggle('on'); };
  $('nxPBook').oninput = function () { var v = this.value.trim(), generation = ++searchGeneration; clearTimeout(sT); if (!v) { $('nxPSugg').innerHTML = ''; return; }
    sT = setTimeout(async function () { var r = await KV.searchBooks(v, 8); if (generation !== searchGeneration || $('nxPBook').value.trim() !== v || !$('persOv').classList.contains('on')) return; $('nxPSugg').innerHTML = r.map(function (x) { return '<button data-b="' + esc(x.title || x.bookId) + '">' + esc(x.title || x.bookId) + '</button>'; }).join(''); }, 250); };
  $('nxPSugg').onclick = function (e) { var b = e.target.closest('[data-b]'); if (!b) return; $('nxPBook').value = b.dataset.b; if (!$('persName').value) $('persName').value = b.dataset.b; $('nxPSugg').innerHTML = ''; };
  var _openPers = window.openPers;
  window.openPers = function () { searchGeneration++; clearTimeout(sT); _openPers(); $('nxPBook').value = ''; $('nxPSugg').innerHTML = ''; };
  $('persSave').onclick = function () {
    var v = $('persName').value.trim(); if (!v) { toast('כתוב שם לקניין'); return; }
    var at = items.findIndex(function (x) { return x.prayer; }), bk = $('nxPBook').value.trim();
    items.splice(at + 1, 0, { id: 'p' + Date.now(), cat: 'אישי', title: v, sub: bk ? 'קניין אישי · ' + bk : 'קניין אישי', st: 0, book: bk || v, pbook: bk || null, personal: true, t: pT, sum: $('nxPSum').classList.contains('on'), days: pDays.slice() });
    close('persOv'); render(); toast('הקניין האישי נוסף מיד אחרי התפילה');
  };
  document.querySelectorAll('.addPersonal').forEach(function () {});

  /* ---------- סיכום: נשמר רק ב"אשר סיכום" ---------- */
  $('approve').textContent = 'אשר סיכום';
  $('saved').textContent = 'הסיכום יישמר כשתלחץ "אשר סיכום". הטיוטה לא נמחקת כשעוברים בין חלונות.';
  $('sumText').addEventListener('input', function (e) { e.stopImmediatePropagation(); if (curItem) drafts[curItem.id] = this.value; $('saved').textContent = 'הסיכום יישמר כשתלחץ "אשר סיכום". הטיוטה לא נמחקת כשעוברים בין חלונות.'; }, true);
  async function keepDraft() { if (curItem && $('sumOv').classList.contains('on')) { if (window.kvFlushEditor && !(await kvFlushEditor())) return; await KV.sset('drafts', drafts); } }
  document.addEventListener('visibilitychange', keepDraft); window.addEventListener('blur', keepDraft);

  /* ---------- תצוגת התפילה ---------- */
  modal('nxPdOv', 'תצוגת התפילה',
    '<div class="orow"><span class="ol">גופן</span><select id="nxPdF"><option value="">גופן הספרים של אוצריא</option><option value="var(--font-ui)">גופן הממשק של אוצריא</option></select></div>' +
    '<div class="orow" style="display:block"><span class="ol">גודל</span><div class="nx-rng"><input type="range" id="nxPdS" min="70" max="160" step="5"><span id="nxPdSV"></span></div></div>' +
    '<div class="orow" style="display:block"><span class="ol">מרווח בין שורות</span><div class="nx-rng"><input type="range" id="nxPdL" min="1.3" max="2.3" step=".05"><span id="nxPdLV"></span></div></div>' +
    '<div class="nx-row"><b>התאמה לגודל המסך</b><span class="sp"></span><button class="sw" id="nxPdA"></button></div><div class="nx-prev" id="nxPdPrev"></div>',
    '<button class="btn" id="nxPdReset">חזרה לברירת מחדל</button><span class="sp"></span><button class="btn pri" data-close="nxPdOv">שמור</button>', 520);
  function applyPray() {
    var r = document.documentElement.style, p = nx.pray, pct = p.size || 90;
    r.setProperty('--pf', p.font || 'var(--font-main)');
    r.setProperty('--ps', p.auto ? 'clamp(calc(var(--font-size-base) * ' + (pct * .8 / 100) + '), ' + (pct / 100 * 1.9) + 'vw, calc(var(--font-size-base) * ' + (pct * 1.2 / 100) + '))' : 'calc(var(--font-size-base) * ' + pct / 100 + ')');
    r.setProperty('--plh', p.lh || 1.75);
  }
  function drawPd() {
    var p = nx.pray; $('nxPdF').value = p.font || ''; $('nxPdS').value = p.size || 90; $('nxPdL').value = p.lh || 1.75; $('nxPdA').classList.toggle('on', !!p.auto);
    $('nxPdSV').textContent = (p.size || 90) + '% מגודל הטקסט באוצריא'; $('nxPdLV').textContent = p.lh || 1.75;
    var pr = items.find(function (x) { return x.id === 'pr'; }); $('nxPdPrev').innerHTML = pr ? kvPrayerInline(pr).replace(/<textarea[\s\S]*?<\/textarea>/, '') : '';
  }
  function pdChange() { nx.pray = { font: $('nxPdF').value, size: +$('nxPdS').value, lh: +$('nxPdL').value, auto: $('nxPdA').classList.contains('on') }; applyPray(); drawPd(); saveNx(); }
  ['nxPdF', 'nxPdS', 'nxPdL'].forEach(function (i) { $(i).oninput = pdChange; $(i).onchange = pdChange; });
  $('nxPdA').onclick = function () { this.classList.toggle('on'); pdChange(); };
  $('nxPdReset').onclick = function () { nx.pray = { font: '', size: 90, lh: 1.75, auto: true }; applyPray(); drawPd(); saveNx(); };
  $('nxPdBtn').onclick = function () { close('nxSetOv'); drawPd(); open('nxPdOv'); };
  window.kvOpenPrayDisp = function () { drawPd(); open('nxPdOv'); };
  document.addEventListener('click', function (e) { if (e.target.closest('.pedit-btn') && e.altKey) {} });

  /* ---------- שעות כולל ---------- */
  modal('nxKOv', 'הגדרות שעות כולל',
    '<div class="f"><label class="l">שעות הכולל שלי</label><div id="nxSed"></div><button class="btn" id="nxAddSed" style="margin-top:6px">+ הוסף סדר</button><div class="hint">אפשר להיכנס ולצאת כמה פעמים שרוצים בכל יום, וכל הזמנים מצטרפים.</div></div>' +
    '<div class="f"><label class="l">ימים בשבוע</label><div class="days" id="nxKDays"></div></div>' +
    '<div class="f"><label class="l">יעד שעות ליום</label><label class="sub" style="display:flex;gap:6px;align-items:center"><input type="radio" name="nxg" id="nxGL" checked> לקבוע אחרי חודש של שימוש (מומלץ) – תופיע הודעה עם הממוצע שלך</label><label class="sub" style="display:flex;gap:6px;align-items:center"><input type="radio" name="nxg" id="nxGN"> לקבוע כבר עכשיו: <input type="number" id="nxGV" value="7" style="width:60px"> שעות ביום</label></div>' +
    '<div class="nx-row"><b>לצרף את זמן הטיימר לשעות הכולל</b><span class="sp"></span><button class="sw" id="nxKT"></button></div>' +
    '<div class="hint">תזכורת "שכחת לצאת?" – 5 דקות אחרי סוף הכולל.</div>',
    '<span class="sp"></span><button class="btn" data-close="nxKOv">ביטול</button><button class="btn pri" id="nxKSave">שמור</button>', 520);
  function drawK() {
    $('nxSed').innerHTML = nx.k.sedarim.map(function (s, i) { return '<div class="nx-ses"><span style="min-width:52px">סדר ' + gem(i + 1) + '</span><input value="' + s[0] + '" data-s="' + i + '" data-j="0"> עד <input value="' + s[1] + '" data-s="' + i + '" data-j="1"><button class="nx-x" data-rs="' + i + '">×</button></div>'; }).join('');
    $('nxKDays').innerHTML = DAYS.map(function (d, i) { return '<button class="' + (nx.k.days[i] ? 'on' : '') + '" data-d="' + i + '">' + d + '</button>'; }).join('');
    $('nxKT').classList.toggle('on', !!nx.k.timerCounts); $('nxGN').checked = !!nx.k.goal; $('nxGL').checked = !nx.k.goal; if (nx.k.goal) $('nxGV').value = nx.k.goal;
  }
  $('nxSed').onchange = function (e) { var t = e.target; if (t.dataset.s != null) { nx.k.sedarim[+t.dataset.s][+t.dataset.j] = t.value = normT(t.value); } };
  $('nxSed').onclick = function (e) { var b = e.target.closest('[data-rs]'); if (b) { nx.k.sedarim.splice(+b.dataset.rs, 1); drawK(); } };
  $('nxAddSed').onclick = function () { nx.k.sedarim.push(['20:00', '22:00']); drawK(); };
  $('nxKDays').onclick = function (e) { var b = e.target.closest('[data-d]'); if (b) { nx.k.days[+b.dataset.d] = nx.k.days[+b.dataset.d] ? 0 : 1; drawK(); } };
  $('nxKT').onclick = function () { this.classList.toggle('on'); };
  $('nxKSave').onclick = async function () { nx.k.timerCounts = $('nxKT').classList.contains('on'); nx.k.goal = $('nxGN').checked ? (+$('nxGV').value || null) : null; if (!(await saveNx())) return; close('nxKOv'); renderBoard(); toast('ההגדרות נשמרו'); };
  $('nxKBtn').onclick = function () { close('nxSetOv'); drawK(); open('nxKOv'); };
  window.kvOpenKollel = function () { drawK(); open('nxKOv'); };

  function daySes(ds) { return nx.k.sessions[ds] || (nx.k.sessions[ds] = []); }
  function segM(a, b) { var d = mins(b) - mins(a); return d < 0 ? d + 1440 : d; }   // 0.6.9: כניסה בלילה ויציאה אחרי חצות (23:00–03:00 = 4 שעות)
  function dayMin(ds) { var m = (nx.k.sessions[ds] || []).reduce(function (a, s) { return a + segM(s[0], s[1]); }, 0); if (nx.k.inAt) { var td = iso(new Date()), idy = nx.k.inDay || td;   /* 0.9.1: בכולל מאתמול – עד 24:00 ביום הכניסה, ומ־00:00 היום */
    var yd = new Date(td + 'T12:00'); yd.setDate(yd.getDate() - 1);
    if (ds === idy && idy === td) m += segM(nx.k.inAt, tt(nowMin()));
    /* 1.0.1: נכנסת אתמול ועוד לא עברה יממה – השעות ממשיכות להיספר ביום הכניסה */
    else if (idy === iso(yd) && nowMin() <= mins(nx.k.inAt)) { if (ds === idy) m += segM(nx.k.inAt, tt(nowMin())); }
    else if (ds === idy) m += segM(nx.k.inAt, '24:00');
    else if (ds === td && idy < td) m += nowMin();
    else if (ds > idy && ds < td) m += 1440; }
    return m; }
  async function reloadNx() {
    // A resume read must not replace edits made while the bridge is responding.
    // Retry a small number of times; continuous editing keeps the local state.
    for (var attempt = 0; attempt < 3; attempt++) {
      var writes = nxWrites; await writes;
      if (writes !== nxWrites) continue;
      var before = JSON.stringify(nx), acknowledged = nxSaved;
      var s = await KV.sget('nx');
      if (writes !== nxWrites || acknowledged !== nxSaved || before !== JSON.stringify(nx)) continue;
      var dirty = []; nxChanges(nxSaved, nx, [], dirty);
      var fresh = copyValue(nxDefaults);
      if (s && typeof s === 'object') Object.keys(s).forEach(function (k) {
        if (k === 'k' || k === 'pray') Object.assign(fresh[k], s[k]); else fresh[k] = copyValue(s[k]);
      });
      nxSaved = copyValue(fresh);
      dirty.forEach(function (change) {
        var target = fresh, path = change.path;
        for (var i = 0; i < path.length - 1; i++) target = target[path[i]] = target[path[i]] || {};
        if (change.value === undefined) delete target[path[path.length - 1]]; else target[path[path.length - 1]] = copyValue(change.value);
      });
      Object.keys(nx).forEach(function (k) { delete nx[k]; }); Object.assign(nx, fresh);
      return true;
    }
    return false;
  }
  async function punch() { var was = !!nx.k.inAt; var m = await SPK.punch(); await reloadNx(); toast(m); renderBoard(); if (nx.prayRemind === false) return; if (was && !nx.k.inAt) prayAfter(); else if (!was && nx.k.inAt) prayBefore(); }
  /* 0.9.1: ביציאה מהכולל – תזכורת לתפילה אחרי הלימוד */
  modal('nxPrayAfterOv', '', '<div style="font-size:17px;font-weight:700;text-align:center;padding:8px 0">אל תשכח תפילה אחרי הלימוד</div>', '<span class="sp"></span><button class="btn pri" data-close="nxPrayAfterOv">סגור</button>', 380);
  $('nxPrayAfterOv').classList.add('kvone');   /* הודעה בשורה אחת – בלי כותרת */
  function prayAfter() { $('nxPrayAfterOv').querySelector('.mb div').textContent = 'אל תשכח תפילה אחרי הלימוד'; open('nxPrayAfterOv'); }
  function prayBefore() { $('nxPrayAfterOv').querySelector('.mb div').textContent = 'אל תשכח תפילה לפני הלימוד'; open('nxPrayAfterOv'); }   /* 1.0 */
  window.kvPunch = punch;

  /* ---------- שעון בסרגל של אוצריא: טיימר + כניסה/יציאה ---------- */
  function syncToolbar() { return SPK.syncToolbar(); }
  async function toolbarClick(ev) {
    var id = ev && ev.itemId; if (!id) return;
    if (id === 'spk-set') { clockRet = (ev.currentBookId != null) ? { b: ev.currentBookId, i: ev.currentIndex } : null; openClock(); return; }
    if (id === 'kviut-open') { bt.click(); return; }
    // The host delivers targeted toolbar events to one runtime (background preferred).
    if (id === 'spk-add3') { if (await SPK.timerAdd(3)) toast('נוספו 3 דקות'); return; }
    if (id === 'spk-k') { punch(); return; }
    if (id === 'kviut-main' || id === 'spk-run') { await SPK.timerToggle(); toast((await SPK.timerRunning()) ? 'הטיימר פועל' : 'הטיימר הושהה'); }
  }
  /* חלון "הגדר זמן" – שעון */
  modal('nxClkOv', 'הגדר זמן', '<div class="clk"><svg viewBox="0 0 220 220" id="nxDial"><circle cx="110" cy="110" r="100" class="cf"/><g id="nxNums"></g><line x1="110" y1="110" x2="110" y2="30" id="nxHand"/><circle cx="110" cy="110" r="5" class="cc"/><circle r="11" id="nxKnob" class="ck"/></svg>' +
    '<div class="cbig"><button class="btn" data-m="-1">−</button><span id="nxClkV"></span><button class="btn" data-m="1">+</button></div><div class="hint" style="text-align:center">גרור את המחוג, או לחץ על מספר</div></div>',
    '<span class="sp"></span><button class="btn" data-close="nxClkOv">ביטול</button><button class="btn pri" id="nxClkGo">הפעל טיימר</button>', 380);
  var clkMin = 30;
  (function () { var g = ''; for (var m = 5; m <= 60; m += 5) { var a = m / 60 * 2 * Math.PI, x = 110 + 80 * Math.sin(a), y = 110 - 80 * Math.cos(a); g += '<text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" data-mm="' + m + '">' + m + '</text>'; } $('nxNums').innerHTML = g; })();
  function drawClk() { var a = (clkMin % 60 || 60) / 60 * 2 * Math.PI, x = 110 + 80 * Math.sin(a) * .78, y = 110 - 80 * Math.cos(a) * .78;
    $('nxHand').setAttribute('x2', x); $('nxHand').setAttribute('y2', y); $('nxKnob').setAttribute('cx', x); $('nxKnob').setAttribute('cy', y); $('nxClkV').textContent = clkMin + ' דקות'; }
  function openClock() { clkMin = nx.timerMin || 30; drawClk(); open('nxClkOv'); }
  window.kvOpenClock = openClock;
  var clkDrag = false;
  function clkAt(e) { var r = $('nxDial').getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, a = Math.atan2(dx, -dy); if (a < 0) a += 2 * Math.PI; clkMin = Math.max(1, Math.round(a / (2 * Math.PI) * 60)) || 60; drawClk(); }
  $('nxDial').addEventListener('pointerdown', function (e) { var t = e.target.closest('[data-mm]'); if (t) { clkMin = +t.dataset.mm; drawClk(); return; } clkDrag = true; clkAt(e); });
  document.addEventListener('pointermove', function (e) { if (clkDrag) clkAt(e); });
  document.addEventListener('pointerup', function () { clkDrag = false; });
  document.querySelector('#nxClkOv .cbig').onclick = function (e) { var b = e.target.closest('[data-m]'); if (!b) return; clkMin = Math.max(1, Math.min(180, clkMin + +b.dataset.m)); drawClk(); };
  $('nxClkGo').onclick = async function () { close('nxClkOv'); await SPK.timerStart(clkMin); nx.timerMin = clkMin; toast('הטיימר פועל · ' + clkMin + ' דקות'); var ret = clockRet || await KV.sget('clockReturn') || lastBook; clockRet = null;
    if (ret && ret.b) KV.call('reader.openBook', { bookId: ret.b, index: ret.i || 0, navigateToPositionIfReused: false }); };
  var lastBook = null, clockRet = null;
  var _openAt = KV.openAt; KV.openAt = function (b, i) { lastBook = { b: b, i: i || 0 }; return _openAt.apply(KV, arguments); };
  window.kvToolbar = toolbarClick;
  if (KV.HAS) Otzaria.on('reader.toolbar_item_clicked', toolbarClick);
  async function clockFlag() {   // "הגדר זמן" נלחץ בסרגל – דף הרקע השאיר סימן
    var f = await KV.sget('openClock'); if (!f || !f.ts || Date.now() - f.ts > 30000) return;
    await KV.sset('openClock', null); if (!$('nxClkOv').classList.contains('on')) openClock();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) clockFlag(); });
  if (KV.HAS) Otzaria.on('plugin.resumed', clockFlag);
  if (KV.HAS) Otzaria.on('plugin.page_opened', function (ev) {   // פריטי תפריט שפותחים את התוסף
    var pm = ev && ev.param; if (pm === 'spk-set') Promise.resolve(window.kvNxBoot).then(function () { return clockFlag().then(function () { toolbarClick({ itemId: 'spk-set' }); }); }); else if (pm === 'board') bt.click();
  });

  /* ---------- לוח חודשי ---------- */
  var bView = 'm', bSel = iso(new Date()), bOff = 0;   /* 1.0: גלילה לשבועות / חודשים קודמים */
  $('nxTitle').insertAdjacentHTML('beforebegin', '<button class="ib nx-nav" id="nxPrev" title="הקודם">&#x25B6;&#xFE0E;</button>');   /* ▶ קודם מימין, ◀ הבא משמאל */
  $('nxTitle').insertAdjacentHTML('afterend', '<button class="ib nx-nav" id="nxNext" title="הבא">&#x25C0;&#xFE0E;</button>');
  $('nxPrev').onclick = function () { bOff--; renderBoard(); };
  $('nxNext').onclick = function () { if (bOff < 0) { bOff++; renderBoard(); } };
  sec.querySelector('.seg').onclick = function (e) { var b = e.target.closest('[data-bv]'); if (!b) return; bView = b.dataset.bv; bOff = 0; this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); renderBoard(); };
  function mKey(d) { return hMon(hDay(d) === 30 ? addD(d, 1) : d); }   // ל' בחודש – שייך לחודש הבא
  function monthRange(d) { var m = mKey(d), s = new Date(d), e = new Date(d); while (mKey(addD(s, -1)) === m) s = addD(s, -1); while (mKey(addD(e, 1)) === m) e = addD(e, 1); return [s, e]; }
  function dayQ(ds) {
    var H = window._nxHist || {}, rec = ds === iso(new Date()) ? null : H[ds] || {}, done = 0, cnt = 0, d = new Date(ds + 'T00:00');
    items.forEach(function (it) { if (it.prayer || it.id === 'pr' || it.id === 'po') return; var w = it.days || [1, 1, 1, 1, 1, 0, 0]; if (!w[d.getDay()]) return; var s = rec ? rec[it.id] || 0 : it.st;
      if ((window.kvTypeOn ? kvTypeOn(it, ds) : (it.t || 'k')) === 'm') return; /* מזדמן ותפילות – בלי ציון */ cnt++; done += s === 1 ? 1 : s === 2 ? .5 : 0; });
    return cnt ? Math.round(done / cnt * 100) : null;
  }
  async function renderBoard() {
    var st = await KV.sget('state'); window._nxHist = (st && st.hist) || window._nxHist || {};
    renderMus();
    var kin = !!nx.k.inAt; $('nxKB').className = 'nx-kbtn ' + (kin ? 'out' : 'in'); $('nxKB').dataset.tip = kin ? 'יציאה מהכולל' : 'כניסה לכולל';
    $('nxKBT').textContent = kin ? 'בכולל מאז ' + nx.k.inAt : 'כניסה לכולל'; $('nxKBS').textContent = kin ? 'לחיצה – יציאה מהכולל' : 'היום: ' + hmw(dayMin(iso(new Date())));
    var now = new Date(), ref = now;
    if (bView === 'w') ref = addD(now, 7 * bOff); else for (var mo = 0; mo > bOff; mo--) ref = addD(monthRange(ref)[0], -1);
    var r = monthRange(ref), from = bView === 'm' ? r[0] : addD(ref, -ref.getDay()), to = bView === 'm' ? r[1] : addD(from, 6);
    $('nxTitle').textContent = bView === 'm' ? mKey(ref) + ' ' + gem(+fYear.format(ref).replace(/\D/g, '') % 1000)
      : bOff === 0 ? 'השבוע' : bOff === -1 ? 'שבוע שעבר' : 'שבוע ' + gem(hDay(from)) + ' ' + hMon(from) + ' – ' + gem(hDay(to)) + ' ' + hMon(to);
    $('nxNext').disabled = bOff >= 0;
    var tot = 0, kd = 0;
    for (var d = new Date(from); d <= to && d <= now; d = addD(d, 1)) { var m = dayMin(iso(d)); tot += m; if (m) kd++; }
    var avg = kd ? tot / kd : 0, g = nx.k.goal;
    $('nxStats').innerHTML = [[hmw(tot), 'סך הכל בכולל'], [hmw(avg), 'ממוצע ליום כולל'], [kd, 'ימים בכולל'], [g ? Math.round(avg / 60 / g * 100) + '%' : '—', g ? 'עמידה ביעד (' + g + ' ש\')' : 'יעד ייקבע אחרי חודש']].map(function (x) { return '<div class="nx-stat"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
    var h = '';
    if (bView === 'm') {
      h = '<div class="nx-cal">' + DOWS.map(function (x) { return '<div class="wd">' + x + '\'</div>'; }).join('');
      for (var i = 0; i < r[0].getDay(); i++) h += '<div class="nx-cell empty"></div>';   // r – החודש שבתצוגה (גם חודש קודם)
      for (var dd = new Date(r[0]); dd <= r[1]; dd = addD(dd, 1)) {
        var ds = iso(dd), fut = dd > now, q = fut ? null : dayQ(ds), mm = dayMin(ds), on = nx.k.days[dd.getDay()];
        h += '<button class="nx-cell' + (on ? '' : ' off') + (ds === iso(now) ? ' today' : '') + (ds === bSel ? ' sel' : '') + '"' + (fut ? ' disabled' : ' data-ds="' + ds + '"') + '><span class="n">' + gem(hDay(dd)) + ' <span class="nx-gd">' + dd.getDate() + '/' + (dd.getMonth() + 1) + '</span></span>' +
          (fut ? '' : (q != null ? '<span class="nx-pill ' + cls(q) + '">✓ ' + q + '%</span>' : '') + (mm || on ? '<span class="nx-pill ' + (g ? cls(Math.round(mm / 60 / g * 100)) : 'pn') + '">⏱ ' + hm(mm) + '</span>' : '')) + '</button>';
      }
      h += '</div>';
    } else {
      h = weekGrid(from, now) + '<h4 class="nx-wgh">שעות כולל</h4><div class="nx-week">';
      for (var w = 0; w < 7; w++) { var wd = addD(from, w); if (wd > now) break; var wds = iso(wd), wm = dayMin(wds), wq = dayQ(wds), bw = g ? Math.min(100, wm / 60 / g * 100) : Math.min(100, wm / 6);
        h += '<div class="r" data-ds="' + wds + '"><b>יום ' + DOWS[w] + '\' ' + gem(hDay(wd)) + '</b><div class="nx-track"><i style="width:' + bw + '%;background:' + (g ? (bw >= 90 ? 'var(--green)' : bw >= 50 ? 'var(--orange)' : 'var(--red)') : 'var(--accent)') + '"></i></div><span>' + hm(wm) + ' ש\'</span><span class="nx-pill ' + cls(wq) + '">' + (wq == null ? '—' : wq + '%') + '</span></div>'; }
      h += '</div>';
    }
    $('nxCal').innerHTML = h; renderDet();
  }
  window.kvRenderBoard = renderBoard;
  /* 1.0: מעקב שבועי – שורה לכל לימוד קבוע, 7 ריבועים (רק לצפייה; הסימון ב"ההספק היומי"), רצף, סיכומים ולימוד מזדמן */
  var wgMzOpen = false;
  function wMark(it, ds) { return (window.kvGetMark ? kvGetMark(ds, it.id) : 0) || 0; }
  function wType(it, ds) { return window.kvTypeOn ? kvTypeOn(it, ds) : (it.t || 'k'); }
  function wOn(it, d) { var w = it.days || [1, 1, 1, 1, 1, 0, 0]; return !!w[d.getDay()] && !(it.created && iso(d) < it.created); }
  function wHasSum(it, ds) { return (window.summaries && (summaries[it.id] || []).some(function (x) { return x.date === ds && x.t; })) || false; }
  function wStreak(it, now) {   // ימים ברצף שלמד (בימים שלו), מהיום אחורה; היום שעוד לא סומן לא שובר
    var n = 0, d = new Date(now);
    for (var k = 0; k < 400; k++, d = addD(d, -1)) {
      if (it.created && iso(d) < it.created) break;
      if (!wOn(it, d)) continue;
      var s = wMark(it, iso(d)); if (s === 1 || s === 2) n++; else if (k === 0) continue; else break;
    }
    return n;
  }
  function weekGrid(from, now) {
    var tds = iso(now), head = '<div class="wg-row wg-head"><span></span>' + DOWS.map(function (x) { return '<span>' + x + '\'</span>'; }).join('') + '<span>אחוז</span><span>רצף</span></div>';
    var fixed = items.filter(function (it) { return !(it.prayer || it.id === 'pr' || it.id === 'po') && (it.t || 'k') !== 'm'; });
    var occ = items.filter(function (it) { return !(it.prayer || it.id === 'pr' || it.id === 'po') && (it.t || 'k') === 'm'; });
    var rows = '', pcts = [], sumOf = 0, sumDone = 0, best = 0, bestN = '', cur = iso(from) <= tds && tds <= iso(addD(from, 6));
    fixed.forEach(function (it) {
      var c = 0, dn = 0, cells = '';
      for (var i = 0; i < 7; i++) {
        var d = addD(from, i), ds = iso(d), fut = ds > tds;
        if (!wOn(it, d)) { cells += '<span class="wg-sq off"></span>'; continue; }
        if (fut) { cells += '<span class="wg-sq s0 fut"></span>'; continue; }
        var s = wMark(it, ds), mz = wType(it, ds) === 'm';
        if (!(mz && !s)) { c++; dn += s === 1 ? 1 : s === 2 ? .5 : 0; }
        if ((s === 1 || s === 2) && !noSum(it)) { sumOf++; if (wHasSum(it, ds)) sumDone++; }
        cells += '<span class="wg-sq s' + s + (ds === tds ? ' today' : '') + '">' + (s === 1 ? '✓' : s === 2 ? '½' : s === 3 ? '✗' : '') + '</span>';
      }
      var p = c ? Math.round(dn / c * 100) : null; if (p != null) pcts.push(p);
      var st = cur ? wStreak(it, now) : 0; if (st > best) { best = st; bestN = it.title || it.n; }
      rows += '<div class="wg-row"><div class="wg-nm">' + esc(it.title || it.n) + '<small>' + esc(String(it.sub || '').split(' · ')[0]) + '</small></div>' + cells +
        '<span class="nx-pill ' + cls(p) + '">' + (p == null ? '—' : p + '%') + '</span><span class="wg-st">' + (st ? '🔥 ' + st : '') + '</span></div>';
    });
    var avg = pcts.length ? Math.round(pcts.reduce(function (a, b) { return a + b; }, 0) / pcts.length) : null, sp = sumOf ? Math.round(sumDone / sumOf * 100) : null;
    var cards = '<div class="wg-cards"><div><b class="' + cls(avg) + '">' + (avg == null ? '—' : avg + '%') + '</b><span>ציון השבוע</span><small>ממוצע האחוזים של הלימודים הקבועים</small></div>' +
      '<div><b>' + (cur ? '🔥 ' + best + (best === 1 ? ' יום' : ' ימים') : '—') + '</b><span>הרצף הכי ארוך</span><small>' + (cur ? (best ? esc(bestN) + ' – ימים ברצף בלי לפספס' : 'מתחיל מהיום') : 'מוצג בשבוע הנוכחי') + '</small></div>' +
      '<div><b class="' + cls(sp) + '">✎ ' + sumDone + ' מתוך ' + sumOf + '</b><span>לימודים שסיכמת</span><small>' + (sumOf && sumDone / sumOf >= .9 ? 'כל הכבוד! סיכום מקבע את הלימוד' : 'מתוך הלימודים שסימנת – סיכום קצר מקבע את הלימוד') + '</small></div></div>';
    var mzRows = '', mzN = 0;
    occ.forEach(function (it) {
      var cnt = 0, cells = '';
      for (var i = 0; i < 7; i++) { var ds = iso(addD(from, i)), s = ds > tds ? 0 : wMark(it, ds), on = s === 1 || s === 2; if (on) cnt++; cells += '<span class="wg-sq ' + (on ? 's1' : 's0 dim') + '">' + (on ? '✓' : '') + '</span>'; }
      if (!cnt) return; mzN++;
      mzRows += '<div class="wg-row"><div class="wg-nm">' + esc(it.title || it.n) + '<small>' + esc(String(it.sub || '').split(' · ')[0]) + '</small></div>' + cells + '<span class="nx-pill pg">' + cnt + '</span><span></span></div>';
    });
    return cards + '<div class="wg">' + head + (rows || '<div class="sub" style="padding:8px">אין לימודים קבועים</div>') + '</div>' +
      '<button class="wg-mzh" id="wgMzh">' + (wgMzOpen ? '▾' : '▸') + ' לימוד מזדמן השבוע <span>(' + mzN + ')</span></button>' +
      '<div class="wg wg-mz"' + (wgMzOpen ? '' : ' hidden') + '>' + (mzN ? head.replace('<span>אחוז</span><span>רצף</span>', '<span>ימים</span><span></span>') + mzRows : '<div class="sub" style="padding:8px">השבוע לא סומן לימוד מזדמן</div>') + '</div>' +
      '<div class="wg-leg"><span><i class="wg-sq s1"></i>בוצע</span><span><i class="wg-sq s2"></i>חלקי</span><span><i class="wg-sq s3"></i>לא בוצע</span><span><i class="wg-sq s0"></i>לא סומן</span><span><i class="wg-sq off"></i>לא יום הלימוד</span><span>הסימון משתנה ב"ההספק היומי"</span><button class="linkbtn" data-feedback="bug" data-from="מעקב שבועי" style="margin-inline-start:auto">משהו לא נראה נכון? דווח</button></div>';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#wgMzh'); if (!b) return; wgMzOpen = !wgMzOpen; var m = b.nextElementSibling; m.hidden = !wgMzOpen; b.firstChild.textContent = (wgMzOpen ? '▾' : '▸') + ' לימוד מזדמן השבוע '; });
  $('nxKB').onclick = function () { punch(); };
  $('nxCal').onclick = function (e) { var c = e.target.closest('[data-ds]'); if (c) { bSel = c.dataset.ds; renderBoard(); } };
  function renderDet() {
    var d = new Date(bSel + 'T00:00'), H = window._nxHist || {}, isT = bSel === iso(new Date()), rec = isT ? null : H[bSel] || {}, q = dayQ(bSel);
    var h = '<h3 class="sec" style="margin-top:0">יום ' + DOWS[d.getDay()] + '\' ' + gem(hDay(d)) + ' ' + hMon(d) + '</h3><div class="cols"><div><h4>הספקים</h4>';
    items.forEach(function (it) { var s = rec ? rec[it.id] || 0 : it.st; h += '<div class="nx-qi"><span class="box s' + s + '">' + (CHECK[s] || '') + '</span>' + kvIcon(it) + '<span>' + esc(it.title) + '</span>' + (function () { var t = window.kvTypeOn ? kvTypeOn(it, bSel) : (it.t || 'k'); return '<span class="cat tk ' + t + '">' + (t === 'k' ? 'קבוע' : 'מזדמן') + '</span>'; })() + '</div>'; });
    h += '<div style="margin-top:6px">אחוז היום: <span class="nx-pill ' + cls(q) + '">' + (q == null ? '—' : q + '%') + '</span></div></div><div><h4>כניסות ויציאות בכולל</h4>';
    (nx.k.sessions[bSel] || []).forEach(function (s, i) { h += '<div class="nx-ses"><input value="' + s[0] + '" data-i="' + i + '" data-j="0"> – <input value="' + s[1] + '" data-i="' + i + '" data-j="1"><span class="sub" style="margin:0">' + hm(mins(s[1]) - mins(s[0])) + '</span><button class="nx-x" data-rm="' + i + '" title="מחק">×</button></div>'; });
    if (isT && nx.k.inAt) h += '<div class="nx-ses"><input value="' + nx.k.inAt + '" disabled> – <span style="color:var(--green)">בכולל עכשיו</span></div>';
    h += '<button class="btn" id="nxAddS" style="margin-top:6px">+ הוסף כניסה ויציאה</button><div style="margin-top:6px"><b>סך הכל: ' + hmw(dayMin(bSel)) + '</b></div></div></div>';
    $('nxDet').innerHTML = h;
  }
  $('nxDet').onchange = async function (e) { var t = e.target; if (t.dataset.i == null) return; daySes(bSel)[+t.dataset.i][+t.dataset.j] = t.value = normT(t.value); if (!(await saveNx())) return; renderBoard(); toast('התיקון נשמר'); };
  $('nxDet').onclick = function (e) { var r = e.target.closest('[data-rm]'); if (r) { daySes(bSel).splice(+r.dataset.rm, 1); saveNx(); renderBoard(); } if (e.target.id === 'nxAddS') { daySes(bSel).push(['16:00', '18:00']); saveNx(); renderBoard(); } };

  /* שורת פתיחה בלוח: מאמר חז"ל, קישור לתוך הגמרא (סוטה ה ע"ב) */
  /* מאמר חז"ל בראש הלוח – לחיצה פותחת את הגמרא בסוטה ה ע"ב ומדגישה את המאמר */
  var QUOTE = 'אמר ר\' יהושע בן לוי: כל השם אורחותיו בעולם הזה זוכה ורואה בישועתו של הקב"ה, שנאמר <q>ושם דרך אראנו בישע אלוקים</q>';
  async function findQuote() {
    try {   // הדרך המדויקת: חיפוש המאמר עצמו בספרייה
      var fr = await KV.call('search.fullText', { query: 'כל השם אורחותיו בעולם הזה', limit: 20 });
      var hs0 = fr && fr.success && Array.isArray(fr.data) ? fr.data : [], h0 = hs0.find(function (x) { return x && x.type !== 'pdf' && /סוטה/.test(x.book || ''); });
      if (h0) { var tx = String(h0.text || '').replace(/<[^>]*>/g, ''), mm = tx.match(/כל\s+השם\s+אורחותיו[\s\S]*?(ברוך\s+הוא|הקב"ה)/); return { b: h0.book, i: h0.index, mark: mm ? mm[0] : 'כל השם אורחותיו' }; }
    } catch (e) {}
    var refs = ['סוטה ה:', 'סוטה ה ב', 'סוטה ה ע"ב', 'סוטה, ה, ב'], hit = null;
    for (var k = 0; k < refs.length && !hit; k++) {
      var r = await KV.call('library.resolveRef', { ref: refs[k], limit: 5 });
      var hs = r && r.success ? (Array.isArray(r.data) ? r.data : (r.data && r.data.results) || []) : [];
      hit = hs.find(function (x) { return x && !x.isPdf && typeof x.index === 'number' && /סוטה/.test(x.bookId || x.title || ''); }) || null;
    }
    var b = hit ? hit.bookId : null, from = hit ? hit.index : 0;
    if (!b) { var bk = await KV.findBook('סוטה'); if (!bk) return null; b = bk.bookId;
      var u = await KV.units(b, 'daf'), five = u.filter(function (z) { return /^(דף\s+)?ה(\W|$)/.test(String(z.t).replace(/[״׳"']/g, '')); }); var x = five[1] || five[0]; from = x ? x.s : 0; }
    var L = await KV.lineTexts(b, from, from + 40);
    for (var n = 0; n < L.length; n++) if (/אורחותיו/.test(L[n])) {
      var m = L[n].match(/כל\s+השם\s+אורחותיו[\s\S]*?(ברוך\s+הוא|הקב"ה)/);
      return { b: b, i: from + n, mark: m ? m[0] : 'אורחותיו' };
    }
    return { b: b, i: from, mark: '' };
  }
  async function openQuote() {
    var q = await findQuote(); if (!q) { toast('לא נמצאה מסכת סוטה באוצריא'); return; }
    var r = await KV.call('reader.openBook', { bookId: q.b, index: q.i, markText: q.mark || undefined, navigateToPositionIfReused: true });
    if (!(r && r.success && r.data !== false)) KV.openAt(q.b, q.i);
  }
  /* מאמרים מתחלפים – מאמר אחר בכל יום (גרסה 0.5) */
  var MUS = [
    { t: QUOTE.replace('<q>', '"').replace('</q>', '"'), s: 'תהלים נ, כג', sotah: true },
    { t: 'וְהִנְנִי רוֹאֶה צֹרֶךְ לָאָדָם שֶׁיִּהְיֶה מְדַקְדֵּק וְשׁוֹקֵל דְּרָכָיו דְּבַר יוֹם בְּיוֹמוֹ כַּסּוֹחֲרִים הַגְּדוֹלִים אֲשֶׁר יְפַלְּסוּ תָּמִיד כָּל עִסְקֵיהֶם לְמַעַן לֹא יִתְקַלְקְלוּ, וְיִקְבַּע עִתִּים וְשָׁעוֹת לָזֶה שֶׁלֹּא יִהְיֶה מִשְׁקָלוֹ עֲרַאי, אֶלָּא בִּקְבִיעוּת גָּדוֹל, כִּי רַב הַתּוֹלָדָה הוּא', s: 'מסילת ישרים, פרק ג', f: ['כסוחרים הגדולים', /מסילת ישרים/] },
    { t: 'אשרי אדם שומע לי לשקוד על דלתותי יום יום לשמור מזוזות פתחי, כי מוצאי מצא חיים ויפק רצון מה\'', s: 'משלי ח, לד–לה', f: ['לשקד על דלתתי', /משלי/] },
    { t: '"המושלים" – אלו המושלים ביצרם. "בואו חשבון" – בואו ונחשב חשבונו של עולם; הפסד מצוה כנגד שכרה, ושכר עבירה כנגד הפסדה', s: 'בבא בתרא עח ע"ב', f: ['בואו ונחשב חשבונו של עולם', /בבא בתרא/] },
    { t: 'לעולם ישלש אדם שנותיו: שליש במקרא, שליש במשנה, שליש בתלמוד. מי יודע כמה חיי? לא צריכא ליומי', s: 'קידושין ל ע"א', f: ['לעולם ישלש אדם שנותיו', /קידושין/] },
    { t: 'רבי עקיבא אומר: זמר בכל יום, זמר בכל יום', s: 'סנהדרין צט ע"א–ע"ב', f: ['זמר בכל יום', /סנהדרין/] },
    { t: 'תורה ניתנה בארבעים, ונשמה נוצרה בארבעים. כל המשמר תורתו – נשמתו משתמרת', s: 'מנחות צט ע"ב', f: ['נשמה נוצרה בארבעים', /מנחות/] },
    { t: 'שמא יאמר: נצרתי לשוני מרע ושפתי מדבר מרמה, אלך ואתגרה בשינה? תלמוד לומר: "סור מרע ועשה טוב", ואין "טוב" אלא תורה', s: 'עבודה זרה יט ע"ב', f: ['אלך ואתגרה בשינה', /עבודה זרה/] },
    { t: 'וחוט המשולש לא במהרה ינתק – לימוד המשולש בשלשה אלו לא במהרה ינתק, שלא ישתכח מן הלב', s: 'בן יהוידע, עבודה זרה יט ע"ב', f: ['לימוד המשולש', /בן יהוידע/] },
    { t: 'החשבון עם הנפש הוא השתדלות האדם בעניני תורתו ועולמו בינו ובין שכלו, כדי שידע בזה מה שיש לו ומה שיש עליו מן החובות', s: 'חובות הלבבות, שער חשבון הנפש, פרק א', f: ['השתדלות האדם בעניני תורתו', /חובות הלבבות/] },
    { t: 'אמר רבי אלעזר: כל אדם לעמל נברא, שנאמר "כי אדם לעמל יולד". איני יודע אם לעמל פה נברא אם לעמל מלאכה נברא... הוי אומר לעמל תורה נברא', s: 'סנהדרין צט ע"ב', f: ['כל אדם לעמל נברא', /סנהדרין/] },
    { t: 'זה מעשה שלו, וזה מעשה שלי, למה לנו לדבר מאחרים?', s: 'סיפורי מעשיות לר\' נחמן' },
    { t: 'לולי תורתך שעשועי אז אבדתי בעניי', s: 'תהלים קיט, צב' },
    { t: 'המאירי והמהרש"א מביאים את המדרש על הפסוק "סור מרע ועשה טוב" – שאל יפרוש אדם לעסוק בשינה יתרה כדי להינצל מחטא, אלא יעסוק בתורה שהיא המגינה מן החטא', s: 'מאירי ומהרש"א' },
    { t: 'לימוד משולש – מקרא, משנה ותלמוד – מגדיל את הזיכרון ומונע שכחה: "חוט המשולש לא במהרה ינתק"', s: 'בן יהוידע' },
    { t: 'על המאמין לדקדק בתכלית יכולתו במה שחייב, ומה שאינו יכול להשיג במעשה – ישתדל להשיגו בידיעה וברצון', s: 'חובות הלבבות, שער חשבון הנפש' }
  ];
  var JOKES = [
    'הטיימר אמר "נגמר הזמן". הגמרא ענתה: "תא שמע".',
    'סימנתי ✓ על הדף היומי בלי ללמוד. הגמרא שאלה: "מנא הני מילי?"',
    'האחוזים ירדו מתחת ל־50. הגמרא אמרה: "תיובתא". מכתב מאליהו אמר: "להיערך מחדש".'
  ];
  function dayNo() { var d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5); }
  async function openMus(m) {
    if (m.sotah) return openQuote();
    if (!m.f) { toast('הספר הזה לא נמצא בספרייה'); return; }
    try {
      var fr = await KV.call('search.fullText', { query: m.f[0], limit: 20 });
      var hs = fr && fr.success && Array.isArray(fr.data) ? fr.data : [], h = hs.find(function (x) { return x && x.type !== 'pdf' && m.f[1].test(x.book || x.title || ''); });
      if (h) { var r = await KV.call('reader.openBook', { bookId: h.book, index: h.index, markText: m.f[0], navigateToPositionIfReused: true }); if (r && r.success && r.data !== false) return; return KV.openAt(h.book, h.index); }
    } catch (e) {}
    toast('לא מצאתי את המקור בספרייה');
  }
  function fitMus() {   // לא גדול יותר מהיום: לכל היותר שתי שורות בגודל הרגיל – ארוך יותר מקטין את הגופן
    var b = $('nxMusA'), qt = b && b.querySelector('.qt'); if (!qt) return;
    var base = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--font-size-base')) || 18, sz = base;
    qt.style.fontSize = sz + 'px'; var maxH = base * 1.5 * 2.15;
    while (qt.offsetHeight > maxH && sz > 12) { sz -= .5; qt.style.fontSize = sz + 'px'; }
  }
  function renderMus() {
    var all = MUS.concat((window.kvMine ? kvMine() : []).map(function (t) { return { t: t, mine: true }; })), dn = dayNo();
    var m = dn % 14 === 3 ? { t: JOKES[Math.floor(dn / 14) % JOKES.length], joke: true } : all[dn % all.length];   // בדיחה – פעם בשבועיים, כל פעם אחרת
    $('nxMus').innerHTML = '<div class="nx-quote" id="nxMusA"><span class="qt">' + (m.joke ? '😊 ' : '') + esc(m.t) + (m.s ? ' <span class="qs">(' + esc(m.s) + ')</span>' : '') + '</span></div>';
    if (m.sotah || m.f) { $('nxMusA').style.cursor = 'pointer'; $('nxMusA').title = 'לחיצה – פותח את המקור'; $('nxMusA').onclick = function () { openMus(m); }; }   // 0.6.9: הלחיצה חזרה
    requestAnimationFrame(fitMus);
  }
  addEventListener('resize', function () { if ($('nxMusA')) fitMus(); });
  window.kvMus = MUS; window.kvRenderMus = renderMus;

  /* דו"ח חודשי */
  modal('nxRepOv', 'דו"ח שעות כולל', '<div id="nxRep"></div><div style="display:flex;justify-content:space-between;margin-top:14px"><span>שם: ______________</span><span>חתימה: ______________</span></div>', '<button class="btn" id="nxRepCopy">העתק לוורד</button><span class="sp"></span><button class="btn pri" data-close="nxRepOv">סגור</button>', 640);
  $('nxRepBtn').onclick = function () {
    var r = monthRange(new Date()), rows = '', tot = 0;
    for (var d = new Date(r[0]); d <= r[1] && d <= new Date(); d = addD(d, 1)) { var ds = iso(d), s = nx.k.sessions[ds]; if (!s || !s.length) continue; var m = dayMin(ds); tot += m;
      rows += '<tr><td>' + DOWS[d.getDay()] + '\' ' + gem(hDay(d)) + '</td><td>' + d.getDate() + '/' + (d.getMonth() + 1) + '</td><td>' + s.map(function (x) { return 'מ־' + x[0] + ' עד ' + x[1]; }).join('<br>') + '</td><td>' + hm(m) + '</td></tr>'; }
    $('nxRep').innerHTML = '<div class="sub">' + hMon(new Date()) + ' · סך הכל: ' + hmw(tot) + '</div><table class="nx-rep"><tr><th>יום</th><th>תאריך</th><th>כניסה ויציאה</th><th>שעות</th></tr>' + rows + '<tr><th colspan="3">סך הכל</th><th>' + hm(tot) + '</th></tr></table>';
    open('nxRepOv');
  };
  $('nxRepCopy').onclick = function () { var t = $('nxRep').innerText; if (navigator.clipboard) navigator.clipboard.writeText(t); toast('הדו"ח הועתק – אפשר להדביק בוורד'); };

  /* הודעות אחרי חודש – באמצע המסך, אחת אחרי השנייה */
  modal('nxMsgOv', 'הודעות', '<div class="nx-q"><span id="nxQC"></span><span><button class="nx-x" id="nxQP" title="הקודמת">‹</button><button class="nx-x" id="nxQN" title="הבאה">›</button></span></div><div id="nxQB"></div>', '<span class="sp"></span><span id="nxQA"></span>', 480);
  var Q = [], qi = 0;
  function drawQ() { var m = Q[qi]; $('nxQC').textContent = 'הודעה ' + (qi + 1) + ' מתוך ' + Q.length; document.querySelector('#nxMsgOv .mh b').textContent = m.t; $('nxQB').innerHTML = m.b; $('nxQA').innerHTML = m.a; }
  function qGo(d) { qi += d; if (qi >= Q.length) { close('nxMsgOv'); nx.k.asked = true; saveNx(); return; } if (qi < 0) qi = 0; drawQ(); }
  $('nxQP').onclick = function () { qGo(-1); }; $('nxQN').onclick = function () { qGo(1); };
  $('nxQA').onclick = function (e) { var b = e.target.closest('[data-q]'); if (!b) return; if (b.dataset.q === 'goal') { nx.k.goal = +$('nxGoalIn').value || null; saveNx(); renderBoard(); toast('היעד נקבע'); } if (b.dataset.q === 'rep') { close('nxMsgOv'); $('nxRepBtn').click(); return; } qGo(1); };
  function monthMsgs() {
    var t = 0, n = 0; Object.keys(nx.k.sessions).forEach(function (ds) { var m = dayMin(ds); if (m) { t += m; n++; } }); var a = n ? t / n : 0;
    Q = [];
    if (!nx.k.goal) Q.push({ t: 'עבר חודש של מעקב', b: '<div class="sub">הממוצע שלך בימי הכולל:</div><div class="nx-big">' + hmw(a) + '</div><div>כדי להילחם במקום שבו אפשר לנצח, אנו מציעים יעד קרוב לממוצע:</div><div style="text-align:center;margin:10px 0"><input type="number" id="nxGoalIn" value="' + (Math.round(a / 60 * 2) / 2) + '" style="width:70px"> שעות ביום</div>', a: '<button class="btn" data-q="later">אחר כך</button> <button class="btn pri" data-q="goal">קבע יעד</button>' });
    Q.push({ t: 'סיכום החודש בכולל', b: '<div class="nx-stats" style="grid-template-columns:1fr 1fr"><div class="nx-stat"><b>' + hmw(t) + '</b><span>סך הכל</span></div><div class="nx-stat"><b>' + n + '</b><span>ימים בכולל</span></div></div>', a: '<button class="btn" data-q="rep">לדו"ח החודשי</button> <button class="btn pri" data-q="next">הבא</button>' });
    Q.push({ t: 'ההספקים בחודש שעבר', b: items.map(function (it) { var p = calcPct(it.id), c = cls(p); return '<div class="nx-qi">' + kvIcon(it) + '<span style="flex:1">' + esc(it.title) + '</span><span class="nx-pill ' + c + '">' + p + '%</span><span class="sub" style="margin:0;min-width:110px">' + (c === 'pg' ? 'כובש את היעד' : c === 'po' ? 'בשדה הקרב' : 'לסגת ולהיערך מחדש') + '</span></div>'; }).join(''), a: '<button class="btn pri" data-q="end">סיום</button>' });
    qi = 0; drawQ(); open('nxMsgOv');
  }
  window.kvMonthMsgs = monthMsgs;
  function checkMonth() { if (!nx.k.asked && nx.k.firstDay && (Date.now() - new Date(nx.k.firstDay + 'T00:00')) / 864e5 >= 30) monthMsgs(); }

  /* "שכחת לצאת?" – 5 דקות אחרי סוף הכולל */
  modal('nxForgotOv', 'שכחת לצאת?', '<div class="sub" id="nxFgT"></div><div class="orow"><span class="ol">מתי יצאת?</span><input type="text" id="nxFgV" style="width:80px"></div>', '<button class="btn" id="nxFgStay">אני עדיין בכולל</button><span class="sp"></span><button class="btn pri" id="nxFgSave">שמור יציאה</button>', 440);
  function okT(v) { return /^\d{1,2}:\d{2}$/.test(String(v || '')); }
  function lastEnd() {   /* 0.9.1: סוף הכולל – רק מסדרים תקינים; 00:00 = חצות; null כשאין */
    var e = null; (nx.k.sedarim || []).forEach(function (s) { if (!s || !okT(s[0]) || !okT(s[1])) return; var a = mins(s[0]), b = mins(s[1]); if (b <= a) b += 1440; e = e == null ? b : Math.max(e, b); });
    return e;
  }
  function forgotDue() {   /* רק אם נכנסת לפני סוף הכולל, ועברו 5 דקות מהסוף */
    var e = lastEnd(); if (e == null || !nx.k.inAt) return false;
    var dayOff = nx.k.inDay && nx.k.inDay < iso(new Date()) ? 1440 : 0, now = nowMin() + dayOff, inM = mins(nx.k.inAt);
    return inM < e && now >= e + (nx.k.remind || 5);
  }
  function showForgot() { var e = tt((lastEnd() || 0) % 1440); $('nxFgT').textContent = 'אתה רשום בכולל מאז ' + (nx.k.inAt || '16:05') + ', והכולל הסתיים ב־' + e + '.'; $('nxFgV').value = e; open('nxForgotOv'); }
  window.kvForgot = showForgot;
  $('nxFgStay').onclick = function () { close('nxForgotOv'); nx.k.snooze = iso(new Date()); saveNx(); };
  $('nxFgSave').onclick = async function () { var v = normT($('nxFgV').value); if (nx.k.inAt && v !== nx.k.inAt) daySes(nx.k.inDay || iso(new Date())).push([nx.k.inAt, v]); nx.k.inAt = null; if (!(await saveNx())) return; syncToolbar(); close('nxForgotOv'); renderBoard(); toast('נשמרה יציאה ב־' + v); prayAfter(); };
  setInterval(function () { if (nx.k.inAt && nx.k.snooze !== iso(new Date()) && forgotDue() && !$('nxForgotOv').classList.contains('on')) showForgot(); }, 60000);

  /* סוף זמן: גלינג גלינג + קונפטי (כשהתוסף מוצג) */
  var _timeUp = window.timeUp;
  window.timeUp = function () { _timeUp(); try { confetti(); } catch (e) {} };


  /* ---------- הסבר ליד העכבר (במקום ה-title של הדפדפן, שמופיע בפינה) ---------- */
  /* כמו ה-Tooltip של אוצריא (Flutter): מתחת לפריט, ממורכז, אחרי השהיה קצרה, עם דהייה */
  var tipEl = document.createElement('div'); tipEl.className = 'nx-tip'; document.body.appendChild(tipEl);
  var tipT = null, tipFor = null;
  function tipHide() { clearTimeout(tipT); tipFor = null; tipEl.classList.remove('on'); }
  document.addEventListener('mouseover', function (e) {
    var el = e.target.closest && e.target.closest('[title],[data-tip]'); if (!el || el === tipFor) return;
    if (el.hasAttribute('title')) { el.dataset.tip = el.getAttribute('title'); el.removeAttribute('title'); }
    if (!el.dataset.tip) return; tipHide(); tipFor = el;
    tipT = setTimeout(function () {
      if (tipFor !== el || !el.isConnected) return; tipEl.textContent = el.dataset.tip;
      var r = el.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight, x = r.left + r.width / 2 - w / 2, y = r.bottom + 6;
      if (y + h > innerHeight - 4) y = r.top - h - 6;
      tipEl.style.left = Math.max(4, Math.min(innerWidth - w - 4, x)) + 'px'; tipEl.style.top = y + 'px'; tipEl.classList.add('on');
    }, 600);
  });
  document.addEventListener('mouseout', function (e) { if (tipFor && !tipFor.contains(e.relatedTarget)) tipHide(); });
  document.addEventListener('mousedown', tipHide); document.addEventListener('scroll', tipHide, true);

  /* ---------- סנכרון עם ההערות שבספר ----------
     הערה שכתבת היום בספר של לימוד שסימנת "בוצע" – נכנסת כסיכום של אותו יום (אם עוד אין סיכום). */
  var notesState = { seen: {}, day: {}, skip: [] };
  async function loadNotesState() { if (window.kvNotesOff && kvNotesOff()) return; var v = await KV.sget('noteSync'); if (v && typeof v === 'object') notesState = { seen: v.seen || {}, day: v.day || {}, skip: v.skip || [] }; }
  function saveNotesState() { KV.sset('noteSync', notesState); }
  async function listNotes(b) { var r = await KV.call('notes.list', { bookId: b }); var d = r && r.success && r.data; return Array.isArray(d) ? d : (d && Array.isArray(d.notes) ? d.notes : []); }
  function noteDate(n) { var v = n.updatedAt || n.modifiedAt || n.lastModified || n.createdAt || n.created || n.date; if (!v) return null; var d = new Date(v); return isNaN(d) ? null : iso(d); }
  async function snapNotes(b) {   // תמונת מצב של ההערות בספר, פעם ביום – כדי לזהות מה נכתב היום
    var t = iso(new Date()); if ((window.kvNotesOff && kvNotesOff()) || !b || notesState.day[b] === t) return;
    var ns = await listNotes(b); notesState.seen[b] = ns.map(function (n) { return String(n.id); }); notesState.day[b] = t; saveNotesState();
  }
  window.kvNoteSeen = function (b, text) { if (window.kvNotesOff && kvNotesOff()) return; notesState.skip.push(String(text).slice(0, 80)); notesState.skip = notesState.skip.slice(-50); saveNotesState(); };
  /* כל הערה שנכתבה היום בספר של הלימוד – נכנסת לסיכומים כרשומה נפרדת "מהערה בספר" של אותו יום.
     לא נוגעים בסיכום שכתבת בעצמך. הערה שנכנסה פעם אחת – לא נכנסת שוב. */
  function noteTxt(n) { return String(n.contentPlain || n.content || '').replace(/<[^>]*>/g, '').trim(); }
  async function syncOne(it, S, t) {
    var b = it.fin && it.fin.b || (it._p && it._p.b); if (!b) return 0;
    var ns = await listNotes(b), seen = notesState.seen[b] || [];
    var fresh = ns.filter(function (n) {
      var txt = noteTxt(n); if (!txt || /^סיכום הספקים/.test(txt) || seen.indexOf(String(n.id)) >= 0) return false;
      if (notesState.skip.some(function (x) { return txt.indexOf(x) === 0 || x.indexOf(txt.slice(0, 40)) === 0; })) return false;
      var nd = noteDate(n); return nd ? nd === t : notesState.day[b] === t;
    });
    if (!fresh.length) return 0;
    var list = S[it.id] = S[it.id] || [], ent = list.find(function (x) { return x.note && x.date === t; });
    var add = fresh.map(noteTxt).join('\n\n'), f0 = fresh[0];
    if (ent) ent.t = ent.t + '\n\n' + add;
    else list.push({ d: kvHebLabel(new Date()), date: t, s: it.st || 0, t: add, ref: { b: b, i: f0.lineNumber != null ? f0.lineNumber : f0.line }, note: true });
    fresh.forEach(function (n) { seen.push(String(n.id)); }); notesState.seen[b] = seen.slice(-300);
    return fresh.length;
  }
  var syncBusy = false;
  async function syncNotes(only) {
    if (!KV.HAS || !window.kvSummaries || syncBusy || (window.kvNotesOff && kvNotesOff())) return 0;
    syncBusy = true; var S = kvSummaries(), t = iso(new Date()), added = 0;
    try { for (var k = 0; k < items.length; k++) { if (only && items[k].id !== only.id) continue; added += await syncOne(items[k], S, t); } }
    finally { syncBusy = false; }
    if (added) { saveNotesState(); window.kvSave && kvSave(); render(); if (!only) toast(added === 1 ? 'הערה מהספר נוספה לסיכומים' : added + ' הערות מהספר נוספו לסיכומים'); }
    return added;
  }
  window.kvSyncNotes = syncNotes;
  var _openSum2 = window.openSummary;
  window.openSummary = function (it) {
    _openSum2(it);
    syncNotes(it).then(function (n) {
      if (!n || !$('sumOv').classList.contains('on') || curItem !== it) return;
      $('prevSums').innerHTML = kvPrevSums(it);
      var mb = $('sumBody'); mb.scrollTop = mb.scrollHeight;
    });
  };
  var _openReader2 = window.openReader;
  window.openReader = async function (it) { var b = (it.fin && it.fin.b) || (it._p && it._p.b); if (b && !(window.kvNotesOff && kvNotesOff())) snapNotes(b); return _openReader2(it); };
  if (KV.HAS) Otzaria.on('plugin.resumed', function () { setTimeout(syncNotes, 800); });

  /* ---------- טעינה ---------- */
  var nxBootRun = null, resolveNxBoot, rejectNxBoot;
  window.kvNxBoot = new Promise(function (resolve, reject) { resolveNxBoot = resolve; rejectNxBoot = reject; });
  window.kvNxBoot.catch(function () {});
  async function nxBoot() {
    await window.kvBoot;
    var s = await KV.sget('nx'); if (s) { Object.keys(s).forEach(function (k) { if (k === 'k' || k === 'pray') Object.assign(nx[k], s[k]); else nx[k] = s[k]; }); }
    nxSaved = copyValue(nx);
    window.kvListRevision = (window.kvListRevision || 0) + 1;
    applyPray(); lScale = nx.lscale || 1; lApplyScale(); syncToolbar();
    render(); renderMus(); KV.clearOurHighlights && KV.clearOurHighlights();   // ניקוי מרקור ישן של גרסאות קודמות
    if (items.length && !document.querySelector('#setup.on')) bt.click();
    await applyDone(); checkMonth(); await clockFlag(); if (!(window.kvNotesOff && kvNotesOff())) { await loadNotesState(); setTimeout(syncNotes, 1500); }
  }
  if (KV.HAS) Otzaria.on('plugin.resumed', async function () { await reloadNx(); await applyDone(); if ($('v-board').classList.contains('on')) renderBoard(); });
  function beginNxBoot() { if (!nxBootRun) nxBootRun = nxBoot().then(resolveNxBoot, rejectNxBoot); return nxBootRun; }
  if (KV.HAS) Otzaria.on('plugin.boot', beginNxBoot); else setTimeout(beginNxBoot, 0);
})();
