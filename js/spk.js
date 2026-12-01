/* הספקים – פעולות משותפות לדף התוסף ולדף הרקע: טיימר, שעות כולל, "סיימתי כאן" */
(function () {
  function pad(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  async function getNx() { var n = await KV.sget('nx'); n = n && typeof n === 'object' ? n : {}; n.k = n.k || {}; n.k.sessions = n.k.sessions || {}; n.timerMin = n.timerMin || 30; return n; }
  async function getTimer() { var t = await KV.sget('timer'); return t && typeof t === 'object' ? t : null; }
  var SPK = {
    getNx: getNx,
    /* טיימר: {endAt, startAt} רץ · {paused: ms} מושהה · null כבוי */
    timerRunning: async function () { var t = await getTimer(); return !!(t && t.endAt && t.endAt > Date.now()); },
    timerStart: async function (min) {
      var n = await getNx(), t = await getTimer(), ms;
      if (min) { n.timerMin = min; await KV.sset('nx', n); ms = min * 60000; }
      else ms = t && t.paused ? t.paused : n.timerMin * 60000;
      await KV.sset('timer', { endAt: Date.now() + ms, startAt: (t && t.startAt && !min) ? t.startAt : Date.now(), title: (t && t.title) || 'טיימר', book: t && t.book && !min ? t.book : (t && t.book) || null });
      await SPK.syncToolbar();
    },
    timerPause: async function (away) { var t = await getTimer(); if (t && t.endAt) await KV.sset('timer', { paused: Math.max(1000, t.endAt - Date.now()), startAt: t.startAt, title: t.title, book: t.book || null, away: !!away }); await SPK.syncToolbar(); },
    timerToggle: async function () { if (await SPK.timerRunning()) await SPK.timerPause(); else await SPK.timerStart(); },
    timerEnded: async function (t) {   // בסיום: צירוף לשעות הכולל לפי בחירת המשתמש
      var n = await getNx(); if (!n.k.timerCounts || n.k.inAt || !t || !t.startAt) return;
      var s = new Date(t.startAt), e = new Date(); if (iso(s) !== iso(e)) return;
      (n.k.sessions[iso(e)] = n.k.sessions[iso(e)] || []).push([hm(s), hm(e)]); await KV.sset('nx', n);
    },
    /* 0.9.1: יציאה ביום אחר מהכניסה – מתחלק לפי ימים (עד 24:00, ימים שלמים, ומ־00:00) */
    closeSes: function (k, now) {
      var t = hm(now), today = iso(now), dk = k.inDay || today;
      function push(d, a, b) { if (a !== b) (k.sessions[d] = k.sessions[d] || []).push([a, b]); }
      if (dk >= today) push(today, k.inAt, t);
      else {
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
      await KV.sset('nx', n); await SPK.syncToolbar(); return msg;
    },
    /* התפריט של החץ ליד השעון */
    syncToolbar: async function () {
      if (!KV.HAS) return;
      var n = await getNx(), run = await SPK.timerRunning(), t = await getTimer();
      var ch = [{ id: 'spk-run', type: 'button', title: run ? 'השהה טיימר' : (t && t.paused ? 'המשך טיימר' : 'הפעל טיימר'), icon: run ? 'pause_24_regular' : 'play_24_regular' }];
      if (run || (t && t.paused)) ch.push({ id: 'spk-add3', type: 'button', title: 'הוסף 3 דקות', icon: 'add_24_regular' });
      ch.push({ id: 'spk-set', type: 'button', title: 'הגדר זמן…', icon: 'timer_24_regular' },
        { id: 'spk-k', type: 'button', title: n.k.inAt ? 'יצאתי מהכולל' : 'נכנסתי לכולל', icon: n.k.inAt ? 'stop_24_regular' : 'play_circle_24_regular' },
        { id: 'kviut-open', type: 'button', title: 'לוח חודשי', icon: 'calendar_ltr_24_regular', openPlugin: true, param: 'board' });
      return KV.call('reader.updateToolbarItem', { id: 'kviut-main', patch: { children: ch } });
    },
    timerAdd: async function (min) {
      var t = await getTimer(); if (!t) return false;
      if (t.endAt) t.endAt = Math.max(Date.now(), t.endAt) + min * 60000; else if (t.paused) t.paused += min * 60000; else return false;
      await KV.sset('timer', t); await SPK.syncToolbar(); return true;
    },
    /* "סיימתי את הלימוד כאן" – נשמר, ודף התוסף מחיל כשחוזרים אליו */
    addDone: async function (b, i) {
      var q = await KV.sget('pendingDone'); q = Array.isArray(q) ? q : [];
      q.push({ b: b, i: i, ts: Date.now() }); await KV.sset('pendingDone', q.slice(-20));
    },
    registerMenu: function () {
      if (!KV.HAS) return;
      KV.call('reader.addContextMenuItem', { id: 'spekim-done', title: 'סיימתי את הלימוד כאן', icon: 'checkmark_24_regular', contexts: ['reader-book', 'reader-selection'] });
    },
    /* מהלחיצה הימנית: הספר והפסקה שעליה לחצו (sectionIndex), לא רק המקום בתצוגה */
    ctxPlace: function (ev) { var sel = ev && ev.selection || {};
      return { b: sel.bookId || sel.currentBookId || ev.currentBookId || ev.currentBook, i: typeof sel.sectionIndex === 'number' ? sel.sectionIndex : (typeof sel.currentIndex === 'number' ? sel.currentIndex : ev.currentIndex) }; },
    iso: iso, hm: hm,
    /* 0.6.9: מסמן "סיימתי כאן" – מזהה את הלימוד, ממפה ממפרש לטקסט עצמו, שומר ומודיע מה נשמר */
    done: async function (pl) {
      if (!pl || !pl.b || typeof pl.i !== 'number') return;
      var st = await KV.sget('state'), items = (st && st.items) || [], m = SPK.match(items, pl.b), i = pl.i, b = pl.b;
      if (m && m.comm) {   // סומן בתוך מפרש – מוצאים את השורה בספר עצמו
        var r = await KV.call('library.getLinks', { bookId: pl.b, index: i, startLine: i, endLine: i }), ls = r && r.success && r.data && (r.data.links || r.data) || [], hit = null;
        (Array.isArray(ls) ? ls : []).forEach(function (l) { var t = String(l.targetTitle || l.targetBook || l.bookId || '').replace(/["'״׳\s,]/g, ''); if (!hit && t === String(m.base).replace(/["'״׳\s,]/g, '')) hit = l; });
        if (hit && typeof (hit.targetLine != null ? hit.targetLine : hit.targetIndex) === 'number') { b = m.base; i = hit.targetLine != null ? hit.targetLine : hit.targetIndex; }
        else m = null;
      }
      var q = await KV.sget('pendingDone'); q = Array.isArray(q) ? q : [];
      if (m) { q.push({ b: b, i: i, ts: Date.now(), id: m.it.id, ovr: !m.same }); await KV.sset('pendingDone', q.slice(-20));
        KV.call('notifications.showInApp', { title: 'הספקים', message: 'נשמר: ' + m.it.title + ' – בפעם הבאה ממשיכים מכאן' }); }
      else { q.push({ b: pl.b, i: pl.i, ts: Date.now(), ask: true }); await KV.sset('pendingDone', q.slice(-20));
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
  window.SPK = SPK;
})();
