/* קביעות – חיבור הממשק לאוצריא: שמירה, תאריכים, אחוזים, פתיחת ספרים, שעון וסיכומים */
(function () {
  var NAME = 'הספקים';

  /* ---------- תאריכים ---------- */
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fromIso(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function today() { return iso(new Date()); }
  var fHe = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long' });
  var fKey = new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', year: 'numeric' });
  var fDay = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' });
  function gem(n) { var h = KV.numToHeb(n); return h.length > 1 ? h.slice(0, -1) + '"' + h.slice(-1) : h + "'"; }
  // Date-only results are shared across rows, with a bounded cache for long archives.
  var dateCache = new Map(), periodCache = new Map();
  function bounded(map, key, value, limit) { if (map.has(key)) map.delete(key); map.set(key, value); while (map.size > limit) map.delete(map.keys().next().value); return value; }
  function dateInfo(d) {
    var key = iso(d) + '|' + d.getTimezoneOffset(), value = dateCache.get(key);
    if (!value) value = bounded(dateCache, key, { day: +fDay.format(d) }, 400);
    return value;
  }
  function hebDay(d) { return gem(dateInfo(d).day); }
  function hebMonth(d) { var v = dateInfo(d); if (!v.month) v.month = fHe.formatToParts(d).filter(function (p) { return p.type === 'month'; }).map(function (p) { return p.value; }).join('').replace(/^ב/, ''); return v.month; }
  function hebLabel(d) { return hebDay(d) + ' ' + hebMonth(d); }
  function monthKey(d) { var v = dateInfo(d); if (!v.key) v.key = fKey.format(v.day === 30 ? addDays(d, 1) : d); return v.key; }   // ל' בחודש (ראש חודש) נחשב בחודש שאחריו
  var DOWS = ['א\'', 'ב\'', 'ג\'', 'ד\'', 'ה\'', 'ו\'', 'שבת'];
  function monthDays(d) {   // כל ימי החודש העברי של התאריך d
    var start = new Date(d), k = monthKey(d);
    while (monthKey(addDays(start, -1)) === k) start = addDays(start, -1);
    var out = [], x = start;
    while (monthKey(x) === k) { out.push(x); x = addDays(x, 1); }
    return out;
  }

  /* ---------- שמירה ---------- */
  var DEFAULT_TEXTS = {"tx:תפילת רבי נחוניא בן הקנה": "יְהִי רָצוֹן מִלְּפָנֶיךָ ה' אֱלֹהַי וֵאלֹהֵי אֲבוֹתַי, שֶׁלֹּא יֶאֱרַע דְּבַר תַּקָּלָה עַל יָדִי, וְלֹא אֶכָּשֵׁל בִּדְבַר הֲלָכָה, וְיִשְׂמְחוּ בִי חֲבֵרַי, שֶׁלֹּא אֹמַר עַל טָמֵא טָהוֹר וְלֹא עַל טָהוֹר טָמֵא, וְלֹא עַל מֻתָּר אָסוּר וְלֹא עַל אָסוּר מֻתָּר, וְלֹא יִכָּשְׁלוּ חֲבֵרַי בִּדְבַר הֲלָכָה וְאֶשְׂמַח בָּהֶם. כִּי יְיָ יִתֵּן חָכְמָה מִפִּיו דַּעַת וּתְבוּנָה. גַּל עֵינַי וְאַבִּיטָה נִפְלָאֹת מִתּוֹרָתֶךָ.", "tx:הריני מקשר עצמי": "הֲרֵינִי מְקַשֵּׁר עַצְמִי בְּנִשְׁמַת כָּל הַצַּדִּיקִים הָאֲמִתִּיִּים שֶׁבְּדוֹרֵנוּ.", "tx:תפילת ר\"י": "הִנְנִי רוֹצֶה לִלְמוֹד כְּדֵי שֶׁיְּבִיאֵנִי הַתַּלְמוּד לִידֵי מַעֲשֶׂה וְלִידֵי מִדּוֹת יְשָׁרוֹת וְלִידֵי יְדִיעַת הַתּוֹרָה.", "tx:תפילה אחרי הלימוד": "מוֹדֶה אֲנִי לְפָנֶיךָ יְיָ אֱלֹהַי וֵאלֹהֵי אֲבוֹתַי, שֶׁשַּׂמְתָּ חֶלְקִי מִיּוֹשְׁבֵי בֵּית הַמִּדְרָשׁ. וְלֹא שַׂמְתָּ חֶלְקִי מִיּוֹשְׁבֵי קְרָנוֹת. שֶׁאֲנִי מַשְׁכִּים וְהֵם מַשְׁכִּימִים. אֲנִי מַשְׁכִּים לְדִבְרֵי תוֹרָה וְהֵם מַשְׁכִּימִים לִדְבָרִים בְּטֵלִים. אֲנִי עָמֵל וְהֵם עֲמֵלִים. אֲנִי עָמֵל וּמְקַבֵּל שָׂכָר וְהֵם עֲמֵלִים וְאֵינָם מְקַבְּלִים שָׂכָר. אֲנִי רָץ וְהֵם רָצִים. אֲנִי רָץ לְחַיֵּי הָעוֹלָם הַבָּא, וְהֵם רָצִים לִבְאֵר שַׁחַת. שֶׁנֶּאֱמַר וְאַתָּה אֱלֹהִים תּוֹרִדֵם לִבְאֵר שַׁחַת. אַנְשֵׁי דָּמִים וּמִרְמָה לֹא יֶחֱצוּ יְמֵיהֶם, וַאֲנִי אֶבְטַח בָּךְ."};
  var hist = {}, texts = {}, saveT = null, booted = false;
  function snapshot() { return { v: 1, items: items, sched: sched, hist: hist, sums: summaries, su: su, texts: texts, opts: opts }; }
  var savedState = null, savedIndex = '', observedCore = '', saveDirty = false, saveReady = false, saveFlight = null;
  // Copy containers while sharing immutable text. Retaining a full JSON string
  // here would duplicate every summary in large archives.
  function copyState(value) {
    if (!value || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(copyState);
    var copy = Object.create(null); Object.keys(value).forEach(function (key) { copy[key] = copyState(value[key]); }); return copy;
  }
  function sameState(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    var keys = Object.keys(a); if (keys.length !== Object.keys(b).length) return false;
    return keys.every(function (key) { return Object.prototype.hasOwnProperty.call(b, key) && sameState(a[key], b[key]); });
  }
  function coreState() { return JSON.stringify({ items: items, sched: sched, hist: hist, su: su, texts: texts, opts: opts }); }
  async function flushSave() {
    clearTimeout(saveT); saveT = null;
    if (!booted) return false;
    if (saveFlight) { var pendingOk = await saveFlight; return pendingOk ? flushSave() : false; }
    if (!saveDirty) return true;
    saveDirty = false;
    var stateValue = copyState(snapshot()), stateChanged = !sameState(stateValue, savedState);
    observedCore = coreState();
    var indexValue = { v: 1, items: stateValue.items.map(function (it) {
      var out = {};
      ['id', 'title', 'prayer', 'outside', 'n', 'c', 'pbook', 'book', 'bookOverride'].forEach(function (key) { if (it[key] !== undefined) out[key] = it[key]; });
      if (it.fin && it.fin.b) out.fin = { b: it.fin.b };
      if (it._p && it._p.b) out._p = { b: it._p.b };
      return out;
    }) }, indexPayload = JSON.stringify(indexValue);
    if (!stateChanged && indexPayload === savedIndex) return true;
    saveFlight = (async function () {
      var indexChanged = indexPayload !== savedIndex;
      // Invalidate before changing authoritative state. If publishing the small
      // index then fails, the background falls back to state rather than using
      // an older index. Abort the state write when invalidation itself fails.
      if (indexChanged) {
        if (!await KV.sset('studyIndex', null)) throw new Error('Cannot invalidate study index');
        savedIndex = '';
      }
      var ok = !stateChanged || await KV.sset('state', stateValue);
      if (!ok) throw new Error('State write failed');
      savedState = stateValue;
      if (indexChanged) { try { if (await KV.sset('studyIndex', indexValue)) savedIndex = indexPayload; } catch (e) {} }
      return true;
    })().catch(function () { saveDirty = true; toast('השמירה נכשלה – נסה שוב'); return false; });
    var ok = await saveFlight; saveFlight = null;
    // A mutation during a write is flushed after that write, never in parallel.
    return ok && saveDirty ? flushSave() : ok;
  }
  function save() { if (!booted) return; saveDirty = true; if (!saveReady) return; clearTimeout(saveT); saveT = setTimeout(flushSave, 500); }
  function saveChanges() { if (!booted) return; var core = coreState(); if (core !== observedCore) { observedCore = core; save(); } }
  window.kvSave = save;
  window.kvFlushSave = flushSave;
  /* חלון "האם אתה בטוח?" של התוסף – כן / לא */
  window.kvConfirm = function (title, text) {
    return new Promise(function (res) {
      var o = document.createElement('div'); o.className = 'ov on kvcf';
      o.innerHTML = '<div class="modal" style="width:min(380px,100%)"><div class="mb"><div style="font-size:17px;font-weight:700;text-align:center;padding:8px 0"></div></div><div class="mf"><span class="sp"></span><button class="btn" data-a="0">לא</button><button class="btn pri" data-a="1">כן</button></div></div>';
      o.querySelector('.mb div').textContent = title;   /* שורה אחת – בלי כותרת ותוכן */
      document.body.appendChild(o);
      o.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b && e.target !== o) return; o.remove(); res(!!(b && b.dataset.a === '1')); });
    });
  };

  /* ---------- מצב היום וקידום ההספק ---------- */
  function dayRec(ds) { return hist[ds] || (hist[ds] = {}); }
  function syncToday() {
    var t = today();
    if (booted && window._lastDay && window._lastDay !== t) { var pd = window._lastDay; window._lastDay = t; rollover(); if (!document.hidden && !window.kvViewDs) { window.kvViewDs = pd; window._kvFrozen = pd; } setTimeout(function () { refreshLabels(); }, 0); }   /* 0.9.1: עבר חצות כשאתה בתוך התוסף – המסך נשאר על היום הקודם עד שתחזור לתוסף */   // עבר חצות כשהתוסף פתוח – יום חדש, בלי לגרור סימונים של אתמול
    var rec = dayRec(t);
    items.forEach(function (it) {
      if (it.st) rec[it.id] = it.st; else delete rec[it.id];
      it.prog = it.prog || { ptr: 0 };
      if (it.st === 1) it.prog.doneOn = t; else if (it.prog.doneOn === t) delete it.prog.doneOn;
    });
  }
  function rollover() {
    var t = today();
    items.forEach(function (it) {
      it.prog = it.prog || { ptr: 0 };
      var sp0 = planSpec(it), per0 = (sp0 && sp0.per) || 1;
      if (sp0 && sp0.manual) { /* התקדמות אישית – רק מ"סיימתי כאן" */ }
      else if ((it.t || 'k') === 'k' && !it.time && sp0 && !sp0.world && !sp0.weekly && !sp0.soon) {
        if (!it.prog.lastDay) it.prog.lastDay = it.prog.adv && it.prog.adv < t ? it.prog.adv : t;   // מעבר מגרסה קודמת – בלי קפיצה
        var dd = new Date(it.prog.lastDay + 'T12:00');
        while (true) { dd.setDate(dd.getDate() + 1); var ds = iso(dd); if (ds >= t) break; if (activeOn(it, dd)) it.prog.ptr += per0; }
        it.prog.lastDay = (function () { var y = new Date(t + 'T12:00'); y.setDate(y.getDate() - 1); return iso(y); })();
      } else if (it.prog.doneOn && it.prog.doneOn < t && it.prog.adv !== it.prog.doneOn) {
        it.prog.ptr += per0; it.prog.adv = it.prog.doneOn;
      }
      it.st = (hist[t] || {})[it.id] || 0;
      if (!it.created) it.created = t;
    });
  }
  var _render = window.render;
  window.kvBaseRender = _render;   // ציור הרשימה בלבד – בשביל מעבר בין ימים (0.6.3)
  window.render = function () { syncToday(); _render(); saveChanges(); };

  /* ---------- אחוזים ולוח חודשי ---------- */
  function activeOn(it, d) { var w = it.days || [1, 1, 1, 1, 1, 0, 0]; return !!w[d.getDay()]; }
  /* קבוע/מזדמן לפי יום – שינוי שנעשה במעבר בין ימים חל רק על אותו יום (0.6.3) */
  function typeOn(it, ds) { var o = opts.tov && opts.tov[ds]; return (o && o[it.id]) || it.t || 'k'; }
  window.kvTypeOn = typeOn;
  window.kvSetTypeOn = function (ds, id, t) { opts.tov = opts.tov || {}; var o = opts.tov[ds] = opts.tov[ds] || {}; var it = items.find(function (x) { return x.id === id; });
    if (!it || t === (it.t || 'k')) delete o[id]; else o[id] = t; if (!Object.keys(o).length) delete opts.tov[ds]; save(); };
  var opts = { pctMode: 'month', pctStart: null };
  function sunday(d) { return addDays(d, -d.getDay()); }
  function windowDays(asOf) {
    var key = opts.pctMode + '|' + (opts.pctStart || '') + '|' + iso(asOf) + '|' + asOf.getTimezoneOffset();
    if (periodCache.has(key)) return periodCache.get(key);
    return bounded(periodCache, key, makeWindowDays(asOf), 64);
  }
  function makeWindowDays(asOf) {   // הימים שבתקופת החישוב שבה נמצא התאריך
    var out = [], i;
    if (opts.pctMode === 'week') { var s0 = sunday(asOf); for (i = 0; i < 7; i++) out.push(addDays(s0, i)); return out; }
    if (opts.pctMode === 'period30') {
      var st0 = opts.pctStart ? fromIso(opts.pctStart) : asOf, n = Math.floor((asOf - st0) / 86400000), p0 = addDays(st0, Math.max(0, Math.floor(n / 30)) * 30);
      for (i = 0; i < 30; i++) out.push(addDays(p0, i)); return out;
    }
    return monthDays(asOf);
  }
  function pctAt(it, asOf) {
    if (opts.pctMode === 'roll30') opts.pctMode = 'month';   // 0.6.8: האופן הזה הוסר
    if (false) {
      var a0 = iso(asOf), created0 = it.created ? fromIso(it.created) : addDays(asOf, -29), act0 = [];
      for (var i = 29; i >= 0; i--) { var d0 = addDays(asOf, -i); if (d0 >= created0 && activeOn(it, d0)) act0.push(d0); }
      if (!act0.length) return null;
      var sk = act0.length >= 10 ? 2 : 0, tg = Math.max(1, act0.length - sk), dn = 0;
      act0.forEach(function (d) { var k = iso(d), s = (hist[k] || {})[it.id] || 0; if (k === a0 && !s) dn += 1; else dn += s === 1 ? 1 : (s === 2 ? .5 : 0); });
      return Math.min(100, Math.round(dn / tg * 100));
    }
    var days = windowDays(asOf), created = it.created ? fromIso(it.created) : days[0];
    var act = days.filter(function (d) { return d >= created && activeOn(it, d); });
    if (!act.length) return null;
    var skips = opts.pctMode !== 'week' && act.length >= 10 ? 2 : 0, target = Math.max(1, act.length - skips), done = 0, remain = 0, a = iso(asOf);
    act = act.filter(function (d) { var k = iso(d); return !(typeOn(it, k) === 'm' && !((hist[k] || {})[it.id])); }); target = Math.max(1, act.length - skips);   // יום שהוגדר מזדמן ולא סומן – לא נספר
    act.forEach(function (d) { var k = iso(d); var s = (hist[k] || {})[it.id] || 0; if (k < a || (k === a && s)) { done += s === 1 ? 1 : (s === 2 ? .5 : 0); } else remain++; });
    // שבועי: במוצאי שבת עוד אפשר לסמן את השבת
    return Math.min(100, Math.round((done + remain) / target * 100));
  }
  window.kvPeriodDays = function (asOf) { return windowDays(asOf || new Date()).map(iso); };
  window.calcPct = function (id) { var it = items.find(function (x) { return x.id === id; }); if (!it) return 100; var p = pctAt(it, new Date()); return p == null ? 100 : p; };
  window.buildCal = function (el, id) {
    var it = items.find(function (x) { return x.id === id; }); if (!it) { el.innerHTML = ''; return; }
    var days = monthDays(new Date()), t = today();
    var html = DOWS.map(function (w) { return '<div class="wd">' + w + '</div>'; }).join('');
    for (var i = 0; i < days[0].getDay(); i++) html += '<div class="cd empty"></div>';
    days.forEach(function (d) {
      var k = iso(d), off = !activeOn(it, d), s = (hist[k] || {})[it.id] || 0, p = k <= t && !off && (!it.created || k >= it.created) && typeOn(it, k) !== 'm' && !it.prayer && it.id !== 'po' ? pctAt(it, d) : null;   /* 0.9.1: מזדמן ותפילות – בלי אחוזים בלוח */
      html += '<div class="cd' + (off ? ' off' : '') + (k === t ? ' today' : '') + '" data-d="' + k + '"><div class="n">' + hebDay(d) + '</div>' +
        (off ? '<div class="p">—</div>' : (p != null ? '<div class="p" style="color:' + color(p) + '">' + p + '%</div>' : '')) +
        (s && !off ? '<span class="dot mk" style="background:' + (s === 1 ? 'var(--green)' : s === 2 ? 'var(--mk-half)' : 'var(--red)') + '"></span>' : '') + '</div>';
    });
    el.innerHTML = html;
  };
  window.renderCal = function () {
    var sel = $('calHabit'), cur = sel.value;
    sel.innerHTML = items.map(function (it) { return '<option value="' + it.id + '">' + it.title + '</option>'; }).join('');
    if (cur && items.some(function (x) { return x.id === cur; })) sel.value = cur;
    sel.onchange = window.renderCal;
    document.querySelector('#v-cal .calhead b').textContent = hebMonth(new Date());
    if ($('cal').style.display !== 'none') { if (sel.value) buildCal($('cal'), sel.value); else $('cal').innerHTML = ''; }
    if (!window.kvRenderSummaryArchive) $('allSums').innerHTML = '<div class="sub">אין עדיין סיכומים.</div>';
    if ($('monthSum').style.display !== 'none') $('monthSum').innerHTML = '<p class="sub" style="margin-top:0">לפי הכללים: 90% ומעלה – כובש את היעד; 50%–90% – בשדה הקרב; פחות מ-50% – להיערך מחדש.</p>' +
      items.map(function (it) {
        var p = calcPct(it.id), tip = p >= 90 ? 'כובש את היעד. היעד כבר בידך – אפשר לשקול להוסיף מעט להספק בחודש הבא, כדי לא להישאר במקום.'
          : p < 50 ? 'לסגת ולהיערך מחדש. ההספק כנראה גבוה מעל היכולת כרגע – כדאי להקטין אותו ולבנות מחדש.'
          : 'בשדה הקרב. זה בדיוק המקום הנכון להילחם בו – להמשיך באותו הספק ולחזק את ההתמדה.';
        return '<div class="ms" style="border-right-color:' + color(p) + '"><b>' + it.title + ' · <span style="color:' + color(p) + '">' + p + '%</span></b><div class="tip">' + tip + '</div></div>';
      }).join('');
  };
  window.sumCard = function (s) {   // אייקון הקניין במקום נקודת צבע; כפתור מחיקה
    var it = items.find(function (x) { return x.id === s.sid; }), ic = it ? kvIcon(it) : '';
    if (!ic) { var c = s.s === 1 ? 'var(--green)' : s.s === 2 ? 'var(--mk-half)' : s.s === 3 ? 'var(--red)' : 'var(--line)'; ic = '<span class="dot" style="background:' + c + '"></span>'; }
    return '<div class="pv"><div class="d">' + ic + (s.d || '') + (s.h ? ' · ' + s.h : '') + (s.note ? ' · <span class="sub" style="display:inline">מהערה בספר</span>' : '') +
      (s.ref ? ' · <a href="#" class="goref" data-b="' + q(s.ref.b) + '" data-i="' + s.ref.i + '">פתח במקום</a>' : '') +
      (s.sid != null ? '<span class="sp"></span><button class="sumdel" title="מחק סיכום" data-sid="' + q(s.sid) + '" data-sk="' + s.sk + '">🗑</button>' : '') + '</div>' +
      String(s.t || '').replace(/</g, '&lt;').replace(/\n/g, '<br>') + '</div>';
  };
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('.sumdel'); if (!b) return; e.preventDefault();
    var arr = summaries[b.dataset.sid] || [], k = +b.dataset.sk, x = arr[k]; if (!x) return;
    var ok = await kvConfirm('האם אתה בטוח?');   /* 0.9.1: שאלה עם כן / לא */
    if (!ok) return;
    arr.splice(k, 1); save(); renderCal(); if ($('itemOv').classList.contains('on') && cardItem) openCard(cardItem);
    if ($('sumOv').classList.contains('on') && window.curItem && window.kvPrevSums) $('prevSums').innerHTML = kvPrevSums(curItem);
    toast('הסיכום נמחק');
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.goref'); if (!a) return;
    e.preventDefault(); KV.openAt(a.dataset.b, +a.dataset.i);
  });

  /* ---------- תוכנית הלימוד של קניין ---------- */
  var SOON = ['עמוד היומי (התוכנית העולמית)', 'ירושלמי יומי (התוכנית העולמית)', 'דף יומי משניות (הלפרין)', 'פרק לשבוע', 'פרק ליום (התוכנית העולמית)',
    'ג׳ פרקים ליום (התוכנית העולמית)', 'ספר המצוות', 'הדף היומי בהלכה', 'תניא יומי (כמו בלשקוד)', 'מחזור שנתי', 'עמוד ליום',
    'פרק ליום (תתקכ"ט)', 'סדר ליום'];
  window.KV_SOON = SOON;
  var CHUMASH = ['בראשית', 'שמות', 'ויקרא', 'במדבר', 'דברים'];
  var NACH = ['יהושע', 'שופטים', 'שמואל א', 'שמואל ב', 'מלכים א', 'מלכים ב', 'ישעיהו', 'ירמיהו', 'יחזקאל', 'הושע', 'יואל', 'עמוס', 'עובדיה', 'יונה', 'מיכה', 'נחום', 'חבקוק', 'צפניה', 'חגי', 'זכריה', 'מלאכי', 'תהלים', 'משלי', 'איוב', 'שיר השירים', 'רות', 'איכה', 'קהלת', 'אסתר', 'דניאל', 'עזרא', 'נחמיה', 'דברי הימים א', 'דברי הימים ב'];
  function planSpec(it) {
    if (it.personal || it.prayer || it.id === 'po') return null;
    if (it.id === 'lt') { var lp = (su.lt && su.lt.plan) || 'תפילה ליום'; return { books: ['ליקוטי תפילות'], kind: 'tefila', per: 1, time: lp.indexOf('זמן') > -1 }; }
    var c = it.c, n = it.n, cf = it.cfg || {}, plan = cf.plan || '', ex = cf.ex || {}, time = plan.indexOf('זמן') > -1;
    var W = window.kvWorldPlan && window.kvWorldPlan(it); if (W) return W;   // לוחות עולמיים (גרסה 0.4)
    if (SOON.indexOf(plan) > -1) return { soon: true };
    if (/התקדמות אישית/.test(plan) && c !== 'תנ"ך') {   // ממשיך רק מ"סיימתי כאן" – בלי כמות ובלי זמן
      var P0 = (((specOf(c, n) || {}).p) || []).find(function (x) { return !/עולמית|זמן|שבוע|התקדמות|בשנה|שנים/.test(x); }) || '';
      var sp1 = planSpec(Object.assign({}, it, { cfg: Object.assign({}, cf, { plan: P0 }) }));
      if (sp1 && !sp1.soon) { sp1.manual = true; sp1.time = false; delete sp1.world; delete sp1.weekly; delete sp1.year; delete sp1.ybal; }
      return sp1;
    }
    var sp = { books: [n], kind: 'auto', per: 1, time: time, comms: cf.comms || [], start: 0 };
    if (/שני|2 פרקים|שתי/.test(plan)) sp.per = 2;
    if (c === 'מוסר' || specOf(c, n) && specOf(c, n).custom) { sp.kind = /שער/.test(plan) ? 'shaar' : (/פרק/.test(plan) ? 'ch' : 'auto'); if (/בשנה/.test(plan)) sp.year = true; }
    if (c === 'תנ"ך' && /התקדמות אישית/.test(plan)) { var bk0 = ex.start && ex.start !== NACH_ALL ? ex.start : 'יהושע';
      sp.books = NACH.slice(NACH.indexOf(bk0)); sp.kind = 'ch'; sp.manual = true; sp.startWithin = KV.hebToNum(ex.chap || 'א') - 1; return sp; }
    if (c === 'תנ"ך') { var bk = ex.start && ex.start !== NACH_ALL ? ex.start : null; if (!bk) return { soon: true };
      sp.books = NACH.slice(NACH.indexOf(bk)); sp.kind = 'ch'; sp.startWithin = KV.hebToNum(ex.chap || 'א') - 1; }
    if (c === 'פרשת השבוע' && /בכל שבוע/.test(plan)) { var cw = ex.comm || 'רש"י'; return { weekly: true, il: (ex.loc || 'ארץ ישראל') === 'ארץ ישראל', comms: [cw] }; }
    if (c === 'פרשת השבוע') { var cm = ex.comm || 'רש"י'; if (cm === 'ספר אחר מהמאגר') cm = 'רש"י';
      sp.books = CHUMASH.slice(); sp.kind = 'ch'; sp.per = Math.max(1, +ex.perday || 1); sp.comms = [cm]; }
    if (c === 'גמרא') {
      if (/דף יומי \(/.test(plan)) return { world: 'daf', comms: cf.comms || [] };
      var y = n === 'תלמוד ירושלמי', mas = ex.mas || 'ברכות';
      sp.books = [y ? 'תלמוד ירושלמי ' + mas : mas]; sp.kind = y ? 'ch' : (/עמוד/.test(plan) ? 'amud' : 'daf');
      if (ex.daf) sp.startLabel = ex.daf;
    }
    if (c === 'משנה') { sp.books = ['משנה ' + (ex.mas || 'ברכות')]; sp.kind = /משניות/.test(plan) || time ? 'para' : 'ch'; if (ex.from) sp.startLabel = 'פרק ' + ex.from; }
    if (c === 'הלכה') {
      var ch = ex.ch || 'אורח חיים';
      if (n === 'טור ובית יוסף') { sp.books = ['טור']; sp.section = ch; sp.kind = 'siman'; sp.comms = ['בית יוסף'].concat(cf.comms || []); }
      if (n === 'שולחן ערוך') {
        sp.books = ['שולחן ערוך ' + ch]; sp.base = 'שולחן ערוך'; sp.section = ch; sp.kind = /סעיפים/.test(plan) ? 'para' : 'siman';
        if (ch === 'כל השולחן ערוך' && !/לפי סעיפים/.test(plan)) { sp.books = ['שולחן ערוך אורח חיים']; sp.section = 'אורח חיים'; }
        if (/לפי סעיפים/.test(plan)) {   // שולחן ערוך בשנה – חלוקה שווה לפי סעיפים (0.6.7)
          sp.books = ch === 'כל השולחן ערוך' ? SA4.slice() : ['שולחן ערוך ' + ch]; sp.kind = 'para'; sp.ybal = true; sp.section = null;
        }
      }
      if (n === 'רמב"ם') { sp.books = window.kvRambamOrder ? kvRambamOrder(ex.from) : [ex.from || 'הלכות יסודי התורה']; sp.kind = /הלכות/.test(plan) ? 'para' : 'ch'; }
      if (ex.from && n !== 'רמב"ם') sp.startLabel = 'סימן ' + ex.from;
    }
    if (c === 'חסידות') { sp.kind = n === 'תניא' ? 'ch' : 'auto'; }
    if (c === 'תהלים' && n === 'ליקוטי תפילות') return { books: ['ליקוטי תפילות'], kind: 'tefila', per: 1, time: time };
    if (c === 'תהלים') { sp.books = ['#28']; sp.base = 'תהלים'; sp.kind = 'ch'; sp.per = Math.max(1, +ex.perday || 1); }
    return sp;
  }
  window.planSpec = planSpec;
  var SA4 = ['שולחן ערוך אורח חיים', 'שולחן ערוך יורה דעה', 'שולחן ערוך אבן העזר', 'שולחן ערוך חושן משפט'];
  window.kvSA4 = SA4;
  /* חלוקה שווה בשנה: כל יום לימוד מקבל בערך אותה כמות סעיפים; נגמר בסוף סעיף, ובסוף סימן כשהוא קרוב */
  var ybCache = KV.cache(32, 512 * 1024), planLists = new WeakMap(), nextPlanList = 0;
  function planListId(list) { if (!planLists.has(list)) planLists.set(list, ++nextPlanList); return planLists.get(list); }
  function ybSchedule(it, list) {
    var cf = it.cfg || {}, from = Math.max(0, Math.min(list.length - 1, cf.yFrom || 0)), start = cf.yStart || today();
    var key = [it.id, planListId(list), from, start, (it.days || []).join(''), cf.plan].join('|');
    var cached = ybCache.get(key); if (cached) return cached;
    var d0 = fromIso(start), act = 0;
    var yrs = /3 שנים/.test(cf.plan || '') ? 3 : 1;
    for (var i = 0; i < 365 * yrs; i++) if (activeOn(it, addDays(d0, i))) act++;
    act = Math.max(1, act);
    var left = list.length - from, per = left / act, tol = Math.max(1, Math.round(per * 0.2)), out = [], s = from;
    for (var k = 0; k < act && s < list.length; k++) {
      var ideal = Math.min(list.length - 1, Math.round(from + per * (k + 1)) - 1), best = ideal, bd = 1e9;
      if (k === act - 1) best = list.length - 1;
      else for (var j = Math.max(s, ideal - tol); j <= Math.min(list.length - 1, ideal + tol); j++) {
        var endOfSiman = j === list.length - 1 || list[j + 1].h !== list[j].h || list[j + 1].b !== list[j].b;
        if (endOfSiman && Math.abs(j - ideal) < bd) { bd = Math.abs(j - ideal); best = j; }
      }
      best = Math.max(s, best); out.push([s, best]); s = best + 1;
    }
    return ybCache.set(key, { days: out, per: per, start: start });
  }
  function ybLabel(u, sp) {   // "סימן כה, ג" (ובכל השולחן ערוך – עם שם החלק)
    var t = String(u.t).replace(/^(סימן \S+) (\S+)$/, '$1, $2');
    return (sp.books.length > 1 && u.bt ? u.bt.replace(/^שולחן ערוך,?\s*/, '') + ' ' : '') + t;
  }
  function ybKey(cf) { return [(cf.ex || {}).ch, (cf.ex || {}).from, cf.plan].join('|'); }
  function ybResolve(it, list) { var cf = it.cfg || {}, k0 = 0, pos = cf.yFromPos, fr = cf.ex && cf.ex.from;
    if (cf.yFrom != null && cf.yKey === ybKey(cf) && cf.yFrom < list.length) return cf.yFrom;
    if (cf.yKey && cf.yKey !== ybKey(cf)) pos = null;   // שינית חלק / מסימן / תוכנית – מחשבים מחדש
    if (fr) { var w = 'סימן ' + String(fr).replace(/[״"׳']/g, ''); var f1 = list.findIndex(function (u) { return KV.norm(u.t).replace(/[״"׳']/g, '').indexOf(w + ' ') === 0; }); if (f1 > -1) return f1; }   // "מסימן" שבחרת קודם
    if (pos && pos.b) { var f0 = list.findIndex(function (u) { return u.b === pos.b && u.s >= pos.s; }); if (f0 > -1) k0 = f0; }
    return k0; }
  /* 0.6.9: "חשב" – פירוט החלוקה בדיוק לפי מה שבחרת (גם לפני שנשמר) */
  window.kvYbDetail = async function (it0) {
    var it = JSON.parse(JSON.stringify(it0)); it.id = 'calc|' + (it0.id || '') + '|' + JSON.stringify(it0.cfg || {}); it.cfg = it.cfg || {};
    var sp = planSpec(it); if (!sp || !sp.ybal) return null;
    var U = await planUnits(it, sp); if (U.error) return { error: U.error };
    if (it.cfg.yKey !== ybKey(it.cfg)) delete it.cfg.yStart;
    it.cfg.yFrom = ybResolve(it, U.list); it.cfg.yKey = ybKey(it.cfg); it.cfg.yStart = it.cfg.yStart || today();
    var S = ybSchedule(it, U.list), n = S.days.map(function (r) { return r[1] - r[0] + 1; });
    var d = fromIso(S.start), k = 0, end = null; while (k < S.days.length) { if (activeOn(it, d)) { k++; if (k === S.days.length) end = new Date(d); } d = addDays(d, 1); }
    return { total: U.list.length - it.cfg.yFrom, days: n.length, avg: S.per, min: Math.min.apply(null, n), max: Math.max.apply(null, n), end: end ? hebLabel(end) + ' ' + end.getFullYear() : '', first: U.list[it.cfg.yFrom] ? ybLabel(U.list[it.cfg.yFrom], sp) : '' };
  };
  async function ybalPortion(it, sp, list, d) {
    var cf = it.cfg = it.cfg || {}, ch0 = false;
    if (!cf.yStart) { cf.yStart = today(); ch0 = true; }
    if (cf.yKey !== ybKey(cf) || cf.yFrom == null || cf.yFrom >= list.length) {   // מאיפה מתחילים: המקום שבו עמדת או "מסימן" שבחרת; שינוי בבחירה – מתחילים מחדש מהיום
      if (cf.yKey && cf.yKey !== ybKey(cf)) { delete cf.yFromPos; cf.yStart = today(); }
      cf.yFrom = ybResolve(it, list); cf.yKey = ybKey(cf); ch0 = true;
    }
    if (ch0) save();
    var S = ybSchedule(it, list), k = 0, d0 = fromIso(S.start), x = new Date(d0);
    if (iso(d) < S.start) return { error: 'התוכנית מתחילה ב־' + hebLabel(d0) };
    while (iso(x) < iso(d)) { if (activeOn(it, x)) k++; x = addDays(x, 1); }
    var r = S.days[k]; if (!r) return { error: 'סיימת את התוכנית – כל הכבוד!' };
    var a = list[r[0]], z = list[r[1]], n = r[1] - r[0] + 1;
    return { b: a.b, h: a.h, s: a.s, e: a.b === z.b ? z.e : a.e, label: ybLabel(a, sp) + (r[1] > r[0] ? ' – ' + ybLabel(z, sp) : '') + ' · ' + n + ' סעיפים', comms: sp.comms, n: n };
  }
  /* כמה סעיפים בכל חלק – לטבלה בכרטיס (נספר מהספרייה שלך) */
  var saCnt = null;
  window.kvSACounts = async function () {
    if (saCnt) return saCnt;
    var out = {};
    for (var i = 0; i < SA4.length; i++) {
      var b = await KV.findBook(SA4[i]), sect = null;
      if (!b) { b = await KV.findBook('שולחן ערוך'); sect = SA4[i].replace('שולחן ערוך', '').trim(); }
      if (!b) { out[SA4[i]] = null; continue; }
      var u = await KV.units(b.bookId, 'para');
      if (sect) u = u.filter(function (x) { return KV.norm(x.p || '').indexOf(KV.norm(sect)) > -1; });
      out[SA4[i]] = u.length;
    }
    return (saCnt = out);
  };
  window.kvYbInfo = async function (it) { var sp = planSpec(it); if (!sp || !sp.ybal) return null; var U = await planUnits(it, sp); if (U.error) return null; var S = ybSchedule(it, U.list); return { per: S.per, total: U.list.length - ((it.cfg && it.cfg.yFrom) || 0) }; };

  var unitCache = KV.cache(16, 2 * 1024 * 1024);
  function planUnits(it, sp) {
    var captured = { id: it.id, bookOverride: it.bookOverride ? copyState(it.bookOverride) : null, days: (it.days || [1, 1, 1, 1, 1, 0, 0]).slice() }, spec = copyState(sp);
    var key = JSON.stringify([KV.bookGeneration || 0, captured, spec]);
    return KV.memo(unitCache, key, function () { return loadPlanUnits(captured, spec); }, 300000, function (value) { return value && !value.error; });
  }
  async function loadPlanUnits(it, sp) {
    var all = [];
    if (it.bookOverride) { var oi = sp.books.map(KV.norm).indexOf(KV.norm(it.bookOverride.title || '')); if (oi > 0) { sp = Object.assign({}, sp, { books: sp.books.slice(oi), startWithin: 0, startLabel: null }); } }
    for (var i = 0; i < sp.books.length; i++) {
      var b = (it.bookOverride && i === 0) ? it.bookOverride : await KV.findBook(sp.books[i]), sect = null;
      if (it.bookOverride && i > 0 && sp.books.length === 1) break;
      if (!b && sp.base) { b = await KV.findBook(sp.base); sect = sp.books[i].replace(sp.base, '').trim(); }
      else if (b && sp.section && b.title && KV.norm(b.title) === KV.norm(sp.books[i]) && sp.books.length === 1 && sp.books[i] === 'טור') sect = sp.section;
      if (!b) { if (i === 0) return { error: 'לא נמצא באוצריא: ' + sp.books[i] }; continue; }
      var u = await KV.units(b.bookId, sp.kind);
      if (sect) { var f2 = u.filter(function (x) { return KV.norm(x.p || '').indexOf(KV.norm(sect)) > -1; }); if (f2.length) u = f2; }
      u.forEach(function (x) { all.push(Object.assign({}, x, { b: b.bookId, bt: b.title })); });
    }
    if (!all.length) return { error: 'לא הצלחתי לחלק את הספר: ' + sp.books[0] };
    var start = sp.startWithin || 0;
    if (sp.startLabel) { var lbl = KV.norm(sp.startLabel).replace(/[״"׳']/g, ''); var f = all.findIndex(function (x) { return KV.norm(x.t).replace(/[״"׳']/g, '').indexOf(lbl) > -1 || KV.norm(x.t).replace(/[״"׳']/g, '') === lbl.replace(/^(דף|סימן|פרק) /, ''); }); if (f > -1) start = f; }
    var per = sp.per;
    if (sp.year) { var wk = (it.days || [1, 1, 1, 1, 1, 0, 0]).filter(Boolean).length || 5; per = Math.max(1, Math.ceil(all.length / (wk * 52))); }
    return { list: all, start: start, per: per };
  }
  async function weeklyPortion(it, sp, onDate) {
    var now = onDate || new Date(), wp = KV.parasha.weekParasha(now, sp.il);
    if (!wp.idx) return { error: 'השבוע אין פרשה (' + (wp.why || 'חג') + ')' };
    var name = KV.parasha.name(wp.idx), bk = KV.parasha.book(wp.idx[0]), b = await KV.findBook(bk);
    if (!b) return { error: 'לא נמצא באוצריא: ' + bk };
    var STARTS = ["בראשית, א, א", "בראשית, ו, ט", "בראשית, יב, א", "בראשית, יח, א", "בראשית, כג, א", "בראשית, כה, יט", "בראשית, כח, י", "בראשית, לב, ד", "בראשית, לז, א", "בראשית, מא, א", "בראשית, מד, יח", "בראשית, מז, כח", "שמות, א, א", "שמות, ו, ב", "שמות, י, א", "שמות, יג, יז", "שמות, יח, א", "שמות, כא, א", "שמות, כה, א", "שמות, כז, כ", "שמות, ל, יא", "שמות, לה, א", "שמות, לח, כא", "ויקרא, א, א", "ויקרא, ו, א", "ויקרא, ט, א", "ויקרא, יב, א", "ויקרא, יד, א", "ויקרא, טז, א", "ויקרא, יט, א", "ויקרא, כא, א", "ויקרא, כה, א", "ויקרא, כו, ג", "במדבר, א, א", "במדבר, ד, כא", "במדבר, ח, א", "במדבר, יג, א", "במדבר, טז, א", "במדבר, יט, א", "במדבר, כב, ב", "במדבר, כה, י", "במדבר, ל, ב", "במדבר, לג, א", "דברים, א, א", "דברים, ג, כג", "דברים, ז, יב", "דברים, יא, כו", "דברים, טז, יח", "דברים, כא, י", "דברים, כו, א", "דברים, כט, ט", "דברים, לא, א", "דברים, לב, א", "דברים, לג, א"];
    async function refIdx(ref) {
      var r = await KV.call('library.resolveRef', { ref: ref, limit: 10 });
      var hits = r.success ? (Array.isArray(r.data) ? r.data : (r.data && r.data.results) || []) : [];
      var hh = hits.filter(function (x) { return x && x.bookId === b.bookId && !x.isPdf && typeof x.index === 'number'; })[0];
      return hh ? hh.index : null;
    }
    var last = wp.idx[wp.idx.length - 1], s0 = await refIdx(STARTS[wp.idx[0]]), e0 = null;
    if (s0 == null) return { error: 'לא מצאתי את פרשת ' + name + ' בספר ' + bk };
    if (last < 53 && KV.parasha.book(last + 1) === bk) { var nx = await refIdx(STARTS[last + 1]); if (nx != null && nx > s0) e0 = nx - 1; }
    if (e0 == null) { var lc = await KV.call('library.getBookDetails', { bookId: b.bookId }); e0 = lc.success && lc.data && lc.data.lineCount ? lc.data.lineCount - 1 : s0 + 150; }
    var w = it.days || [1, 1, 1, 1, 1, 0, 0], act = [], dow = now.getDay();
    for (var d = 0; d < 7; d++) if (w[d]) act.push(d);
    var pos = act.indexOf(dow); if (pos < 0) pos = act.filter(function (d) { return d < dow; }).length - 1; if (pos < 0) pos = 0;
    var n = act.length || 1, len = e0 - s0 + 1, from = s0 + Math.floor(len * pos / n), to = s0 + Math.floor(len * (pos + 1) / n) - 1;
    return { b: b.bookId, h: from, s: from, e: Math.max(from, to), label: 'פרשת ' + name + ' – חלק ' + (pos + 1) + ' מתוך ' + n, comms: sp.comms };
  }
  async function portion(it, onDate) {
    var sp = planSpec(it); if (!sp) return null;
    if (sp.soon) return { soon: true };
    if (sp.weekly) return weeklyPortion(it, sp, onDate);
    if (sp.world === 'luach') return window.kvLuachPortion(it, sp, onDate);
    if (sp.world === 'daf') {
      var dy = KV.dafYomi(onDate || new Date()), b = await KV.findBook(dy.book || dy.mas);
      if (!b) return { error: 'לא נמצא באוצריא: ' + dy.mas };
      var u = await KV.units(b.bookId, 'daf'), want = 'דף ' + KV.numToHeb(dy.daf);
      var x = u.find(function (z) { return KV.norm(z.t).replace(/[״"׳']/g, '') === want; }) || u.find(function (z) { return KV.norm(z.t).replace(/[״"׳']/g, '').indexOf(want) === 0; });
      return x ? { b: b.bookId, h: x.h, s: x.s, e: x.e, label: dy.mas + ' ' + gem(dy.daf).replace("'", '') , comms: sp.comms } : { b: b.bookId, h: 0, s: 0, e: 0, label: dy.mas + ' דף ' + gem(dy.daf), comms: sp.comms };
    }
    var U = await planUnits(it, sp); if (U.error) return U;
    if (sp.ybal) return ybalPortion(it, sp, U.list, onDate || new Date());
    var idx = U.start + ((it.prog && it.prog.ptr) || 0) * (sp.year ? 1 : 1);
    var from = Math.min(U.list.length - 1, U.start + ((it.prog && it.prog.ptr) || 0) * U.per), to = Math.min(U.list.length - 1, from + U.per - 1);
    var a = U.list[from], z = U.list[to];
    if (!a) return { error: 'סיימת את הספר – כל הכבוד!' };
    var label = (a.bt && sp.books.length > 1 ? a.bt.replace(/^.* על /, '') + ' ' : '') + a.t + (to > from ? ' – ' + z.t : '');
    if (sp.section && sp.books[0] === 'טור') label = sp.section + ' ' + label;
    return { b: a.b, h: a.h, s: a.s, e: a.b === z.b ? z.e : a.e, label: label, comms: sp.comms, time: sp.time, done: from >= U.list.length - 1 && to === from && false };
  }
  window.kvPortion = portion;

  /* ---------- תווית "היום" לכל קניין ---------- */
  var labelsGeneration = 0;
  function labelInputs(it) { var cf = it.cfg || {}; return JSON.stringify([cf.plan, cf.ex, cf.mins, it.days, it.bookOverride, it.prog && it.prog.ptr, it.fin, it.pos, it.time]); }
  async function refreshLabels() {
    var generation = ++labelsGeneration, currentItems = items.slice();
    for (var i = 0; i < currentItems.length; i++) {
      if (generation !== labelsGeneration) return;
      var it = currentItems[i]; if (it.personal || it.prayer || it.id === 'po') continue;
      var input = labelInputs(it);
      try {
        var p = await portion(it);
        if (generation !== labelsGeneration) return;
        if (items.indexOf(it) < 0) continue;
        if (input !== labelInputs(it)) return refreshLabels();
        it._p = p; it._pDay = today();
        it.today = !p ? '' : p.soon ? 'תוכנית זו תתווסף בגרסה הבאה' : p.error ? p.error : (it.time && it.pos ? 'ממשיך מהמקום שעצרת' : 'היום: ' + p.label);
      } catch (e) { if (generation !== labelsGeneration) return; if (items.indexOf(it) >= 0 && input === labelInputs(it)) it.today = ''; }
    }
    try { if (window.kvFinLabels) await kvFinLabels(); } catch (e) {}
    if (generation !== labelsGeneration) return;
    _render(); saveChanges();
    try { if (window.kvLogToday) kvLogToday(); } catch (e) {}
  }
  window.kvRefreshLabels = refreshLabels;

  /* ---------- פתיחה באוצריא ---------- */
  window.openReader = async function (it) {
    if (it.outside) { toast('לימוד מחוץ לתוכנה – סמן וסכם כשתסיים'); return; }
    if (it.prayer || it.id === 'po') { it.open = !it.open; render(); return; }
    if (!KV.HAS) { toast('הפתיחה עובדת רק בתוך אוצריא'); return; }
    var p = (it._p && it._pDay === today() && !it._p.error) ? it._p : null;
    if (!p) { toast('פותח באוצריא...'); p = await portion(it); }
    if (!p) return;
    if (p.soon) { toast('תוכנית זו תתווסף בגרסה הבאה – בינתיים אפשר לבחור "אישי" או "לפי זמן"'); return; }
    if (p.error) { toast(p.error); return; }
    var b = p.b, at = p.h;
    if (it.time && it.pos && it.pos.b) { b = it.pos.b; at = it.pos.i; }
    else if (it.time && !it.bookOverride) { try { var ft = await KV.flatToc(b); if (ft.length) at = Math.min.apply(null, ft.map(function (x) { return x.index; })); } catch (e) {} }   // פעם ראשונה לפי זמן – מתחילת הספר
    if (it.time) { it.pos = it.pos || { b: b, i: at }; if (window.kvMarkStart) kvMarkStart(it, b, at); await startTimer(it); }
    lastOpened = { id: it.id, b: b };
    // קודם פותחים – מיד; ההדגשה והמפרשים אחר כך, בלי לעכב את הפתיחה
    var hlOn = window.kvHL ? kvHL() : false;
    KV.sset('pendingHL', { b: b, s: null, e: p.e, comms: p.comms || [], ts: Date.now() });
    var mk = hlOn && !it.time;
    var ok = await KV.openAt(b, at, mk);
    if (!ok) { toast('לא הצלחתי לפתוח את הספר באוצריא'); return; }
    save();
    async function hl() { try { await KV.highlightRange(b, p.s, p.e); } catch (x) {} }
    setTimeout(async function () {
      if (mk) hl();
      if (p.comms && p.comms.length) KV.applyComms(b, p.comms);
    }, 300);
  };
  var lastOpened = null, state = { hl: false };  // בלי מרקר באוצריא – רק פותחים במקום

  /* ---------- שעון ---------- */
  function startTimer(it) {
    var mins = +(it.cfg && it.cfg.mins) || +(String(it.sub || '').match(/(\d+) דקות/) || [0, 20])[1] || 20;
    var t = { id: it.id, title: it.title, endAt: Date.now() + mins * 60000, startAt: Date.now(), book: it.pos && it.pos.b };
    return SPK.setTimer(t);
  }
  // The background owns countdown, toolbar, completion and accounting. There is
  // no second UI ticker: the former loop only duplicated its toolbar updates.
  function stopTimer() { $('tbar').classList.remove('on'); return SPK.stopTimer(); }
  window.kvStopTimer = stopTimer;

  /* מיקום אחרון בלימוד לפי זמן – נשמר כשחוזרים לתוסף */
  async function capturePos() {
    if (!KV.HAS || !lastOpened) return;
    var r = await KV.call('reader.getCurrentState', {});
    var d = r.success && r.data; if (!d) return;
    var b = d.currentBookId || d.currentBook, i = d.currentIndex;
    var it = items.find(function (x) { return x.id === lastOpened.id; });
    if (it && it.time && b && typeof i === 'number' && window.kvSameBook && kvSameBook(it, b)) { it.pos = { b: b, i: i }; save(); }
  }

  /* ---------- סיכומים ---------- */
  var _openSummary = window.openSummary;
  window.openSummary = function (it) {
    _openSummary(it);
    $('linkRef').textContent = 'יישמר עם המיקום שלך בספר';
  };
  $('approve').onclick = async function () {
    var t = $('sumText').value.trim(), ref = null, it0 = curItem;
    $('sumOv').classList.remove('on'); celebrate();
    if (KV.HAS && $('linkSw').classList.contains('on')) {
      var r = await KV.call('reader.getCurrentState', {}), d = r.success && r.data;
      if (d && (d.currentBookId || d.currentBook) && typeof d.currentIndex === 'number') ref = { b: d.currentBookId || d.currentBook, i: d.currentIndex };
    }
    var nd = window.kvViewDs ? new Date(window.kvViewDs + 'T12:00') : new Date();   // יום שהשלמת אחורה – הסיכום נרשם ליום של הלימוד
    (summaries[it0.id] = summaries[it0.id] || []).push({ d: hebLabel(nd), date: iso(nd), s: it0.st, t: t || '(ללא טקסט)', ref: ref });
    if (ref && t && KV.HAS) { KV.call('notes.add', { bookId: ref.b, lineNumber: ref.i, content: 'סיכום הספקים – ' + hebLabel(nd) + ':\n' + t }).then(function (r) { if (r && r.success) toast('הסיכום נשמר גם כהערה בספר'); }); window.kvNoteSeen && window.kvNoteSeen(ref.b, t); }
    drafts[it0.id] = ''; KV.sset('drafts', drafts); save();
    if (window.kvSumMark) kvSumMark();   // 1.1.3: הכפתור "סיכום ✓" מתעדכן מיד
  };
  $('sumText').addEventListener('input', function () { clearTimeout(window._dT); window._dT = setTimeout(function () { KV.sset('drafts', drafts); }, 800); });
  $('toWord').onclick = function () {
    var txt = (curItem ? curItem.title + ' – ' + hebLabel(new Date()) + '\n' : '') + $('sumText').value;
    function done() { toast('הסיכום הועתק – פתח את וורד אוצריא והדבק (Ctrl+V)'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('ההעתקה נכשלה'); } ta.remove(); }
  };

  /* ---------- חיפוש ספר אחר במאגר ---------- */
  var sT = null, searchGeneration = 0;
  window.showResults = function (c, v) {
    var box = [].slice.call(document.querySelectorAll('[data-sres]')).find(function (x) { return x.dataset.sres === c; }); v = v.trim();
    clearTimeout(sT); var generation = ++searchGeneration; if (!box) return;
    if (v.length < 2) { box.innerHTML = ''; box.classList.remove('on'); return; }
    sT = setTimeout(async function () {
      if (generation !== searchGeneration || !box.isConnected) return;
      var list;
      try { list = KV.HAS ? (await KV.searchBooks(v, 10)).map(function (x) { return x.title || x.bookId; }) : DEMO_LIB.filter(function (n) { return n.indexOf(v) > -1; }).slice(0, 8); } catch (e) { return; }
      if (generation !== searchGeneration || !box.isConnected) return;
      var h = list.map(function (n) { return '<button data-pick="' + q(n) + '" data-cat="' + q(c) + '">' + n + '</button>'; }).join('');
      h += '<button class="outside" data-pick="' + q(v) + '" data-cat="' + q(c) + '" data-out="1">לא במאגר? הוסף "' + v + '" כספר מחוץ לתוכנה</button>';
      box.innerHTML = h; box.classList.add('on');
    }, 300);
  };

  /* ---------- תוכניות שעוד לא נתמכות ---------- */
  var _seg = window.segHTML;
  window.segHTML = function (attr, opts, cur) {
    return '<div class="seg">' + opts.map(function (o) {
      var soon = SOON.indexOf(o) > -1;
      return '<button class="' + (o === cur ? 'on' : '') + (soon ? ' soon' : '') + '" ' + attr + '="' + q(o) + '"' + (soon ? ' disabled title="יתווסף בגרסה הבאה"' : '') + '>' + o + (soon ? ' · בקרוב' : '') + '</button>';
    }).join('') + '</div>';
  };
  var _cfgOf = window.cfgOf;
  window.cfgOf = function (c, n) {
    var k = c + '|' + n, fresh = !su.cfg[k], cf = _cfgOf(c, n);
    if (fresh && SOON.indexOf(cf.plan) > -1) { var b = specOf(c, n); var ok = b.p.filter(function (p) { return SOON.indexOf(p) < 0; })[0]; if (ok) cf.plan = ok; }
    return cf;
  };

  /* ---------- סיום בניית התוכנית ---------- */
  var _next = $('suNext').onclick;
  $('suNext').onclick = function () {
    if (su.step !== 2) { _next(); return; }
    var old = {}; items.forEach(function (x) { old[x.id] = x; });
    var neu = buildPlan().map(function (x) {
      var o = old[x.id]; if (o) { x.prog = o.prog; x.pos = o.pos; x.created = o.created; x.st = o.st;
        ['t', 'fin', 'bookOverride', 'kind', 'sum', 'renamed', 'byDate'].forEach(function (k) { if (o[k] !== undefined && !(k === 't' && x.t)) x[k] = o[k]; }); if (o.renamed) x.title = o.title; }   // הבחירות של המשתמש נשמרות בבנייה מחדש
      x.created = x.created || today(); x.prog = x.prog || { ptr: 0 }; if ((x.prayer || x.id === 'po') && x.open === undefined) x.open = o ? o.open : true; return x;
    });
    items.splice(0, items.length); neu.forEach(function (x) { items.push(x); });
    if (su.pctChoice) setPctMode(su.pctChoice);
    $('setup').classList.remove('on'); applySchedTab();
    document.querySelector(sched.enabled ? '.tab[data-v=sched]' : '.tab[data-v=today]').click();
    render(); refreshLabels(); toast('התוכנית נשמרה – בהצלחה!');
  };
  var _persSave = $('persSave').onclick;
  $('persSave').onclick = function () { _persSave(); var it = items.find(function (x) { return x.personal && !x.created; }); if (it) it.created = today(); render(); };

  /* ---------- תפילות ---------- */
  /* ---------- תפילות: גוש אחד, עם מקור קטן בסוף כל תפילה ---------- */
  var PRAY_BEFORE = [
    "יהי רצון מלפניך יי אלהי ואלהי אבותי, שלא יארע דבר תקלה על ידי, ולא אכשל בדבר הלכה, וישמחו בי חברי.",
    "שלא אמר על טמא טהור ולא על טהור טמא, ולא על מתר אסור ולא על אסור מתר, ולא יכשלו חברי בדבר הלכה ואשמח בהם.",
    "(תפילת ר' נחוניה בן הקנה)",
    "\"כי יי יתן חכמה מפיו דעת ותבונה. גל עיני ואביטה נפלאת מתורתך\"",
    "הריני מתחרט על כל עברות שהכעסתי בהם בוראי, בין מצות עשה, בין לא תעשה, בין מדרבנן ובין מדאוריתא, והריני מקבל עלי מצות עשה של התשובה.",
    "גלוי וידוע לפניך, שרצוני לעשות רצונך, אך שאור שבעסה הוא שמעכב",
    "הריני מקשר עצמי בנשמת כל הצדיקים האמתיים שבדורינו.",
    "(ליקוטי הלכות, מקח וממכר ג, ו)",
    "הנני רוצה ללמוד כדי שיביאני התלמוד לידי מעשה ולידי מדות ישרות ולידי ידיעת התורה, לשם יחוד קודשא בריך הוא ושכינתיה",
    "(של\"ה הקדוש, מסכת שבועות, פרק נר מצוה)",
    "הנני רוצה ללמוד כדי שיביאני התלמוד לידי מעשה ולידי מדות ישרות ולידי ידיעת התורה ולידי דבקות הבורא ולידי הפצת \"מעינות תהום רבה וארבת השמים נפתחו\" ו\"מלאה הארץ דעה את־הוי' כמים לים מכסים\" בביאת גואל צדק במהרה בימינו אמן.",
    "(תפילת ר\"י – סידור \"בית יעקב\"; מ\"ולידי דבקות\" והלאה – השלמה על פי תורת החסידות)",
    "זכר דבר לעבדך על אשר יחלתני",
    "(המלאך המגיד אמר למר\"ן רבי יוסף קארו זיע\"א לומר לפני לימוד י' פעמים)"
  ].join('\n');
  var PRAY_AFTER = [
    "מודה אני לפניך יי אלהי ואלהי אבותי, ששמת חלקי מיושבי בית המדרש, ולא שמת חלקי מיושבי קרנות. שאני משכים והם משכימים, אני משכים לדברי תורה והם משכימים לדברים בטלים. אני עמל והם עמלים, אני עמל ומקבל שכר והם עמלים ואינם מקבלים שכר. אני רץ והם רצים, אני רץ לחיי העולם הבא והם רצים לבאר שחת. שנאמר: \"ואתה אלהים תורדם לבאר שחת, אנשי דמים ומרמה לא יחצו ימיהם, ואני אבטח בך\".",
    "(תפילת ר' נחוניה בן הקנה ביציאתו – ברכות כח ע\"ב)"
  ].join('\n');
  function prayHTML(txt) {
    var out = [];   /* המקור צמוד לסוף הקטע שלפניו – באותה שורה */
    txt.split('\n').filter(function (l) { return l.trim(); }).forEach(function (l) {
      l = l.trim().replace(/</g, '&lt;');
      if (/^\(.*\)$/.test(l) && out.length) out[out.length - 1] = out[out.length - 1].replace(/<\/p>$/, ' <span class="psrc">' + l + '</span></p>');
      else out.push(/^\(.*\)$/.test(l) ? '<p class="pline"><span class="psrc">' + l + '</span></p>' : '<p class="pline">' + l + '</p>');
    });
    return out.join('');
  }
  var OPT_SRC = {   // תוספות שמוצגות בפנים, מתוך הספרייה של אוצריא
    'תיקון הכללי': { full: ['תיקון הכללי', 'התיקון הכללי'], books: ['תהילים', 'תהלים'], ch: [16, 32, 41, 42, 59, 77, 90, 105, 137, 150] },
    'שירת האזינו': { books: ['דברים'], ch: [32] },
    'פרשת המן': { books: ['שמות'], ch: [16], from: 3, to: 35 },
    'איגרת הרמב"ן': { books: ['אגרת הרמב"ן', 'איגרת הרמב"ן'] },
    'תפילת השל"ה': { books: ['תפילת השל"ה'] }
  };
  var optText = {}, optOpen = {};
  async function loadOpt(name) {
    if (window.kvOptDyn && kvOptDyn[name]) { var dh = await kvOptDyn[name](); optText[name] = dh; return dh; }   // תוספת שמשתנה לפי התאריך (תהלים יומי, פרקי אבות)
    if (optText[name]) return optText[name];
    var cached = await KV.sget('opt:' + name); if (cached) return (optText[name] = cached);
    var o = OPT_SRC[name]; if (!o) return null;
    if (o.full) { for (var fi = 0; fi < o.full.length; fi++) { var fb = await KV.findBook(o.full[fi]); if (fb) { var fl = await KV.lineTexts(fb.bookId, 0, 220); if (fl.length) { var fh = fl.map(function (l) { return '<p class="pline">' + l + '</p>'; }).join(''); optText[name] = fh; KV.sset('opt:' + name, fh); return fh; } } } }
    var b = null; for (var i = 0; i < o.books.length && !b; i++) b = await KV.findBook(o.books[i]);
    if (!b) return '<div class="sub">לא נמצא באוצריא.</div>';
    var parts = [];
    if (o.ch) {
      var u = await KV.units(b.bookId, 'ch');
      for (var k = 0; k < o.ch.length; k++) {
        var want = 'פרק ' + KV.numToHeb(o.ch[k]);
        var x = u.find(function (z) { return KV.norm(z.t).replace(/[״"׳']/g, '') === want; }); if (!x) continue;
        var lines = await KV.lineTexts(b.bookId, x.s, x.e);
        if (o.from != null) lines = lines.slice(o.from, o.to);
        parts.push((o.ch.length > 1 ? '<div class="psub">' + want.replace('פרק ', 'מזמור ') + '</div>' : '') + lines.map(function (l) { return '<p class="pline">' + l + '</p>'; }).join(''));
      }
    } else {
      var all = await KV.lineTexts(b.bookId, 1, 200);
      parts.push(all.map(function (l) { return '<p class="pline">' + l + '</p>'; }).join(''));
    }
    var html = parts.join('') || '<div class="sub">לא הצלחתי לטעון את הטקסט.</div>';
    optText[name] = html; if (parts.length) KV.sset('opt:' + name, html);
    return html;
  }
  window.kvPrayerInline = function (it) {
    var key = it.id === 'po' ? 'tx:after' : 'tx:before', tx = texts[key] || (it.id === 'po' ? PRAY_AFTER : PRAY_BEFORE);
    var h = '<div class="pcard"><div class="ptext">' + prayHTML(tx) + '</div>' +
      '<textarea class="pedit" data-key="' + key + '" style="display:none">' + tx.replace(/</g, '&lt;') + '</textarea>' +
      '<div class="pfoot"><button class="linkbtn pedit-btn" data-key="' + key + '">ערוך נוסח</button>' + (texts[key] ? ' · <button class="linkbtn preset" data-key="' + key + '">חזור לנוסח המקורי</button>' : '') + '</div></div>';
    if (it.id !== 'po') {
      (it.opts || []).forEach(function (o) {
        h += '<div class="pcard opt"><button class="optHead" data-optload="' + q(o) + '">' + (optOpen[o] ? '▾ ' : '▸ ') + o + '</button>' +
          (optOpen[o] ? '<div class="ptext optBody">' + (optText[o] || '<div class="sub">טוען...</div>') + '</div>' : '') + '</div>';
      });
      h += '<div class="sub" style="margin:8px 0 4px">תוספות לבחירה:</div><div class="bchips">' + PRAYER_OPT.filter(function (o) { return !/ליקוטי/.test(o); }).map(function (o) {
        var on = (it.opts || []).indexOf(o) > -1;
        return '<button class="bchip togopt' + (on ? ' on' : '') + '" data-opt="' + q(o) + '">' + (on ? '✓ ' : '+ ') + o + '</button>';
      }).join('') + '</div>';
    }
    return h;
  };
  document.addEventListener('click', async function (e) {
    var t = e.target.closest && e.target.closest('.prayers .pedit-btn, .prayers .togopt, .prayers .preset, .prayers [data-optload]'); if (!t) return;
    var row = t.closest('.item'), it = row && items.find(function (x) { return x.id === row.dataset.id; }); if (!it) return;
    if (t.classList.contains('togopt')) { it.opts = it.opts || []; var i = it.opts.indexOf(t.dataset.opt); if (i > -1) it.opts.splice(i, 1); else { it.opts.push(t.dataset.opt); optOpen[t.dataset.opt] = true; loadOpt(t.dataset.opt).then(function () { render(); }); } render(); return; }
    if (t.dataset.optload) return;   /* 0.9.6: נפתח כבר בלחיצת העכבר (למטה) */
    if (t.classList.contains('preset')) { delete texts[t.dataset.key]; render(); toast('חזר לנוסח המקורי'); return; }
    var ta = row.querySelector('.pedit');
    if (ta.style.display === 'none') { ta.style.display = ''; t.textContent = 'שמור'; ta.focus(); }
    else { texts[t.dataset.key] = ta.value.trim(); render(); toast('הנוסח נשמר'); }
  });
  /* 0.9.6: תוספת לתפילה (תיקון הכללי וכו') נפתחת בלחיצת העכבר – אם הרשימה מצוירת מחדש בין הלחיצה לשחרור, ה-click הולך לאיבוד */
  document.addEventListener('mousedown', async function (e) {
    if (e.button !== 0) return;
    var t = e.target.closest && e.target.closest('.prayers [data-optload]'); if (!t) return;
    e.preventDefault();
    var o = t.dataset.optload; optOpen[o] = !optOpen[o]; render(); if (optOpen[o] && !optText[o]) { await loadOpt(o); render(); }
  }, true);
  var PRAYER_SRC = {}, OPT_REF = {};
  function openPrayer(it) {
    var list = it.id === 'po' ? ['תפילה אחרי הלימוד'] : PRAYER_FIXED.slice();
    var h = list.map(function (p) {
      var key = 'tx:' + p, tx = texts[key] || DEFAULT_TEXTS[key] || '';
      return '<div class="pcard"><div class="pch"><b>' + p + '</b><span class="sp"></span>' +
        (PRAYER_SRC[p] ? '<button class="linkbtn src" data-src="' + q(PRAYER_SRC[p]) + '">פתח במקור</button>' : '') +
        '<button class="linkbtn edit" data-key="' + q(key) + '">' + (tx ? 'ערוך נוסח' : 'הוסף נוסח') + '</button></div>' +
        (tx ? '<div class="ptext">' + tx.replace(/</g, '&lt;').replace(/\n/g, '<br>') + '</div>' : '<div class="sub">עוד לא הוגדר נוסח. לחץ "הוסף נוסח" והדבק את הנוסח שלך – הוא יישמר.</div>') +
        '<textarea class="pedit" data-key="' + q(key) + '" style="display:none">' + tx.replace(/</g, '&lt;') + '</textarea></div>';
    }).join('');
    if (it.id !== 'po' && it.opts && it.opts.length) h += '<h3 class="sec">תוספות שבחרת</h3><div class="bchips">' + it.opts.map(function (o) { return '<button class="bchip" data-optopen="' + q(o) + '">' + o + '</button>'; }).join('') + '</div>';
    $('prayBody').innerHTML = h; $('prayTitle').textContent = it.title; $('prayOv').classList.add('on');
  }
  document.addEventListener('click', async function (e) {
    var t = e.target.closest && e.target.closest('#prayBody .edit, .src, [data-optopen]'); if (!t) return;
    if (t.classList.contains('edit')) {
      var ta = [].slice.call(document.querySelectorAll('#prayBody .pedit')).find(function (x) { return x.dataset.key === t.dataset.key; });
      if (ta.style.display === 'none') { ta.style.display = ''; t.textContent = 'שמור'; ta.focus(); }
      else { texts[t.dataset.key] = ta.value.trim(); save(); var cur = items.find(function (x) { return x.id === ($('prayTitle').textContent === 'תפילה אחרי הלימוד' ? 'po' : 'pr'); }); if (cur) openPrayer(cur); toast('הנוסח נשמר'); }
      return;
    }
    if (t.classList.contains('src')) { KV.openRef(t.dataset.src); return; }
    var o = OPT_REF[t.dataset.optopen];
    if (!o) return;
    if (o.note) toast(o.note);
    var b = await KV.findBook(o.book); if (!b) { toast('לא נמצא באוצריא: ' + o.book); return; }
    var at = 0;
    if (o.t) { var toc = await KV.flatToc(b.bookId); var x = toc.find(function (z) { return KV.norm(z.text) === o.t; }); if (x) at = x.index; }
    KV.openAt(b.bookId, at);
  });


  /* ---------- כרטיס קניין: שם, מצב וסיכומים ---------- */
  var cardItem = null;
  function catKey(it) { return it.personal ? 'אישי' : (it.prayer || it.id === 'po' || it.id === 'lt') ? 'תפילה' : (it.c || (it.cat === 'נביאים כתובים' ? 'תנ"ך' : it.cat)); }
  window.kvIcon = function (it) { var k = catKey(it); return ICONS[k] ? '<svg class="ricon" viewBox="0 0 24 24">' + ICONS[k] + '</svg>' : ''; };
  window.kvCardItem = function () { return cardItem; };
  function openCard(it) {
    cardItem = it;
    $('itIcon').innerHTML = kvIcon(it); $('itName').value = it.title;
    var p = calcPct(it.id), days = 0, part = 0, miss = 0;
    Object.keys(hist).forEach(function (d) { var s = hist[d][it.id]; if (s === 1) days++; else if (s === 2) part++; else if (s === 3) miss++; });
    var zone = p >= 90 ? 'כובש את היעד' : p < 50 ? 'לסגת ולהיערך מחדש' : 'בשדה הקרב';
    $('itStats').innerHTML = '<div class="stat"><b style="color:' + color(p) + '">' + p + '%</b><span>החודש · ' + zone + '</span></div>' +
      '<div class="stat"><b>' + days + '</b><span>ימים שבוצעו</span></div><div class="stat"><b>' + part + '</b><span>חלקי</span></div><div class="stat"><b>' + miss + '</b><span>לא בוצע</span></div>' +
      (it.today ? '<div class="stat wide"><span>' + it.today + '</span><span class="sub" style="margin:0">' + it.sub + '</span></div>' : '<div class="stat wide"><span class="sub" style="margin:0">' + it.sub + '</span></div>');
    renderCardPlan(it);
    buildCal($('itCal'), it.id);
    if (window.kvRenderItemSums) kvRenderItemSums(it, $('itSums'));
    else $('itSums').innerHTML = '<div class="sub">עוד אין סיכומים לקניין הזה.</div>';
    $('itOpen').style.display = '';
    $('itemOv').classList.add('on');
  }

  function renderCardPlan(it) {
    var b = it.c && specOf(it.c, it.n), h = '';
    if (it.personal) h += '<div class="orow"><span class="ol">ספר</span><span id="itBook" class="sub" style="margin:0">' + (it.pbook ? q(it.pbook) : 'בלי ספר') + '</span>' +   /* 1.0.1: גם בקניין אישי אפשר לבחור / להחליף ספר */
      (it.pbook ? ' <button class="linkbtn" id="itBookReset">הסר ספר</button>' : '') + '</div>';
    else h += '<div class="orow"><span class="ol">ספר שנפתח</span><span id="itBook" class="sub" style="margin:0">' + (it.bookOverride ? it.bookOverride.title : 'לפי התוכנית (אוטומטי)') + '</span>' +
      (it.bookOverride ? ' <button class="linkbtn" id="itBookReset">חזור לאוטומטי</button>' : '') + '</div>';
    h += '<div class="srch" style="margin-top:6px"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg><input type="text" id="itBookQ" placeholder="לבחירת ספר אחר מתוך האיתור..." autocomplete="off"><div class="sres" id="itBookRes"></div></div>';
    if (b) {
      var pl = b.p.indexOf('התקדמות אישית') > -1 ? b.p : b.p.concat(['התקדמות אישית']);   // התקדמות אישית – רק כאן בכרטיס, לא בבניית התוכנית
      h += '<div class="orow"><span class="ol">תוכנית</span>' + segHTML('data-itplan', pl, it.cfg.plan) + '</div>';
      if (isTime(it.cfg.plan)) h += '<div class="orow"><span class="ol">דקות ליום</span><input type="number" min="1" id="itMins" value="' + (it.cfg.mins || 20) + '"></div>';
    }
    $('itPlan').innerHTML = h;
  }
  /* ספר שנבחר בחיפוש בכרטיס – מחליף בתיאור את שם הספר של התוכנית */
  window.kvOvrSub = function (it, sub) {
    sub = String(sub == null ? '' : sub); if (!it || !it.cfg) return sub;
    var ex = it.cfg.ex || {}, parts = sub.split(' · '), done = false;
    if (!it.bookOverride) return sub;
    ['start', 'mas', 'from'].forEach(function (k) { var v = ex[k]; if (!v || done) return; var i = parts.indexOf(String(v)); if (i < 0) return; parts[i] = it.bookOverride.title; done = true; if (/^פרק /.test(parts[i + 1] || '')) parts.splice(i + 1, 1); });   /* פרק ההתחלה שייך לספר הקודם */
    return parts.join(' · ');
  };
  function planChanged(it) {
    if (it.c && it.n) { it.sub = kvOvrSub(it, subText(it.c, it.n, it.cfg)); it.time = isTime(it.cfg.plan); su.cfg[it.c + '|' + it.n] = JSON.parse(JSON.stringify(it.cfg)); }
    unitCache.clear(); render(); refreshLabels().then(function () { if (cardItem === it) openCard(it); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#itPlan [data-itplan], #itBookRes [data-bkid], #itBookReset'); if (!t || !cardItem) return;
    if (cardItem.personal && (t.id === 'itBookReset' || t.dataset.bkid)) {   /* 1.0.1: קניין אישי – הספר נשמר כ־pbook */
      if (t.id === 'itBookReset') { cardItem.pbook = null; toast('הספר הוסר מהקניין'); }
      else { cardItem.pbook = t.dataset.bkid; delete cardItem.fin; delete cardItem.pos; toast('הספר עודכן: ' + t.textContent); }
      planChanged(cardItem); return;
    }
    if (t.id === 'itBookReset') { delete cardItem.bookOverride; planChanged(cardItem); return; }
    if (t.dataset.bkid) { cardItem.bookOverride = { bookId: t.dataset.bkid, title: t.textContent }; cardItem.prog = { ptr: 0, lastDay: today() }; delete cardItem.fin; delete cardItem.pos; planChanged(cardItem); toast('הספר עודכן – מעכשיו "סיימתי את הלימוד כאן" בספר הזה קובע את ההמשך'); return; }
    cardItem.cfg.plan = t.dataset.itplan; planChanged(cardItem);
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'itMins' && cardItem) { cardItem.cfg.mins = +e.target.value || 20; planChanged(cardItem); } });
  var itQT = null, itemSearchGeneration = 0;
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'itBookQ') return; var input = e.target, v = input.value.trim(), box = $('itBookRes'), owner = cardItem, generation = ++itemSearchGeneration; clearTimeout(itQT);
    if (v.length < 2) { box.classList.remove('on'); box.innerHTML = ''; return; }
    itQT = setTimeout(async function () {
      function current() { return generation === itemSearchGeneration && cardItem === owner && input.isConnected && input.value.trim() === v && $('itemOv').classList.contains('on'); }
      if (!current()) return;
      var list;
      try { list = KV.HAS ? await KV.searchBooks(v, 12) : DEMO_LIB.filter(function (n) { return n.indexOf(v) > -1; }).map(function (n) { return { bookId: n, title: n }; }); } catch (e) { return; }
      if (!current()) return;
      box.innerHTML = list.map(function (x) { return '<button data-bkid="' + q(x.bookId || x.title) + '">' + (x.title || x.bookId) + '</button>'; }).join('') || '<div class="sub" style="padding:8px">לא נמצא</div>';
      box.classList.add('on');
    }, 300);
  });
  window.kvOpenCard = openCard;
  window.kvSummaries = function () { return summaries; };
  window.kvSetMark = function (ds, id, s) { var it = items.find(function (x) { return x.id === id; }); if (ds === today()) { if (it) { it.st = s; render(); } return; } var r = dayRec(ds), was = r[id] || 0; if (s) r[id] = s; else delete r[id];
    // מזדמן שסומן ✓ ביום שעבר – מתקדם פעם אחת, כאילו סומן באותו יום (ובביטול – חוזר)
    if (it && typeOn(it, ds) === 'm' && !it.time && !it.fin && (was === 1) !== (s === 1)) { var sp = planSpec(it); if (sp && !sp.world && !sp.weekly && !sp.soon) { it.prog = it.prog || { ptr: 0 }; it.prog.ptr = Math.max(0, (it.prog.ptr || 0) + (s === 1 ? 1 : -1) * ((sp && sp.per) || 1)); unitCache.clear(); } }
    window._nxHist = hist; save(); };
  window.kvGetMark = function (ds, id) { var it = items.find(function (x) { return x.id === id; }); if (ds === today()) return it ? it.st || 0 : 0; return (hist[ds] || {})[id] || 0; }; window.kvOpts = function () { return opts; }; window.kvHebLabel = hebLabel; window.kvIso = iso;
  $('itName').addEventListener('change', function () { var v = this.value.trim(); if (cardItem && v) { cardItem.title = v; cardItem.renamed = true; render(); toast('השם עודכן'); } });
  $('itName').addEventListener('keydown', function (e) { if (e.key === 'Enter') this.blur(); });
  $('itOpen').onclick = function () { $('itemOv').classList.remove('on'); render(); toast('השינויים נשמרו'); };
  $('itSum').onclick = function () { $('itemOv').classList.remove('on'); openSummary(cardItem); };
  $('itDel').onclick = function () {
    var it = cardItem; $('itemOv').classList.remove('on');
    $('delTitle').textContent = 'האם אתה בטוח שברצונך להסיר את "' + it.title + '"?';
    $('delPurge').checked = false; $('delOv').classList.add('on');
    $('delGo').onclick = function () {
      var purge = $('delPurge').checked, i = items.indexOf(it); if (i > -1) items.splice(i, 1);
      // 0.6.9: נמחק גם מבניית התוכנית – שלא יחזור בשמירה הבאה
      if (it.personal) su.personal = (su.personal || []).filter(function (p) { return p !== it.title && 'p' + hashKey(p) !== it.id; });
      else if (it.c && it.n && su.books && su.books[it.c]) { su.books[it.c] = su.books[it.c].filter(function (n) { return n !== it.n; }); if (!su.books[it.c].length) delete su.books[it.c]; }
      Object.keys(hist).forEach(function (d) { delete hist[d][it.id]; });   // בלי השפעה על האחוזים
      if (purge) { delete summaries[it.id]; delete drafts[it.id]; KV.sset('drafts', drafts); if (opts.archived) delete opts.archived[it.id]; }
      else if ((summaries[it.id] || []).length) { opts.archived = opts.archived || {}; opts.archived[it.id] = it.title; }
      $('delOv').classList.remove('on'); render(); toast(purge ? 'הלימוד הוסר, עם הסיכומים שלו' : 'הלימוד הוסר. הסיכומים שלו נשמרו');
    };
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#list .item .info, .slot .sbody > b'); if (!t) return;
    if (e.target.closest('.cat.tk, [data-tk], button, a, input, select, textarea, .prayers')) return;   /* לחיצה על אזור הטקסט של הקניין – פותח את הכרטיס */
    var row = t.closest('[data-id],[data-sid]'), id = row.dataset.id || row.dataset.sid;
    var it = items.find(function (x) { return x.id === id; }); if (!it || it.prayer || it.id === 'po') return;
    openCard(it);
  });


  var PCT_MODES = [['month', 'מהיום עד סוף החודש העברי', 'כל חודש עברי מתחיל מחדש ב-100%.'],
    ['period30', 'כל 30 יום מעכשיו', 'תקופות קבועות של 30 יום מיום ההתחלה; כל תקופה מתחילה מחדש.'],
    ['week', 'שבועי – ראשון עד שבת (כולל שבת)', 'כל שבוע בפני עצמו; במוצאי שבת אפשר עוד לסמן ולסכם את השבת. השבת תתווסף לימי הלימוד.']];
  window.kvPctQuestion = function () {
    var cur = su.pctChoice || opts.pctMode || 'month';
    return '<div class="catsec pctqbox"><b style="font-size:16px">איך לחשב לך את האחוזים?</b><div class="pctq">' +
      PCT_MODES.slice(0, 3).map(function (m) { return '<label class="pq' + (cur === m[0] ? ' on' : '') + '"><input type="radio" name="pctq" data-pctq="' + m[0] + '"' + (cur === m[0] ? ' checked' : '') + '><span><b>' + m[1] + '</b><small>' + m[2] + '</small></span></label>'; }).join('') +
      '</div><div class="sub" style="margin-top:4px">אפשר לשנות בכל עת בחלון ההסבר (i).</div></div>';
  };
  document.addEventListener('change', function (e) { var t = e.target; if (t.dataset && t.dataset.pctq) { su.pctChoice = t.dataset.pctq; suRender(); } });
  /* ---------- הגדרת חישוב האחוזים (בחלון ההסבר) ---------- */
  function renderPctOpt() {
    var el = $('pctOpt'); if (!el) return;
    var cur = PCT_MODES.find(function (m) { return m[0] === opts.pctMode; }) || PCT_MODES[0];
    el.innerHTML = '<b>חישוב האחוזים</b><div class="seg" style="margin-top:6px">' +
      PCT_MODES.map(function (m) { return '<button data-pct="' + m[0] + '" class="' + (opts.pctMode === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<div class="sub" style="margin-top:6px">' + cur[2] + ' יום שעוד לא סומן היום לא נחשב כהחסרה; יום שעבר בלי סימון נחשב "לא בוצע".</div>';
  }
  function setPctMode(mode) {
    if (mode !== opts.pctMode) { opts.pctMode = mode; if (mode === 'period30') opts.pctStart = today(); }
    // 0.6.9: החישוב השבועי כבר לא מדליק את שבת בכל הלימודים – משלימים במוצ"ש עם החיצים
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-pct]'); if (!t) return;
    setPctMode(t.dataset.pct); renderPctOpt(); render(); toast('חישוב האחוזים עודכן');
  });
  var _info = $('infoBtn').onclick; $('infoBtn').onclick = function () { renderPctOpt(); _info(); };

  /* ---------- תאריך בכותרת ---------- */
  var DOWF = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  function header() {   // תאריך עברי • תאריך לועזי • יום בשבוע (0.6.3)
    var d = window.kvViewDs ? fromIso(window.kvViewDs) : new Date();
    document.querySelector('.pdate').textContent = hebLabel(d) + ' • ' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + ' • יום ' + DOWF[d.getDay()];
    document.querySelector('.pname').textContent = NAME;
  }
  window.kvHeader = header;


  /* ---------- ערכת הנושא של אוצריא (Material 3) ---------- */
  function kebab(k) { return k.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }); }
  function subtle(hex, a) {
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(String(hex || '').replace(/^#(..)(......)$/, '#$2'));
    return m ? 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')' : null;
  }
  function applyTheme(t) {
    if (!t || !t.colorScheme) return;
    var st = document.documentElement.style, cs = t.colorScheme;
    Object.keys(cs).forEach(function (k) { if (typeof cs[k] === 'string') st.setProperty('--color-' + kebab(k), cs[k]); });
    var ps = subtle(cs.primary, .12), ss = subtle(cs.secondary, .12);
    if (ps) st.setProperty('--color-primary-subtle', ps);
    if (ss) st.setProperty('--color-secondary-subtle', ss);
    if (!cs.surfaceContainerLow) st.setProperty('--color-surface-container-low', cs.surface);
    if (!cs.surfaceContainerHigh) st.setProperty('--color-surface-container-high', cs.surfaceContainerHighest || cs.surface);
    if (!cs.outlineVariant) st.setProperty('--color-outline-variant', cs.outline);
    var ty = t.typography || {};
    if (ty.uiFontFamily) st.setProperty('--font-ui', "'" + ty.uiFontFamily + "', system-ui, sans-serif");
    if (ty.fontFamily) st.setProperty('--font-main', "'" + ty.fontFamily + "', serif");
    if (ty.fontSize) st.setProperty('--font-size-base', ty.fontSize + 'px');
    if (ty.lineHeight) st.setProperty('--line-height', ty.lineHeight);
    document.body.classList.toggle('dark-mode', t.mode === 'dark');
    try { localStorage.setItem('spkDark', t.mode === 'dark' ? '1' : '0'); } catch (e) {}
  }
  window.kvApplyTheme = applyTheme;

  /* ---------- טעינה ---------- */
  var bootStarted = false, bootResolve, bootReject;
  window.kvBoot = new Promise(function (resolve, reject) { bootResolve = resolve; bootReject = reject; });
  // The loader observes failures; attaching a handler also covers standalone use.
  window.kvBoot.catch(function () {});
  function boot() {
    if (bootStarted) return window.kvBoot;
    bootStarted = true;
    bootState().then(bootResolve, bootReject);
    return window.kvBoot;
  }
  async function bootState() {
    header();
    var initial = await Promise.all([KV.sget('state'), KV.sget('drafts')]), st = initial[0];
    if (st && typeof st === 'object') {
      items.splice(0, items.length); (st.items || []).forEach(function (x) { items.push(x); });
      Object.keys(st.sums || {}).forEach(function (k) { summaries[k] = st.sums[k]; });
      hist = st.hist || {}; texts = st.texts || {}; if (st.opts) Object.keys(st.opts).forEach(function (k) { opts[k] = st.opts[k]; });
      if (st.sched) Object.keys(st.sched).forEach(function (k) { sched[k] = st.sched[k]; });
      if (st.su) Object.keys(st.su).forEach(function (k) { su[k] = st.su[k]; });
      (st.items || []).forEach(function (x) { if (x.custom && x.c && !specOf(x.c, x.n)) SPEC[x.c].push({ n: x.n, p: ['פרק ליום', 'שני פרקים ליום', TIME, 'לסיים בשנה'], x: x.c === 'מוסר' ? [WHEN] : [], custom: true }); });
    }
    observedCore = coreState(); savedState = copyState(snapshot());
    var dr = initial[1]; if (dr && typeof dr === 'object') Object.keys(dr).forEach(function (k) { drafts[k] = dr[k]; });
    items.forEach(function (x) { if ((x.prayer || x.id === 'po') && x.open === undefined) x.open = true; });
    rollover(); booted = true;
    su.step = 1; suRender();
    if (!items.length) $('setup').classList.add('on'); else $('setup').classList.remove('on');
    applySchedTab();
    if (sched.enabled && items.length) document.querySelector('.tab[data-v=sched]').click();
    _render(); save();
    Promise.all([window.kvNxBoot, window.kvHomeBoot, window.kvV4Boot, window.kvV7Boot]).then(function () { saveReady = true; save(); }).catch(function () {});
    refreshLabels().catch(function () { toast('לא ניתן לטעון חלק מההספקים – נסה לפתוח שוב'); });
    var pr = items.find(function (x) { return x.id === 'pr'; }); if (pr && pr.opts) for (var oi = 0; oi < pr.opts.length; oi++) { optOpen[pr.opts[oi]] = optOpen[pr.opts[oi]] || false; }
  }
  if (KV.HAS) {
    Otzaria.on('plugin.boot', function (p) { applyTheme(p && p.theme); if (!(p && p.theme)) KV.call('app.getTheme', {}).then(function (r) { if (r && r.success) applyTheme(r.data); }); boot(); });
    Otzaria.on('theme.changed', function (t) { applyTheme((t && t.theme) || t); });
    Otzaria.on('plugin.resumed', function () { header(); var t = today(); if (window._lastDay && window._lastDay !== t) { window._lastDay = t; rollover(); _render(); refreshLabels(); } window._lastDay = t; capturePos(); _render(); });
    Otzaria.on('reader.toolbar_item_clicked', function (ev) { if (ev && ev.itemId === 'kviut-stop') stopTimer(); });
  } else { setTimeout(boot, 0); }
  window._lastDay = today();
  window.kvSet = function (k, v) { state[k] = v; };
  // תיקון קטן לתבנית: תווית "היום" מתחת לשם הקניין
  window.kvToday = function (it) { return it.today ? '<div class="sub today">' + it.today + '</div>' : ''; };
})();
