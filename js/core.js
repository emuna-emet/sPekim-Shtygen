/* קביעות – ליבת החיבור לאוצריא (משותף לעמוד התוסף ולרקע) */
(function () {
  var HAS = typeof Otzaria !== 'undefined';
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function call(method, payload) {
    if (!HAS) return { success: false, data: null, error: { code: 'error.no_host' } };
    var r;
    for (var i = 0; i < 4; i++) {
      try { r = await Otzaria.call(method, payload || {}); }
      catch (e) { console.warn('[kviut]', method, e); return { success: false, data: null, error: { code: 'error.internal', message: String(e) } }; }
      if (r && !r.success && r.error && r.error.code === 'error.rate_limited') { await sleep(250 * (i + 1)); continue; }
      if (r && !r.success && r.error && r.error.code !== 'error.not_found') console.warn('[kviut]', method, r.error);
      return r || { success: false, data: null, error: { code: 'error.internal' } };
    }
    return r;
  }
  var mem = {};
  async function sget(key) {
    if (!HAS) return mem[key];
    var r = await call('storage.get', { key: key });
    return r && r.success ? r.data : undefined;
  }
  async function sset(key, value) {
    if (!HAS) { mem[key] = value; return true; }
    if (value === null || value === undefined) { var rr = await call('storage.remove', { key: key }); return !!(rr && rr.success); }
    var r = await call('storage.set', { key: key, value: value });
    return !!(r && r.success);
  }

  /* ---------- מספרים עבריים ---------- */
  var VALS = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
  function numToHeb(n) { var r = '', rem = n; VALS.forEach(function (v) { while (rem >= v[0]) { r += v[1]; rem -= v[0]; } }); return r.replace('יה', 'טו').replace('יו', 'טז'); }
  function hebToNum(s) {
    s = String(s || '').replace(/[^א-ת]/g, ''); var n = 0;
    for (var i = 0; i < s.length; i++) { for (var j = 0; j < VALS.length; j++) if (VALS[j][1] === s[i]) { n += VALS[j][0]; break; } }
    return n;
  }

  /* ---------- ספרים ---------- */
  function strip(s) { return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }
  function norm(s) { return strip(s).replace(/[״"]/g, '"').replace(/[׳']/g, "'").replace(/[,]/g, ' ').replace(/\s+/g, ' ').trim(); }
  var bookCache = {};
  var ALIAS = { 'שמונה פרקים לרמב"ם': 'שמונה פרקים', 'פרקי אבות': 'משנה אבות' };
  async function findBook(title) {
    var mId = /^#(\d+)$/.exec(title);   // ספר לפי מזהה אוצריא (כמו בקישור otzaria://open/book/28)
    if (mId) { var md = await call('library.getBookMetadata', { id: +mId[1] }); var d = md && md.success && md.data;
      return d && (d.bookId || d.title) ? { bookId: d.bookId || d.title, title: d.title || d.bookId } : null; }
    if (ALIAS[title]) title = ALIAS[title];
    if (bookCache[title]) return bookCache[title];
    var alt = title.indexOf('תהלים') > -1 ? title.replace('תהלים', 'תהילים') : title.indexOf('תהילים') > -1 ? title.replace('תהילים', 'תהלים') : null;
    var r1 = await findBook1(title, true) || (alt && await findBook1(alt, true)) || await findBook1(title) || (alt && await findBook1(alt));
    if (r1) bookCache[title] = r1;
    return r1 || null;
  }
  async function findBook1(title, strict) {
    if (!strict && bookCache[title]) return bookCache[title];
    var r = await call('library.findBooks', { query: title, limit: 20 });
    var list = r.success && Array.isArray(r.data) ? r.data.filter(function (x) { return x && (x.bookId || x.title) && (!x.type || x.type === 'text'); }) : [];
    var t = norm(title), best = null, wantComm = t.indexOf(' על ') > -1;
    if (!wantComm) list = list.filter(function (x) { return norm(x.title || x.bookId).indexOf(' על ') < 0; });
    if (!/תימן/.test(t)) list = list.filter(function (x) { return !/תימן|תאג|כתר/.test(norm(x.title || x.bookId)); });
    list.forEach(function (x) { var n = norm(x.title || x.bookId); if (!best && n === t) best = x; });
    if (!best) list.forEach(function (x) { var n = norm(x.title || x.bookId); if (!best && n.indexOf(t) === 0) best = x; });
    if (!/תרגום/.test(t)) list = list.filter(function (x) { return !/תרגום/.test(norm(x.title || x.bookId)); });
    if (!best && !strict) list.forEach(function (x) { var n = norm(x.title || x.bookId); if (!best && n.indexOf(t) > -1) best = x; });
    var out = best ? { bookId: best.bookId || best.title, title: best.title || best.bookId } : null;
    if (out) bookCache[title] = out;
    return out;
  }
  async function searchBooks(q, limit) {
    var r = await call('library.findBooks', { query: q, limit: limit || 12 });
    return r.success && Array.isArray(r.data) ? r.data.filter(function (x) { return x && (x.bookId || x.title) && (!x.type || x.type === 'text'); }) : [];
  }
  var tocCache = {}, lcCache = {};
  async function flatToc(bookId) {
    if (tocCache[bookId]) return tocCache[bookId];
    var r = await call('library.getBookToc', { bookId: bookId });
    var d = r.success ? r.data : null, arr = Array.isArray(d) ? d : (d && (d.toc || d.entries)) || [];
    var flat = [];
    (function walk(list, depth, path) {
      (list || []).forEach(function (e) {
        if (!e) return;
        var lv = typeof e.level === 'number' ? e.level : depth, text = strip(e.text || e.title);
        if (typeof e.index === 'number' && text) flat.push({ text: text, index: e.index, level: lv, path: path });
        if (Array.isArray(e.children)) walk(e.children, depth + 1, path + ' > ' + text);
      });
    })(arr, 1, '');
    // תוכן עניינים שטוח: הנתיב נבנה מהכותרות הקודמות ברמה נמוכה יותר
    var last = {};
    flat.forEach(function (x) { if (!x.path) { var p = Object.keys(last).filter(function (l) { return +l < x.level; }).sort(function (a, b) { return a - b; }).map(function (l) { return last[l]; }).join(' > '); x.path = p; } last[x.level] = x.text; Object.keys(last).forEach(function (l) { if (+l > x.level) delete last[l]; }); });
    if (r.success) tocCache[bookId] = flat;
    return flat;
  }
  async function lineCount(bookId) {
    if (lcCache[bookId] != null) return lcCache[bookId];
    var r = await call('library.getBookDetails', { bookId: bookId });
    var n = r.success && r.data && typeof r.data.lineCount === 'number' ? r.data.lineCount : null;
    if (n) lcCache[bookId] = n;
    return n;
  }
  /* יחידות לימוד בספר: kind = ch | siman | shaar | tefila | daf | amud | para | auto */
  var WORD = { ch: 'פרק', siman: 'סימן', shaar: 'שער', tefila: 'תפילה', daf: 'דף', amud: 'דף' };
  async function units(bookId, kind) {
    var flat = await flatToc(bookId), lc = await lineCount(bookId);
    if (!flat.length) return [];
    var by = {};
    flat.forEach(function (it) { (by[it.level] = by[it.level] || []).push(it); });
    var levels = Object.keys(by).map(Number).filter(function (l) { return by[l].length > 1; }).sort(function (a, b) { return a - b; });
    if (!levels.length) levels = [Math.max.apply(null, Object.keys(by).map(Number))];
    function wordOf(l) {
      var w = {}; by[l].forEach(function (it) { var x = it.text.split(' ')[0]; w[x] = (w[x] || 0) + 1; });
      var top = Object.keys(w).sort(function (a, b) { return w[b] - w[a]; })[0];
      return top && w[top] * 2 >= by[l].length ? top : '';
    }
    var lv = null, want = WORD[kind];
    if (want) levels.forEach(function (l) { if (lv == null && wordOf(l) === want) lv = l; });
    if (lv == null) { var deep = levels.filter(function (l) { return by[l].length >= 10; }); lv = deep.length ? deep[deep.length - 1] : levels[levels.length - 1]; }
    var list = by[lv].slice().sort(function (a, b) { return a.index - b.index; });
    var seen = {}; list = list.filter(function (x) { if (seen[x.index]) return false; seen[x.index] = 1; return true; });
    var heads = {}; flat.forEach(function (x) { heads[x.index] = 1; });
    var out = [];
    if (kind === 'daf') {   // מאחד עמודים לדף שלם
      var cur = null;
      list.forEach(function (x, i) {
        var base = x.text.replace(/[.:]\s*$/, '').trim();
        if (cur && cur.t === base) { cur.e = (list[i + 1] ? list[i + 1].index - 1 : (lc ? lc - 1 : x.index)); return; }
        cur = { t: base, h: x.index, s: x.index + 1, e: list[i + 1] ? list[i + 1].index - 1 : (lc ? lc - 1 : x.index), p: x.path || '' };
        out.push(cur);
      });
      return out;
    }
    if (kind === 'para') {   // שורות תחת הכותרת העמוקה: משניות / סעיפים / הלכות
      list.forEach(function (x, i) {
        var stop = list[i + 1] ? list[i + 1].index : (lc || x.index + 1), k = 0;
        for (var ln = x.index + 1; ln < stop; ln++) { if (heads[ln]) continue; out.push({ t: x.text + ' ' + numToHeb(++k), h: x.index, s: ln, e: ln, p: x.path || '' }); }
      });
      return out;
    }
    list.forEach(function (x, i) {
      var e = list[i + 1] ? list[i + 1].index - 1 : (lc ? lc - 1 : x.index);
      out.push({ t: x.text, h: x.index, s: e >= x.index + 1 ? x.index + 1 : x.index, e: Math.max(e, x.index), p: x.path || '' });
    });
    return out;
  }

  /* ---------- דף יומי (מחזור שהתחיל ה' בטבת תש"ף, 5.1.2020) ---------- */
  var DY = [['ברכות', 64], ['שבת', 157], ['עירובין', 105], ['פסחים', 121], ['שקלים', 22], ['יומא', 88], ['סוכה', 56], ['ביצה', 40], ['ראש השנה', 35], ['תענית', 31], ['מגילה', 32], ['מועד קטן', 29], ['חגיגה', 27], ['יבמות', 122], ['כתובות', 112], ['נדרים', 91], ['נזיר', 66], ['סוטה', 49], ['גיטין', 90], ['קידושין', 82], ['בבא קמא', 119], ['בבא מציעא', 119], ['בבא בתרא', 176], ['סנהדרין', 113], ['מכות', 24], ['שבועות', 49], ['עבודה זרה', 76], ['הוריות', 14], ['זבחים', 120], ['מנחות', 110], ['חולין', 142], ['בכורות', 61], ['ערכין', 34], ['תמורה', 34], ['כריתות', 28], ['מעילה', 38], ['נדה', 73]];
  function dafYomi(date) {
    var d0 = Date.UTC(2020, 0, 5), d = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    var n = Math.floor((d - d0) / 86400000); n = ((n % 2711) + 2711) % 2711;
    for (var i = 0; i < DY.length; i++) { var len = DY[i][1] - 1; if (n < len) { var daf = n + 2, mas = DY[i][0];
      if (mas === 'מעילה' && daf > 22) { if (daf <= 25) return { mas: 'קינים', daf: daf, book: 'משנה קינים' }; if (daf <= 33) return { mas: 'תמיד', daf: daf }; return { mas: 'מדות', daf: daf, book: 'משנה מדות' }; }
      return { mas: mas, daf: daf }; } n -= len; }
    return { mas: 'ברכות', daf: 2 };
  }

  /* ---------- פתיחה, מרקור ומפרשים ---------- */
  var HL_PREFIX = 'kviut-';
  async function clearOurHighlights() {
    var ids = await sget('hlIds');
    if (Array.isArray(ids)) for (var i = 0; i < ids.length; i++) await call('reader.clearHighlight', { highlightId: ids[i].id });
    await sset('hlIds', []);
  }
  function graphemes(s) { try { return Array.from(new Intl.Segmenter('he', { granularity: 'grapheme' }).segment(s)).length; } catch (e) { return Array.from(s).length; } }
  function noCtx() { return { raw: '', normalized: '', maxGraphemes: 30, actualGraphemes: 0, truncatedAtBoundary: true }; }
  async function highlightRange(bookId, s, e, color) {
    var ids = [], last = Math.min(e, s + 80);
    for (var i = s; i <= last; i++) {
      var r = await call('reader.getSectionTextMap', { bookId: bookId, sectionIndex: i, layer: 'source', limit: 1 });
      var d = r.success && r.data, txt = d && d.sourceText;
      if (!txt) { if (i === s) return; continue; }
      var range = { type: 'text-range-v1', schemaVersion: 1, layer: 'source', sourceTextHash: d.sourceTextHash,
        start: { grapheme: 0, codePoint: 0, utf16: 0 }, end: { grapheme: graphemes(txt), codePoint: Array.from(txt).length, utf16: txt.length },
        exactText: txt, beforeText: noCtx(), afterText: noCtx(), occurrenceIndexInSection: 0, occurrenceCountInSection: 1, normalizationProfile: 'strict' };
      var id = HL_PREFIX + bookId.length + '-' + i;
      var h = await call('reader.setHighlight', { highlightId: id, bookId: bookId, sectionIndex: i, range: range,
        style: { backgroundColor: color || (document.body.classList.contains('dark-mode') ? '#8fd3ff' : '#f6e7b0'), opacity: document.body.classList.contains('dark-mode') ? 0.3 : 0.22, borderRadius: 3, priority: 0 } });
      if (h.success) ids.push({ id: id, b: bookId }); else if (i === s) return;
      await sleep(15);
    }
    var all = (await sget('hlIds')) || []; await sset('hlIds', all.concat(ids));
  }
  var COMM_ALIAS = { 'תרגום אונקלוס': ['תרגום אונקלוס', 'אונקלוס'], 'גר"א': ['גר"א', 'הגר"א', 'ביאור הגר"א', 'אדרת אליהו', 'אדרת אליהו (גר"א)'], 'אור החיים': ['אור החיים', 'אור החיים הקדוש'],
    'בעל הטורים': ['בעל הטורים', 'טור הפירוש הקצר'], 'אבן עזרא': ['אבן עזרא', 'ראב"ע'], 'רמב"ן': ['רמב"ן', 'רמבן'], 'כלי יקר': ['כלי יקר'], 'ספורנו': ['ספורנו'], 'רש"י': ['רש"י'] };
  window.kvCommMissing = [];
  async function applyComms(bookId, prefixes) {   // מחכה שהספר הנכון ייטען, ומדליק כל מפרש לפי שמותיו החלופיים
    if (!prefixes || !prefixes.length) return;
    var want = prefixes.map(function (p) { return (COMM_ALIAS[p] || [p]).map(norm); }), bn = norm(bookId);
    for (var a = 0; a < 8; a++) {
      await sleep(a ? 600 : 400);
      var r = await call('reader.getActiveCommentators', {}), d = r.success && r.data; if (!d || !Array.isArray(d.available)) continue;
      var cur = norm(d.bookId || d.currentBookId || d.currentBook || ''); if (cur && bn && cur !== bn && a < 7) continue;   // עוד לא הספר שפתחנו
      var active = d.active || [], add = [], missing = [];
      want.forEach(function (alts, k) {
        var hit = d.available.filter(function (name) { var n = norm(name); return alts.some(function (p) { return n === p || n.indexOf(p + ' על ') === 0 || n.indexOf(p) === 0; }); });
        if (!hit.length) missing.push(prefixes[k]); hit.forEach(function (h) { if (active.indexOf(h) === -1 && add.indexOf(h) === -1) add.push(h); });
      });
      if (!add.length && missing.length === prefixes.length && a < 7) continue;   // אולי הרשימה עוד של הספר הקודם
      if (add.length) await call('reader.setActiveCommentators', { add: add });
      window.kvCommMissing = missing;
      if (missing.length) call('notifications.showInApp', { title: 'מפרשים', message: 'לא נמצא באוצריא לספר הזה: ' + missing.join(', ') });
      return;
    }
  }
  async function openAt(bookId, index, mark) {
    var r = await call('reader.openBook', mark ? { bookId: bookId, index: index, markSection: true, navigateToPositionIfReused: true } : { bookId: bookId, index: index, navigateToPositionIfReused: true });   /* markSection – המרקור כבר בפתיחה הראשונה */
    if (!r.success && r.error && r.error.code === 'error.invalid_params') r = await call('reader.openBook', { bookId: bookId, index: index });
    return r.success && r.data !== false;
  }
  async function openRef(ref) {
    var r = await call('library.resolveRef', { ref: ref, limit: 5 });
    var d = r.success ? r.data : null, hits = Array.isArray(d) ? d : (d && Array.isArray(d.results) ? d.results : []);
    var x = hits.filter(function (h) { return h && !h.isPdf && typeof h.index === 'number'; })[0];
    if (!x) return false;
    return openAt(x.bookId, x.index);
  }

  /* טקסט של שורות מהספר (לתפילות ולתוספות) */
  async function lineTexts(bookId, s, e) {
    var out = [];
    for (var i = s; i <= Math.min(e, s + 220); i++) {
      var r = await call('reader.getSectionTextMap', { bookId: bookId, sectionIndex: i, layer: 'source', limit: 1 });
      var t = r.success && r.data && r.data.sourceText; if (t) out.push(strip(t));
    }
    return out;
  }

  /* ---------- סרגל הספר (שעון) ---------- */
  var TB_ID = 'kviut-main';
  async function toolbarTitle(title) {
    var r = await call('reader.updateToolbarItem', { id: TB_ID, patch: { title: title } });
    if (!r.success) await call('reader.addToolbarItem', { id: TB_ID, type: 'split', title: title, icon: 'timer_24_regular',
      children: [{ id: 'kviut-stop', title: 'עצור את השעון', icon: 'stop_24_regular' }, { id: 'kviut-open', title: 'לרשימת ההספקים', icon: 'task_list_24_regular', openPlugin: true }] });
  }

  window.KV = { HAS: HAS, call: call, sget: sget, sset: sset, sleep: sleep, numToHeb: numToHeb, hebToNum: hebToNum, norm: norm,
    lineTexts: lineTexts, findBook: findBook, searchBooks: searchBooks, units: units, flatToc: flatToc, dafYomi: dafYomi,
    clearOurHighlights: clearOurHighlights, highlightRange: highlightRange, applyComms: applyComms, openAt: openAt, openRef: openRef,
    toolbarTitle: toolbarTitle };
})();

