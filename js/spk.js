/* הספקים – פעולות משותפות לדף התוסף ולדף הרקע: טיימר, שעות כולל, "סיימתי כאן" */
(function () {
  function pad(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  async function getNx() { var n = await KV.sget('nx'); n = n && typeof n === 'object' ? n : {}; n.k = n.k || {}; n.k.sessions = n.k.sessions || {}; n.timerMin = n.timerMin || 30; return n; }
  async function getTimer() { var t = await KV.sget('timer'); return t && typeof t === 'object' ? t : null; }
  // This queue coordinates this runtime only; storage has no cross-WebView CAS.
  var writes = Promise.resolve(), actions = {}, menuRegistered = false, doneSerial = 0, localDoneKeys = new Set();
  var doneSource = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  function serial(fn) { var p = writes.then(fn); writes = p.catch(function () {}); return p; }
  async function put(key, value) { if (!(await KV.sset(key, value))) throw new Error('Could not save ' + key); }
  function sessionId(t) { return t.sessionId || String(t.startAt) + ':' + String(t.endAt); }
  function sameTimer(t, expected) { return !expected || !!t && sessionId(t) === sessionId(expected) && t.endAt === expected.endAt && t.paused === expected.paused && t.book === expected.book && !!t.away === !!expected.away; }
  async function enqueueDone(event) {
    var id = Date.now().toString(36) + '-' + doneSource + '-' + (++doneSerial).toString(36).padStart(10, '0'), key = 'done:' + id;
    event.operationId = id; await put(key, event); if (!KV.HAS) localDoneKeys.add(key); return event;
  }
  function legacyKey(event, i) { return 'legacy:' + i + ':' + String(event && event.ts || 0); }
  function addSpan(t, end) {
    var start = t.activeAt || t.startAt;
    t.spans = Array.isArray(t.spans) ? t.spans : [];
    if (start && end > start) t.spans.push([start, end]);
    delete t.activeAt;
  }
  function saveSpan(k, span) {
    var start = +span[0], end = +span[1];
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;
    /* 1.0.1: השעות נספרות ביום שבו התחיל השעון – קטע של פחות מיממה נרשם כולו ביום ההתחלה (22:00–02:00) */
    var s0 = new Date(start), e0 = new Date(end);
    if (end - start < 864e5 && s0.getTimezoneOffset() === e0.getTimezoneOffset()) {
      var a0 = hm(s0), b0 = hm(e0); if (b0 === '00:00' && iso(e0) !== iso(s0)) b0 = '24:00';
      if (a0 !== b0) (k.sessions[iso(s0)] = k.sessions[iso(s0)] || []).push([a0, b0]);
      return;
    }
    while (start < end) {
      var s = new Date(start), midnight = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 1).getTime();
      var until = Math.min(end, midnight), offset = s.getTimezoneOffset();
      if (new Date(until - 1).getTimezoneOffset() !== offset) {
        // The stored session format is wall-clock minutes. Split at a DST
        // boundary so a repeated/skipped hour cannot turn into a 24-hour span.
        var lo = start, hi = until - 1;
        while (lo < hi) { var mid = Math.floor((lo + hi) / 2); if (new Date(mid).getTimezoneOffset() === offset) lo = mid + 1; else hi = mid; }
        until = lo;
      }
      var a = hm(s), wallEnd = new Date(until - offset * 60000);
      var b = until === midnight ? '24:00' : pad(wallEnd.getUTCHours()) + ':' + pad(wallEnd.getUTCMinutes());
      if (a !== b) (k.sessions[iso(s)] = k.sessions[iso(s)] || []).push([a, b]);
      start = until;
    }
  }
  var SPK = {
    getNx: getNx,
    getTimer: getTimer,
    updateNx: function (change) { return serial(async function () { var n = await getNx(); if (await change(n) !== false) await put('nx', n); return n; }); },
    /* טיימר: {endAt, startAt} רץ · {paused: ms} מושהה · null כבוי */
    timerRunning: async function () { var t = await getTimer(); return !!(t && t.endAt && t.endAt > Date.now()); },
    timerStart: async function (min, expected) {
      var n = await getNx(), t = await getTimer(), now = Date.now(), resume = !min && t && t.paused;
      if (!sameTimer(t, expected)) return t;
      if (min) { n.timerMin = min; await put('nx', n); }
      var next = resume ? Object.assign({}, t) : { startAt: now, title: (t && t.title) || 'טיימר', book: (t && t.book) || null };
      next.sessionId = next.sessionId || now.toString(36) + '-' + Math.random().toString(36).slice(2);
      next.endAt = now + (resume ? t.paused : n.timerMin * 60000); next.activeAt = now;
      delete next.paused; delete next.away;
      await put('timer', next); await SPK.syncToolbar(next, n); return next;
    },
    timerPause: async function (away, expected) {
      var t = await getTimer(), now = Date.now();
      if (!sameTimer(t, expected)) return t;
      if (t && t.endAt > now) {
        addSpan(t, now); t.paused = t.endAt - now; t.away = !!away; delete t.endAt;
        await put('timer', t);
      }
      await SPK.syncToolbar(t); return t;
    },
    timerToggle: async function () { if (await SPK.timerRunning()) return actions.timerPause(); return actions.timerStart(); },
    setTimer: async function (t) {
      t = Object.assign({}, t); t.activeAt = t.activeAt || t.startAt || Date.now();
      t.sessionId = t.sessionId || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
      await put('timer', t); await SPK.syncToolbar(t); return t;
    },
    stopTimer: async function () { await put('timer', null); await SPK.syncToolbar(null); },
    bindTimerBook: async function (book, expected) { var t = await getTimer(); if (sameTimer(t, expected) && t && t.endAt && !t.free && book && t.book !== book) {   /* 1.1: שעון מהכרטיס (free) – לא נקשר לספר */ t.book = book; await put('timer', t); } return t; },
    finishTimer: async function (expected) {
      var t = await getTimer();
      if (!t || !t.endAt || t.endAt > Date.now() || t.endAt !== expected.endAt || sessionId(t) !== sessionId(expected)) return null;
      await actions.timerEnded(t); await put('timer', null); await SPK.syncToolbar(null); return t;
    },
    timerEnded: async function (t) {   // בסיום: צירוף לשעות הכולל לפי בחירת המשתמש
      var n = await getNx(); if (!n.k.timerCounts || n.k.inAt || !t || !t.startAt) return;
      var id = sessionId(t); if (n.k.lastTimerSession === id) return;
      // Count running spans, including sleep up to the deadline, never a pause
      // or the delay between the deadline and the background resuming.
      t = Object.assign({}, t, { spans: (t.spans || []).slice() });
      if (t.endAt) addSpan(t, Math.min(Date.now(), t.endAt));
      t.spans.forEach(function (span) { saveSpan(n.k, span); });
      n.k.lastTimerSession = id; await put('nx', n);
    },
    /* יציאה ביום אחר מהכניסה: עד יממה – הכל ביום הכניסה (1.0.1); יותר – מתחלק לפי ימים (0.9.1) */
    closeSes: function (k, now) {
      var t = hm(now), today = iso(now), dk = k.inDay || today;
      function push(d, a, b) { if (a !== b) (k.sessions[d] = k.sessions[d] || []).push([a, b]); }
      var nd = new Date(dk + 'T12:00'); nd.setDate(nd.getDate() + 1);
      if (dk >= today) push(today, k.inAt, t);
      /* 1.0.1: השעות נספרות ביום שבו נכנסת – 22:00 בחמישי עד 02:00 בשישי = 4 שעות בחמישי (פחות מיממה) */
      else if (iso(nd) === today && t <= k.inAt) push(dk, k.inAt, t === '00:00' ? '24:00' : t);
      else {   // יותר מיממה (שכחת לצאת) – אי אפשר לרשום יותר מ־24 שעות ביום אחד, ולכן מתחלק כמו קודם
        push(dk, k.inAt, '24:00');
        var d = new Date(dk + 'T12:00'); d.setDate(d.getDate() + 1);
        for (var g = 0; g < 60 && iso(d) < today; g++) { push(iso(d), '00:00', '24:00'); d.setDate(d.getDate() + 1); }
        push(today, '00:00', t);
      }
      k.inAt = null; k.inDay = null;
    },
    /* שעות כולל: כניסה / יציאה */
    punch: async function () {
      var n = await getNx(), now = new Date(), t = hm(now), msg;
      if (!n.k.inAt) { n.k.inAt = t; n.k.inDay = iso(now); msg = 'נרשמה כניסה לכולל ב־' + t; }
      else { SPK.closeSes(n.k, now); msg = 'נרשמה יציאה מהכולל ב־' + t; }
      if (!n.k.firstDay) n.k.firstDay = iso(now);
      await put('nx', n); await SPK.syncToolbar(undefined, n); return msg;
    },
    /* התפריט של החץ ליד השעון */
    syncToolbar: async function (t, n) {
      if (!KV.HAS) return;
      var snapshots = await Promise.all([t === undefined ? getTimer() : t, n === undefined ? getNx() : n]);
      t = snapshots[0]; n = snapshots[1]; var run = !!(t && t.endAt && t.endAt > Date.now());
      var ch = [{ id: 'spk-run', type: 'button', title: run ? 'השהה טיימר' : (t && t.paused ? 'המשך טיימר' : 'הפעל טיימר'), icon: run ? 'pause_24_regular' : 'play_24_regular' }];
      if (run || (t && t.paused)) ch.push({ id: 'spk-add3', type: 'button', title: 'הוסף 3 דקות', icon: 'add_24_regular' });
      ch.push({ id: 'spk-set', type: 'button', title: 'הגדר זמן…', icon: 'timer_24_regular' },
        { id: 'spk-k', type: 'button', title: n.k.inAt ? 'יצאתי מהכולל' : 'נכנסתי לכולל', icon: n.k.inAt ? 'stop_24_regular' : 'play_circle_24_regular' },
        { id: 'kviut-open', type: 'button', title: 'לוח חודשי', icon: 'calendar_ltr_24_regular', openPlugin: true, param: 'board' });
      return KV.toolbarPatch({ children: ch });
    },
    timerAdd: async function (min) {
      var t = await getTimer(); if (!t) return false;
      if (t.endAt) {
        if (t.endAt < Date.now()) { addSpan(t, t.endAt); t.activeAt = Date.now(); }
        t.endAt = Math.max(Date.now(), t.endAt) + min * 60000;
      } else if (t.paused) t.paused += min * 60000; else return false;
      await put('timer', t); await SPK.syncToolbar(t); return true;
    },
    /* "סיימתי את הלימוד כאן" – נשמר, ודף התוסף מחיל כשחוזרים אליו */
    addDone: async function (b, i) {
      return enqueueDone({ b: b, i: i, ts: Date.now() });
    },
    pendingDone: async function () {
      var keys = Array.from(localDoneKeys), out = [];
      if (KV.HAS) { var r = await KV.call('storage.list', {}); keys = KV.dataOf(r); if (!Array.isArray(keys)) throw new Error('Invalid stored key list'); }
      keys = keys.filter(function (key) { return typeof key === 'string' && key.indexOf('done:') === 0; }).sort();
      for (var at = 0; at < keys.length; at += 4) {
        var batch = keys.slice(at, at + 4), events = await Promise.all(batch.map(function (key) { return KV.sget(key); }));
        events.forEach(function (event, i) { if (event && typeof event === 'object') out.push(Object.assign({}, event, { operationId: event.operationId || batch[i].slice(5), _queueKey: batch[i] })); });
      }
      // Old releases used one array. Ack each exact entry independently so
      // interrupted migration and partial user choices never rewrite the queue.
      var legacy = await KV.sget('pendingDone');
      if (Array.isArray(legacy)) for (var i = 0; i < legacy.length; i++) {
        var event = legacy[i]; if (!event || typeof event !== 'object') continue;
        var key = legacyKey(event, i), value = JSON.stringify(event), ack = await KV.sget('doneAck:' + key);
        if (ack !== value) out.push(Object.assign({}, event, { operationId: key + ':' + value, _queueKey: key, _legacyValue: value }));
      }
      return out.sort(function (a, b) { return (+a.ts || 0) - (+b.ts || 0) || (a._queueKey < b._queueKey ? -1 : a._queueKey > b._queueKey ? 1 : 0); });
    },
    ackDone: async function (events) {
      var legacyAck = false;
      for (var i = 0; i < events.length; i++) {
        var event = events[i], key = event && event._queueKey; if (typeof key !== 'string') continue;
        if (key.indexOf('done:') === 0) { await put(key, null); localDoneKeys.delete(key); }
        else if (key.indexOf('legacy:') === 0 && typeof event._legacyValue === 'string') { await put('doneAck:' + key, event._legacyValue); legacyAck = true; }
      }
      if (legacyAck) {
        var legacy = await KV.sget('pendingDone'), all = Array.isArray(legacy);
        if (all) for (var j = 0; j < legacy.length; j++) {
          if (await KV.sget('doneAck:' + legacyKey(legacy[j], j)) !== JSON.stringify(legacy[j])) { all = false; break; }
        }
        // New producers never write this legacy array. Keep the small ack
        // records so an already-read legacy event remains recognisable on retry.
        if (all) await put('pendingDone', null);
      }
    },
    registerMenu: function () {
      if (!KV.HAS || menuRegistered) return;
      menuRegistered = true;
      return KV.call('reader.addContextMenuItem', { id: 'spekim-done', title: 'סיימתי את הלימוד כאן', icon: 'checkmark_24_regular', contexts: ['reader-book', 'reader-selection'] }).then(function (r) { if (!r || !r.success) menuRegistered = false; return r; }, function (e) { menuRegistered = false; throw e; });
    },
    /* מהלחיצה הימנית: הספר והפסקה שעליה לחצו (sectionIndex), לא רק המקום בתצוגה */
    ctxPlace: function (ev) { var sel = ev && ev.selection || {};
      return { b: sel.bookId || sel.currentBookId || ev.currentBookId || ev.currentBook, i: typeof sel.sectionIndex === 'number' ? sel.sectionIndex : (typeof sel.currentIndex === 'number' ? sel.currentIndex : ev.currentIndex) }; },
    iso: iso, hm: hm,
    /* 0.6.9: מסמן "סיימתי כאן" – מזהה את הלימוד, ממפה ממפרש לטקסט עצמו, שומר ומודיע מה נשמר */
    done: async function (pl) {
      if (!pl || !pl.b || typeof pl.i !== 'number') return;
      var index = await KV.sget('studyIndex'), st = index && index.v === 1 && Array.isArray(index.items) ? index : await KV.sget('state');
      var items = (st && st.items) || [], m = SPK.match(items, pl.b), i = pl.i, b = pl.b;
      if (m && m.comm) {   // סומן בתוך מפרש – מוצאים את השורה בספר עצמו
        var r = await KV.call('library.getLinks', { bookId: pl.b, index: i, startLine: i, endLine: i }), ls = r && r.success && r.data && (r.data.links || r.data) || [], hit = null;
        (Array.isArray(ls) ? ls : []).forEach(function (l) { var t = String(l.targetTitle || l.targetBook || l.bookId || '').replace(/["'״׳\s,]/g, ''); if (!hit && t === String(m.base).replace(/["'״׳\s,]/g, '')) hit = l; });
        if (hit && typeof (hit.targetLine != null ? hit.targetLine : hit.targetIndex) === 'number') { b = m.base; i = hit.targetLine != null ? hit.targetLine : hit.targetIndex; }
        else m = null;
      }
      if (m) { await enqueueDone({ b: b, i: i, ts: Date.now(), id: m.it.id, ovr: !m.same });
        KV.call('notifications.showInApp', { title: 'הספקים', message: 'נשמר: ' + m.it.title + ' – בפעם הבאה ממשיכים מכאן' }); }
      else { await enqueueDone({ b: pl.b, i: pl.i, ts: Date.now(), ask: true });
        KV.call('notifications.showInApp', { title: 'הספקים', message: 'לא זיהיתי לאיזה לימוד זה שייך – בכניסה לתוסף תבחר' }); }
    },
    /* 0.6.9: לאיזה לימוד שייך "סיימתי כאן" – גם במסכת/ספר אחר מאותה סדרה, וגם כשסימנו בתוך מפרש */
    match: function (items, b) {
      var B = ['ברכות','שבת','עירובין','פסחים','שקלים','יומא','סוכה','ביצה','ראש השנה','תענית','מגילה','מועד קטן','חגיגה','יבמות','כתובות','נדרים','נזיר','סוטה','גיטין','קידושין','בבא קמא','בבא מציעא','בבא בתרא','סנהדרין','מכות','שבועות','עבודה זרה','הוריות','זבחים','מנחות','חולין','בכורות','ערכין','תמורה','כריתות','מעילה','תמיד','נדה'];
      var N = ['יהושע','שופטים','שמואל א','שמואל ב','מלכים א','מלכים ב','ישעיהו','ירמיהו','יחזקאל','הושע','יואל','עמוס','עובדיה','יונה','מיכה','נחום','חבקוק','צפניה','חגי','זכריה','מלאכי','תהלים','תהילים','משלי','איוב','שיר השירים','רות','איכה','קהלת','אסתר','דניאל','עזרא','נחמיה','דברי הימים א','דברי הימים ב'];
      var C = ['בראשית','שמות','ויקרא','במדבר','דברים'];
      function nb(x) { return String(x || '').replace(/["'״׳\s,]/g, ''); }
      var raw = String(b || ''), comm = /^(.+?) על (.+)$/.exec(raw), base = comm ? comm[2] : raw, k = nb(base), kr = nb(raw);
      var L = (items || []).filter(function (x) { return !x.prayer && x.id !== 'po' && !x.outside; });
      function own(x) { return [x.bookOverride && x.bookOverride.bookId, x._p && x._p.b, x.fin && x.fin.b, x.pbook, x.book, x.n].filter(Boolean).map(nb); }
      var it = L.find(function (x) { return own(x).indexOf(kr) > -1; }) || L.find(function (x) { return own(x).indexOf(k) > -1; });
      if (!it) {
        function ser(s) { s = String(s || '').replace(/,/g, ''); var n = nb(s);
          if (B.map(nb).indexOf(n) > -1) return 'bavli'; if (/^תלמוד ירושלמי/.test(s)) return 'yer'; if (/^משנה תורה/.test(s)) return 'rambam'; if (/^משנה /.test(s)) return 'mishna';
          if (/^שולחן ערוך/.test(s)) return 'sa'; if (N.map(nb).indexOf(n) > -1) return 'nach'; if (C.indexOf(s.trim()) > -1) return 'chumash'; return ''; }
        function serIt(x) { if (x.n === 'תלמוד בבלי') return 'bavli'; if (x.n === 'תלמוד ירושלמי') return 'yer'; if (x.n === 'רמב"ם') return 'rambam'; if (x.c === 'משנה') return 'mishna';
          if (x.n === 'שולחן ערוך') return 'sa'; if (x.c === 'תנ"ך') return 'nach'; if (x.c === 'פרשת השבוע') return 'chumash'; return ser(x._p && x._p.b); }
        var s = ser(base); if (s) { var c2 = L.filter(function (x) { return serIt(x) === s; }); if (c2.length === 1) it = c2[0]; }
      }
      return it ? { it: it, base: base, comm: !!comm, same: own(it).indexOf(k) > -1 } : null;
    }
  };
  ['timerStart', 'timerPause', 'timerToggle', 'timerAdd', 'setTimer', 'stopTimer', 'bindTimerBook', 'finishTimer', 'timerEnded', 'punch', 'done', 'addDone', 'ackDone'].forEach(function (name) {
    actions[name] = SPK[name];
    SPK[name] = function () { var args = arguments; return serial(function () { return actions[name].apply(SPK, args); }); };
  });
  window.SPK = SPK;
})();
