/* הספקים – בעלות אחת על השעון ברקע, גם כשהספר פתוח */
(function () {
  var NAME = 'הספקים', tick = null, busy = false, rerun = false, started = false, disposed = false;
  var cached = null, lastRead = 0, lastBookRead = 0, lastNxRead = 0, bookGeneration = 0, failures = 0;
  var ac = null, audioStop = null, prayerNotice = null, highlightWait = null;
  // The minimum SDK has no storage-change event or wake RPC. Keep a bounded
  // 15-second read fallback for commands from another WebView. It also keeps
  // this background alive; removing it requires an actual host wake channel.
  var IDLE_POLL = 15000, ACTIVE_POLL = 2000, BOOK_POLL = 5000;

  function bell(when, freq, vol) {
    [[1, .55], [2, .18], [3.01, .08], [4.2, .04]].forEach(function (p) {
      var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = freq * p[0];
      g.gain.setValueAtTime(.0001, when); g.gain.exponentialRampToValueAtTime(p[1] * vol, when + .015);
      g.gain.exponentialRampToValueAtTime(.0001, when + 1.4); o.connect(g); g.connect(ac.destination);
      o.onended = function () { o.disconnect(); g.disconnect(); }; o.start(when); o.stop(when + 1.5);
    });
  }
  function closeAudio() {
    clearTimeout(audioStop); audioStop = null;
    if (ac) { var old = ac; ac = null; old.close().catch(function () {}); }
  }
  function joy() {
    try {
      clearTimeout(audioStop); ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume().catch(function () {});
      var t = ac.currentTime + .05;
      [783.99, 987.77, 1174.66, 1567.98].forEach(function (f, i) { bell(t + i * .12, f, .28); });
      bell(t + .62, 1567.98, .22); bell(t + .62, 1975.53, .16);
      audioStop = setTimeout(closeAudio, 2500);
    } catch (e) { closeAudio(); }
  }
  async function finished(t) {
    // Only this owner delivers completion, including when the plugin is open.
    // A deadline reached during sleep is reported quietly on resume.
    if (Date.now() - t.endAt > 60000) {
      await KV.call('notifications.showInApp', { title: NAME, message: 'הזמן של הלימוד הסתיים בזמן שהמחשב לא היה פעיל.' }); return;
    }
    try { var v4 = await KV.sget('v4'); if (!(v4 && v4.celeb === false)) joy(); } catch (e) { /* A sound preference must not suppress the completion notice. */ }
    if (t.free) await KV.call('notifications.showInApp', { title: 'נגמר הזמן !', message: 'אבל אין לחץ... כל המוסיף מוסיפים לו 🤩' });   // 1.1: שעון שהופעל מהתוסף, בלי ספר
    else await KV.call('notifications.showInApp', { title: NAME, message: 'נגמר הזמן | אבל אתה יכול להמשיך אם אין לחץ' });
  }
  function title(t) {
    if (t && t.paused) { var ps = Math.ceil(t.paused / 1000); return KV.toolbarTitle('⏸ ' + Math.floor(ps / 60) + ':' + ('0' + ps % 60).slice(-2) + ' · מושהה'); }
    if (!t || !t.endAt) return KV.toolbarTitle(NAME);
    var sec = Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000)), mm = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2);
    return KV.toolbarTitle('⏱ ' + mm, mm);
  }
  async function curBook() {
    var r = await KV.call('reader.getCurrentState', {});
    if (!r || !r.success) throw new Error('Could not read the current book');
    var d = r.data; return d ? (d.currentBookId || d.currentBook || null) : null;
  }
  function same(a, b) { return String(a || '').replace(/["'״׳\s]/g, '') === String(b || '').replace(/["'״׳\s]/g, ''); }
  async function watchBook(t) {
    if (!t || !t.book || (!t.endAt && !t.away)) return;
    var generation = bookGeneration, b = await curBook();
    if (disposed || generation !== bookGeneration) return;
    if (t.endAt > Date.now() && !same(b, t.book)) { await SPK.timerPause(true, t); lastRead = 0; }
    else if (t.paused && t.away && same(b, t.book)) { await SPK.timerStart(undefined, t); lastRead = 0; }
  }
  async function forgot() {
    var n = await SPK.getNx(), k = n.k, d = new Date(), today = SPK.iso(d);
    if (!k.inAt || k.warned === today || !k.sedarim || !k.sedarim.length) return;
    var ok = function (v) { return /^\d{1,2}:\d{2}$/.test(String(v || '')); }, m = function (v) { var t = v.split(':'); return +t[0] * 60 + +t[1]; }, end = null;
    k.sedarim.forEach(function (x) { if (!x || !ok(x[0]) || !ok(x[1])) return; var a = m(x[0]), b = m(x[1]); if (b <= a) b += 1440; end = end == null ? b : Math.max(end, b); });
    if (end == null || m(k.inAt) >= end) return;
    var now = d.getHours() * 60 + d.getMinutes() + (k.inDay && k.inDay < today ? 1440 : 0);
    if (now < end + (k.remind || 5)) return;
    var claimed = false;
    await SPK.updateNx(function (fresh) {
      if (fresh.k.inAt !== k.inAt || fresh.k.inDay !== k.inDay || fresh.k.warned === today || fresh.k.remind !== k.remind || JSON.stringify(fresh.k.sedarim) !== JSON.stringify(k.sedarim)) return false;
      fresh.k.warned = today; claimed = true;
    });
    if (claimed) await KV.call('notifications.showInApp', { title: 'שכחת לצאת מהכולל?', message: 'אתה רשום בכולל מאז ' + k.inAt + '. אפשר לרשום יציאה בחץ שליד השעון, או לתקן בלוח החודשי.' });
  }
  function schedule(delay) { clearTimeout(tick); if (!disposed) tick = setTimeout(poll, delay); }
  function refresh() {
    if (disposed) return; lastRead = 0; lastNxRead = 0;
    if (busy) { rerun = true; return; }
    schedule(0);
  }
  async function poll() {
    if (disposed || busy) return;
    tick = null; busy = true;
    try {
      var now = Date.now(), running = cached && cached.endAt;
      if (!lastRead || now - lastRead >= (running ? ACTIVE_POLL : IDLE_POLL)) { cached = await SPK.getTimer(); lastRead = Date.now(); }
      if (disposed) return;
      if (cached && cached.endAt && cached.endAt <= Date.now()) {
        var done = await SPK.finishTimer(cached); cached = await SPK.getTimer(); lastRead = Date.now();
        if (done) await finished(done);
      }
      if (disposed) return;
      // Book broadcasts go to the visible foreground on the minimum host.
      // The watchdog is therefore necessary, but only for a bound timer.
      if (cached && cached.book && (cached.endAt || cached.away) && (!lastBookRead || Date.now() - lastBookRead >= BOOK_POLL)) {
        lastBookRead = Date.now(); await watchBook(cached);
        if (!lastRead) { cached = await SPK.getTimer(); lastRead = Date.now(); }
      }
      if (!lastNxRead || Date.now() - lastNxRead >= IDLE_POLL) { lastNxRead = Date.now(); await forgot(); }
      if (!disposed) await title(cached);
      failures = 0;
    } catch (e) { failures++; console.warn('[spekim background]', e); }
    finally {
      busy = false;
      if (!disposed) {
        var immediate = rerun; rerun = false;
        if (immediate) { lastRead = 0; lastNxRead = 0; }
        var delay = cached && cached.endAt ? Math.min(1000, Math.max(100, cached.endAt - Date.now())) : (cached && cached.away ? BOOK_POLL : IDLE_POLL);
        if (failures) delay = Math.max(delay, Math.min(IDLE_POLL, 1000 * Math.pow(2, Math.min(failures, 4))));
        schedule(immediate && !failures ? 0 : delay);
      }
    }
  }
  async function pendingHL(generation) {
    var p = await KV.sget('pendingHL');
    if (!p || !p.ts || Date.now() - p.ts > 20000 || generation !== bookGeneration) return;
    clearTimeout(highlightWait);
    highlightWait = setTimeout(async function () {
      highlightWait = null;
      try {
        var current = await curBook();
        if (disposed || generation !== bookGeneration || !same(current, p.b)) return;
        if (JSON.stringify(await KV.sget('pendingHL')) !== JSON.stringify(p) || generation !== bookGeneration) return;
        await KV.sset('pendingHL', null);
        if (p.s != null && generation === bookGeneration) await KV.highlightRange(p.b, p.s, p.e);
        if (generation === bookGeneration && p.comms && p.comms.length) await KV.applyComms(p.b, p.comms);
      } catch (e) { console.warn('[spekim pending]', e); }
    }, 600);
  }
  async function onToolbar(ev) {
    var id = ev && ev.itemId; if (!id) return;
    try {
      if (id === 'kviut-stop') await SPK.stopTimer();
      else if (id === 'spk-add3') await SPK.timerAdd(3);
      else if (id === 'kviut-main' || id === 'spk-run') { var t = await SPK.timerToggle(); var b = await curBook(); if (b) await SPK.bindTimerBook(b, t); }
      else if (id === 'spk-set') {
        var r = await KV.call('reader.getCurrentState', {}), d = r && r.success && r.data;
        await KV.sset('clockReturn', d && (d.currentBookId || d.currentBook) ? { b: d.currentBookId || d.currentBook, i: d.currentIndex || 0, ts: Date.now() } : null);
        await KV.call('plugin.openSelf', { param: 'spk-set' });
      } else if (id === 'spk-k') {
        var n = await SPK.getNx(), wasIn = !!n.k.inAt, msg = await SPK.punch();
        await KV.call('notifications.showInApp', { title: 'שעות כולל', message: msg });
        if (n.prayRemind !== false) {
          clearTimeout(prayerNotice); prayerNotice = setTimeout(function () { prayerNotice = null; KV.call('notifications.showInApp', { message: wasIn ? 'אל תשכח תפילה אחרי הלימוד' : 'אל תשכח תפילה לפני הלימוד' }); }, 400);
        }
      }
    } catch (e) { console.warn('[spekim toolbar]', e); }
    finally { refresh(); }
  }
  function dispose() { disposed = true; clearTimeout(tick); tick = null; clearTimeout(prayerNotice); clearTimeout(highlightWait); closeAudio(); }
  if (window.addEventListener) window.addEventListener('pagehide', dispose);
  if (KV.HAS) {
    Otzaria.on('plugin.boot', function () {
      disposed = false;
      if (!started) { started = true; SPK.registerMenu(); SPK.syncToolbar().catch(function (e) { console.warn('[spekim toolbar]', e); }); }
      refresh();
    });
    Otzaria.on('reader.current_book_changed', function () {
      bookGeneration++; lastBookRead = 0; pendingHL(bookGeneration).catch(function (e) { console.warn('[spekim pending]', e); }); refresh();
    });
    Otzaria.on('reader.toolbar_item_clicked', onToolbar);
    Otzaria.on('reader.context_menu_item_clicked', function (ev) {
      if (ev && ev.itemId === 'spekim-done') SPK.done(SPK.ctxPlace(ev)).catch(function (e) { console.warn('[spekim done]', e); });
    });
  }
})();
