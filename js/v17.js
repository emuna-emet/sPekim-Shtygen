/* הספקים 1.1 – בכרטיס הקניין: טבלת מעקב של כל היחידות (דפי המסכת, פרקי הספר, סעיפי הכלל) – מה נלמד, ומתי כל יחידה */
(function () {
  'use strict';
  var IO = document.getElementById('itemOv'); if (!IO) return;
  var L = window.SPK_LUACH, END = { end: 1 };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dt(ds) { return new Date(ds + 'T12:00'); }
  function addD(ds, n) { var d = dt(ds); d.setDate(d.getDate() + n); return iso(d); }
  function gem(n) { var h = KV.numToHeb(n); return h.length > 1 ? h.slice(0, -1) + '"' + h.slice(-1) : h + "'"; }
  var fD = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' }), fM = new Intl.DateTimeFormat('he-u-ca-hebrew', { month: 'long' }), fY = new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric' });
  function hDate(ds) { var d = dt(ds); return gem(+fD.format(d).replace(/\D/g, '')) + ' ' + fM.format(d); }
  function hMonth(ds) { var d = dt(ds); return fM.format(d) + ' ' + gem(+fY.format(d).replace(/\D/g, '') % 1000); }
  var DW = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

  /* ---------- אילו תוכניות מקבלות טבלה ---------- */
  var PROG = {
    daf: { t: function (g) { return 'מסכת ' + g; }, n: 'דפים', w: 50 },
    daf_amud: { t: function (g) { return 'מסכת ' + g; }, n: 'עמודים', w: 58 },
    halacha_dirshu: { t: function (g) { return 'משנה ברורה · ' + g; }, n: 'ימים', w: 74 },
    shmiras: { t: function (g) { return 'חפץ חיים · ' + g; }, n: 'ימים', w: 78 },
    nach: { t: function (g) { return g; }, n: 'פרקים', w: 46 },
    tanya: { t: function (g) { return 'תניא · ' + g; }, n: 'ימים', w: 62 }
  };
  function progOf(it) {
    if (!it || !it.cfg || it.personal || it.prayer || it.id === 'po') return null;
    if (it.cfg.plan === 'דף יומי (התוכנית העולמית)') return 'daf';
    var w = window.kvWorldPlan ? kvWorldPlan(it) : null;
    return w && PROG[w.v] ? w.v : null;
  }
  /* תווית של יום בלוח → קבוצה (מסכת / כלל / ספר) ויחידה (דף / סעיפים / פרק) */
  function parse(p, label, ds) {
    var m;
    if (p === 'daf_amud') { m = /^(.*)\s(\S+\sע["״]?[אב])$/.exec(label); return m ? { g: m[1], u: m[2] } : { g: label, u: label }; }
    if (p === 'halacha_dirshu') { var rv = /^חזרה · /.test(label), s = label.replace(/^חזרה · /, '').replace(/^משנה ברורה\s*/, ''); return { g: hMonth(ds), u: rv ? 'חזרה' : s, rv: rv }; }
    if (p === 'shmiras') {   // רק החפץ חיים: כלל וסעיף
      var cc = label.split(' • ')[0].replace(/^חפץ חיים · /, '');
      m = /^(הל' [^,]+),\s*(.+)$/.exec(cc); return m ? { g: m[1], u: m[2] } : { g: 'הקדמה ופתיחה', u: cc };
    }
    if (p === 'tanya') { m = /^(.*)\s(\S+:\S+)$/.exec(label) || /^(.*)\s(\S+)$/.exec(label); return m ? { g: m[1], u: m[2] } : { g: label, u: label }; }
    m = /^(.*)\s(\S+)$/.exec(label); return m ? { g: m[1], u: m[2] } : { g: label, u: label };   // נ"ך
  }
  function unitAt(p, data, ds) {
    if (p === 'daf') { var y = KV.dafYomi(dt(ds)); return { k: y.mas + '|' + y.daf, g: y.mas, u: gem(y.daf), full: y.mas + ' דף ' + gem(y.daf) }; }
    if (!L.inRange(p, ds)) return END;
    if (!L.hasDay(p, ds)) return null;
    var i = Math.round((Date.parse(ds + 'T12:00:00Z') - Date.parse(L.from + 'T12:00:00Z')) / 864e5), k = data.days[i];
    if (k == null || k < 0) return null;
    var label = data.items[k][0], x = parse(p, label, ds); x.k = String(k); x.full = label.split(' • ')[0]; return x;
  }
  /* כל היחידות של הקבוצה שהיום ds בתוכה */
  async function groupAt(p, ds) {
    var data = p === 'daf' ? null : await L.load(p), a = null, n;
    for (n = 0; n < 40 && !a; n++) { var c = addD(ds, n); a = unitAt(p, data, c); if (a === END) a = null; else if (a) ds = c; }   // יום בלי לימוד (שבת וכו') – הלאה
    if (!a) return null;
    var seq = [[ds, a]], cut = false, gap = 0, d = ds, x;
    for (n = 0; n < 420; n++) { d = addD(d, -1); x = unitAt(p, data, d); if (x === END) { cut = true; break; } if (!x) { if (++gap > 40) break; continue; } gap = 0; if (x.g !== a.g) break; seq.unshift([d, x]); }
    d = ds; gap = 0;
    for (n = 0; n < 420; n++) { d = addD(d, 1); x = unitAt(p, data, d); if (x === END) break; if (!x) { if (++gap > 40) break; continue; } gap = 0; if (x.g !== a.g) break; seq.push([d, x]); }
    var cells = [];
    seq.forEach(function (s) { var last = cells[cells.length - 1]; if (last && last.k === s[1].k) last.dates.push(s[0]); else cells.push({ k: s[1].k, u: s[1].u, full: s[1].full, rv: s[1].rv, dates: [s[0]] }); });
    return { g: a.g, cells: cells, from: seq[0][0], to: seq[seq.length - 1][0], cut: cut };
  }

  /* ---------- מצב של כל יחידה לפי הסימונים היומיים ---------- */
  function sumDays(it) { var S = window.kvSummaries ? kvSummaries() : {}, o = {}; (S[it.id] || []).forEach(function (x) { if (x && x.date && x.t) o[x.date] = 1; }); return o; }
  function cellState(it, c, tds) {
    var w = it.days || [1, 1, 1, 1, 1, 0, 0], best = 0, past = false, act = false, pre = true;
    c.dates.forEach(function (ds) {
      if (ds > tds) return; past = true;
      if (!it.created || ds >= it.created) pre = false;
      var s = kvGetMark(ds, it.id) || 0; if (s === 1 || (s === 2 && best !== 1) || (s === 3 && !best)) best = s;
      if (w[dt(ds).getDay()] && (!it.created || ds >= it.created) && ds < tds && (window.kvTypeOn ? kvTypeOn(it, ds) : (it.t || 'k')) === 'k') act = true;
    });
    if (!past) return 'fut';
    if (best) return 's' + best;
    if (pre) return 'pre';
    return act ? 'nm' : 's0';
  }

  /* ---------- ציור ---------- */
  var cur = { it: null, anchor: null, gen: 0, grp: null };
  function host() {
    var box = $('v17Trk'); if (box) return box;
    var mb = IO.querySelector('.mb'), before = mb.querySelector('.v10h[data-t="itCal"]') || $('itCal');
    var h = document.createElement('h3'); h.className = 'sec v10h'; h.dataset.t = 'v17Trk'; h.id = 'v17H'; h.textContent = 'מעקב לפי יחידות';
    box = document.createElement('div'); box.id = 'v17Trk'; box.className = 'v17trk';
    mb.insertBefore(h, before); mb.insertBefore(box, before);
    return box;
  }
  function drop() { var b = $('v17Trk'), h = $('v17H'); if (b) b.remove(); if (h) h.remove(); }
  async function render() {
    var it = cur.it, p = progOf(it); if (!p) { drop(); return; }
    var gen = ++cur.gen, tds = iso(new Date()), box = host(), grp;
    if (!box.innerHTML) box.innerHTML = '<div class="sub">טוען...</div>';
    try { grp = await groupAt(p, cur.anchor || tds); } catch (e) { if (gen === cur.gen) box.innerHTML = '<div class="sub">לא הצלחתי לטעון את הלוח – נסה שוב</div>'; return; }
    if (gen !== cur.gen || cur.it !== it) return;
    if (!grp) { box.innerHTML = '<div class="sub">הלוח לתאריכים האלה עוד לא קיים – צריך עדכון של התוסף</div>'; return; }
    cur.grp = grp;
    var P = PROG[p], sums = sumDays(it), done = 0, due = 0, real = 0;
    var cells = grp.cells.map(function (c, i) {
      var st = cellState(it, c, tds), hasSum = c.dates.some(function (d) { return sums[d]; }), isT = c.dates.indexOf(tds) > -1;
      if (!c.rv) { real++; if (st === 's1') done++; else if (st === 's2') done += .5; if (st !== 'fut' && st !== 'pre') due++; }
      var d0 = c.dates[0], tip = c.full + ' · יום ' + DW[dt(d0).getDay()] + '\' ' + hDate(d0) + (c.dates.length > 1 ? ' (' + c.dates.length + ' ימים)' : '');
      return '<button type="button" class="v17c ' + st + (isT ? ' today' : '') + (c.rv ? ' rv' : '') + '" data-i="' + i + '" title="' + esc(tip) + '"><b>' + esc(c.u) + '</b><small>' + hDate(d0) + '</small>' + (hasSum ? '<em title="יש סיכום">✎</em>' : '') + '</button>';
    });
    var pct = real ? Math.round(done / real * 100) : 0, inG = tds >= grp.from && tds <= grp.to;
    box.style.setProperty('--w', P.w + 'px');
    box.innerHTML = '<div class="v17hd"><button class="v10wa" data-v17="prev" title="הקודם" dir="ltr">›</button><div class="v17t"><b>' + esc(P.t(grp.g)) + '</b>' +
      '<span>' + (done === Math.floor(done) ? done : done.toFixed(1)) + ' מתוך ' + real + ' ' + P.n + ' נלמדו' + (due && inG ? ' · עד היום ' + due : '') + '</span></div>' +
      '<button class="v10wa" data-v17="next" title="הבא" dir="ltr">‹</button></div>' +
      '<div class="v17bar"><i style="width:' + pct + '%"></i></div>' +
      (!inG ? '<button class="linkbtn v17back" data-v17="now">חזרה להיום</button>' : '') +
      (grp.cut ? '<div class="hint">הלוח בתוסף מתחיל מ' + hDate(L.from) + ' – יחידות שלפני כן לא מופיעות כאן.</div>' : '') +
      '<div class="v17g">' + cells.join('') + '</div>' +
      '<div class="v17lg"><span class="s1"><i></i>בוצע</span><span class="s2"><i></i>חלקי</span><span class="s3"><i></i>לא בוצע</span><span class="nm"><i></i>לא סומן</span><span class="fut"><i></i>בעתיד</span><span>✎ יש סיכום</span></div>' +
      '<div class="hint">לחיצה על יחידה – הסימון והסיכום של אותו יום</div>';
    var t = box.querySelector('.v17c.today'); if (t && inG) { var g = box.querySelector('.v17g'); g.scrollTop = t.offsetTop - g.clientHeight / 2; }
  }
  IO.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v17]');
    if (b && cur.grp) { var a = b.dataset.v17; cur.anchor = a === 'now' ? null : a === 'prev' ? addD(cur.grp.from, -1) : addD(cur.grp.to, 1); if (a === 'prev') cur.anchor = '<' + cur.anchor; prevMode(); return; }
    var c = e.target.closest('.v17c'); if (!c || !cur.grp) return;
    var cell = cur.grp.cells[+c.dataset.i], tds = iso(new Date()), past = cell.dates.filter(function (d) { return d <= tds; });
    if (!past.length) { toast(cell.full + ' – יילמד ביום ' + DW[dt(cell.dates[0]).getDay()] + '\' ' + hDate(cell.dates[0])); return; }
    if (window.kvOpenDay) kvOpenDay(past[past.length - 1], cur.it);
  });
  /* "הקודם": groupAt מחפש קדימה מיום בלי לימוד, אז לקבוצה הקודמת מחפשים מהיום האחרון שלה אחורה */
  async function prevMode() {
    if (cur.anchor && cur.anchor.charAt(0) === '<') {
      var p = progOf(cur.it), ds = cur.anchor.slice(1), data = p === 'daf' ? null : await L.load(p);
      for (var n = 0; n < 40; n++) { var x = unitAt(p, data, ds); if (x === END) { toast('אין לוח לפני התאריך הזה'); cur.anchor = cur.grp.from; return; } if (x) break; ds = addD(ds, -1); }
      cur.anchor = ds;
    }
    render();
  }

  /* נפתח עם הכרטיס; מתעדכן כשהלוח החודשי של הכרטיס מצויר מחדש (שינוי סימון) */
  new MutationObserver(function () {
    if (!IO.classList.contains('on')) { cur.it = null; cur.anchor = null; cur.grp = null; return; }
    setTimeout(function () { var it = window.kvCardItem ? kvCardItem() : null; if (it !== cur.it) { cur.it = it; cur.anchor = null; } render(); }, 80);
  }).observe(IO, { attributes: true, attributeFilter: ['class'] });
  var calT; if ($('itCal')) new MutationObserver(function () { if (!IO.classList.contains('on')) return; clearTimeout(calT); calT = setTimeout(function () { var it = window.kvCardItem ? kvCardItem() : null; if (it !== cur.it) { cur.it = it; cur.anchor = null; } render(); }, 60); }).observe($('itCal'), { childList: true });
})();
