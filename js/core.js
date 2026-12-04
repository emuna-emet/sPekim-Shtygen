/* קביעות – ליבת החיבור לאוצריא (משותף לעמוד התוסף ולרקע) */
(function () {
  var HAS = typeof Otzaria !== 'undefined';
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // One dispatcher per WebView. Unsent work can be cancelled; the host owns RPC timeouts.
  var rpcQueue = [], rpcActive = 0, RPC_LIMIT = 6, RPC_QUEUE_LIMIT = 128;
  function failure(code, message) { return { success: false, data: null, error: { code: code, message: message || code } }; }
  function isRead(method) { return /^(library\.(get|find|resolve)|reader\.get|calendar\.get|search\.|notes\.list$|storage\.(get|list)$|app\.get)/.test(method); }
  function current(job) { return !job.options.isCurrent || job.options.isCurrent(); }
  async function dispatch(job) {
    var r, read = isRead(job.method);
    for (var i = 0; i < (read ? 4 : 1); i++) {
      if (!current(job)) return failure('error.cancelled');
      if (Date.now() > job.expires) return failure('error.timeout');
      try { r = await Otzaria.call(job.method, job.payload); }
      catch (e) { return failure('error.internal', String(e)); }
      if (read && r && !r.success && r.error && r.error.code === 'error.rate_limited' && i < 3) {
        await sleep(200 * Math.pow(2, i) + Math.floor(Math.random() * 150));
        continue;
      }
      return r || failure('error.internal');
    }
    return r;
  }
  function pump() {
    while (rpcActive < RPC_LIMIT && rpcQueue.length) {
      var job = rpcQueue.shift();
      if (!current(job)) { job.resolve(failure('error.cancelled')); continue; }
      rpcActive++;
      (function (j) {
        dispatch(j).then(j.resolve, function (e) { j.resolve(failure('error.internal', String(e))); }).finally(function () { rpcActive--; pump(); });
      })(job);
    }
  }
  function call(method, payload, options) {
    if (!HAS) return Promise.resolve(failure('error.no_host'));
    options = options || {};
    return new Promise(function (resolve) {
      // Remove stale reader work before admitting the next user action.
      rpcQueue = rpcQueue.filter(function (j) { if (current(j)) return true; j.resolve(failure('error.cancelled')); return false; });
      if (rpcQueue.length >= RPC_QUEUE_LIMIT) { resolve(failure('error.queue_full')); return; }
      var job = { method: method, payload: payload || {}, options: options, resolve: resolve, expires: Date.now() + (options.timeout || 30000) };
      // Storage and toolbar commands take priority over speculative text enrichment.
      if (!isRead(method) || method === 'storage.get') {
        var at = rpcQueue.findIndex(function (j) { return isRead(j.method) && j.method !== 'storage.get'; });
        if (at < 0) rpcQueue.push(job); else rpcQueue.splice(at, 0, job);
      } else rpcQueue.push(job);
      pump();
    });
  }

  // The budget measures UTF-16 serialized payload, not a promise about process RSS.
  function cache(maxEntries, maxBytes) {
    var values = new Map(), bytes = 0, generation = 0, pending = new Map();
    function remove(key) { var old = values.get(key); if (old) { bytes -= old.bytes; values.delete(key); } }
    return {
      pending: pending,
      get generation() { return generation; },
      get size() { return values.size; },
      get bytes() { return bytes; },
      get: function (key) { var e = values.get(key); if (!e) return undefined; if (e.until < Date.now()) { remove(key); return undefined; } values.delete(key); values.set(key, e); return e.value; },
      set: function (key, value, ttl) {
        remove(key); var size = (JSON.stringify(value).length + String(key).length) * 2;
        if (size > maxBytes) return value;
        while (values.size >= maxEntries || bytes + size > maxBytes) remove(values.keys().next().value);
        values.set(key, { value: value, bytes: size, until: Date.now() + (ttl == null ? 300000 : ttl) }); bytes += size; return value;
      },
      delete: remove,
      clear: function () { values.clear(); bytes = 0; generation++; pending.clear(); }
    };
  }
  function memo(store, key, load, ttl, accept) {
    var hit = store.get(key); if (hit !== undefined) return Promise.resolve(hit);
    if (store.pending.has(key)) return store.pending.get(key);
    var generation = store.generation;
    var promise = Promise.resolve().then(load).then(function (value) {
      if (generation === store.generation && (!accept || accept(value))) store.set(key, value, typeof ttl === 'function' ? ttl(value) : ttl);
      return value;
    }).finally(function () { if (store.pending.get(key) === promise) store.pending.delete(key); });
    store.pending.set(key, promise); return promise;
  }
  function dataOf(r) {
    if (!r || !r.success) { var e = new Error(r && r.error && (r.error.message || r.error.code) || 'Bridge request failed'); e.code = r && r.error && r.error.code; throw e; }
    return r.data;
  }
  var mem = {}, writes = new Map();
  async function sget(key) {
    if (writes.has(key)) await writes.get(key);
    if (!HAS) return mem[key];
    return dataOf(await call('storage.get', { key: key }));
  }
  function sset(key, value) {
    // Capture before queuing: callers often mutate their objects again before I/O finishes.
    var copy;
    try { copy = value == null ? null : JSON.parse(JSON.stringify(value)); } catch (e) { return Promise.resolve(false); }
    var previous = writes.get(key) || Promise.resolve();
    var operation = previous.catch(function () {}).then(async function () {
      if (!HAS) { mem[key] = copy; return true; }
      var r = await call(copy == null ? 'storage.remove' : 'storage.set', copy == null ? { key: key } : { key: key, value: copy });
      return !!(r && r.success);
    });
    writes.set(key, operation);
    operation.finally(function () { if (writes.get(key) === operation) writes.delete(key); });
    return operation;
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
  var bookCache = cache(128, 128 * 1024), searchCache = cache(64, 256 * 1024);
  var ALIAS = { 'שמונה פרקים לרמב"ם': 'שמונה פרקים', 'פרקי אבות': 'משנה אבות' };
  async function findBook(title) {
    title = ALIAS[title] || String(title || '');
    try { return await memo(bookCache, title, async function () {
      var mId = /^#(\d+)$/.exec(title);
      if (mId) { var d = dataOf(await call('library.getBookMetadata', { id: +mId[1] })); return d && (d.bookId || d.title) ? { bookId: d.bookId || d.title, title: d.title || d.bookId } : null; }
      var alt = title.indexOf('תהלים') > -1 ? title.replace('תהלים', 'תהילים') : title.indexOf('תהילים') > -1 ? title.replace('תהילים', 'תהלים') : null;
      var list = await findList(title), altList;
      var found = chooseBook(title, list, true);
      if (!found && alt) { altList = await findList(alt); found = chooseBook(alt, altList, true); }
      return found || chooseBook(title, list, false) || (alt && chooseBook(alt, altList, false)) || null;
    }, function (v) { return v ? 300000 : 15000; }); } catch (e) { return null; }
  }
  function findList(title) {
    return memo(searchCache, title, async function () {
      var d = dataOf(await call('library.findBooks', { query: title, limit: 20 }));
      return Array.isArray(d) ? d.filter(function (x) { return x && (x.bookId || x.title) && (!x.type || x.type === 'text'); }) : [];
    }, 15000);
  }
  function chooseBook(title, list, strict) {
    list = list || [];
    var t = norm(title), best = null, wantComm = t.indexOf(' על ') > -1;
    if (!wantComm) list = list.filter(function (x) { return norm(x.title || x.bookId).indexOf(' על ') < 0; });
    if (!/תימן/.test(t)) list = list.filter(function (x) { return !/תימן|תאג|כתר/.test(norm(x.title || x.bookId)); });
    list.forEach(function (x) { var n = norm(x.title || x.bookId); if (!best && n === t) best = x; });
    if (!best) list.forEach(function (x) { var n = norm(x.title || x.bookId); if (!best && n.indexOf(t) === 0) best = x; });
    if (!/תרגום/.test(t)) list = list.filter(function (x) { return !/תרגום/.test(norm(x.title || x.bookId)); });
    if (!best && !strict) list.forEach(function (x) { var n = norm(x.title || x.bookId); if (!best && n.indexOf(t) > -1) best = x; });
    return best ? { bookId: best.bookId || best.title, title: best.title || best.bookId } : null;
  }
  async function searchBooks(q, limit) {
    /* 1.0.1: שמות מוכרים שבספרייה נקראים אחרת – "פרקי אבות" → "משנה אבות" */
    var qs = [q], nq = norm(q);
    Object.keys(ALIAS).forEach(function (k) { var nk = norm(k); if (nq.length >= 3 && (nk.indexOf(nq) === 0 || nq.indexOf(nk) === 0)) qs.push(ALIAS[k]); });
    var out = [], seen = {};
    for (var i = 0; i < qs.length; i++) {
      var r = await call('library.findBooks', { query: qs[i], limit: limit || 12 });
      (r.success && Array.isArray(r.data) ? r.data : []).forEach(function (x) { var id = x && (x.bookId || x.title); if (id && (!x.type || x.type === 'text') && !seen[id]) { seen[id] = 1; (i ? out.unshift(x) : out.push(x)); } });
    }
    return out.slice(0, limit || 12);
  }
  var tocCache = cache(24, 2 * 1024 * 1024), lcCache = cache(128, 32 * 1024), unitCache = cache(24, 2 * 1024 * 1024);
  async function flatToc(bookId) {
    return memo(tocCache, bookId, async function () {
    var d = dataOf(await call('library.getBookToc', { bookId: bookId })), arr = Array.isArray(d) ? d : (d && (d.toc || d.entries)) || [];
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
    return flat;
    });
  }
  async function lineCount(bookId) {
    return memo(lcCache, bookId, async function () {
      var d = dataOf(await call('library.getBookDetails', { bookId: bookId }));
      return d && typeof d.lineCount === 'number' ? d.lineCount : null;
    }, 300000, function (n) { return n != null; });
  }
  /* יחידות לימוד בספר: kind = ch | siman | shaar | tefila | daf | amud | para | auto */
  var WORD = { ch: 'פרק', siman: 'סימן', shaar: 'שער', tefila: 'תפילה', daf: 'דף', amud: 'דף' };
  async function units(bookId, kind) {
    try {
      var rows = await memo(unitCache, JSON.stringify([bookId, kind || 'auto']), function () { return buildUnits(bookId, kind); });
      // Consumers attach book/plan metadata. Never let them mutate the shared cache.
      return rows.map(function (x) { return Object.assign({}, x); });
    } catch (e) { return []; }
  }
  async function buildUnits(bookId, kind) {
    var data = await Promise.all([flatToc(bookId), lineCount(bookId)]), flat = data[0], lc = data[1];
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
  var HL_PREFIX = 'kviut-', openSequence = 0, requestedBook = null, markSequence = 0, markFlight = Promise.resolve();
  function sameOpen(book, sequence) { return sequence === openSequence && (!requestedBook || norm(requestedBook) === norm(book)); }
  if (HAS) Otzaria.on('reader.current_book_changed', function (event) {
    var book = event && (event.bookId || event.book) || null;
    if (norm(book) !== norm(requestedBook)) { requestedBook = book; openSequence++; markSequence++; }
  });
  async function clearOurHighlights() {
    var ids = await sget('hlIds');
    if (Array.isArray(ids)) for (var i = 0; i < ids.length; i++) await call('reader.clearHighlight', { highlightId: ids[i].id });
    await sset('hlIds', []);
  }
  var segmenter;
  function graphemes(s) { try { segmenter = segmenter || new Intl.Segmenter('he', { granularity: 'grapheme' }); return Array.from(segmenter.segment(s)).length; } catch (e) { return Array.from(s).length; } }
  function noCtx() { return { raw: '', normalized: '', maxGraphemes: 30, actualGraphemes: 0, truncatedAtBoundary: true }; }
  function highlightRange(bookId, s, e, color) {
    var open = openSequence; if (!sameOpen(bookId, open)) return Promise.resolve();
    var request = ++markSequence;
    function current() { return request === markSequence && sameOpen(bookId, open); }
    markFlight = markFlight.catch(function () {}).then(async function () {
      // Wait for the requested book once, then perform one bounded marking pass.
      var ready = false;
      for (var attempt = 0; attempt < 6 && current(); attempt++) {
        var r = await call('reader.getCurrentState', {}, { isCurrent: current }), d = r && r.success && r.data;
        if (d && norm(d.currentBookId || d.currentBook || '') === norm(bookId)) { ready = true; break; }
        await sleep(150 * (attempt + 1));
      }
      if (!ready || !current()) return;
      await clearOurHighlights();
      if (current()) await highlightRange0(bookId, s, e, color, current);
    });
    return markFlight;
  }
  async function highlightRange0(bookId, s, e, color, current) {
    var ids = [], last = Math.min(e, s + 80);
    try {
    for (var i = s; i <= last && current(); i++) {
      var r = await call('reader.getSectionTextMap', { bookId: bookId, sectionIndex: i, layer: 'source', limit: 1 }, { isCurrent: current });
      if (!current()) break;
      var d = r.success && r.data, txt = d && d.sourceText;
      if (!txt) { if (i === s) return; continue; }
      var range = { type: 'text-range-v1', schemaVersion: 1, layer: 'source', sourceTextHash: d.sourceTextHash,
        start: { grapheme: 0, codePoint: 0, utf16: 0 }, end: { grapheme: graphemes(txt), codePoint: Array.from(txt).length, utf16: txt.length },
        exactText: txt, beforeText: noCtx(), afterText: noCtx(), occurrenceIndexInSection: 0, occurrenceCountInSection: 1, normalizationProfile: 'strict' };
      var id = HL_PREFIX + Date.now().toString(36) + '-' + i;
      var h = await call('reader.setHighlight', { highlightId: id, bookId: bookId, sectionIndex: i, range: range,
        style: { backgroundColor: color || (document.body.classList.contains('dark-mode') ? '#8fd3ff' : '#f6e7b0'), opacity: document.body.classList.contains('dark-mode') ? 0.3 : 0.22, borderRadius: 3, priority: 0 } }, { isCurrent: current });
      if (h.success) ids.push({ id: id, b: bookId }); else if (i === s) return;
      await sleep(15);
    }
    } finally { if (ids.length) { var all = (await sget('hlIds')) || []; await sset('hlIds', all.concat(ids)); } }
  }
  var COMM_ALIAS = { 'תרגום אונקלוס': ['תרגום אונקלוס', 'אונקלוס'], 'גר"א': ['גר"א', 'הגר"א', 'ביאור הגר"א', 'אדרת אליהו', 'אדרת אליהו (גר"א)'], 'אור החיים': ['אור החיים', 'אור החיים הקדוש'],
    'בעל הטורים': ['בעל הטורים', 'טור הפירוש הקצר'], 'אבן עזרא': ['אבן עזרא', 'ראב"ע'], 'רמב"ן': ['רמב"ן', 'רמבן'], 'כלי יקר': ['כלי יקר'], 'ספורנו': ['ספורנו'], 'רש"י': ['רש"י'] };
  window.kvCommMissing = [];
  async function applyComms(bookId, prefixes) {   // מחכה שהספר הנכון ייטען, ומדליק כל מפרש לפי שמותיו החלופיים
    if (!prefixes || !prefixes.length) return;
    var sequence = openSequence; if (!sameOpen(bookId, sequence)) return;
    var want = prefixes.map(function (p) { return (COMM_ALIAS[p] || [p]).map(norm); }), bn = norm(bookId);
    for (var a = 0; a < 8; a++) {
      await sleep(a ? 600 : 400);
      if (!sameOpen(bookId, sequence)) return;
      var r = await call('reader.getActiveCommentators', {}, { isCurrent: function () { return sameOpen(bookId, sequence); } }), d = r.success && r.data; if (!d || !Array.isArray(d.available)) continue;
      var cur = norm(d.bookId || d.currentBookId || d.currentBook || ''); if (!sameOpen(bookId, sequence)) return; if (cur && bn && cur !== bn) continue;   // עוד לא הספר שפתחנו
      var active = d.active || [], add = [], missing = [];
      want.forEach(function (alts, k) {
        var hit = d.available.filter(function (name) { var n = norm(name); return alts.some(function (p) { return n === p || n.indexOf(p + ' על ') === 0 || n.indexOf(p) === 0; }); });
        if (!hit.length) missing.push(prefixes[k]); hit.forEach(function (h) { if (active.indexOf(h) === -1 && add.indexOf(h) === -1) add.push(h); });
      });
      if (!add.length && missing.length === prefixes.length && a < 7) continue;   // אולי הרשימה עוד של הספר הקודם
      if (add.length) await call('reader.setActiveCommentators', { add: add }, { isCurrent: function () { return sameOpen(bookId, sequence); } });
      window.kvCommMissing = missing;
      if (missing.length) call('notifications.showInApp', { title: 'מפרשים', message: 'לא נמצא באוצריא לספר הזה: ' + missing.join(', ') });
      return;
    }
  }
  async function openAt(bookId, index, mark) {
    requestedBook = bookId; openSequence++; markSequence++;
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
    for (var a = s; a <= e; a += RPC_LIMIT) {
      var requests = [];
      for (var i = a; i <= Math.min(e, a + RPC_LIMIT - 1); i++) requests.push(call('reader.getSectionTextMap', { bookId: bookId, sectionIndex: i, layer: 'source', limit: 1 }));
      var rows = await Promise.all(requests), failed = rows.find(function (r) { return !r.success; });
      if (failed) dataOf(failed);
      rows.forEach(function (r) { var t = r.data && r.data.sourceText; if (t) out.push(strip(t)); });
    }
    return out;
  }

  /* ---------- סרגל הספר (שעון) ---------- */
  var TB_ID = 'kviut-main', toolbarSent = {}, toolbarPending = {}, toolbarFlight = null;
  function toolbarPatch(patch) {
    Object.keys(patch).forEach(function (k) { toolbarPending[k] = patch[k]; });
    if (toolbarFlight) return toolbarFlight;
    toolbarFlight = (async function () {
      while (Object.keys(toolbarPending).length) {
        var wanted = toolbarPending, diff = {}; toolbarPending = {};
        // Another WebView can change the shared menu between user actions.
        // Titles have a single background owner; menu patches must be published.
        Object.keys(wanted).forEach(function (k) { if (k === 'children' || JSON.stringify(wanted[k]) !== JSON.stringify(toolbarSent[k])) diff[k] = wanted[k]; });
        if (!Object.keys(diff).length) continue;
        var r = await call('reader.updateToolbarItem', { id: TB_ID, patch: diff });
        if (r && !r.success && r.error && r.error.code === 'error.not_found') {
          r = await call('reader.addToolbarItem', Object.assign({ id: TB_ID, type: 'split', title: 'הספקים', icon: 'timer_24_regular' }, toolbarSent, wanted));
        }
        if (r && r.success) Object.assign(toolbarSent, diff);
      }
    })().finally(function () { toolbarFlight = null; if (Object.keys(toolbarPending).length) return toolbarPatch({}); });
    return toolbarFlight;
  }
  function toolbarTitle(title) { return toolbarPatch({ title: title }); }
  function invalidateBooks() { [bookCache, searchCache, tocCache, lcCache, unitCache].forEach(function (c) { c.clear(); }); }
  if (HAS) Otzaria.on('plugin.resumed', invalidateBooks);

  window.KV = { HAS: HAS, get bookGeneration() { return tocCache.generation; }, call: call, sget: sget, sset: sset, sleep: sleep, cache: cache, memo: memo, dataOf: dataOf, invalidateBooks: invalidateBooks, numToHeb: numToHeb, hebToNum: hebToNum, norm: norm,
    lineTexts: lineTexts, findBook: findBook, searchBooks: searchBooks, units: units, flatToc: flatToc, lineCount: lineCount, dafYomi: dafYomi,
    clearOurHighlights: clearOurHighlights, highlightRange: highlightRange, applyComms: applyComms, openAt: openAt, openRef: openRef,
    toolbarTitle: toolbarTitle, toolbarPatch: toolbarPatch };
})();

/* ---------- לוח פרשיות השבוע (ארץ ישראל / חו"ל) לפי כללי שו"ע או"ח תכח ---------- */
(function () {
  var PAR = ['בראשית', 'נח', 'לך לך', 'וירא', 'חיי שרה', 'תולדות', 'ויצא', 'וישלח', 'וישב', 'מקץ', 'ויגש', 'ויחי', 'שמות', 'וארא', 'בא', 'בשלח', 'יתרו', 'משפטים', 'תרומה', 'תצוה', 'כי תשא', 'ויקהל', 'פקודי', 'ויקרא', 'צו', 'שמיני', 'תזריע', 'מצורע', 'אחרי מות', 'קדושים', 'אמור', 'בהר', 'בחוקותי', 'במדבר', 'נשא', 'בהעלותך', 'שלח', 'קרח', 'חוקת', 'בלק', 'פינחס', 'מטות', 'מסעי', 'דברים', 'ואתחנן', 'עקב', 'ראה', 'שופטים', 'כי תצא', 'כי תבוא', 'נצבים', 'וילך', 'האזינו', 'וזאת הברכה'];
  var fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
  var dateCache = KV.cache(800, 256 * 1024), cycleCache = KV.cache(8, 256 * 1024);
  function hd(d) { var k = d.toDateString() + ":" + d.getTimezoneOffset(), hit = dateCache.get(k); if (hit) return hit; var o = {}; fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); o.day = +o.day; o.year = +o.year; return dateCache.set(k, o); }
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
    var key = Y + (il ? 'i' : 'd'), hit = cycleCache.get(key); if (hit) return hit;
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
    return cycleCache.set(key, { map: map, rh: rh, st: st, rh2: rh2, sepVay: sepVay });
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
