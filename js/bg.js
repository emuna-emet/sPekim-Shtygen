/* הספקים – רקע: שעון הלימוד ממשיך לתקתק גם כשהספר פתוח, ומרקור ההספק אחרי פתיחה */
(function () {
  var NAME = 'הספקים', tick = null, lastMin = -1, ac = null, endedAt = null, busy = false;
  function bell(when, freq, vol) {
    [[1, .55], [2, .18], [3.01, .08], [4.2, .04]].forEach(function (p) {
      var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = freq * p[0];
      g.gain.setValueAtTime(.0001, when); g.gain.exponentialRampToValueAtTime(p[1] * vol, when + .015);
      g.gain.exponentialRampToValueAtTime(.0001, when + 1.4); o.connect(g); g.connect(ac.destination); o.start(when); o.stop(when + 1.5);
    });
  }
  function joy() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    var t = ac.currentTime + .05; [783.99, 987.77, 1174.66, 1567.98].forEach(function (f, i) { bell(t + i * .12, f, .28); }); bell(t + .62, 1567.98, .22); bell(t + .62, 1975.53, .16); } catch (e) {} }
  async function check() {
    var t = await KV.sget('timer');
    if (!t || !t.endAt) { if (lastMin !== -1) { lastMin = -1; KV.toolbarTitle(NAME); } return; }
    var ms = t.endAt - Date.now(), left = Math.ceil(ms / 60000);
    if (left <= 0) {
      if (endedAt === t.endAt) return; endedAt = t.endAt;   // פעם אחת בלבד לכל טיימר
      await KV.sset('timer', null); cached = null;
      await SPK.timerEnded(t); SPK.syncToolbar(); lastMin = -1; KV.toolbarTitle(NAME);
      if (ms < -60000) { KV.call('notifications.showInApp', { title: 'הספקים', message: 'הזמן של הלימוד הסתיים בזמן שהמחשב לא היה פעיל.' }); return; }   // נגמר במצב שינה – הודעה שקטה, בלי צליל
      /* 0.6.6: דף התוסף מול העיניים – שם מופיע הבאנר. בתוך הספר – חלון של אוצריא באמצע המסך */
      var pv = await KV.sget('pgVis'), pageOn = !!(pv && pv.v), v4 = await KV.sget('v4'), cel = !(v4 && v4.celeb === false);
      if (pageOn) return;
      if (cel) joy();
      KV.call('notifications.showInApp', { title: 'הספקים', message: 'נגמר הזמן | אבל אתה יכול להמשיך אם אין לחץ' });   // 0.6.9: רק הודעה
      return;
    }
    var sec = Math.max(0, Math.ceil(ms / 1000)); lastMin = left;
    var mm = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); KV.toolbarTitle('⏱ ' + mm, mm);
  }
  var cached = null, lastRead = 0;
  async function fast() {   // קורא מהזיכרון כל 2 שניות, ומעדכן את השעון כל שנייה
    if (busy) return; busy = true; try { await fast0(); } finally { busy = false; }
  }
  async function fast0() {
    if (Date.now() - lastRead > (cached ? 2000 : 6000)) { lastRead = Date.now(); cached = await KV.sget('timer'); }   // בלי טיימר – קורא לעתים רחוקות (חוסך סוללה)
    if (cached && cached.paused) { var ps = Math.ceil(cached.paused / 1000); KV.toolbarTitle('⏸ ' + Math.floor(ps / 60) + ':' + ('0' + ps % 60).slice(-2) + ' · מושהה'); lastMin = 1; return; }
    if (!cached || !cached.endAt) { if (lastMin !== -1) { lastMin = -1; KV.toolbarTitle(NAME); } return; }
    var ms = cached.endAt - Date.now();
    if (ms <= 0) { if (cached.endAt === endedAt) { cached = null; return; } cached = null; lastRead = 0; return check(); }
    var sec = Math.ceil(ms / 1000); lastMin = 1;
    var mm = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); KV.toolbarTitle('⏱ ' + mm, mm);
  }
  async function pendingHL() {
    var p = await KV.sget('pendingHL');
    if (!p || !p.ts || Date.now() - p.ts > 20000) return;
    await KV.sset('pendingHL', null);
    await KV.sleep(600);
    if (p.s != null) { await KV.clearOurHighlights(); await KV.highlightRange(p.b, p.s, p.e); }
    if (p.comms && p.comms.length) await KV.applyComms(p.b, p.comms);
  }
  /* הטיימר רץ רק כשהספר של הלימוד פתוח מולך; עברת לספר אחר או סגרת – מושהה, וחוזר כשחוזרים לספר */
  async function curBook() { var r = await KV.call('reader.getCurrentState', {}), d = r && r.success && r.data; return d ? (d.currentBookId || d.currentBook || null) : null; }
  async function bindBook(force) { var t = await KV.sget('timer'); if (t && t.endAt && (force || !t.book)) {   /* 0.9.5: הפעלה מהסרגל – הטיימר שייך לספר שפתוח עכשיו */ var b = await curBook(); if (b) { t.book = b; await KV.sset('timer', t); } } }
  function same(a, b) { return String(a || '').replace(/["'״׳\s]/g, '') === String(b || '').replace(/["'״׳\s]/g, ''); }
  async function watchBook() {
    var t = await KV.sget('timer'); if (!t || !t.book || (!t.endAt && !t.away)) return;
    var b = await curBook();
    if (t.endAt && !same(b, t.book)) { await SPK.timerPause(true); lastRead = 0; }
    else if (t.paused && t.away && same(b, t.book)) { await SPK.timerStart(); lastRead = 0; }
  }
  async function forgot() {   // "שכחת לצאת?" – 5 דקות אחרי סוף הכולל
    var n = await SPK.getNx(), k = n.k, d = new Date(), today = SPK.iso(d);
    if (!k.inAt || k.warned === today || !k.sedarim || !k.sedarim.length) return;
    var ok = function (v) { return /^\d{1,2}:\d{2}$/.test(String(v || '')); }, m = function (v) { var t = v.split(':'); return +t[0] * 60 + +t[1]; }, end = null;
    k.sedarim.forEach(function (x) { if (!x || !ok(x[0]) || !ok(x[1])) return; var a = m(x[0]), b = m(x[1]); if (b <= a) b += 1440; end = end == null ? b : Math.max(end, b); });   /* 0.9.1: 00:00 = חצות, ובלי סדרים – בלי תזכורת */
    if (end == null || m(k.inAt) >= end) return;
    var now = d.getHours() * 60 + d.getMinutes() + (k.inDay && k.inDay < today ? 1440 : 0);
    if (now < end + (k.remind || 5)) return;
    k.warned = today; await KV.sset('nx', n);
    KV.call('notifications.showInApp', { title: 'שכחת לצאת מהכולל?', message: 'אתה רשום בכולל מאז ' + k.inAt + '. אפשר לרשום יציאה בחץ שליד השעון, או לתקן בלוח החודשי.' });
  }
  async function onToolbar(ev) {
    var id = ev && ev.itemId; if (!id) return;
    if (id === 'kviut-stop') { await KV.sset('timer', null); cached = null; lastMin = -1; KV.toolbarTitle(NAME); SPK.syncToolbar(); return; }
    if (id === 'spk-add3') { if (await SPK.timerAdd(3)) { lastRead = 0; fast(); } return; }
    if (id === 'kviut-main' || id === 'spk-run') { await SPK.timerToggle(); await bindBook(true); lastRead = 0; fast(); return; }
    if (id === 'spk-set') { await KV.sset('openClock', { ts: Date.now() }); KV.call('plugin.openSelf', { param: 'spk-set' }); var r = await KV.call('reader.getCurrentState', {}), d = r && r.success && r.data; await KV.sset('clockReturn', d && (d.currentBookId || d.currentBook) ? { b: d.currentBookId || d.currentBook, i: d.currentIndex || 0, ts: Date.now() } : null); return; }
    if (id === 'spk-k') { var n0 = await SPK.getNx(), wasIn = !!n0.k.inAt, rem = n0.prayRemind !== false; var m = await SPK.punch(); KV.call('notifications.showInApp', { title: 'שעות כולל', message: m });
      if (rem) setTimeout(function () { KV.call('notifications.showInApp', { message: wasIn ? 'אל תשכח תפילה אחרי הלימוד' : 'אל תשכח תפילה לפני הלימוד' }); }, 400); }   /* 1.0: גם בכניסה; כיבוי בהגדרות */
  }
  if (KV.HAS) {
    Otzaria.on('plugin.boot', function () { check(); clearInterval(tick); tick = setInterval(fast, 1000); SPK.registerMenu(); SPK.syncToolbar();
      setInterval(function () { KV.sset('bgAlive', Date.now()); forgot(); }, 15000); KV.sset('bgAlive', Date.now());
      setInterval(function () { if (cached && (cached.endAt || cached.away)) watchBook(); }, 5000); });
    Otzaria.on('reader.current_book_changed', function () { pendingHL(); check(); watchBook(); });
    Otzaria.on('reader.toolbar_item_clicked', onToolbar);
    Otzaria.on('reader.context_menu_item_clicked', function (ev) { if (ev && ev.itemId === 'spekim-done') SPK.done(SPK.ctxPlace(ev)); });
  }
})();