/* ---------- לוח פרשיות השבוע (ארץ ישראל / חו"ל) לפי כללי שו"ע או"ח תכח ---------- */
(function () {
  var PAR = ['בראשית', 'נח', 'לך לך', 'וירא', 'חיי שרה', 'תולדות', 'ויצא', 'וישלח', 'וישב', 'מקץ', 'ויגש', 'ויחי', 'שמות', 'וארא', 'בא', 'בשלח', 'יתרו', 'משפטים', 'תרומה', 'תצוה', 'כי תשא', 'ויקהל', 'פקודי', 'ויקרא', 'צו', 'שמיני', 'תזריע', 'מצורע', 'אחרי מות', 'קדושים', 'אמור', 'בהר', 'בחוקותי', 'במדבר', 'נשא', 'בהעלותך', 'שלח', 'קרח', 'חוקת', 'בלק', 'פינחס', 'מטות', 'מסעי', 'דברים', 'ואתחנן', 'עקב', 'ראה', 'שופטים', 'כי תצא', 'כי תבוא', 'נצבים', 'וילך', 'האזינו', 'וזאת הברכה'];
  var fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
  var cache = {};
  function hd(d) { var k = d.toDateString(); if (cache[k]) return cache[k]; var o = {}; fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); o.day = +o.day; o.year = +o.year; return (cache[k] = o); }
  function add(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function isLeap(y) { return ((7 * y + 1) % 19) < 7; }
  // מוצא תאריך לועזי לתאריך עברי (y, שם חודש באנגלית, יום), החל מנקודת חיפוש קרובה
  function find(y, month, day, near) {
    for (var i = 0; i < 400; i++) {
      var a = add(near, i), b = add(near, -i), x = hd(a), z = hd(b);
      if (x.year === y && x.month === month && x.day === day) return a;
      if (z.year === y && z.month === month && z.day === day) return b;
    }
    return null;
  }
  function lastSatBefore(d) { var x = add(d, -1); while (x.getDay() !== 6) x = add(x, -1); return x; }
  function lastSatOnOrBefore(d) { var x = add(d, 0); while (x.getDay() !== 6) x = add(x, -1); return x; }
  function firstSatAfter(d) { var x = add(d, 1); while (x.getDay() !== 6) x = add(x, 1); return x; }
  function sats(a, b) { var out = []; for (var x = a; x <= b; x = add(x, 7)) out.push(x); return out; }
  function fill(dates, idx, pairs, skip, map) {
    dates = dates.filter(function (d) { return !skip(d); });
    var k = idx.length - dates.length, units = [], comb = {};
    pairs.slice(0, Math.max(0, k)).forEach(function (p) { comb[p[0]] = p[1]; });
    for (var i = 0; i < idx.length; i++) { if (comb[idx[i]] != null) { units.push([idx[i], comb[idx[i]]]); i++; } else units.push([idx[i]]); }
    dates.forEach(function (d, j) { if (units[j]) map[d.toDateString()] = units[j]; });
  }
  function cycle(Y, il) {   // מחזור הקריאה שמתחיל אחרי שמחת תורה של שנה Y
    var key = Y + (il ? 'i' : 'd'); if (cache[key]) return cache[key];
    var near = new Date(Y - 3761, 8, 20), map = {};
    var rh = find(Y, 'Tishri', 1, near), st = add(rh, il ? 21 : 22);
    var nisan = find(Y, 'Nisan', 15, add(rh, 200)), sivan6 = add(nisan, 50), av9 = find(Y, 'Av', 9, add(nisan, 115));
    var rh2 = find(Y + 1, 'Tishri', 1, add(rh, 380)), leap = isLeap(Y);
    function yt(d) {   // שבת שהיא יום טוב / חול המועד
      var t = d.getTime();
      var pes0 = nisan.getTime(), pes1 = add(nisan, il ? 6 : 7).getTime();
      var sh0 = sivan6.getTime(), sh1 = add(sivan6, il ? 0 : 1).getTime();
      return (t >= pes0 && t <= pes1) || (t >= sh0 && t <= sh1);
    }
    var ber = firstSatAfter(st), prePes = lastSatBefore(nisan), bam = lastSatBefore(sivan6);
    var dev = lastSatOnOrBefore(av9), vae = add(dev, 7), nitz = lastSatBefore(rh2);
    fill(sats(ber, prePes), range(0, leap ? 27 : 24), leap ? [[21, 22]] : [[21, 22]], yt, map);
    fill(sats(firstSatAfter(prePes), lastSatBefore(bam)), range(leap ? 28 : 25, 32), leap ? [[28, 29], [31, 32]] : [[26, 27], [28, 29], [31, 32]], yt, map);
    map[bam.toDateString()] = [33];
    fill(sats(add(bam, 7), lastSatBefore(dev)), range(34, 42), [[41, 42], [38, 39]], yt, map);
    map[dev.toDateString()] = [43]; map[vae.toDateString()] = [44];
    fill(sats(add(vae, 7), lastSatBefore(nitz)), range(45, 49), [], yt, map);
    // וילך בנפרד רק כשיש שבת בין יום כיפור לסוכות
    var sepVay = false; for (var dd = 11; dd <= 14; dd++) if (add(rh2, dd - 1).getDay() === 6) sepVay = true;
    map[nitz.toDateString()] = sepVay ? [50] : [50, 51];
    return (cache[key] = { map: map, rh: rh, st: st, rh2: rh2, sepVay: sepVay });
  }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  // הפרשה של השבוע שבו נמצא התאריך (השבת הקרובה, או השבת עצמה)
  function weekParasha(date, il) {
    var sat = add(date, (6 - date.getDay() + 7) % 7), h = hd(sat), Y = h.year;
    var c = cycle(Y, il);
    if (sat < c.st || sat.getTime() === c.st.getTime()) {   // תשרי: שבת שובה / בין יוה"כ לסוכות / חג
      var prev = cycle(Y - 1, il), d = h.month === 'Tishri' ? h.day : 0;
      if (d >= 3 && d <= 9) return { sat: sat, idx: prev.sepVay ? [51] : [52] };
      if (d >= 11 && d <= 14) return { sat: sat, idx: [52] };
      return { sat: sat, idx: null, why: 'שבת חג' };
    }
    var r = c.map[sat.toDateString()];
    return r ? { sat: sat, idx: r } : { sat: sat, idx: null, why: 'שבת חג' };
  }
  function name(idx) { return idx ? idx.map(function (i) { return PAR[i]; }).join('-') : ''; }
  var BOOK = function (i) { return i <= 11 ? 'בראשית' : i <= 22 ? 'שמות' : i <= 32 ? 'ויקרא' : i <= 42 ? 'במדבר' : 'דברים'; };
  window.KV.parasha = { weekParasha: weekParasha, name: name, PAR: PAR, book: BOOK };
})();
