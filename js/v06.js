/* הספקים 0.6 – קבוע לפני מזדמן, משפטים שלי, קפיצה ליום בלוח, פתק חזרה */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var S6 = { mine: [], sorted: false, revFor: null };
  async function load6() { var v = await KV.sget('v6'); if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { S6[k] = v[k]; }); }
  function save6() { KV.sset('v6', S6); }

  /* ---------- קבוע מעל מזדמן (אחר כך אפשר לגרור כרצונך) ---------- */
  function fixed(x) { return x.prayer || x.id === 'pr' || x.id === 'po'; }
  window.kvSortKM = function (moved) {
    var head = [], mid = [], tail = [];
    items.forEach(function (x) { if (x.id === 'po') tail.push(x); else if (fixed(x) && !mid.length) head.push(x); else mid.push(x); });
    var k = mid.filter(function (x) { return fixed(x) || (x.t || 'k') === 'k'; }), m = mid.filter(function (x) { return !fixed(x) && (x.t || 'k') === 'm'; });
    if (moved && (moved.t || 'k') === 'k') { k = k.filter(function (x) { return x !== moved; }); k.push(moved); }   // עבר לקבוע – בסוף הקבועים
    if (moved && moved.t === 'm') { m = m.filter(function (x) { return x !== moved; }); m.unshift(moved); }          // עבר למזדמן – בראש המזדמנים
    var all = head.concat(k, m, tail); items.splice(0, items.length); all.forEach(function (x) { items.push(x); });
  };

  /* ---------- משפטים שלי (בהגדרות) ---------- */
  window.kvMine = function () { return (S6.mine || []).filter(Boolean); };
  // 0.6.7: התיבה "משפטים שלי" הוסרה מההגדרות

  /* ---------- קפיצה ליום בלוח של הכרטיס: שינוי סימון והוספת סיכום ---------- */
  var DO = document.createElement('div'); DO.className = 'ov'; DO.id = 'v6DayOv';
  DO.innerHTML = '<div class="modal" style="width:min(420px,100%)"><div class="mh"><b id="v6DT"></b><span class="sp"></span><button class="ib" data-close="v6DayOv"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="mb"><div class="hint" style="margin-bottom:8px">הסימון של היום הזה</div><div class="v6marks" id="v6Marks"></div></div><div class="mf"><button class="btn" id="v6Sum">הוסף סיכום ליום הזה</button><span class="sp"></span><button class="btn pri" data-close="v6DayOv">סגור</button></div></div>';
  document.body.appendChild(DO);
  DO.addEventListener('click', function (e) { if (e.target === DO || e.target.closest('[data-close=v6DayOv]')) DO.classList.remove('on'); });
  var MK = [[0, 'ריק'], [1, '✓ בוצע'], [2, 'חלקי'], [3, '✗ לא בוצע']], dSel = null, dIt = null;
  function drawMarks() { var cur = kvGetMark(dSel, dIt.id); $('v6Marks').innerHTML = MK.map(function (m) { return '<button class="v6mk m' + m[0] + (cur === m[0] ? ' on' : '') + '" data-mk="' + m[0] + '">' + m[1] + '</button>'; }).join(''); }
  $('v6Marks').addEventListener('click', function (e) { var b = e.target.closest('[data-mk]'); if (!b) return; kvSetMark(dSel, dIt.id, +b.dataset.mk); drawMarks(); try { buildCal($('itCal'), dIt.id); } catch (x) {} toast('הסימון עודכן'); });
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('#itCal .cd[data-d]'); if (!c || c.classList.contains('off')) return;
    var it = window.kvCardItem ? kvCardItem() : null; if (!it) return;
    if (c.dataset.d > iso(new Date())) { toast('אפשר לשנות רק ימים שעברו והיום'); return; }
    dSel = c.dataset.d; dIt = it; $('v6DT').textContent = kvHebLabel(new Date(dSel + 'T12:00')) + ' · ' + it.title; drawMarks(); DO.classList.add('on');
  });
  window.kvOpenDay = function (ds, it) { dSel = ds; dIt = it; $('v6DT').textContent = kvHebLabel(new Date(ds + 'T12:00')) + ' · ' + it.title; drawMarks(); DO.classList.add('on'); };   // 1.1: גם מטבלת המעקב
  $('v6Sum').onclick =function () { DO.classList.remove('on'); window._sumDate = dSel; var io = $('itemOv'); if (io) io.classList.remove('on'); openSummary(dIt); };

  /* ---------- פתק "חזרה על מה שלמדת לאחרונה" – מתעדכן כל יום ---------- */
  async function revNote() {
    if (!window.kvAddNote) return; var t = iso(new Date()); if (S6.revFor === t && S6.revV === 3) return;
    var v4 = await KV.sget('v4'), L0 = (v4 && v4.log || []).slice().reverse(), seen = {}, pick = [];
    var L = L0.filter(function (x) { return x.d < t; }).concat(L0.filter(function (x) { return x.d >= t; }));   // חזרה = קודם מה שלמדת בימים הקודמים
    var hasFin = {}; items.forEach(function (it) { if (it.fin) hasFin[it.id] = 1; });
    L.forEach(function (x) { if (!x.v && hasFin[x.id]) return;   // רישום מלפני 0.6.1 של ספר עם "סיימתי כאן" – נרשם במקום הלא נכון
      if (pick.length < 5 && !seen[x.id] && x.b) { seen[x.id] = 1; pick.push(x); } });
    if (!pick.length) return;
    S6.revFor = t; S6.revV = 3; save6();
    kvAddNote({ id: 'rev-note', kind: 'rev', t: 'חזרה על מה שלמדת לאחרונה', b: pick.map(function (x) { return x.title + ': ' + (x.label || ''); }).join('\n') + '\n\nלחיצה על לימוד – נפתח באוצריא מסומן', a: pick.map(function (x) { return { l: x.title, go: 'open:' + x.b + '|' + x.s + '|' + x.e }; }), ts: Date.now() });
  }

  async function boot6() {
    await load6();
    if (!S6.sorted && items.length) { kvSortKM(); S6.sorted = true; save6(); render(); }
    if (window.kvRenderMus) kvRenderMus();
  }
  if (KV.HAS) { Otzaria.on('plugin.boot', function () { setTimeout(boot6, 1200); }); }
  else setTimeout(boot6, 1200);
})();
